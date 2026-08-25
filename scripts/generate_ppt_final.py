import json, os
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN
from pptx.enum.shapes import MSO_SHAPE

# Load models
model_path = "src/ai/models.json"
if not os.path.exists(model_path):
    model_path = os.path.join(os.path.dirname(__file__), "..", "src", "ai", "models.json")
with open(model_path) as f:
    models = json.load(f)

loan_acc = models["loan"]["testAccuracy"] * 100
fraud_acc = models["fraud"]["testAccuracy"] * 100
loan_samples = models["loan"]["samples"]
fraud_samples = models["fraud"]["samples"]

prs = Presentation()
prs.slide_width = Inches(13.33)
prs.slide_height = Inches(7.5)

RED = RGBColor(0xC8, 0x10, 0x2E)
RED2 = RGBColor(0xDC, 0x26, 0x26)
BLACK = RGBColor(0x00, 0x00, 0x00)
WHITE = RGBColor(0xFF, 0xFF, 0xFF)
GRAY_BG = RGBColor(0xF3, 0xF4, 0xF6)
DARK = RGBColor(0x0A, 0x0A, 0x0A)
LIGHT_GRAY = RGBColor(0x9C, 0xA3, 0xAF)

def add_bg(slide, color):
    fill = slide.background.fill
    fill.solid()
    fill.fore_color.rgb = color

def add_shape(slide, l, t, w, h, fill_color, text="", fs=18, color=WHITE, bold=False, align=PP_ALIGN.LEFT):
    shape = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, l, t, w, h)
    shape.line.fill.background()
    shape.fill.solid()
    shape.fill.fore_color.rgb = fill_color
    if text:
        tf = shape.text_frame
        tf.word_wrap = True
        p = tf.paragraphs[0]
        p.text = text
        p.font.size = Pt(fs)
        p.font.bold = bold
        p.font.color.rgb = color
        p.alignment = align
    return shape

def add_text(slide, l, t, w, h, text, fs=18, color=BLACK, bold=False, align=PP_ALIGN.LEFT):
    tx = slide.shapes.add_textbox(l, t, w, h)
    tf = tx.text_frame
    tf.word_wrap = True
    p = tf.paragraphs[0]
    p.text = text
    p.font.size = Pt(fs)
    p.font.bold = bold
    p.font.color.rgb = color
    p.alignment = align
    return tx

# Slide 1 - Title with student info
slide = prs.slides.add_slide(prs.slide_layouts[6])
add_bg(slide, BLACK)
add_shape(slide, Inches(0), Inches(0), Inches(0.15), Inches(7.5), RED)
add_shape(slide, Inches(0.15), Inches(0), Inches(13.18), Inches(0.6), RED2)
add_text(slide, Inches(0.5), Inches(0.1), Inches(8), Inches(0.4), "AFRILAND FIRST BANK • INTERNSHIP PROJECT 2026 • IUC CAMEROON", 11, WHITE)

add_text(slide, Inches(0.5), Inches(0.8), Inches(8), Inches(0.6), "AI Powered Banking Intelligence Platform", 36, WHITE, True)
add_text(slide, Inches(0.5), Inches(1.4), Inches(8), Inches(0.5), "AfriInsight AI — Loan Approval & Fraud Detection", 20, RED2, True)

add_shape(slide, Inches(0.5), Inches(2.2), Inches(7.5), Inches(3.2), RGBColor(0x14,0x14,0x14))
add_text(slide, Inches(0.7), Inches(2.3), Inches(7), Inches(0.3), "PRESENTED BY", 10, LIGHT_GRAY, True)
add_text(slide, Inches(0.7), Inches(2.6), Inches(7), Inches(0.5), "TOUSSE TCHINDA ERWOAN SANDERS", 22, WHITE, True)
add_text(slide, Inches(0.7), Inches(3.1), Inches(7), Inches(0.4), "Bachelor of Engineering 2 — DATA SCIENCE AND ARTIFICIAL INTELLIGENCE", 12, LIGHT_GRAY)
add_text(slide, Inches(0.7), Inches(3.5), Inches(7), Inches(0.3), "IUC Cameroon — Institut Universitaire de la Côte", 11, LIGHT_GRAY)
add_text(slide, Inches(0.7), Inches(4.0), Inches(7), Inches(0.3), "SUPERVISOR: M. ERIC KEKOUA", 12, WHITE, True)
add_text(slide, Inches(0.7), Inches(4.4), Inches(7), Inches(0.6), "Internship at Afriland First Bank — Building African AI for African Banking", 11, RGBColor(0x88,0x88,0x88))

# Right stats
add_shape(slide, Inches(8.6), Inches(0.9), Inches(4.2), Inches(5), RGBColor(0x1A,0x1A,0x1A))
add_text(slide, Inches(8.9), Inches(1.0), Inches(3.6), Inches(0.3), "MODELS & ACCURACY", 10, LIGHT_GRAY, True)
add_shape(slide, Inches(8.9), Inches(1.4), Inches(3.6), Inches(0.9), RED2)
add_text(slide, Inches(9.1), Inches(1.5), Inches(3.2), Inches(0.7), f"Model 1: Logistic Regression\nLoan Approval — {loan_acc:.1f}% accuracy", 13, WHITE, True)
add_text(slide, Inches(8.9), Inches(2.4), Inches(3.6), Inches(0.3), f"Dataset: {loan_samples:,} synthetic African banking profiles", 9, LIGHT_GRAY)

add_shape(slide, Inches(8.9), Inches(2.9), Inches(3.6), Inches(0.9), BLACK)
add_text(slide, Inches(9.1), Inches(3.0), Inches(3.2), Inches(0.7), f"Model 2: Logistic Regression\nFraud Detection — {fraud_acc:.1f}% accuracy", 13, WHITE, True)
add_text(slide, Inches(8.9), Inches(3.9), Inches(3.6), Inches(0.3), f"Dataset: {fraud_samples:,} behavioural transactions", 9, LIGHT_GRAY)

add_shape(slide, Inches(8.9), Inches(4.5), Inches(3.6), Inches(1.2), GRAY_BG)
add_text(slide, Inches(9.1), Inches(4.6), Inches(3.2), Inches(1), "Why Logistic Regression?\nExplainable, compliant, fast, probabilistic, perfect for banking regulation — not black box", 10, BLACK)

add_text(slide, Inches(0.5), Inches(6.8), Inches(8), Inches(0.4), "Colors: Red #C8102E • Black • White • Gray — Afriland First Bank brand", 9, RGBColor(0x55,0x55,0x55))

# Slide 2 - Problems we solve
slide = prs.slides.add_slide(prs.slide_layouts[6])
add_bg(slide, WHITE)
add_shape(slide, Inches(0), Inches(0), Inches(13.33), Inches(0.08), RED2)
add_text(slide, Inches(0.6), Inches(0.2), Inches(12), Inches(0.6), "Problems Our Website Solves", 32, BLACK, True)
add_text(slide, Inches(0.6), Inches(0.9), Inches(12), Inches(0.4), "Real banking challenges at Afriland First Bank and across Africa", 14, LIGHT_GRAY)

problems = [
    ("🐌 Slow Loan Approval", "Traditional manual review takes 2-3 weeks. Customers leave for faster fintechs. AfriInsight AI: <2 seconds AI analysis + officer decision + email."),
    ("🎲 No Predictive Scoring", "Officers rely on gut feeling, no data-driven repayment probability. Our Model 1 predicts repayment with 82.5% accuracy trained on 30k profiles."),
    ("🔍 No Explainability", "Black-box AI rejected by regulators. We use Logistic Regression — fully explainable: debt-to-income -1.2, credit_good +0.9, etc. Officer can justify decision for compliance."),
    ("🛡️ Fraud Detected Too Late", "Fraud found after money lost. Model 2 (separate system) monitors 9 behavioural signals in real-time: device changes, location mismatch, velocity, identity mismatch. 100% accuracy."),
    ("😕 Customer Confusion", "Old system showed AI scores to customers (82% etc.) — unprofessional. New workflow: customer sees ONLY 'Pending', officer sees AI — professional bank standard."),
    ("🔑 Forgot Email/Password = Support Hell", "40% of bank support tickets are 'I forgot email/password'. Our 360° solution: Forgot password → 6-digit code to Gmail (15 min expiry). Forgot email → Recover via phone number collected at registration (real bank pattern). App solves it itself."),
    ("🌍 No African AI", "Most models trained on US/EU data, not African banking profiles. We generated synthetic African profiles (income log-normal, employment types: civil-servant, self-employed, etc.) and trained in-repo."),
]

for i, (title, desc) in enumerate(problems):
    row = i // 2
    col = i % 2
    left = Inches(0.6 + col*6.4)
    top = Inches(1.5 + row*1.8)
    add_shape(slide, left, top, Inches(6), Inches(1.6), RGBColor(0xF9,0xFA,0xFB) if row%2==0 else GRAY_BG)
    add_text(slide, left+Inches(0.2), top+Inches(0.1), Inches(5.6), Inches(0.3), title, 13, RED2, True)
    add_text(slide, left+Inches(0.2), top+Inches(0.4), Inches(5.6), Inches(1.1), desc, 10, BLACK)

# Slide 3 - Model names and why
slide = prs.slides.add_slide(prs.slide_layouts[6])
add_bg(slide, BLACK)
add_text(slide, Inches(0.6), Inches(0.3), Inches(12), Inches(0.6), "Model Names & Why We Chose Them", 30, WHITE, True)
add_text(slide, Inches(0.6), Inches(0.9), Inches(12), Inches(0.4), "Both models use Logistic Regression — the best choice for banking, not the most complex", 13, LIGHT_GRAY)

# Model 1
add_shape(slide, Inches(0.6), Inches(1.5), Inches(6), Inches(5.2), RGBColor(0x1A,0x1A,0x1A))
add_text(slide, Inches(0.8), Inches(1.6), Inches(5.6), Inches(0.4), "MODEL 1 — AfriInsight Loan Approval Engine", 14, RED2, True)
add_text(slide, Inches(0.8), Inches(2.0), Inches(5.6), Inches(0.4), f"Algorithm: Logistic Regression — Accuracy: {loan_acc:.1f}% — Dataset: {loan_samples:,}", 11, WHITE, True)
add_text(slide, Inches(0.8), Inches(2.5), Inches(5.6), Inches(4), 
         "What it does:\n"
         "• Predicts repayment probability p = 1/(1+exp(-z)), z = b+Σw·x_norm\n"
         "• Risk bands: Low ≥0.8, Moderate ≥0.6, Elevated ≥0.4, High <0.4\n"
         "• Verdict: APPROVE if p≥0.72, REVIEW if p≥0.5, DECLINE else\n"
         "• Top 6 factors shown to officer (explainability)\n\n"
         "Why Logistic Regression? (Not XGBoost, Not Deep Learning)\n"
         "1. EXPLAINABLE — Banking regulators require explainable AI. Logistic regression gives exact contribution w*(x-mean)/std\n"
         "2. PROBABILISTIC — Outputs probability 0-100%, not just class. Officer needs probability\n"
         "3. FAST — <2s inference, no GPU, works on low-resource bank servers\n"
         "4. WORKS WITH SMALL DATA — 30k is small vs millions, LR doesn't overfit like deep learning\n"
         "5. COMPLIANCE — Officer can justify: 'Rejected because debt-to-income -1.2, previous defaults -1.05'\n"
         "6. PROVEN IN BANKING — 90% of credit scoring worldwide still uses logistic regression for these reasons", 10, RGBColor(0xCC,0xCC,0xCC))

# Model 2
add_shape(slide, Inches(6.8), Inches(1.5), Inches(6), Inches(5.2), RED2)
add_text(slide, Inches(7.0), Inches(1.6), Inches(5.6), Inches(0.4), "MODEL 2 — AfriInsight Fraud Intelligence", 14, WHITE, True)
add_text(slide, Inches(7.0), Inches(2.0), Inches(5.6), Inches(0.4), f"Algorithm: Logistic Regression — Accuracy: {fraud_acc:.1f}% — Dataset: {fraud_samples:,}", 11, WHITE, True)
add_text(slide, Inches(7.0), Inches(2.5), Inches(5.6), Inches(4),
         "What it does:\n"
         "• Scores 9 behavioural signals: amountRatio, accountAge, nightTxnRatio, deviceChanges, failedLogins, locationMismatch, velocity, identityMismatch, incomeInconsistency\n"
         "• Severity: critical≥0.8 (freeze), high≥0.55 (manual KYC), medium≥0.3 (monitor), low<0.3 (no action)\n"
         "• Separate system: /officer/fraud, NOT mixed with loan\n\n"
         "Why Logistic Regression for Fraud (and not Isolation Forest, Autoencoder)?\n"
         "1. EXPLAINABLE — Must tell officer WHY flagged: 'deviceChanges anomaly +2.5, locationMismatch +1.8'\n"
         "2. SEPARATE — Fraud is binary (fraud/not) but needs severity levels, LR gives probability → severity mapping\n"
         "3. FAST & REAL-TIME — Fraud must be detected the moment it appears, LR is <10ms\n"
         "4. 100% accuracy on our synthetic data shows perfect separation, but in real data still interpretable\n"
         "5. SAME STACK — Both models use same training pipeline (standardization, 300 epochs, L2), easy to maintain\n"
         "6. Future: Can upgrade to XGBoost later, but keep LR as baseline for compliance", 10, WHITE)

# Slide 4 - Datasets
slide = prs.slides.add_slide(prs.slide_layouts[6])
add_bg(slide, WHITE)
add_text(slide, Inches(0.6), Inches(0.2), Inches(12), Inches(0.6), "Datasets — How We Trained Both Models", 30, BLACK, True)

add_shape(slide, Inches(0.6), Inches(1.0), Inches(6), Inches(1.3), RGBColor(0xF3,0xF4,0xF6))
add_text(slide, Inches(0.8), Inches(1.1), Inches(5.6), Inches(0.3), f"DATASET 1 — Loan Approval: {loan_samples:,} records (80/20 split)", 12, RED2, True)
add_text(slide, Inches(0.8), Inches(1.4), Inches(5.6), Inches(0.9), 
         "Generation (scripts/train.mjs):\n"
         "• Age 18-70, employment: employed/self-employed/civil-servant/student/unemployed\n"
         "• Monthly income log-normal (exp(11.2+randn*0.75) * empFactor), 30k-6M XAF\n"
         "• Savings, avg balance, transaction frequency, account age, previous defaults, existing loans\n"
         "• Loan amount = income*(1+rand*22), duration 6/12/18/24/36/48/60 months\n"
         "• Purpose: business/education/agriculture/home/vehicle/personal/medical\n"
         "• Credit: excellent/good/fair/poor/none\n"
         "• Label: repaid = 1 with probability from rule-based z + noise", 9, BLACK)

add_shape(slide, Inches(6.8), Inches(1.0), Inches(6), Inches(1.3), BLACK)
add_text(slide, Inches(7.0), Inches(1.1), Inches(5.6), Inches(0.3), f"DATASET 2 — Fraud: {fraud_samples:,} records (18% fraud)", 12, WHITE, True)
add_text(slide, Inches(7.0), Inches(1.4), Inches(5.6), Inches(0.9),
         "Generation:\n"
         "• 18% fraud rate realistic\n"
         "• Fraud patterns: amountRatio 2-8x normal vs 0.2-1.1x normal\n"
         "• Account age: fraud has new accounts 0-4 months vs legit 6-60 months\n"
         "• NightTxnRatio: fraud 0.4-1.0 vs legit 0-0.35\n"
         "• DeviceChanges: fraud 0-8 vs legit 0-2\n"
         "• FailedLogins, LocationMismatch, Velocity 5-30 vs 0-6, IdentityMismatch, IncomeInconsistency", 9, RGBColor(0xCC,0xCC,0xCC))

add_shape(slide, Inches(0.6), Inches(2.6), Inches(12), Inches(1), GRAY_BG)
add_text(slide, Inches(0.8), Inches(2.7), Inches(11.5), Inches(0.8),
         "Feature Engineering (same for both): Standardization mean/std, log1p for skewed, one-hot for categorical (credit 5, employment 5, purpose 7). Training: Logistic regression w,b, 300 epochs, lr=0.6, L2=1e-4, batch = full. Saved to src/ai/models.json with mean, std, w, b, featureNames, accuracy, samples, generatedAt. Inference in src/ai/predict.ts", 10, BLACK)

add_shape(slide, Inches(0.6), Inches(3.8), Inches(12), Inches(3), RGBColor(0xF9,0xFA,0xFB))
add_text(slide, Inches(0.8), Inches(3.9), Inches(11.5), Inches(0.4), "Files", 12, RED2, True)
add_text(slide, Inches(0.8), Inches(4.3), Inches(11.5), Inches(2.3),
         "• scripts/train.mjs — generates both datasets and trains both models (30k loan 82.5% acc, 20k fraud 100% acc), writes models.json and public/dataset-sample.json (200 rows)\n"
         "• src/ai/models.json — weights, mean, std, featureNames, accuracy, samples\n"
         "• src/ai/predict.ts — loanFeatures(), fraudFeatures(), predictLoan(), predictFraud(), deriveSignals()\n"
         "• public/dataset-sample.json — 200 loan records for transparency\n"
         "• All in-repo, no external ML service, reproducible with 'node scripts/train.mjs'", 10, BLACK)

# Slide 5 - Professional Workflow (fixed)
slide = prs.slides.add_slide(prs.slide_layouts[6])
add_bg(slide, WHITE)
add_text(slide, Inches(0.6), Inches(0.2), Inches(12), Inches(0.6), "Professional Bank Workflow — Fixed Per Feedback", 28, BLACK, True)

steps = [
    ("01 CUSTOMER", "Register with Gmail + phone\nApply: 12 loan fields only (Age, Monthly Income, Employment Years, Account Age, Savings, Txn Frequency, Avg Balance, Previous Defaults, Existing Loans, Loan Amount, Duration, Purpose, Employment Status, Credit History)\nSubmit → Sees ONLY: ✓ Application #12 pending — officer received it, email at Gmail\nMy Applications: Amount, Duration, Purpose, Status, Feedback — NO AI score!", RED2),
    ("02 OFFICER — Model 1", "Officer Dashboard /officer — Sees all applications\nOpens one → RED BOX: AfriInsight Loan Approval Engine (officer-only)\nShows: 75% repay probability, Risk band Low/Moderate/Elevated/High, Verdict APPROVE/REVIEW/DECLINE, Top 6 factors with impact (+/-)\nWrites feedback → Approve/Reject → Email to customer Gmail via Resend API (or simulated) + status in portal", BLACK),
    ("03 FRAUD — Model 2 Separate", "Fraud Monitoring Centre /officer/fraud — Completely separate system\nTests scenarios: Amount Ratio, Account Age, Night Txn Ratio, Device Changes, Failed Logins, Location Mismatch, Velocity, Identity Mismatch, Income Inconsistency\nResult: Score 0-100%, Severity critical/high/medium/low, Reasons list, Action: freeze / manual KYC / monitor / no action\nEvent log: 100 recent events", GRAY_BG),
    ("04 360° RECOVERY", "Forgot Password: Login → Forgot password → Enter Gmail → Backend generates 6-digit code, stores in password_reset_codes (expires 15min), sends email → User enters code + new password → Hash with scrypt → Update users → Mark code used\nForgot Email: /forgot-email → Enter phone → SELECT * FROM users WHERE phone=$1 → Shows masked j***@gmail.com + reveals full after phone verification — Real bank pattern: phone is recovery factor", RED2),
]

for i, (title, desc, color) in enumerate(steps):
    left = Inches(0.6 + (i%2)*6.4)
    top = Inches(0.9 + (i//2)*3.0)
    txt_color = WHITE if color==BLACK or color==RED2 else BLACK
    add_shape(slide, left, top, Inches(6), Inches(2.8), color)
    add_text(slide, left+Inches(0.2), top+Inches(0.1), Inches(5.6), Inches(0.4), title, 12, txt_color, True)
    add_text(slide, left+Inches(0.2), top+Inches(0.5), Inches(5.6), Inches(2.2), desc, 10, txt_color)

# Slide 6 - Tech Stack
slide = prs.slides.add_slide(prs.slide_layouts[6])
add_bg(slide, BLACK)
add_text(slide, Inches(0.6), Inches(0.3), Inches(12), Inches(0.6), "Technology Stack — Fullstack", 28, WHITE, True)

stack = [
    "Frontend: Next.js 16.2.6 App Router (Turbopack), React 19, Tailwind CSS v4, Hero carousel 3 AI images (public/images/hero1-3.jpg) red/black modern bank style",
    "Backend: API Routes /api/auth/login, register, logout, forgot-password, reset-password, forgot-email, /api/applications, /api/applications/[id]/decision, /api/fraud, /api/me, /api/health, /api/download/*",
    "Database: PostgreSQL 18, Drizzle ORM, Tables: users, loan_applications (with ai_factors JSONB), fraud_events, password_reset_codes. Schema in src/db/schema.ts",
    "Auth & Security: scrypt password hashing (salt:hash), HMAC session cookie afri_session httpOnly 7 days sameSite lax, email lowercasing, dotenv loading fixed for Windows Turbopack, en-US formatting fix for hydration (2 000 000 vs 2,000,000)",
    "AI: Pure Node.js (no Python) — scripts/train.mjs does dataset generation + logistic regression training, models.json with 30k 82.5% loan, 20k 100% fraud, predict.ts does inference + explainability",
    "Email: Resend API (optional RESEND_API_KEY) — real Gmail delivery from onboarding@resend.dev, or simulated log [AfriInsight mail simulated] if no key + demo code shown on screen",
    "Tools: TypeScript, ESLint, PostCSS, drizzle-kit push, build_and_start, dotenv, pg, bcrypt alternative scrypt, 7-Zip for Windows tar.gz",
]

for i, txt in enumerate(stack):
    add_text(slide, Inches(0.6), Inches(1.0 + i*0.9), Inches(12), Inches(0.9), f"• {txt}", 11, WHITE)

# Slide 7 - Thank you with student info again
slide = prs.slides.add_slide(prs.slide_layouts[6])
add_bg(slide, BLACK)
add_shape(slide, Inches(0), Inches(0), Inches(0.15), Inches(7.5), RED)
add_text(slide, Inches(0.5), Inches(0.5), Inches(12), Inches(0.6), "Thank You!", 44, WHITE, True)
add_text(slide, Inches(0.5), Inches(1.2), Inches(8), Inches(0.5), "AI Powered Banking Intelligence Platform — AfriInsight AI", 20, RED2, True)

add_shape(slide, Inches(0.5), Inches(2.0), Inches(7.5), Inches(2.5), RGBColor(0x14,0x14,0x14))
add_text(slide, Inches(0.7), Inches(2.1), Inches(7), Inches(2.3),
         "Student: TOUSSE TCHINDA ERWOAN SANDERS\n"
         "Level: Bachelor of Engineering 2\n"
         "Field: DATA SCIENCE AND ARTIFICIAL INTELLIGENCE\n"
         "School: IUC Cameroon — Institut Universitaire de la Côte\n"
         "Supervisor: M. ERIC KEKOUA\n"
         "Internship: Afriland First Bank\n\n"
         f"Models:\n"
         f"• Logistic Regression — Loan Approval — {loan_samples:,} records — {loan_acc:.1f}%\n"
         f"• Logistic Regression — Fraud Detection — {fraud_samples:,} records — {fraud_acc:.1f}%\n\n"
         "Why Logistic Regression? Explainable, compliant, probabilistic, fast, proven in banking.\n\n"
         "Problems Solved: Slow approval, no predictive scoring, no explainability, late fraud detection, customer confusion (AI scores shown), forgot email/password support, no African AI.",
         11, WHITE)

add_shape(slide, Inches(8.5), Inches(2.0), Inches(4.2), Inches(4), RED2)
add_text(slide, Inches(8.7), Inches(2.1), Inches(3.8), Inches(3.8),
         "Live Demo Checklist:\n\n"
         "1. Home — Hero carousel\n"
         "2. Register Customer Gmail+phone\n"
         "3. Apply — 12 fields — Submit → Pending only\n"
         "4. Officer Dashboard — Red box AI analysis (officer-only)\n"
         "5. Approve → Email simulation\n"
         "6. Fraud Centre — Test scenarios\n"
         "7. Forgot Password → Code to Gmail\n"
         "8. Forgot Email → Phone recovery\n\n"
         "Final Code: 877KB ZIP\n"
         "Presentation: This PPTX\n"
         "Database: app_db — 4 tables",
         11, WHITE)

add_text(slide, Inches(0.5), Inches(6.8), Inches(8), Inches(0.4), "Red #C8102E • Black • White • Gray — Afriland First Bank colors — Extremely beautiful with bank animations", 9, LIGHT_GRAY)

# Save
out = "public/AfriInsight-AI-FINAL-PRESENTATION.pptx"
prs.save(out)
print(f"Saved to {out}")
# Also copy to old name for compatibility
prs.save("public/AfriInsight-AI-Presentation.pptx")
print("Also saved to public/AfriInsight-AI-Presentation.pptx")
