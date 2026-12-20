import 'dotenv/config'
import express from 'express'
import multer from 'multer'
import { GoogleGenAI } from '@google/genai'
import { fileURLToPath } from 'node:url'

const app = express()
const port = Number(process.env.PORT || 3001)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, callback) => {
    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/bmp', 'application/pdf']
    callback(allowed.includes(file.mimetype) ? null : new Error('Unsupported image type.'), allowed.includes(file.mimetype))
  }
})

const ai = process.env.GEMINI_API_KEY ? new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY }) : null

app.get('/api/health', (_req, res) => res.json({ ok: true, aiConfigured: Boolean(ai) }))

app.post('/api/extract-receipt', upload.single('receipt'), async (req, res) => {
  if (!ai) return res.status(503).json({ error: 'Gemini API is not configured. Add GEMINI_API_KEY to your .env file and restart the server.' })
  if (!req.file) return res.status(400).json({ error: 'Please attach a receipt image.' })

  const prompt = `You are Dockit's universal purchase-document understanding engine. Analyse the attached image, which may be a retail receipt, tax invoice, e-commerce invoice, delivery label, product package/label, warranty card, book invoice, grocery bill, or another purchase-related document.

Return ONLY valid JSON with this exact structure:
{
  "productName": string|null,
  "category": "Electronics"|"Food & Groceries"|"Clothing & Accessories"|"Home & Furniture"|"Books & Stationery"|"Beauty & Personal Care"|"Health & Wellness"|"Sports & Outdoors"|"Toys & Baby"|"Automotive"|"Other"|null,
  "productType": string|null,
  "seller": string|null,
  "platform": string|null,
  "brand": string|null,
  "manufacturer": string|null,
  "publisher": string|null,
  "distributor": string|null,
  "fulfilmentProvider": string|null,
  "model": string|null,
  "sku": string|null,
  "serialNumber": string|null,
  "batchLotNumber": string|null,
  "quantity": number|null,
  "unit": string|null,
  "currency": string|null,
  "unitPrice": number|null,
  "subtotal": number|null,
  "discount": number|null,
  "tax": number|null,
  "totalPaid": number|null,
  "paymentMethod": string|null,
  "orderId": string|null,
  "invoiceNumber": string|null,
  "purchaseDate": "YYYY-MM-DD"|null,
  "deliveryDate": "YYYY-MM-DD"|null,
  "packagingDate": "YYYY-MM-DD"|null,
  "manufactureDate": "YYYY-MM-DD"|null,
  "expiryDate": "YYYY-MM-DD"|null,
  "bestBeforeDate": "YYYY-MM-DD"|null,
  "useByDate": "YYYY-MM-DD"|null,
  "returnPeriodDays": number|null,
  "returnDeadline": "YYYY-MM-DD"|null,
  "warrantyMonths": number|null,
  "warrantyStartDate": "YYYY-MM-DD"|null,
  "warrantyExpiry": "YYYY-MM-DD"|null,
  "warrantyProvider": string|null,
  "warrantyType": string|null,
  "condition": string|null,
  "notes": string[],
  "additionalDetails": { "key": "value" }
}

Extraction rules:
1. Extract every legible, relevant fact printed on the document. Do not limit extraction to the listed fields: put other useful labelled details in additionalDetails using clear keys (e.g. colour, size, material, ISBN, edition, author, voltage, capacity, ingredients, storage instructions, batch code, MRP, seller address, customer-care contact, etc.). Do not copy sensitive payment card numbers, full addresses, or personal IDs.
2. Distinguish entities carefully: seller is the merchant legally/actually selling the item; platform is the marketplace/storefront (e.g. Amazon, Flipkart); brand is the consumer-facing product brand; manufacturer is the entity that made it; publisher is for books; distributor and fulfilmentProvider are separate when identifiable. Never collapse these into one field. A platform may also be the seller only if the document says so.
3. If multiple distinct products are itemised, return a concise combined productName and put item-level details in additionalDetails as a readable list/string. Do not fabricate a separate product that is not shown.
4. Assign one broad category based on the purchased product, not the seller. Use Other only when no listed category fits.
5. Extract dates exactly and classify them correctly. purchaseDate is the order/invoice/transaction date; deliveryDate is not purchaseDate. packagingDate, manufactureDate, expiryDate, bestBeforeDate and useByDate are distinct and must never be substituted for each other. Return/warranty dates must not be confused with product shelf-life dates.
6. Return period and warranty duration: only extract if explicitly stated. Convert years to months and weeks to days. If a clear explicit deadline/expiry and purchase/start date are both present, you may calculate duration. Never assume a store policy, standard warranty, or implied eligibility.
7. For food, use the exact printed expiry, best-before, or use-by date field. Do not treat these terms as interchangeable. For products without such dates, return null.
8. Amounts: use numeric values without currency symbols. totalPaid is the final amount paid, not subtotal/MRP/due amount. Include currency separately where shown.
9. If a value is absent, unclear, or cannot be confidently assigned, return null. Never guess. Use notes to explain ambiguities or likely useful information not captured elsewhere.
10. Dates must be ISO YYYY-MM-DD. Numbers must be JSON numbers. additionalDetails must be a JSON object with string values. Output JSON only, no markdown.`

  try {
    const response = await ai.models.generateContent({
      model: process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite',
      contents: [{ role: 'user', parts: [
        { text: prompt },
        { inlineData: { mimeType: req.file.mimetype, data: req.file.buffer.toString('base64') } }
      ] }],
      config: { responseMimeType: 'application/json' }
    })
    const raw = response.text?.trim()
    if (!raw) throw new Error('The AI returned an empty response.')
    const data = JSON.parse(raw)
    res.json({ data })
  } catch (error) {
    console.error('Gemini receipt extraction failed:', error)
    res.status(502).json({ error: 'AI could not analyse this document. Please try a clearer image or enter the details manually.' })
  }
})

// Keep unknown API requests as JSON responses instead of returning the React app.
app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'API endpoint not found.' })
})

// Serve the production Vite build from the same Render web service.
const distPath = fileURLToPath(new URL('./dist/', import.meta.url))
app.use(express.static(distPath))

// React client-side routing: send non-API page requests to the Vite entry point.
app.get(/.*/, (_req, res) => {
  res.sendFile(fileURLToPath(new URL('./dist/index.html', import.meta.url)))
})

app.use((error, _req, res, _next) => {
  if (error instanceof multer.MulterError && error.code === 'LIMIT_FILE_SIZE') return res.status(413).json({ error: 'Receipt image is too large. Maximum size is 10 MB.' })
  if (error) return res.status(400).json({ error: error.message || 'Invalid upload.' })
})

app.listen(port, '0.0.0.0', () => console.log(`Dockit server listening on port ${port}`))
