import models from "./models.json";

const CREDIT = ["excellent", "good", "fair", "poor", "none"];
const EMPLOYMENT = ["employed", "self-employed", "civil-servant", "student", "unemployed"];
const PURPOSES = ["business", "education", "agriculture", "home", "vehicle", "personal", "medical"];

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

export type LoanInput = {
  age: number;
  monthlyIncome: number;
  employmentStatus: string;
  employmentYears: number;
  accountAgeMonths: number;
  savingsBalance: number;
  transactionFrequency: number;
  averageBalance: number;
  previousDefaults: number;
  existingLoans: number;
  loanAmount: number;
  loanDurationMonths: number;
  purpose: string;
  creditHistory: string;
};

export function loanFeatures(r: LoanInput): number[] {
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

type Model = { mean: number[]; std: number[]; w: number[]; b: number; featureNames: string[]; testAccuracy: number; samples: number; description?: string };

function score(model: Model, x: number[]) {
  let z = model.b;
  const contributions: { name: string; value: number }[] = [];
  for (let j = 0; j < model.w.length; j++) {
    const zj = ((x[j] - model.mean[j]) / (model.std[j] || 1)) * model.w[j];
    z += zj;
    contributions.push({ name: model.featureNames[j], value: zj });
  }
  return { p: 1 / (1 + Math.exp(-z)), contributions };
}

export type LoanPrediction = {
  probability: number;
  riskBand: string;
  verdict: string;
  factors: { name: string; impact: string; weight: number }[];
  modelAccuracy: number;
};

export function predictLoan(input: LoanInput): LoanPrediction {
  const { p, contributions } = score(models.loan as Model, loanFeatures(input));
  const factors = contributions
    .filter((c) => Math.abs(c.value) > 0.01)
    .sort((a, b) => Math.abs(b.value) - Math.abs(a.value))
    .slice(0, 6)
    .map((c) => ({
      name: c.name.replace(/_/g, " "),
      impact: c.value >= 0 ? "positive" : "negative",
      weight: Number(c.value.toFixed(3)),
    }));

  const riskBand = p >= 0.8 ? "Low Risk" : p >= 0.6 ? "Moderate Risk" : p >= 0.4 ? "Elevated Risk" : "High Risk";
  const verdict =
    p >= 0.72 ? "APPROVE — customer is likely to repay"
      : p >= 0.5 ? "REVIEW — approve with reduced amount or collateral"
        : "DECLINE — high probability of default";

  return {
    probability: Number(p.toFixed(4)),
    riskBand,
    verdict,
    factors,
    modelAccuracy: (models.loan as Model).testAccuracy,
  };
}

// NEW — Identity Theft / Synthetic Identity
export type FraudSignals = {
  kycMismatch: number; // 0-1 mismatched KYC details
  accountAgeMonths: number;
  creditMaxingRatio: number; // 0-1 brand new account maxing credit
  bvnMismatch: number; // 0/1 inconsistent BVN/CNI
  idInconsistent: number; // 0/1 ID document inconsistent
  phoneEmailRisk: number; // 0-1
  immediateMaxing: number; // 0/1 new account immediately maxing credit
  locationMismatch: number; // 0/1
  failedKyc: number; // count
};

export function fraudFeatures(r: FraudSignals): number[] {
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

export function predictFraud(signals: FraudSignals) {
  const { p, contributions } = score(models.fraud as Model, fraudFeatures(signals));
  const reasons = contributions
    .filter((c) => c.value > 0.12)
    .sort((a, b) => b.value - a.value)
    .slice(0, 5)
    .map((c) => {
      const name = c.name.replace(/_/g, " ");
      if (name.includes("kyc mismatch")) return `Mismatched KYC details (score ${c.value.toFixed(2)}) — name/ID/photo don't match`;
      if (name.includes("credit maxing")) return `Brand-new account immediately maxing credit (impact ${c.value.toFixed(2)}) — classic synthetic identity`;
      if (name.includes("bvn")) return `Inconsistent BVN/CNI data (impact ${c.value.toFixed(2)}) — BVN linked to multiple identities or not found`;
      if (name.includes("immediate maxing")) return `Immediate maxing flag (impact ${c.value.toFixed(2)}) — account age ${signals.accountAgeMonths} months + high credit ratio`;
      if (name.includes("id document")) return `ID document inconsistent/expiry (impact ${c.value.toFixed(2)})`;
      return `${name} anomaly (impact ${c.value.toFixed(2)})`;
    });
  const severity = p >= 0.8 ? "critical" : p >= 0.55 ? "high" : p >= 0.3 ? "medium" : "low";
  const action =
    severity === "critical"
      ? "🔒 ACCOUNT FROZEN — Identity theft suspected — Escalate to compliance & block loan"
      : severity === "high"
        ? "Manual KYC/BVN verification required — Request original CNI + live selfie"
        : severity === "medium"
          ? "Enhanced due diligence — Check BVN database + call customer"
          : "No action — Identity appears legitimate";
  return { score: Number(p.toFixed(4)), severity, reasons, action, flagged: p >= 0.55 };
}

export function deriveSignalsFromLoan(app: LoanInput): FraudSignals {
  // Derive identity theft signals from loan application
  const newAccount = app.accountAgeMonths <= 6 ? 1 : 0;
  const highLoanVsSavings = app.loanAmount / Math.max(app.savingsBalance + app.averageBalance, 1) > 5 ? 1 : 0;
  return {
    kycMismatch: app.creditHistory === "none" && app.employmentYears < 0.5 ? 0.7 : 0.15,
    accountAgeMonths: app.accountAgeMonths,
    creditMaxingRatio: Math.min(app.loanAmount / Math.max(app.monthlyIncome * 12, 1), 1),
    bvnMismatch: app.previousDefaults > 2 ? 0.6 : 0.05,
    idInconsistent: 0,
    phoneEmailRisk: 0.2,
    immediateMaxing: newAccount && highLoanVsSavings ? 1 : 0,
    locationMismatch: 0,
    failedKyc: app.previousDefaults,
  };
}

export const modelInfo = {
  loan: { samples: models.loan.samples, accuracy: models.loan.testAccuracy },
  fraud: {
    samples: models.fraud.samples,
    accuracy: models.fraud.testAccuracy,
    description: (models.fraud as any).description as string,
  },
  generatedAt: models.generatedAt,
};
