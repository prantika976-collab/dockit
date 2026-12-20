# Dockit

Dockit is a React + Vite purchase-protection workspace using Firebase Authentication, Cloud Firestore and the existing Gemini receipt-extraction backend.

Dockit helps users manage purchases, returns, warranties, budgets, bills and financial commitments in one workspace.\n\nThe interface supports USD, EUR, GBP, INR, JPY, CNY, CAD, AUD, CHF and SGD as selectable currencies. Currency selection changes the currency formatting and the currency used for new entries; it does not perform live foreign-exchange conversion of previously entered amounts.\n\n## Setup

Follow [README-FIREBASE-SETUP.md](./README-FIREBASE-SETUP.md) for Firebase configuration, environment variables and Firestore security rules. Keep your existing Gemini API setup from [README-API-SETUP.md](./README-API-SETUP.md). The ZIP includes `.env.example`, not your private `.env` file or API keys; preserve your existing local `.env` when replacing project files.

## Financial Hub

The Financial Hub includes monthly income and budget planning, a live purchase/payment activity review, manual expense entry, bill/investment/insurance/tax/loan reminders with payment and partial-payment tracking, and four live financial review periods: monthly, quarterly, half-yearly (mid-year) and annual. Financial payment due dates also appear in the main Reminders page and dashboard upcoming-deadlines list.

Publish the updated `firestore.rules` file to allow the `monthlyPlans`, `monthlyExpenses` and `financialObligations` subcollections under each user's account.

For ready-to-enter demo values and a walkthrough of what to test, see [FINANCIAL-HUB-TEST-GUIDE.md](./FINANCIAL-HUB-TEST-GUIDE.md).
