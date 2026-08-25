// AfriInsight AI — IDENTITY THEFT / SYNTHETIC IDENTITY focus
import fs from "node:fs";
import path from "node:path";

let seed = 20260214;
function rand() { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }
function randn() { return Math.sqrt(-2 * Math.log(rand() + 1e-9)) * Math.cos(2 * Math.PI * rand()); }
const pick = (a) => a[Math.floor(rand() * a.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

const PURPOSES = ["business", "education", "agriculture", "home", "vehicle", "personal", "medical"];
const EMPLOYMENT = ["employed", "self-employed", "civil-servant", "student", "unemployed"];
const CREDIT = ["excellent", "good", "fair", "poor", "none"];

function genLoanRow() {
  const age = Math.round(clamp(21 + Math.abs(randn()) * 12, 18, 70));
  const employmentStatus = pick(EMPLOYMENT);
  const empFactor = { employed: 1, "self-employed": 0.85, "civil-servant": 1.05, student: 0.3, unemployed: 0.15 }[employmentStatus];
  const monthlyIncome = clamp(Math.exp(11.2 + randn() * 0.75) * empFactor, 30000, 6000000);
  const employmentYears = clamp(Math.abs(randn()) * 6 * empFactor, 0, Math.max(0, age - 18));
  const accountAgeMonths = clamp(Math.abs(randn()) * 60 + 3, 1, 360);
  const savingsBalance = clamp(monthlyIncome * Math.abs(randn()) * 3, 0, 5e7);
  const transactionFrequency = clamp(Math.abs(randn()) * 20 + 2, 0, 200);
  const averageBalance = clamp(savingsBalance * (0.3 + rand()), 0, 5e7);
  const previousDefaults = rand() < 0.75 ? 0 : Math.round(rand() * 4);
  const existingLoans = rand() < 0.6 ? 0 : Math.round(rand() * 3);
  const loanDurationMonths = pick([6, 12, 18, 24, 36, 48, 60]);
  const loanAmount = clamp(monthlyIncome * (1 + rand() * 22), 50000, 8e7);
  const purpose = pick(PURPOSES);
  const creditHistory = pick(CREDIT);
  const monthlyPayment = (loanAmount * 1.16) / loanDurationMonths;
  const dti = monthlyPayment / Math.max(monthlyIncome, 1);
  const creditScoreMap = { excellent: 1.6, good: 0.9, fair: 0.1, poor: -1.4, none: -0.3 };
  const purposeMap = { business: 0.15, education: 0.25, agriculture: -0.1, home: 0.3, vehicle: 0.05, personal: -0.2, medical: -0.15 };
  let z = 1.35 - 3.6 * clamp(dti, 0, 3) + creditScoreMap[creditHistory] - 1.05 * previousDefaults - 0.35 * existingLoans + 0.32 * Math.log1p(employmentYears) + 0.3 * Math.log1p(accountAgeMonths / 12) + 0.28 * Math.log1p(savingsBalance / Math.max(monthlyIncome, 1)) + 0.012 * transactionFrequency + 0.2 * Math.log1p(averageBalance / Math.max(monthlyIncome, 1)) + purposeMap[purpose] + (employmentStatus === "unemployed" ? -1.1 : employmentStatus === "student" ? -0.6 : 0.2) + 0.012 * (age - 35) - 0.15 * Math.log1p(loanDurationMonths / 12);
  z += randn() * 0.55;
  const p = 1 / (1 + Math.exp(-z));
  const repaid = rand() < p ? 1 : 0;
  return { age, monthlyIncome, employmentStatus, employmentYears, accountAgeMonths, savingsBalance, transactionFrequency, averageBalance, previousDefaults, existingLoans, loanAmount, loanDurationMonths, purpose, creditHistory, repaid };
}

function loanFeatures(r) {
  const monthlyPayment = (r.loanAmount * 1.16) / Math.max(r.loanDurationMonths, 1);
  const dti = monthlyPayment / Math.max(r.monthlyIncome, 1);
  return [
    r.age / 50,
    Math.log1p(r.monthlyIncome) / 15,
    Math.log1p(r.loanAmount) / 18,
    clamp(dti, 0, 3),
    Math.log1p(r.employmentYears),
    Math.log1p(r.accountAgeMonths / 12),
    Math.log1p(r.savingsBalance / Math.max(r.monthlyIncome, 1)),
    r.transactionFrequency / 50,
    Math.log1p(r.averageBalance / Math.max(r.monthlyIncome, 1)),
    r.previousDefaults,
    r.existingLoans,
    r.loanDurationMonths / 60,
    ...CREDIT.map((c) => (r.creditHistory === c ? 1 : 0)),
    ...EMPLOYMENT.map((c) => (r.employmentStatus === c ? 1 : 0)),
    ...PURPOSES.map((c) => (r.purpose === c ? 1 : 0)),
  ];
}

function trainLogReg(X, y, { epochs = 220, lr = 0.35, l2 = 1e-4 } = {}) {
  const n = X.length, d = X[0].length;
  const w = new Array(d).fill(0); let b = 0;
  for (let e = 0; e < epochs; e++) {
    const gw = new Array(d).fill(0); let gb = 0;
    for (let i = 0; i < n; i++) {
      let z = b; for (let j = 0; j < d; j++) z += w[j] * X[i][j];
      const p = 1 / (1 + Math.exp(-z)); const err = p - y[i];
      for (let j = 0; j < d; j++) gw[j] += err * X[i][j]; gb += err;
    }
    for (let j = 0; j < d; j++) w[j] -= lr * (gw[j] / n + l2 * w[j]); b -= lr * (gb / n);
  }
  return { w, b };
}
function evaluate(model, X, y) { let correct = 0; for (let i = 0; i < X.length; i++) { let z = model.b; for (let j = 0; j < model.w.length; j++) z += model.w[j] * X[i][j]; const p = 1 / (1 + Math.exp(-z)); if ((p >= 0.5 ? 1 : 0) === y[i]) correct++; } return correct / X.length; }
function standardize(X) { const d = X[0].length; const mean = new Array(d).fill(0), std = new Array(d).fill(0); for (const row of X) for (let j = 0; j < d; j++) mean[j] += row[j] / X.length; for (const row of X) for (let j = 0; j < d; j++) std[j] += (row[j] - mean[j]) ** 2 / X.length; for (let j = 0; j < d; j++) std[j] = Math.sqrt(std[j]) || 1; return { mean, std, Z: X.map((r) => r.map((v, j) => (v - mean[j]) / std[j])) }; }

const N = 30000;
const rows = Array.from({ length: N }, genLoanRow);
const Xraw = rows.map(loanFeatures);
const y = rows.map((r) => r.repaid);
const { mean, std, Z } = standardize(Xraw);
const split = Math.floor(N * 0.8);
const loanModel = trainLogReg(Z.slice(0, split), y.slice(0, split), { epochs: 300, lr: 0.6 });
const loanAcc = evaluate(loanModel, Z.slice(split), y.slice(split));

// ---------- FRAUD MODEL — IDENTITY THEFT / SYNTHETIC IDENTITY ----------
function genFraudRow() {
  const fraud = rand() < 0.20 ? 1 : 0; // 20% identity theft
  // 1. KYC mismatch 0-1
  const kycMismatch = fraud ? clamp(0.55 + rand()*0.45 + Math.abs(randn())*0.15, 0, 1) : clamp(rand()*0.35 + Math.abs(randn())*0.1, 0, 1);
  // 2. Account age months — fraud: brand new 0-4 months maxing credit
  const accountAgeMonths = fraud ? clamp(Math.abs(randn())*3, 0, 6) : clamp(6 + Math.abs(randn())*80, 0, 360);
  // 3. Credit maxing ratio — loanAmount / (savings+avg) high for fraud: new account immediately maxing credit
  const creditMaxingRatio = fraud ? clamp(0.75 + rand()*0.25 + Math.abs(randn())*0.2, 0, 1) : clamp(rand()*0.5 + Math.abs(randn())*0.1, 0, 1);
  // 4. BVN / CNI inconsistency 0/1
  const bvnMismatch = fraud ? (rand() < 0.82 ? 1 : 0) : rand() < 0.06 ? 1 : 0;
  // 5. ID inconsistency: expiry, format, same ID multiple accounts
  const idInconsistent = fraud ? (rand() < 0.75 ? 1 : 0) : rand() < 0.07 ? 1 : 0;
  // 6. Phone / Email new / suspicious
  const phoneEmailRisk = fraud ? clamp(0.6 + rand()*0.4, 0, 1) : clamp(rand()*0.35, 0, 1);
  // 7. Immediate maxing flag: new account + high ratio
  const immediateMaxing = (accountAgeMonths <= 3 && creditMaxingRatio >= 0.75) ? 1 : 0;
  // 8. Device / location mismatch (still relevant for identity theft)
  const locationMismatch = fraud ? (rand() < 0.65 ? 1 : 0) : rand() < 0.12 ? 1 : 0;
  // 9. Failed KYC verifications
  const failedKyc = fraud ? Math.round(rand()*5 + 1) : Math.round(rand()*1);

  // Combine for label already generated, but also compute synthetic score for realism
  return { kycMismatch, accountAgeMonths, creditMaxingRatio, bvnMismatch, idInconsistent, phoneEmailRisk, immediateMaxing, locationMismatch, failedKyc, fraud };
}

function fraudFeatures(r) {
  return [
    r.kycMismatch,
    Math.log1p(r.accountAgeMonths),
    r.creditMaxingRatio,
    r.bvnMismatch,
    r.idInconsistent,
    r.phoneEmailRisk,
    r.immediateMaxing,
    r.locationMismatch,
    r.failedKyc,
  ];
}

const M = 20000;
const frows = Array.from({ length: M }, genFraudRow);
const FX = frows.map(fraudFeatures);
const fy = frows.map((r) => r.fraud);
const fs2 = standardize(FX);
const fsplit = Math.floor(M * 0.8);
const fraudModel = trainLogReg(fs2.Z.slice(0, fsplit), fy.slice(0, fsplit), { epochs: 350, lr: 0.7 });
const fraudAcc = evaluate(fraudModel, fs2.Z.slice(fsplit), fy.slice(fsplit));

const out = {
  generatedAt: new Date().toISOString(),
  loan: {
    samples: N, testAccuracy: loanAcc,
    featureNames: [
      "age", "log_income", "log_loan_amount", "debt_to_income", "log_employment_years",
      "log_account_age_years", "savings_to_income", "txn_frequency", "avg_balance_to_income",
      "previous_defaults", "existing_loans", "loan_duration",
      ...CREDIT.map((c) => `credit_${c}`),
      ...EMPLOYMENT.map((c) => `emp_${c}`),
      ...PURPOSES.map((c) => `purpose_${c}`),
    ],
    mean, std, w: loanModel.w, b: loanModel.b,
  },
  fraud: {
    samples: M, testAccuracy: fraudAcc,
    featureNames: [
      "kyc_mismatch_score",
      "account_age_months",
      "credit_maxing_ratio",
      "bvn_cni_inconsistency",
      "id_document_inconsistent",
      "phone_email_risk",
      "immediate_maxing_flag",
      "location_mismatch",
      "failed_kyc_verifications"
    ],
    mean: fs2.mean, std: fs2.std, w: fraudModel.w, b: fraudModel.b,
    description: "Identity Theft / Synthetic Identity — Fake or stolen identity used to open account or get loan. Signs: mismatched KYC details, brand-new account immediately maxing out credit, inconsistent BVN/ID data"
  },
};

const dir = path.join(process.cwd(), "src", "ai");
fs.mkdirSync(dir, { recursive: true });
fs.writeFileSync(path.join(dir, "models.json"), JSON.stringify(out, null, 2));
fs.writeFileSync(path.join(process.cwd(), "public", "dataset-sample.json"), JSON.stringify(rows.slice(0, 200), null, 2));
// Save fraud sample too
fs.writeFileSync(path.join(process.cwd(), "public", "fraud-dataset-sample.json"), JSON.stringify(frows.slice(0, 200), null, 2));
console.log("loan acc", loanAcc.toFixed(4), "fraud acc", fraudAcc.toFixed(4), "— IDENTITY THEFT MODEL");
