# Dockit

<p align="center">
  <img src="./public/favicon.svg" alt="Dockit logo" width="76"/>
</p>

<h3 align="center">Your purchases. Your money. Your peace of mind.</h3>

<p align="center">
  <strong>Buy smarter. Stay organised. Stay in control.</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black" alt="React"/>
  <img src="https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white" alt="Vite"/>
  <img src="https://img.shields.io/badge/Firebase-Authentication%20%26%20Firestore-FFCA28?logo=firebase&logoColor=black" alt="Firebase"/>
  <img src="https://img.shields.io/badge/Google%20Gemini-AI%20Integration-4285F4?logo=googlegemini&logoColor=white" alt="Gemini"/>
  <img src="https://img.shields.io/badge/Node.js-Backend-339933?logo=nodedotjs&logoColor=white" alt="Node.js"/>
  <img src="https://img.shields.io/badge/Express-API-000000?logo=express&logoColor=white" alt="Express"/>
</p>

---

**Dockit** is an all-in-one personal finance and purchase management platform that connects financial planning, everyday spending, purchase records and purchase protection in one organised workspace.

Managing money involves more than recording transactions. It starts with understanding income and planning expenses, continues with making purchases and managing financial responsibilities, and requires keeping important product information accessible. Eventually, all of this needs to come together to provide a clearer picture of financial progress.

Dockit brings these stages together — so users can plan ahead, manage what they buy, protect their purchases and stay informed about their money.

## The Dockit Experience

```mermaid
flowchart LR
    A["PLAN<br/>Financial Hub"] --> B["MANAGE<br/>Purchases & Expenses"]
    B --> C["PROTECT<br/>Returns & Warranties"]
    C --> D["REVIEW<br/>Financial Reviews"]
    D -.-> A
```

## 01. Financial Hub — Give Every Rupee a Plan

Good financial management begins before money is spent.

The Financial Hub is Dockit's central financial planning and tracking workspace. It brings together income sources, budget allocations, everyday expenses, savings, investments and financial obligations to help users build a more complete monthly financial picture.

### Understand your income

Bring different sources of income into one place instead of planning around just a single salary figure.

Users can record and organise:

- Salary and business or professional income
- Freelance and consulting earnings
- Rental income
- Pension
- Commission and incentives
- Interest and dividend income
- Estimated investment gains
- Other income sources

Different payment frequencies are supported, with income normalised into monthly estimates to make budgeting more consistent. Variable income can also be identified separately.

### Build a detailed monthly budget

Use the recorded income information as the starting point for a monthly financial plan.

Dockit lets users allocate their income across spending categories using fixed amounts or percentage-based allocations.

The budget is organised around six broad areas:

| Budget category | Examples of allocations |
|---|---|
| **Food & Essential Utilities** | Groceries, household supplies, drinking water, electricity, water bills, cooking gas and domestic help |
| **Housing & Fixed Bills** | Rent, mortgage, internet, telephone bills, subscriptions and maintenance charges |
| **Transport & Lifestyle** | Public transport, fuel, vehicle maintenance, cafés, entertainment, travel and personal care |
| **Savings & Investments** | Emergency funds, general savings, retirement savings, mutual funds, SIPs, stocks, bonds and deposits |
| **Financial Obligations** | Loan repayments, EMIs, credit cards, insurance premiums, taxes and education fees |
| **Discretionary & Unplanned Spending** | Clothing, accessories, electronics, personal purchases, hobbies, gifts and impulse purchases |

Users can also add custom allocations, allowing the budget to reflect their own financial priorities.

### Manage financial obligations

Financial planning also means accounting for the commitments that need to be paid, maintained or fulfilled.

Dockit provides a dedicated way to record and manage:

- **Household commitments:** rent, utilities and other bills.
- **Loans and debt:** loan repayments, EMIs and credit card obligations.
- **Insurance:** insurance premiums and related payments.
- **Investments:** SIPs and other investment contributions.
- **Government and education payments:** taxes, tax provisions and education fees.
- **Subscriptions and other payments:** recurring services and additional financial commitments.

Relevant details can be recorded alongside an obligation, including provider information, reference details, amount, due date, frequency and other applicable information.

Users can record full or partial payments. Paid amounts and outstanding balances are updated as payments are recorded.

### Track actual spending against the plan

A budget becomes more useful when planned allocations can be compared with real financial activity.

Dockit brings together purchase records and manually entered expenses to calculate recorded outflow and show how spending relates to the monthly plan.

Users can keep an eye on:

- Estimated monthly income
- Planned budget allocations
- Recorded purchases and expenses
- Discretionary purchases
- Savings allocations
- Potential remaining balance

The remaining balance is an estimate based on recorded application data, not a verified bank balance.

<details>
<summary><strong>Financial Hub — Planning structure</strong></summary>

```mermaid
flowchart TD
    A["Income Sources"] --> B["Monthly Income Estimate"]
    B --> C["Monthly Budget Plan"]

    C --> D["Essentials"]
    C --> E["Housing & Fixed Bills"]
    C --> F["Transport & Lifestyle"]
    C --> G["Savings & Investments"]
    C --> H["Financial Obligations"]
    C --> I["Discretionary Spending"]

    D --> J["Record Actual Expenses"]
    E --> J
    F --> J
    G --> J
    H --> J
    I --> J

    J --> K["Compare Planned and Actual Activity"]
```

</details>

---

## 02. Purchase Management — Everything You Buy, in One Place

Once a financial plan is in place, everyday purchases become part of the bigger picture.

Dockit provides a centralised purchase workspace where users can record, organise, search and revisit purchase information without depending on scattered receipts or disconnected records.

### AI-assisted receipt scanning

Manually entering every purchase detail can be tedious, particularly when receipts contain multiple products and several different pieces of information.

Dockit integrates the Google Gemini API to process uploaded receipt images and PDF documents and extract available information.

Depending on the receipt, the extraction can identify:

- Product and item names
- Product category and type
- Seller, merchant and selling platform
- Brand, manufacturer, publisher and distributor details
- Quantity and unit information
- Unit price, subtotal, discount, tax and total price
- Payment method
- Purchase and delivery dates
- Order ID and invoice number
- Additional information available on the receipt

Extracted information can also include relevant product dates, return details and warranty information.

### Organised purchase records

Purchases can also be added manually, giving users control over information that may not appear on a receipt.

Each record can contain product and purchase details, spending purpose, budget allocation, payment information, product condition, warranty details and additional notes.

Purchases can be categorised as:

- Essential
- Planned
- Discretionary or unplanned

They can also be associated with the relevant budget category, connecting purchase management with the Financial Hub.

This makes Dockit more than a place to store receipts: purchases become part of the user's wider financial records.

### Receipt processing workflow

```mermaid
flowchart TD
    A["Upload Receipt<br/>Image or PDF"] --> B["Dockit Express Backend"]
    B --> C["Google Gemini API"]
    C --> D["Extract Available Information"]
    D --> E["Structured Purchase Details"]
    E --> F["Review and Save Purchase"]
    F --> G["Purchase Record"]
```

---

## 03. Purchase Protection — Don't Lose Track of What Matters

A purchase can come with important dates and responsibilities long after the payment has been made.

Return windows can expire, warranties can approach their end dates, and products may have expiry or use-by information worth keeping track of.

Dockit keeps these details associated with purchase records.

### Return management

Record return periods and return deadlines for purchases.

Dockit helps users identify upcoming return deadlines so they can review eligible purchases before the applicable return window closes.

### Warranty management

Keep warranty information alongside the corresponding product record, including:

- Warranty start date
- Warranty expiry date
- Warranty duration
- Warranty provider
- Warranty type, such as manufacturer or extended warranty

This makes it easier to revisit warranty information without searching through separate documents.

### Product date management

Record important dates associated with products, including:

- Packaging date
- Manufacture date
- Expiry date
- Best-before date
- Use-by date

### Reminders in one place

Dockit's reminder experience brings relevant upcoming dates together, covering:

- Return deadlines
- Warranty expiry dates
- Product expiry and related dates
- Bills and financial payment due dates

Users can review upcoming deadlines and identify items requiring attention.

---

## 04. Financial Reviews — See How Everything Adds Up

Planning and recording financial activity are only part of the process. Understanding how that activity changes over time is what makes the information more useful.

Dockit's Financial Reviews connect recorded income, purchases, expenses, budget plans and financial activity to provide an overview across different reporting periods.

### Live financial updates

As relevant purchases, expenses and obligation payments are recorded, the financial overview updates to reflect the latest application data.

This connects everyday activity with the monthly financial picture.

### Review different periods

Dockit supports four review periods:

| Period | Purpose |
|---|---|
| **Monthly** | Examine financial activity and spending within an individual month |
| **Quarterly** | Understand activity across three months |
| **Half-yearly** | Review financial activity across six months |
| **Annual** | Look at the broader financial picture across the year |

Previous monthly plans and expenses are retained for historical review.

Any surplus from a previous month is assigned to savings rather than automatically being rolled into the next month's category budgets.

### From daily activity to a bigger picture

```mermaid
flowchart TD
    A["Recorded Financial Activity"] --> B["Income"]
    A --> C["Purchases"]
    A --> D["Manual Expenses"]
    A --> E["Obligation Payments"]

    B --> F["Financial Review"]
    C --> F
    D --> F
    E --> F

    F --> G["Monthly Review"]
    F --> H["Quarterly Review"]
    F --> I["Half-Yearly Review"]
    F --> J["Annual Review"]
```

---

## Technology & Architecture

Dockit combines a modern web frontend, Firebase services and an Express backend with Google's Gemini API.

### Technology stack

| Component | Technology |
|---|---|
| Frontend | React |
| Build tool | Vite |
| Styling | CSS |
| Backend | Node.js, Express |
| Authentication | Firebase Authentication |
| Database | Cloud Firestore |
| AI-powered receipt extraction | Google Gemini API |
| File handling | Multer |
| Icons | Lucide React |

### Application architecture

```mermaid
flowchart TB
    USER["User"] --> APP["Dockit Web Application<br/>React + Vite"]

    APP --> AUTH["Firebase Authentication"]
    APP --> DB["Cloud Firestore"]
    APP --> SERVER["Express API"]

    SERVER --> GEMINI["Google Gemini API"]
    GEMINI --> SERVER

    SERVER --> APP

    AUTH --> IDENTITY["User Authentication"]
    DB --> RECORDS["User-specific Data<br/>Purchases, Plans, Expenses<br/>and Financial Obligations"]
```

### Data and security

- Firebase Authentication handles user sign-in.
- Cloud Firestore stores application data.
- Firestore security rules are structured around user-specific access.
- The Gemini API key is configured on the backend rather than exposed as a frontend environment variable.

Deploy the provided Firestore security rules to the Firebase project before using the application in production.

---

## Getting Started

### Prerequisites

- Node.js and npm
- A Firebase project
- A Google Gemini API key

### 1. Clone the repository

```bash
git clone https://github.com/prantika976-collab/dockit.git
cd dockit
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the project root using `.env.example` as a reference.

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

**Never commit your actual `.env` file or expose your Gemini API key.**

### 4. Configure Firebase

Set up Firebase Authentication and enable the sign-in methods used by the application.

Configure Cloud Firestore and deploy the repository's `firestore.rules` file.

See [README-FIREBASE-SETUP.md](./README-FIREBASE-SETUP.md) for detailed instructions.

### 5. Configure the Gemini API

Follow [README-API-SETUP.md](./README-API-SETUP.md) to configure the receipt-extraction backend.

### 6. Run the application

```bash
npm run dev
```

This starts the frontend and backend development processes.

---

## Current Scope

Dockit is an actively developed application. Its current implementation has the following limitations:

- Reminders are available in-app; push notifications, SMS and email delivery are not currently implemented.
- Currency selection supports multiple currencies, but live foreign-exchange conversion is not implemented. Existing records retain their saved currency.
- Financial obligations support full and partial payment recording, but recurring obligations are not automatically generated as new transactions.
- Dockit does not currently connect to bank accounts or provide verified live bank balances.
- Financial summaries are based on recorded application data and should not be treated as independent financial statements.
- Investment forecasting and loan amortisation calculations are not currently implemented.

---

## Future Possibilities

Dockit can be extended with additional capabilities, including:

- More advanced financial insights and spending analytics
- Expanded reminder and notification options
- More detailed financial planning and reporting tools
- Additional purchase and product information management
- Expanded integrations with financial services

---

## About the Project

**Dockit** is an individual project by **Prantika Biswas**.

It is built around a simple idea: financial organisation should not stop at budgeting, and purchase management should not stop at saving receipts. Both are part of the same everyday financial experience.

**Dockit — Your purchases. Your money. Your peace of mind.**

*Buy smarter. Stay organised. Stay in control.*
