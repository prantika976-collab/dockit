# Dockit

### Your purchases. Your money. Your peace of mind.

**Buy smarter. Stay organised. Stay in control.**

Dockit is an all-in-one purchase management and personal finance platform that brings financial planning, everyday purchases, purchase protection and financial reviews together in one place.

Managing money is more than keeping track of what has already been spent. It begins with deciding how money should be used, continues with managing everyday expenses and purchases, and involves staying on top of financial responsibilities. It also means understanding how everything adds up over time.

Dockit connects these activities into one organised experience — helping users plan their finances, manage their purchases, keep important information accessible and stay informed about their financial activity.

---

![Dockit](./src/assets/hero.png)

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![Firebase](https://img.shields.io/badge/Firebase-Authentication%20%26%20Firestore-FFCA28?logo=firebase&logoColor=black)
![Google Gemini](https://img.shields.io/badge/Google%20Gemini-AI%20Integration-4285F4?logo=googlegemini&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-Backend-339933?logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-API-000000?logo=express&logoColor=white)

---

## The Idea Behind Dockit

Personal finance and purchase management are closely connected, yet they are often handled through separate tools.

Budgets may be maintained in spreadsheets, expenses in tracking applications, receipts in email inboxes or galleries, and warranty information in paper documents. Bills and other financial commitments require additional tracking and reminders.

This fragmentation makes it harder to maintain a clear picture of one's finances.

Dockit approaches this by connecting the different stages of everyday financial management. Users can start by planning their income and budgets, manage purchases and expenses as they happen, keep track of important purchase-related information, and review their financial activity over time.

## 1. Financial Hub — Plan Your Money

Financial planning is where the Dockit experience begins.

The Financial Hub provides a dedicated space to organise income, create monthly budgets, record expenses and manage financial commitments. It helps users plan how their money should be allocated and keep track of how those plans evolve.

### Income Planning

- Add multiple sources of income.
- Specify income frequencies.
- View monthly-normalised income estimates.
- Account for variable income separately.

### Monthly Budget Planning

Create a monthly budget and allocate money across different spending purposes.

Users can choose between fixed-amount allocations and percentage-based allocations, making it easier to organise planned spending according to their priorities.

### Expense Management

Record expenses manually and organise them according to their spending purpose and budget allocation. Purchases recorded through Dockit can also contribute to the financial activity being reviewed.

### Bills and Financial Obligations

Keep track of financial responsibilities in one place, including:

- Rent and household utilities
- Loans, EMIs and credit card payments
- Insurance payments
- Investments and SIP contributions
- Taxes and subscriptions
- Education fees and other financial obligations

Users can record full or partial payments, monitor outstanding amounts and keep track of due dates.

### Multi-Currency Support

Dockit supports ten selectable currencies:

| Currency | Code |
|---|---|
| US Dollar | USD |
| Euro | EUR |
| British Pound | GBP |
| Indian Rupee | INR |
| Japanese Yen | JPY |
| Chinese Yuan | CNY |
| Canadian Dollar | CAD |
| Australian Dollar | AUD |
| Swiss Franc | CHF |
| Singapore Dollar | SGD |

The selected currency controls how amounts are displayed and the currency used for new entries. Existing records retain their saved currency. Currency selection does not perform live foreign-exchange conversion.

---

## 2. Purchase Management — Keep Everything Organised

With financial plans in place, everyday purchases become another part of the picture.

Receipts, product details, seller information and payment records can quickly become scattered across different stores, platforms and documents. Dockit provides a centralised workspace to manage purchase information, whether users add purchases manually or use AI-assisted receipt scanning.

### AI-Powered Receipt Scanning

Dockit integrates Google's Gemini API to extract relevant information from uploaded receipts.

Users can upload a receipt instead of manually entering every purchase detail. The AI-assisted extraction process identifies available information and returns structured purchase details.

Depending on the information present on the receipt, this can include:

- Product and item names
- Seller and brand/manufacturer information
- Prices, taxes and totals
- Purchase dates
- Product identifiers
- Return and warranty information
- Expiry, best-before and use-by dates
- Additional receipt details

Users can review and manage the extracted information as part of their purchase records.

### Centralised Purchase Records

Keep purchase information organised in one place, making it easier to revisit product details, seller information, prices and other relevant records whenever needed.

---

## 3. Purchase Protection — Stay Ahead of Important Dates

Managing a purchase does not end when the payment is made. Return periods, warranty coverage and product-specific dates can all become important later.

Dockit helps users keep these details accessible and track the dates that may require attention.

### Return Deadline Tracking

Keep track of applicable return periods and deadlines associated with purchases, helping users identify purchases that may need attention before their return windows expire.

### Warranty Tracking

Store warranty-related information alongside purchase records, making it easier to revisit warranty details when a product needs attention.

### Product Date Tracking

Keep track of relevant product dates, including expiry, best-before and use-by information where available.

### In-App Reminders

Dockit brings important dates and upcoming responsibilities into its reminder experience.

Reminders cover relevant purchase and financial events, including:

- Upcoming return deadlines
- Warranty-related dates
- Product expiry dates
- Bills and financial obligations

Reminders are currently available within the application. Push notifications, SMS and email delivery are not implemented.

---

## 4. Financial Reviews — Understand the Bigger Picture

Planning finances and recording transactions are important, but understanding how financial activity adds up over time is equally valuable.

Dockit's Financial Reviews bring together relevant financial information to help users look beyond individual transactions and understand their financial activity across different periods.

### Live Financial Reviews

Financial Reviews update as relevant purchases, expenses and payments are recorded. This allows users to see changes reflected in their financial overview rather than relying entirely on manually prepared summaries.

### Multiple Review Periods

Dockit supports four review periods:

| Review Period | Overview |
|---|---|
| Monthly | Financial activity within an individual month |
| Quarterly | Activity across a three-month period |
| Half-yearly | A broader six-month financial overview |
| Annual | Financial activity across the year |

Previous months are retained for historical review. Surplus from a previous month is treated as savings rather than automatically being carried into the next month's category budgets.

These reviews connect everyday financial activity with a broader understanding of spending, payments and budget performance.

---

## How Dockit Brings Everything Together

The different parts of Dockit are designed to work as a connected experience rather than isolated tools.

### The User Journey

```mermaid
flowchart TD
    A["Financial Planning"] --> B["Income and Budget Setup"]
    B --> C["Expenses and Financial Obligations"]
    C --> D["Everyday Purchase Management"]
    D --> E["Manual Entries and AI Receipt Scanning"]
    E --> F["Organised Purchase Records"]
    F --> G["Purchase Protection"]
    G --> H["Return, Warranty and Product Date Tracking"]
    H --> I["In-App Reminders"]
    I --> J["Financial Reviews"]
    J --> K["Monthly, Quarterly, Half-Yearly and Annual"]
```

### AI Receipt Scanning Workflow

```mermaid
flowchart TD
    A["Upload Receipt"] --> B["Express API Receives File"]
    B --> C["Google Gemini Processes Receipt"]
    C --> D["Extract Available Purchase Information"]
    D --> E["Return Structured Details"]
    E --> F["Review and Manage Purchase Record"]
    F --> G["Track Relevant Purchase Dates"]
```

### Financial Activity Workflow

```mermaid
flowchart TD
    A["Financial Hub"] --> B["Income and Budget Plans"]
    B --> C["Purchases and Manual Expenses"]
    C --> D["Financial Obligations"]
    D --> E["Full or Partial Payment Recording"]
    E --> F["Updated Financial Activity"]
    F --> G["Financial Reviews"]
    G --> H["Monthly"]
    G --> I["Quarterly"]
    G --> J["Half-Yearly"]
    G --> K["Annual"]
```

---

## System Architecture

Dockit uses a React-based frontend, Firebase services for authentication and user data, and an Express backend for AI-assisted receipt extraction.

```mermaid
flowchart TB
    U["User"] --> FE["React + Vite Frontend"]

    FE --> AUTH["Firebase Authentication"]
    FE --> DB["Cloud Firestore"]
    FE --> API["Express Backend"]

    API --> GEM["Google Gemini API"]
    GEM --> API
    API --> FE

    AUTH --> USER["Authenticated User"]
    DB --> DATA["User-Specific Financial and Purchase Data"]
```

### Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, Vite, CSS |
| Backend | Node.js, Express |
| Authentication | Firebase Authentication |
| Database | Cloud Firestore |
| AI Integration | Google Gemini API |
| Receipt Processing | Multer, Gemini API |
| Icons | Lucide React |

---

## Security and Data Handling

Dockit uses Firebase Authentication to identify users and Cloud Firestore to store application data.

The Firestore security rules are designed around user-specific access, allowing authenticated users to access their own records rather than other users' purchase and financial information.

The Gemini API key is intended to remain on the server side and is not included in the frontend configuration.

Firebase security rules should be deployed to the Firebase project before using the application in a production environment.

---

## Getting Started

### Prerequisites

- Node.js and npm
- A Firebase project
- A Google Gemini API key

### 1. Clone the Repository

```bash
git clone https://github.com/prantika976-collab/dockit.git
cd dockit
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env` file in the project root using `.env.example` as a reference.

Add the required Firebase web configuration values and your Gemini API key.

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

**Important:** Never commit your actual `.env` file or expose your Gemini API key. Keep `.env.example` as the public configuration template.

### 4. Configure Firebase

Set up Firebase Authentication and enable the sign-in methods used by the application.

Configure Cloud Firestore and publish the repository's `firestore.rules` file.

For detailed instructions, refer to [README-FIREBASE-SETUP.md](./README-FIREBASE-SETUP.md).

### 5. Configure the Gemini API

Follow [README-API-SETUP.md](./README-API-SETUP.md) to configure the receipt-extraction backend.

### 6. Run Dockit Locally

```bash
npm run dev
```

This starts the frontend and backend development processes.

The application will be available at the local Vite development URL displayed in the terminal.

---

## Current Scope and Limitations

Dockit is an actively developed application. Its current implementation has the following limitations:

- Reminders are available within the application; push notifications, SMS and email reminders are not currently implemented.
- Currency selection supports multiple currencies but does not provide live foreign-exchange conversion.
- Existing purchase records retain their saved currency.
- Financial obligations support payment recording, including partial payments, but are not automatically regenerated as recurring transactions.
- Dockit does not currently connect to bank accounts or provide verified live bank balances.
- Financial Reviews reflect recorded application data; they are not independent financial statements.
- Investment forecasting and loan amortisation calculations are not currently implemented.

---

## Future Possibilities

Dockit provides a foundation that can be extended with additional capabilities, such as:

- More advanced financial insights and spending analytics
- Enhanced reminder and notification options
- Additional financial planning tools
- More detailed purchase and product information management
- Expanded integrations with financial services

---

## About

**Dockit** is an individual project by **Prantika Biswas**.

The goal is to make everyday financial organisation more connected and manageable — from planning how money is used to keeping purchase information organised and understanding financial activity over time.

**Dockit — Your purchases. Your money. Your peace of mind.**

*Buy smarter. Stay organised. Stay in control.*
