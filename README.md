# Dockit — Your Purchases. Your Money. Your Peace of Mind.

<p align="center">
  <strong>A smarter way to manage everything you buy — and everything that comes with it.</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black" alt="React" />
  <img src="https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white" alt="Vite" />
  <img src="https://img.shields.io/badge/Firebase-Authentication%20%26%20Firestore-FFCA28?logo=firebase&logoColor=black" alt="Firebase" />
  <img src="https://img.shields.io/badge/Google%20Gemini-AI%20Receipt%20Extraction-8E75B2?logo=googlegemini&logoColor=white" alt="Gemini" />
  <img src="https://img.shields.io/badge/Node.js-Backend-339933?logo=nodedotjs&logoColor=white" alt="Node.js" />
  <img src="https://img.shields.io/badge/Status-Hackathon%20Project-blue" alt="Project status" />
</p>

---

## 💡 What is Dockit?

Managing a purchase doesn't end at checkout. Receipts get misplaced, return windows expire, warranties are forgotten, bills pile up, and monthly budgets become difficult to track.

**Dockit brings these everyday tasks together in one intelligent workspace.**

From scanning a receipt and tracking a product's return deadline to planning monthly finances and monitoring bills, Dockit helps users stay organised throughout the entire purchase and personal-finance journey.

Instead of juggling multiple apps, documents and reminders, users can manage their purchases and financial commitments from one place.

## ✨ What can you do with Dockit?

### 🧾 1. AI-powered receipt scanning

Turn receipts into organised digital purchase records.

- Upload a receipt image or PDF for AI-assisted data extraction.
- Extract available purchase, seller, product, pricing, tax and date information.
- Capture useful product identifiers and warranty or expiry details when present.
- Review extracted information before saving it.
- Keep purchase records organised by category.

### 🔄 2. Purchase and return management

Keep track of purchases beyond the moment you buy them.

- Add and manage purchase records.
- Track return eligibility and return deadlines.
- Record returned purchases.
- Keep purchase details accessible in one place.
- Organise purchases across product categories.

### 🛡️ 3. Warranty and product-date tracking

Don't let important product deadlines slip by.

- Track warranty start and expiry dates.
- Store warranty provider and warranty-type information.
- Keep relevant expiry, best-before and use-by dates.
- View upcoming deadlines through the reminder system.

### 🔔 4. Smart in-app reminders

Stay informed about important dates.

- Upcoming return deadlines.
- Warranty expiry dates.
- Product expiry and use-by dates.
- Financial payment due dates.
- A central reminders view and dashboard deadline overview.

### 💰 5. Financial Hub

Dockit's financial workspace connects planned budgets with recorded spending.

**Income planning**
- Add multiple income sources.
- Support different income frequencies.
- Estimate monthly income from recurring sources.
- Include optional variable-income estimates.

**Budget planning**
- Create monthly financial plans.
- Allocate money using fixed amounts or percentages.
- Organise allocations across essential spending, housing, transport, savings, investments, obligations and discretionary expenses.
- Keep previous monthly plans available for historical reviews.

**Bills and financial obligations**
- Record bills, utilities, rent, loans, EMIs, insurance, investments, subscriptions and tax payments.
- Add payment amounts, due dates and other relevant details.
- Record full or partial payments.
- Keep track of outstanding amounts and upcoming deadlines.

**Live financial reviews**

Dockit provides five ways to understand financial activity:

| Review | What it covers |
|---|---|
| Live review | Updates as purchases and payments are recorded |
| Monthly | One calendar month |
| Quarterly | Three-month financial activity |
| Half-yearly | January–June or July–December |
| Annual | Full calendar-year overview |

### 🌍 6. Multi-currency support

Choose from ten supported currencies:

`USD` · `EUR` · `GBP` · `INR` · `JPY` · `CNY` · `CAD` · `AUD` · `CHF` · `SGD`

*Note: Currency selection controls formatting and the currency used for new entries. Dockit does not currently perform live foreign-exchange conversion between currencies.*

---

## 🔁 How Dockit works

Dockit connects the purchase lifecycle with everyday financial planning.

```mermaid
flowchart TD
    A([Start with Dockit]) --> B[Sign in securely]
    B --> C[Dashboard]
    C --> D[Add or scan a purchase]
    D --> E[Review and save purchase details]
    E --> F[Track returns and warranties]
    F --> G[Receive in-app deadline reminders]
    C --> H[Open Financial Hub]
    H --> I[Plan income and monthly budget]
    I --> J[Record purchases, bills and payments]
    J --> K[Live financial review]
    K --> L[Monthly, quarterly, half-yearly and annual reviews]
```

## 🧩 System architecture

```mermaid
flowchart TB
    U[User] --> UI[React + Vite Frontend]
    UI --> AUTH[Firebase Authentication]
    UI --> DB[(Cloud Firestore)]
    UI --> API[Express API Server]
    API --> AI[Google Gemini API]
    AI --> API
    API --> UI
    DB --> UI
```

**How the components work together:**

- **React + Vite:** User interface and application experience.
- **Firebase Authentication:** Email/password and Google sign-in.
- **Cloud Firestore:** User-specific purchase, profile and financial records.
- **Express:** Backend API for receipt processing.
- **Google Gemini:** AI-assisted receipt information extraction.
- **Lucide React:** Interface icons.

## 🛠️ Technology stack

| Layer | Technologies |
|---|---|
| Frontend | React, Vite, JavaScript, CSS |
| Backend | Node.js, Express |
| Authentication | Firebase Authentication |
| Database | Cloud Firestore |
| AI integration | Google Gemini API |
| File processing | Multer |
| Icons | Lucide React |

## 🚀 Getting started

### Prerequisites

- Node.js 20 or newer
- npm
- A Firebase project
- A Google Gemini API key

### 1. Clone the repository

```bash
git clone https://github.com/YOUR-USERNAME/dockit.git
cd dockit
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the project root using `.env.example` as a reference.

Add your Gemini API key and Firebase web-app configuration:

```env
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-3.5-flash-lite
PORT=3001

VITE_FIREBASE_API_KEY=your_firebase_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_storage_bucket
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

**Never commit your actual `.env` file or Gemini API key.**

### 4. Configure Firebase

1. Create a Firebase project.
2. Enable Email/Password and Google authentication.
3. Create a Cloud Firestore database.
4. Publish the security rules provided in `firestore.rules`.
5. Add your deployment domain to Firebase Authentication's authorised domains when deploying.

See [README-FIREBASE-SETUP.md](./README-FIREBASE-SETUP.md) for detailed instructions.

### 5. Start the application

```bash
npm run dev
```

This starts the Vite frontend and Express API server.

Open the local URL printed in your terminal.

For receipt scanning setup and backend configuration, see [README-API-SETUP.md](./README-API-SETUP.md).

---

## 🔐 Security and data handling

- Firebase Authentication identifies signed-in users.
- Firestore rules restrict user records to their respective authenticated accounts.
- Gemini API credentials remain on the backend and must be configured as server-side environment secrets.
- Private environment files are excluded through `.gitignore`.

**Important:** For production deployment, host the Express API separately or configure an appropriate backend route/rewrite. The local Vite development proxy alone is not a production API deployment.

## 🗺️ What's next?

Dockit is being developed as an integrated purchase-management and personal-finance platform. Future improvements can build on its existing foundation to make purchase records, financial planning and everyday reminders even more connected.

## 🤝 Contributing

Suggestions, feedback and improvements are welcome. If you find an issue or have an idea, open a GitHub issue or submit a pull request.

## 📌 Project information

**Dockit** — A purchase protection and personal-finance management platform built for [Hackathon Name].

---

<p align="center">
  <strong>Buy smarter. Stay organised. Stay in control.</strong>
  <br/>
  Made with ❤️ by the Dockit team.
</p>
