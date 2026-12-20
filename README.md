# Dockit

<p align="center">
  <img src="src/assets/hero.png" alt="Dockit visual" width="180" />
</p>

<h3 align="center">Your purchases. Your money. Your peace of mind.</h3>

<p align="center">
  A smarter way to manage purchases, protect what you buy, and stay in control of your finances.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React" />
  <img src="https://img.shields.io/badge/Vite-8-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite" />
  <img src="https://img.shields.io/badge/Firebase-Authentication%20%26%20Firestore-FFCA28?style=for-the-badge&logo=firebase&logoColor=black" alt="Firebase" />
  <img src="https://img.shields.io/badge/Google%20Gemini-AI%20Powered-4285F4?style=for-the-badge&logo=googlegemini&logoColor=white" alt="Google Gemini" />
  <img src="https://img.shields.io/badge/Node.js-Backend-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" alt="Node.js" />
</p>

---

## The idea behind Dockit

Think about the last time you bought something.

The receipt might be tucked away in a bag, the return deadline could be forgotten, and the warranty information might be somewhere in an email you cannot find. Meanwhile, everyday expenses, upcoming bills, budgets and financial commitments are tracked in completely different places.

Keeping track of purchases and managing money should not require juggling multiple apps, documents and reminders.

**Dockit brings these everyday responsibilities together in one organised workspace.**

It combines AI-assisted receipt scanning, purchase management, return and warranty tracking, reminders, expense tracking, budgeting and financial reviews—helping users make more informed decisions and stay on top of the things that matter.

## What Dockit brings together

| | Feature | What it does |
|---|---|---|
| 🧾 | AI Receipt Scanner | Extracts useful purchase information from uploaded receipts using Google Gemini. |
| 🛍️ | Purchase Management | Keeps purchase records and important product information organised. |
| ↩️ | Return Tracking | Helps users monitor return windows and deadlines. |
| 🛡️ | Warranty Tracking | Keeps warranty and product-date information accessible. |
| 🔔 | Smart Reminders | Brings upcoming return, warranty, expiry and financial deadlines into one place. |
| 💰 | Financial Hub | Combines income planning, budgets, expenses and financial obligations. |
| 📊 | Financial Reviews | Provides live monthly, quarterly, half-yearly and annual financial summaries. |
| 🌍 | Multi-Currency Support | Supports ten selectable currencies for displaying and recording amounts. |

---

## 1. AI-powered receipt scanning

Receipts contain valuable information, but manually entering every detail can be tedious.

Dockit uses Google's Gemini API to assist with receipt extraction. Users can upload a receipt and let the AI identify relevant purchase information, reducing the need to enter every field manually.

Depending on the information available on the receipt, extracted details can include:

- Product name and description
- Seller or merchant
- Brand or manufacturer
- Purchase price and pricing details
- Taxes
- Purchase date
- Product identifiers
- Return information
- Warranty information
- Expiry, best-before or use-by dates
- Additional relevant details

### How receipt scanning works

```mermaid
flowchart TD
    A([User uploads a receipt]) --> B[React application]
    B --> C[Express API]
    C --> D[Google Gemini API]
    D --> E[Receipt information extraction]
    E --> F[Structured purchase details]
    F --> G[User reviews extracted information]
    G --> H[Purchase record is saved]
    H --> I[(Cloud Firestore)]
```

The AI-assisted workflow helps turn an otherwise unorganised receipt into useful, structured purchase information.

## 2. One place for every purchase

Dockit is designed to make purchase information easier to find and manage.

Instead of relying on paper receipts or scattered digital records, users can maintain organised purchase entries and refer back to important product details when needed.

Purchase management includes:

- Product and seller information
- Purchase dates and pricing
- Brand and product details
- Receipt-related information
- Return and warranty details
- Relevant product dates

The aim is simple: make important purchase information accessible when users actually need it.

## 3. Return management

A return window can be easy to miss, especially when purchases happen across different stores and platforms.

Dockit helps users keep track of return deadlines and identify purchases that may require attention.

The return-management workflow:

```mermaid
flowchart TD
    A[Purchase added] --> B[Return information recorded]
    B --> C[Return deadline tracked]
    C --> D{Deadline approaching?}
    D -->|Yes| E[In-app reminder]
    D -->|No| F[Continue monitoring]
    E --> G[User reviews return options]
    F --> C
```

This helps users stay aware of return periods instead of discovering an expired return window too late.

## 4. Warranty and product-date tracking

Receipts and product documents often contain information that becomes important long after the purchase.

Dockit keeps relevant warranty and product-date details associated with purchase records.

Users can track:

- Warranty information and deadlines
- Expiry dates
- Best-before dates
- Use-by dates
- Other relevant product dates

This makes it easier to revisit important information without searching through old receipts.

## 5. Reminders that keep things on track

Dockit brings important deadlines into a central reminders experience.

The reminders system can help users keep an eye on:

- Upcoming return deadlines
- Warranty-related dates
- Product expiry dates
- Financial obligation due dates
- Other tracked deadlines

The goal is to reduce the mental effort of remembering every small but important date.

> **Reminder scope:** Notifications are currently displayed within the application. Push notifications, SMS and email reminders are not currently implemented.

---

## 6. The Financial Hub

Managing purchases is only one part of personal finance.

Dockit's Financial Hub extends the experience beyond purchase records, bringing income, spending, budgets and financial commitments into one workspace.

### Income planning

Users can organise different income sources and their payment frequencies.

The Financial Hub supports monthly-normalised income estimates, helping users understand their expected monthly income even when income is received at different intervals. Variable income can also be accounted for.

### Monthly budget planning

Users can create a monthly budget and organise allocations using either fixed amounts or percentages.

This provides a structured way to plan how available income should be distributed across spending purposes.

### Expense tracking

The Financial Hub brings together purchase-related spending and manually entered expenses.

Users can associate purchases with spending purposes and budget allocations, helping them understand where their money is going.

### Financial obligations

Dockit also supports tracking different types of financial commitments, including:

- Rent and utilities
- Loans and EMIs
- Credit card payments
- Insurance
- Investments and SIPs
- Taxes
- Subscriptions
- Education fees
- Other financial obligations

Users can record full or partial payments and track outstanding amounts.

### How the Financial Hub connects everything

```mermaid
flowchart TD
    A([Financial Hub]) --> B[Income Planning]
    A --> C[Monthly Budget Planning]
    A --> D[Expense Tracking]
    A --> E[Financial Obligations]

    B --> F[Available Income]
    C --> G[Budget Allocations]
    D --> H[Recorded Spending]
    E --> I[Payments and Outstanding Amounts]

    F --> J[Financial Review]
    G --> J
    H --> J
    I --> J

    J --> K[Monthly Review]
    J --> L[Quarterly Review]
    J --> M[Half-Yearly Review]
    J --> N[Annual Review]
```

The different parts of the Financial Hub are connected so that recorded purchases and payments can contribute to a more complete financial picture.

## 7. Live Financial Reviews

Planning is useful, but reviewing what actually happened is just as important.

Dockit provides financial reviews across four time periods:

| Review period | Purpose |
|---|---|
| Monthly | Review income, budgets, spending and obligations for a month. |
| Quarterly | Understand financial activity across three months. |
| Half-yearly | Review activity across a six-month period. |
| Annual | Look at the broader financial picture over a year. |

These reviews update as relevant purchases, expenses and payments are recorded.

Previous months are retained for reference. Surplus from a previous period is treated as savings rather than automatically being rolled into the next month's category budgets.

The intention is to make financial reviews more useful than a simple list of transactions.

---

## 8. Multi-currency support

Dockit supports ten selectable currencies:

<p align="center">
  <img src="https://img.shields.io/badge/USD-US%20Dollar-2E8B57?style=flat-square" alt="USD" />
  <img src="https://img.shields.io/badge/EUR-Euro-4169E1?style=flat-square" alt="EUR" />
  <img src="https://img.shields.io/badge/GBP-British%20Pound-6A5ACD?style=flat-square" alt="GBP" />
  <img src="https://img.shields.io/badge/INR-Indian%20Rupee-FF9933?style=flat-square" alt="INR" />
  <img src="https://img.shields.io/badge/JPY-Japanese%20Yen-BC002D?style=flat-square" alt="JPY" />
  <img src="https://img.shields.io/badge/CNY-Chinese%20Yuan-DE2910?style=flat-square" alt="CNY" />
  <img src="https://img.shields.io/badge/CAD-Canadian%20Dollar-D80621?style=flat-square" alt="CAD" />
  <img src="https://img.shields.io/badge/AUD-Australian%20Dollar-00843D?style=flat-square" alt="AUD" />
  <img src="https://img.shields.io/badge/CHF-Swiss%20Franc-FF0000?style=flat-square" alt="CHF" />
  <img src="https://img.shields.io/badge/SGD-Singapore%20Dollar-EF3340?style=flat-square" alt="SGD" />
</p>

The selected currency affects how amounts are displayed and the currency used for new entries.

**A note on currency handling:** Dockit does not currently perform live foreign-exchange conversion. Existing purchase records retain their saved currency.

---

## How Dockit works

Dockit brings together a frontend application, authentication and database services, and an AI-powered receipt extraction backend.

### Application architecture

```mermaid
flowchart TB
    U([User])

    subgraph FRONTEND["Frontend — React + Vite"]
        UI[Dockit Interface]
        PM[Purchase Management]
        FH[Financial Hub]
        RM[Reminders]
        RS[Receipt Scanning Interface]
    end

    subgraph FIREBASE["Firebase Services"]
        AUTH[Firebase Authentication]
        DB[(Cloud Firestore)]
    end

    subgraph BACKEND["Backend — Node.js + Express"]
        API[Receipt Extraction API]
        GEM[Google Gemini API]
    end

    U --> UI
    UI --> PM
    UI --> FH
    UI --> RM
    UI --> RS

    UI <--> AUTH
    PM <--> DB
    FH <--> DB
    RM <--> DB

    RS --> API
    API --> GEM
    GEM --> API
    API --> RS
```

### Technology stack

| Technology | Role in Dockit |
|---|---|
| React | Component-based frontend application |
| Vite | Development server and build tooling |
| CSS | Application styling and interface design |
| Node.js | Backend runtime |
| Express | Receipt extraction API |
| Firebase Authentication | User authentication |
| Cloud Firestore | User-specific application data |
| Google Gemini API | AI-assisted receipt information extraction |
| Lucide React | Interface icons |

---

## Security and data handling

Dockit uses Firebase Authentication and Cloud Firestore to manage user accounts and application data.

The Firestore security rules are designed around user ownership: authenticated users can access their own user records and the associated purchase and financial data.

The Gemini API key is used by the backend and should be kept server-side rather than exposed through frontend environment variables.

For local setup, use the provided environment template and configure your own Firebase project and Gemini API credentials.

---

## Getting started

### Prerequisites

Before running Dockit locally, make sure you have:

- Node.js and npm installed
- A Firebase project
- Firebase Authentication configured
- Cloud Firestore enabled
- A Google Gemini API key

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/dockit.git
cd dockit
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the project root using `.env.example` as your reference.

Add your Firebase web application configuration and Gemini API key.

Keep the Gemini API key server-side. Do not commit your private `.env` file.

### 4. Configure Firebase

Follow the instructions in:

- [Firebase Setup Guide](./README-FIREBASE-SETUP.md)

Make sure the Firestore security rules in `firestore.rules` are published to your Firebase project.

### 5. Configure the Gemini API

Follow:

- [API Setup Guide](./README-API-SETUP.md)

### 6. Start the application

```bash
npm run dev
```

This starts the frontend and backend development processes.

To create a production frontend build:

```bash
npm run build
```

---

## Project structure

```text
dockit/
│
├── public/
│   └── favicon.svg
│
├── src/
│   ├── assets/
│   │   └── hero.png
│   │
│   ├── App.jsx
│   ├── App.css
│   ├── FinancialHub.jsx
│   ├── FinancialHub.css
│   ├── firebase.js
│   ├── index.css
│   └── main.jsx
│
├── .env.example
├── .gitignore
├── eslint.config.js
├── firestore.rules
├── index.html
├── package.json
├── server.js
├── vite.config.js
│
├── README.md
├── README-API-SETUP.md
└── README-FIREBASE-SETUP.md
```

---

## Current scope and limitations

Dockit is an evolving application. The current implementation focuses on bringing purchase protection and personal financial organisation together.

A few boundaries are worth making clear:

- Reminders are currently in-app; push, SMS and email notifications are not implemented.
- The application does not connect directly to bank accounts.
- It does not provide independently verified bank balances.
- Currency selection does not perform live foreign-exchange conversion.
- Financial obligations are tracked manually; recurring obligations are not automatically generated.
- Investment forecasting and loan amortisation calculations are not currently included.

These boundaries help distinguish implemented functionality from possible future enhancements.

## What's next?

There is room to take Dockit further.

Potential directions include:

- More advanced financial insights and spending analytics.
- Additional ways to organise and search purchase records.
- Expanded reminder and notification options.
- More detailed financial planning tools.
- Further improvements to the receipt-scanning experience.
- Additional integrations that make financial organisation easier.

The broader vision is to make Dockit a dependable everyday workspace for both purchase protection and personal finance.

---

## About the project

**Dockit** is an individual project by **Prantika Biswas**.

It is built around a simple idea: the everyday details of what we buy and how we manage our money deserve to be organised, accessible and easier to understand.

<p align="center">
  <strong>Dockit</strong><br/>
  <em>Buy smarter. Stay organised. Stay in control.</em>
</p>
