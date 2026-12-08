import { randomUUID } from 'node:crypto'
import { mkdtemp, rename, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import { createQuoteHandler, quoteMailer, type DeliverQuote } from './server/quotes.ts'

function localInbox(): DeliverQuote {
  let folder: Promise<string> | undefined

  return async (quote, reference) => {
    folder ??= mkdtemp(join(tmpdir(), 'yna-devis-')).then((directory) => {
      console.info(`Aperçu local des devis YNA Events : ${directory}`)
      return directory
    })
    const directory = await folder
    const pending = join(directory, `${randomUUID()}.tmp`)
    try {
      await writeFile(pending, JSON.stringify(quote, null, 2), { mode: 0o600 })
      await rename(pending, join(directory, `${reference}.json`))
      return 'local'
    } finally {
      await rm(pending, { force: true })
    }
  }
}

export default defineConfig(({ mode }) => {
  const env = { ...loadEnv(mode, process.cwd(), 'QUOTE_'), ...process.env }
  const handleQuote = createQuoteHandler(quoteMailer(env) ?? localInbox())

  return {
    plugins: [
      react(),
      {
        name: 'yna-api-devis',
        configureServer(server) {
          server.middlewares.use('/api/devis', handleQuote)
        },
        configurePreviewServer(server) {
          server.middlewares.use('/api/devis', handleQuote)
        },
      },
    ],
  }
})
