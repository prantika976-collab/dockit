# Dockit — Financial Hub test data

Use a test account if possible. The examples below are sample values, not financial advice or a recommendation for how anyone should allocate real income. You can enter these values in the Financial Hub to demonstrate the monthly plan, live ledger, payment reminders, and all four review periods.

## 1. Create a monthly plan

Set the Reporting month to **December 2026**.

### Income sources

| Source / description | Income type | Amount | Frequency | Variable? |
|---|---|---:|---|---|
| Primary salary | Salary | ₹45,000 | Month | No |
| Freelance design work | Freelance / consulting | ₹8,000 | Month | Yes |
| Rental income | Rental income | ₹12,000 | 3 months | No |

The estimated monthly income should be **₹57,000** (₹45,000 salary + ₹8,000 freelance estimate + ₹4,000 monthly equivalent from quarterly rental income).

### Monthly allocations

Enter the following in the corresponding allocation group. All values below use fixed ₹ amounts, except the optional percentage example.

| Group | Allocation item | Amount |
|---|---|---:|
| Food & essential utilities | Groceries & household supplies | ₹7,000 |
| Food & essential utilities | Electricity bill | ₹1,800 |
| Food & essential utilities | Water bill | ₹500 |
| Food & essential utilities | Cooking gas / fuel | ₹900 |
| Housing & fixed bills | Rent / mortgage | ₹12,000 |
| Housing & fixed bills | Internet / broadband | ₹800 |
| Housing & fixed bills | Mobile / telephone bills | ₹500 |
| Housing & fixed bills | Parking fees | ₹600 |
| Transport & lifestyle | Fuel | ₹2,500 |
| Transport & lifestyle | Public transport | ₹1,000 |
| Transport & lifestyle | Eating out / cafés | ₹2,000 |
| Transport & lifestyle | Weekend plans & entertainment | ₹1,500 |
| Savings & investments | Emergency fund | ₹3,000 |
| Savings & investments | Mutual funds / SIPs | ₹4,000 |
| Financial obligations | Insurance premiums | ₹1,800 |
| Financial obligations | Loan repayment | ₹5,000 |
| Financial obligations | Taxes / tax provision | ₹1,000 |
| Discretionary & unplanned spending | Clothing & accessories | ₹1,000 |
| Discretionary & unplanned spending | Books / hobbies | ₹800 |

These sample allocations total **₹47,700**, leaving **₹9,300** of the estimated ₹57,000 income unallocated. To demonstrate percentage budgeting, add a custom allocation such as **Gifts / buffer** under Discretionary & unplanned spending, select `%`, and enter **2**. The app should calculate 2% of ₹57,000 = **₹1,140**. The resulting total allocation should be ₹48,840.

Add a note such as: `December demo plan — keep discretionary spending controlled and build the emergency fund.` Save the plan.

## 2. Add payment reminders

Open **Bills, investments & payment reminders** and add these sample records:

| Name / description | Type | Provider | Amount due | Due date | Penalty | Frequency | Extra fields to try |
|---|---|---|---:|---|---:|---|---|
| December electricity bill | Bill / utility | Electricity provider | ₹1,800 | 2026-12-24 | ₹100 | Monthly | Payment method: UPI |
| Home internet | Bill / utility | Internet provider | ₹800 | 2026-12-27 | ₹50 | Monthly | Reference: Demo broadband |
| Term life insurance premium | Insurance premium | Sample insurer | ₹1,800 | 2026-12-28 | ₹250 | Yearly | Coverage: ₹25,00,000; start: 2026-01-01; maturity: 2046-01-01 |
| Index fund SIP | Investment / SIP | Sample mutual fund | ₹4,000 | 2026-12-25 | ₹0 | Monthly | Expected value: ₹4,800 (illustrative field only) |
| Personal loan EMI | Loan / EMI | Sample bank | ₹5,000 | 2026-12-30 | ₹300 | Monthly | Outstanding: ₹1,20,000; interest: 11.5%; start: 2026-01-01; maturity: 2028-12-01 |
| Quarterly tax provision | Taxation | Tax provision | ₹1,000 | 2026-12-31 | ₹0 | Quarterly | Reference: Demo tax provision |

For the demo, enter a payment amount in the row and press **Record payment**. For example, record ₹1,800 against the electricity bill. It should change to Paid, and the payment should appear in the live ledger and actual spending totals. Try a partial payment on the loan EMI (for example ₹2,000); the row should show ₹2,000 paid and ₹3,000 outstanding.

**Avoid double counting:** if you record a bill through the payment reminder's **Record payment** button, do not also enter the same bill again as a manual expense. Use manual expenses only for expenses you have not already recorded as a reminder payment.

## 3. Add manual expenses

Use **Record bills & manual expenses** for items not entered as payment reminders. Example:

- Description: `Grocery top-up`
- Amount: `650`
- Date: `2026-12-20`
- Budget group: `Food & essential utilities`
- Spending purpose: `Essential`

Add another example:

- Description: `Weekend café`
- Amount: `750`
- Date: `2026-12-20`
- Budget group: `Transport & lifestyle`
- Spending purpose: `Discretionary`

## 4. Add purchases through Dockit

Use **Add purchase** and enter these examples. Select the spending purpose and budget allocation on each purchase form.

| Product name | Category | Store | Price | Purchase date | Spending purpose | Budget allocation |
|---|---|---|---:|---|---|---|
| Wireless mouse | Electronics | Demo Store | ₹1,200 | 2026-12-20 | Planned | Discretionary spending |
| Grocery essentials pack | Food & Groceries | Local Market | ₹950 | 2026-12-20 | Essential | Food & essential utilities |
| Notebook set | Books & Stationery | Campus Store | ₹350 | 2026-12-20 | Planned | Discretionary spending |
| Café dinner | Food & Groceries | Demo Café | ₹750 | 2026-12-20 | Discretionary | Transport & lifestyle |
| Phone charger | Electronics | Demo Store | ₹899 | 2026-12-21 | Planned | Discretionary spending |

For each one, save the purchase. The Financial Hub's live activity ledger and monthly category progress should update when the purchase data syncs. If a product's purpose is discretionary, it contributes to the discretionary-spending total.

## 5. Demonstrate the four review periods

The **Live financial review** is the best part to demonstrate in a short video: add a purchase, then return to the Financial Hub and show the ledger, purchase outflow, manual payments, transaction count and budget usage changing.

The four period reviews are selectable tabs:

1. **Monthly** — one selected month.
2. **Quarterly** — the calendar quarter containing the selected month (Jan–Mar, Apr–Jun, Jul–Sep, Oct–Dec).
3. **Half-yearly / mid-year** — Jan–Jun or Jul–Dec, depending on the selected month.
4. **Annual** — Jan–Dec of the selected year.

For a demo of all four, create and save a monthly plan for at least one month in each period you want to show, and add purchases / expenses with dates in those months. The summaries aggregate records in the selected date range. They are live previews and do not require the period to have ended.

For example, after the December test, change Reporting month to **November 2026**, save a smaller sample plan and add one or two purchases dated in November. Then switch the review tabs while December remains selected: the quarterly and half-yearly/annual summaries should include both November and December data. For a convincing year-to-date demo, add at least one sample plan and transaction in a month from each relevant period; otherwise empty months correctly contribute zero.

## 6. Expected behaviors to verify

- A purchase appears in the live ledger and increases the matching budget group's actual spending.
- A manual expense appears in the live ledger and updates the same category totals.
- Recording an obligation payment marks it paid / partially paid and records an expense transaction.
- Due-today, upcoming and overdue statuses are based on the obligation due date.
- Monthly, quarterly, half-yearly and annual tabs show totals for their respective calendar ranges.
- The previous month's positive remainder is assigned to accumulated savings when a new monthly plan is saved; it is not added to new category budgets.

## Notes and limitations

- Financial reviews are estimates based on the records entered into Dockit. They are not connected to a bank account and do not verify account balances.
- The current due-date feature displays reminders and overdue status inside Financial Hub when it is opened. It does not send push notifications, SMS or email notifications.
- Recurring payment frequency is stored for reference; the current version does not automatically create the next month's obligation.
- For a payment to count in actual savings, record it as an investment / SIP obligation or as an expense in the Savings & investments group.
- To test historical reports, use dates within the target month and save a monthly plan for that month. The reports aggregate saved monthly plans plus dated purchases and expenses.
- Loan principal / outstanding, interest rate, insurance coverage, start / maturity dates and expected return are informational fields in this version. The app does not calculate an amortization schedule, forecast investment returns, or automatically reduce loan principal after an EMI because a payment may include interest and charges.
