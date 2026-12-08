import { createQuoteHandler, quoteMailer } from '../server/quotes.ts'

export default createQuoteHandler(quoteMailer(process.env))
