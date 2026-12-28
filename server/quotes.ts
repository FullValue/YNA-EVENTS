import { createHash } from 'node:crypto'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { offers } from '../src/content/offers.ts'
import { contactReasons } from '../src/content/reasons.ts'

/** Une demande de devis, ou un message (reason rempli, offer vide). */
export type Quote = {
  reason: string
  name: string
  email: string
  phone: string
  offer: string
  date: string
  city: string
  guests: string
  message: string
}

type QuoteRequest = IncomingMessage & { body?: unknown }
export type DeliverQuote = (quote: Quote, reference: string) => Promise<'sent' | 'local'>

const maxBodyBytes = 16_384
const fieldLimits = {
  reason: 32,
   name: 100, email: 254, phone: 35, offer: 64, date: 10, city: 120, guests: 6, message: 2400,
} as const

function getQuote(input: unknown): Quote | null {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return null

  const fields = input as Record<keyof Quote, unknown>
  const quote = {} as Quote
  for (const key of Object.keys(fieldLimits) as (keyof Quote)[]) {
    const value = fields[key] ?? ''
    if (typeof value !== 'string' || value.length > fieldLimits[key]) return null
    quote[key] = value.trim()
  }

  if (!quote.name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(quote.email) || !quote.message) return null
  if (quote.reason) {
    if (!contactReasons.some((reason) => reason.id === quote.reason) || quote.offer) return null
  } else if (quote.offer !== 'autre' && !offers.some((offer) => offer.id === quote.offer)) return null
  if (quote.guests && (!/^\d+$/.test(quote.guests) || Number(quote.guests) < 1)) return null
  if (quote.date) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(quote.date)) return null
    const date = new Date(`${quote.date}T00:00:00Z`)
    if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== quote.date) return null
  }

  return quote
}

class BodyTooLarge extends Error {}

async function readBody(request: QuoteRequest): Promise<unknown> {
  if (Number(request.headers['content-length']) > maxBodyBytes) throw new BodyTooLarge()
  if (request.body !== undefined) {
    if (Buffer.byteLength(JSON.stringify(request.body)) > maxBodyBytes) throw new BodyTooLarge()
    return typeof request.body === 'string' ? JSON.parse(request.body) : request.body
  }

  const chunks: Buffer[] = []
  let bytes = 0
  for await (const chunk of request.iterator({ destroyOnReturn: false })) {
    const buffer = Buffer.from(chunk)
    bytes += buffer.length
    if (bytes > maxBodyBytes) {
      request.resume()
      throw new BodyTooLarge()
    }
    chunks.push(buffer)
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf8'))
}

export function createQuoteHandler(deliver?: DeliverQuote) {
  return async (request: QuoteRequest, response: ServerResponse) => {
    function json(status: number, data: object) {
      response.statusCode = status
      response.setHeader('Content-Type', 'application/json; charset=utf-8')
      response.setHeader('Cache-Control', 'no-store')
      response.end(JSON.stringify(data))
    }

    if (request.method !== 'POST') {
      response.setHeader('Allow', 'POST')
      return json(405, { error: 'method' })
    }
    if (request.headers['sec-fetch-site'] === 'cross-site') return json(403, { error: 'origin' })
    if (request.headers['content-type']?.split(';')[0].trim() !== 'application/json') return json(415, { error: 'format' })

    let input: unknown
    try {
      input = await readBody(request)
    } catch (error) {
      return json(error instanceof BodyTooLarge ? 413 : 400, { error: 'invalid' })
    }

    const quote = getQuote(input)
    if (!quote) return json(400, { error: 'invalid' })
    if (input && typeof input === 'object' && 'website' in input && input.website) {
      return json(400, { error: 'invalid' })
    }
    if (!deliver) return json(503, { error: 'unavailable' })

    const reference = createHash('sha256').update(JSON.stringify(quote)).digest('hex')
    try {
      const delivery = await deliver(quote, reference)
      return json(201, { delivery })
    } catch {
      console.error('Le service de réception des devis n’a pas confirmé la demande.')
      return json(502, { error: 'unavailable' })
    }
  }
}

export function quoteMailer(env: Record<string, string | undefined>): DeliverQuote | undefined {
  const { QUOTE_RESEND_API_KEY: apiKey, QUOTE_FROM_EMAIL: from, QUOTE_TO_EMAIL: to } = env
  if (!apiKey || !from || !to) return undefined

  return async (quote, reference) => {
    const reason = contactReasons.find((entry) => entry.id === quote.reason)?.label
    const offer = offers.find((entry) => entry.id === quote.offer)?.title ?? 'Autre demande'
    const text = [
      `Nom : ${quote.name}`,
      `E-mail : ${quote.email}`,
      `Téléphone : ${quote.phone || '—'}`,
      ...(reason
        ? [`Raison : ${reason}`]
        : [
            `Prestation : ${offer}`,
            `Date : ${quote.date || 'À définir'}`,
            `Ville : ${quote.city || 'À définir'}`,
            `Nombre d’invités : ${quote.guests || 'À définir'}`,
          ]),
      '',
      quote.message,
    ].join('\n')
    const subject = reason ? `Message du site — ${reason}` : `Demande de devis — ${offer}`

    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      signal: AbortSignal.timeout(8000),
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'Idempotency-Key': `yna-devis/${reference}`,
      },
      body: JSON.stringify({ from, to: [to], reply_to: quote.email, subject, text }),
    })
    if (!response.ok) throw new Error('Échec de l’envoi du devis')
    return 'sent'
  }
}
