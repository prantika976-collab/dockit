# Dockit — Firebase Authentication & Cloud Database Setup

This version uses Firebase Authentication and Cloud Firestore. Gemini receipt extraction remains on the existing Express backend.

## 1. Create or select a Firebase project

1. Open https://console.firebase.google.com/ and create a project (or select your existing project).
2. In Project settings → General → Your apps, add a **Web app**.
3. Register the app and copy its Firebase configuration values.
4. Add the values to the project-root `.env` file using the `VITE_FIREBASE_...` names shown in `.env.example`.

## 2. Enable sign-in methods

In Firebase Console → Build → Authentication → Get started → Sign-in method:

- Enable **Email/Password**.
- Enable **Google** and select the project support email.

For local testing, Firebase normally authorizes `localhost`. For deployment, add your exact website domain under Authentication → Settings → Authorized domains.

## 3. Create Firestore

1. Open Build → Firestore Database → Create database.
2. Choose a region close to your users (for example, `asia-south1` if available and appropriate).
3. Create the database.
4. Open the **Rules** tab and publish the contents of `firestore.rules` from this project.

The rules ensure a signed-in user can read or change only `/users/{their-own-uid}/...` records, including purchases, monthly plans, manual monthly expenses and financial payment reminders. If you already deployed older rules for authentication and purchases, publish the updated `firestore.rules` from this version again so the Financial Hub collections are permitted. Do not replace these rules with public read/write rules.

## 4. Configure environment variables

Create `.env` in the project root. Keep your existing Gemini values and add the Firebase values. Example:

```env
GEMINI_API_KEY=your_existing_gemini_key
GEMINI_MODEL=gemini-3.5-flash-lite
PORT=3001
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=your-project-id.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project-id.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
```

Firebase web configuration is designed to be used in browser apps; the security boundary is Firebase Authentication plus Firestore Security Rules. Never put the Gemini API key in a `VITE_` variable.

## 5. Install and run

```bash
npm install
npm run dev
```

The app supports Google sign-in and email/password sign-up/login. A user profile stores display name, email and optional phone number. Phone number is profile/contact information only in this version; SMS/OTP sign-in is not enabled.

Purchases are stored at `users/{uid}/purchases/{purchaseId}` in Firestore. Monthly plans are stored at `users/{uid}/monthlyPlans/{YYYY-MM}` and manual bills/expenses at `users/{uid}/monthlyExpenses/{expenseId}`, and bill / investment / insurance / loan reminders at `users/{uid}/financialObligations/{obligationId}`. The Financial Hub derives actual purchase spending from the existing purchase records and keeps prior month plans and expense records for historical review. Profile details are stored at `users/{uid}`. A signed-in account loads only its own purchases. When an account is first created on a browser that still has the old `returnradar-purchases` localStorage data, the app migrates those records to that account's Firestore collection once and removes the legacy local copy after migration.

## 6. Deployment notes

- Add all `VITE_FIREBASE_...` variables to the frontend hosting provider's build environment.
- Keep `GEMINI_API_KEY` only in the backend service's secret/environment settings.
- Add the deployed website hostname to Firebase Authentication → Settings → Authorized domains.
- Deploy the Express API separately or configure the hosting platform's `/api` rewrite to the backend.
- Publish `firestore.rules` to the Firebase project before allowing users to create accounts.

## Phone OTP

Phone OTP is not enabled in this release. It requires enabling the Phone provider, configuring reCAPTCHA, authorized domains, SMS region policy and (depending on usage/region) billing/SMS quotas. The current email/password and Google options avoid that additional setup.

## Financial Hub

The Financial Hub adds detailed income-source estimates (salary, business, rental, pension, interest, dividends and other income), monthly-normalized frequency options, optional variable-income estimates, and detailed optional budget lines. Percentage allocations are calculated against total estimated monthly income, including entered variable-income estimates. Purchases ask users to select a spending purpose and budget allocation. Manual bills and obligations can be recorded separately. Bill, investment, insurance, tax and loan reminders support due dates, penalties, payment tracking, partial payments, and optional policy / loan details. Recording a payment adds it to the expense ledger. The app also provides a live activity review plus monthly, quarterly, half-yearly and annual live review summaries. Payment due dates appear in the app's Reminders view; push, SMS and email notifications are not enabled. Previous month plans remain saved; a positive unspent balance is identified for savings rather than carried into the next month's category budgets. The app provides estimates from records entered by the user; it does not connect to bank accounts or verify balances.


## Currency selection

Dockit offers USD, EUR, GBP, INR, JPY, CNY, CAD, AUD, CHF and SGD. The currency selector controls the currency used for new purchase entries and the Financial Hub's amount formatting. This release does not fetch live foreign-exchange rates or convert existing numeric records; choose the intended currency before entering financial data. Existing purchase records retain their individually saved currency code.
