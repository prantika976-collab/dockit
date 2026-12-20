# Dockit — AI receipt extraction setup

## Requirements
- Node.js 20 or newer
- A Google Gemini API key

## 1. Create an API key
1. Open https://aistudio.google.com/app/apikey and sign in with your Google account.
2. Select **Create API key** (choose or create a Google Cloud project if prompted).
3. Copy the key. Keep it private; do not paste it into React code or commit it to GitHub.

## 2. Configure the key
1. In the project root (the same folder as `package.json`), create a file named `.env`.
2. Add these lines, replacing the placeholder with your key:

```env
GEMINI_API_KEY=your_actual_key_here
GEMINI_MODEL=gemini-3.5-flash-lite
PORT=3001
```

3. Save `.env`. It is ignored by Git. Do not share it or upload it.

## 3. Install and run
Run these commands in the project root:

```bash
npm install
npm run dev
```

Open the Vite URL printed in the terminal (normally http://localhost:5173). The command starts both the React frontend and the local API server.

## 4. Verify
Open http://localhost:3001/api/health. It should return `{"ok":true,"aiConfigured":true}`. Then open Dockit, choose **Add a purchase → Scan receipt**, and upload a clear JPG/PNG/WEBP/BMP receipt image or PDF document. Review every populated field before saving.

## Important deployment note
The Vite proxy works in local development only. For a public hackathon deployment, deploy `server.js` as a backend service (or adapt the route to your hosting provider's serverless functions), set `GEMINI_API_KEY` in that host's secret/environment-variable settings, and configure the frontend `/api` route to reach that backend. Never put the Gemini key in a `VITE_` variable or frontend source.

## Expanded extraction and purchase organization

Dockit now asks Gemini to extract a broad set of purchase and product details where printed: product category/type, seller, selling platform, brand, manufacturer, publisher, distributor, model/SKU/serial/batch identifiers, quantity, pricing/tax/discount, payment and invoice/order references, purchase/delivery/packaging/manufacture dates, expiry/best-before/use-by dates, return and warranty information, and other labelled attributes. Missing or uncertain values are left blank rather than guessed.

Purchases are grouped into Electronics, Food & Groceries, Clothing & Accessories, Home & Furniture, Books & Stationery, Beauty & Personal Care, Health & Wellness, Sports & Outdoors, Toys & Baby, Automotive, and Other. The reminder list includes recorded return, warranty, expiry, best-before, and use-by dates (within the next 30 days). Product dates are kept distinct.

After signing in, purchase records are stored in Cloud Firestore under the authenticated user's account (`users/{uid}/purchases`). The first sign-in on a browser migrates any legacy `returnradar-purchases` localStorage records into that account. See `README-FIREBASE-SETUP.md` for setup and security rules.

The app currently creates one purchase record per manual entry or scan. If a receipt contains several products, the AI is instructed to capture the combined purchase and preserve item-level information in the extra details where possible; it does not yet automatically split a multi-item invoice into separate category records.

The app provides in-app upcoming reminders. It does not currently schedule operating-system push notifications or email/SMS alerts.
