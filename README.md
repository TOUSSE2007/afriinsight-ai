# AfriInsight AI — AI Banking Platform (powered by Afriland First Bank)

AI loan-approval + fraud-detection platform built with **Next.js 16 (App Router)**, **PostgreSQL**, **Drizzle ORM** and **Tailwind CSS v4**.
Both AI models are trained *inside this repo* — no external ML service required.

---

## 1. Open in VS Code

```bash
unzip afriinsight-ai.zip
cd afriinsight-ai
code .
```

## 2. Requirements

- Node.js 20+ (22 recommended)
- PostgreSQL 14+ running locally

## 3. Install

```bash
npm install
```

## 4. Environment

Create a `.env` file in the project root:

```env
DATABASE_URL=postgresql://postgres:postgres@127.0.0.1:5432/app_db
AUTH_SECRET=change-me-to-a-long-random-string
# Optional — real Gmail delivery of officer feedback
RESEND_API_KEY=re_xxxxxxxxxxxxxxxx
```

Without `RESEND_API_KEY` emails are *simulated* (logged to the server console) and the
decision is still saved to the database.

## 5. Create the database + tables

```bash
createdb app_db            # if it does not exist
npx drizzle-kit push       # creates users, loan_applications, fraud_events
```

## 6. Train the AI models (optional — weights are committed)

```bash
node scripts/train.mjs
```

This regenerates:
- a **30,000-row synthetic loan dataset** and trains the credit model (~82% test accuracy)
- a **20,000-row behaviour dataset** and trains the fraud model (~99–100% test accuracy)
- writes weights to `src/ai/models.json`
- writes a 200-row dataset preview to `public/dataset-sample.json`

## 7. Seed demo accounts

```bash
node scripts/seed.mjs
```

| Role | Email | Password |
|------|-------|----------|
| Loan officer | officer@afriland.cm | password123 |
| Customer | customer@gmail.com | password123 |

## 8. Run

```bash
npm run dev      # http://localhost:3000
# or
npm run build && npm run start
```

---

## Project structure

```
scripts/
  train.mjs                 # dataset generation + model training (both models)
  seed.mjs                  # demo officer + customer accounts
src/
  ai/
    models.json             # trained weights, means, stds, feature names
    predict.ts              # inference + explainability (loan & fraud)
  app/
    page.tsx                # home page (hero carousel, stats, how it works)
    login/ register/        # authentication pages
    apply/                  # customer loan application + history
    officer/                # loan officer decision dashboard
    officer/fraud/          # fraud monitoring centre
    api/
      auth/{register,login,logout}
      applications/         # POST = submit + AI scoring, GET = list
      applications/[id]/decision   # officer verdict + email to customer
      fraud/                # fraud events + manual scanner
      me/ health/
  components/               # NavBar, Hero, LoanForm, OfficerBoard, FraudSimulator
  db/
    index.ts schema.ts      # Drizzle connection + tables
```

## Flow

1. Customer registers with the Gmail address where the decision should arrive.
2. Auto-redirect to `/apply` → fills personal, financial, behavioural and KYC fields.
3. On submit, **model 1** returns repayment probability + risk band + top drivers,
   **model 2** screens the file for fraud and logs an event if score ≥ 0.30.
4. The application appears instantly on the loan officer dashboard.
5. Officer approves / rejects / keeps under review and the feedback is emailed to the customer.

## Loan model features

age, log income, log loan amount, debt-to-income, employment years, account age,
savings-to-income, transaction frequency, average-balance-to-income, previous defaults,
existing loans, loan duration, one-hot credit history (5), employment status (5), purpose (7).

## Fraud model features

amount ratio, account age, night transaction ratio, device changes, failed logins,
location mismatch, transaction velocity, identity mismatch, income inconsistency.

## Brand

Red `#dc2626` · Black `#000000` · White · Gray — AfriInsight AI, Afriland First Bank internship prototype.
