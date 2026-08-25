import {
  pgTable,
  serial,
  text,
  integer,
  doublePrecision,
  timestamp,
  boolean,
  jsonb,
} from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  fullName: text("full_name").notNull(),
  email: text("email").notNull().unique(),
  phone: text("phone"),
  passwordHash: text("password_hash").notNull(),
  role: text("role").notNull().default("customer"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const loanApplications = pgTable("loan_applications", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  age: integer("age").notNull(),
  monthlyIncome: doublePrecision("monthly_income").notNull(),
  employmentStatus: text("employment_status").notNull(),
  employmentYears: doublePrecision("employment_years").notNull(),
  accountAgeMonths: doublePrecision("account_age_months").notNull(),
  savingsBalance: doublePrecision("savings_balance").notNull(),
  transactionFrequency: doublePrecision("transaction_frequency").notNull(),
  averageBalance: doublePrecision("average_balance").notNull(),
  previousDefaults: integer("previous_defaults").notNull(),
  existingLoans: integer("existing_loans").notNull(),
  loanAmount: doublePrecision("loan_amount").notNull(),
  loanDurationMonths: integer("loan_duration_months").notNull(),
  purpose: text("purpose").notNull(),
  creditHistory: text("credit_history").notNull(),
  repaymentProbability: doublePrecision("repayment_probability"),
  riskBand: text("risk_band"),
  aiVerdict: text("ai_verdict"),
  aiFactors: jsonb("ai_factors"),
  fraudScore: doublePrecision("fraud_score"),
  fraudFlag: boolean("fraud_flag").default(false),
  fraudReasons: jsonb("fraud_reasons"),
  status: text("status").notNull().default("pending"),
  officerFeedback: text("officer_feedback"),
  emailSentTo: text("email_sent_to"),
  documentName: text("document_name"),
  ocrData: jsonb("ocr_data"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const fraudEvents = pgTable("fraud_events", {
  id: serial("id").primaryKey(),
  applicationId: integer("application_id"),
  email: text("email"),
  score: doublePrecision("score").notNull(),
  severity: text("severity").notNull(),
  reasons: jsonb("reasons"),
  action: text("action").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const passwordResetCodes = pgTable("password_reset_codes", {
  id: serial("id").primaryKey(),
  email: text("email").notNull(),
  code: text("code").notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  used: boolean("used").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const auditLogs = pgTable("audit_logs", {
  id: serial("id").primaryKey(),
  officerId: integer("officer_id"),
  officerName: text("officer_name"),
  action: text("action").notNull(),
  applicationId: integer("application_id"),
  details: jsonb("details"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
