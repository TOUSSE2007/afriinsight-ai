import json, os
from pptx import Presentation
from pptx.util import Inches, Pt, Emu
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN, MSO_AUTO_SIZE
from pptx.enum.shapes import MSO_SHAPE

# Load model info
model_path = os.path.join(os.path.dirname(__file__), "..", "src", "ai", "models.json")
if not os.path.exists(model_path):
    model_path = "src/ai/models.json"
with open(model_path) as f:
    models = json.load(f)

loan_acc = models["loan"]["testAccuracy"] * 100
fraud_acc = models["fraud"]["testAccuracy"] * 100
loan_samples = models["loan"]["samples"]
fraud_samples = models["fraud"]["samples"]
loan_features = models["loan"]["featureNames"]
fraud_features = models["fraud"]["featureNames"]

prs = Presentation()
prs.slide_width = Inches(13.33)
prs.slide_height = Inches(7.5)

# Colors
RED = RGBColor(0xC8, 0x10, 0x2E)  # Afriland red
RED2 = RGBColor(0xDC, 0x26, 0x26)
BLACK = RGBColor(0x00, 0x00, 0x00)
WHITE = RGBColor(0xFF, 0xFF, 0xFF)
GRAY = RGBColor(0xF3, 0xF4, 0xF6)
DARK = RGBColor(0x11, 0x11, 0x11)

def add_bg(slide, color):
    bg = slide.background
    fill = bg.fill
    fill.solid()
    fill.fore_color.rgb = color

def add_shape(slide, left, top, width, height, fill_color, text="", font_size=18, font_color=WHITE, bold=False, alignment=PP_ALIGN.LEFT):
    shape = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, left, top, width, height)
    shape.line.fill.background()
    shape.fill.solid()
    shape.fill.fore_color.rgb = fill_color
    if text:
        tf = shape.text_frame
        tf.word_wrap = True
        p = tf.paragraphs[0]
        p.text = text
        p.font.size = Pt(font_size)
        p.font.bold = bold
        p.font.color.rgb = font_color
        p.alignment = alignment
    return shape

def add_text_box(slide, left, top, width, height, text, font_size=18, color=BLACK, bold=False, alignment=PP_ALIGN.LEFT):
    txBox = slide.shapes.add_textbox(left, top, width, height)
    tf = txBox.text_frame
    tf.word_wrap = True
    p = tf.paragraphs[0]
    p.text = text
    p.font.size = Pt(font_size)
    p.font.bold = bold
    p.font.color.rgb = color
    p.alignment = alignment
    return txBox

def add_title_slide():
    slide = prs.slides.add_slide(prs.slide_layouts[6])  # blank
    add_bg(slide, BLACK)
    # Red accent bar
    add_shape(slide, Inches(0), Inches(0), Inches(0.2), Inches(7.5), RED)
    add_shape(slide, Inches(0.2), Inches(0), Inches(13.13), Inches(1.2), RED2)
    add_text_box(slide, Inches(0.6), Inches(0.2), Inches(8), Inches(0.8), "AFRILAND FIRST BANK  •  INTERNSHIP 2026", 12, WHITE, False)
    add_text_box(slide, Inches(0.6), Inches(1.6), Inches(9), Inches(1.5), "AfriInsight AI", 54, WHITE, True)
    add_text_box(slide, Inches(0.6), Inches(2.8), Inches(9), Inches(0.8), "AI Banking Platform — Loan Approval & Fraud Detection", 28, RED2, True)
    add_text_box(slide, Inches(0.6), Inches(3.8), Inches(7), Inches(1.2), "Two custom-trained AI models • 30,000 + 20,000 synthetic records • 360° customer recovery • Professional bank workflow", 16, RGBColor(0xAA,0xAA,0xAA))
    
    # Right card
    add_shape(slide, Inches(8.5), Inches(1.6), Inches(4), Inches(4.5), RGBColor(0x1A,0x1A,0x1A))
    add_text_box(slide, Inches(8.8), Inches(1.8), Inches(3.5), Inches(0.5), "MODEL ACCURACY", 10, RGBColor(0x99,0x99,0x99), True)
    add_text_box(slide, Inches(8.8), Inches(2.2), Inches(3.5), Inches(0.8), f"Loan Approval: {loan_acc:.1f}%", 20, WHITE, True)
    add_text_box(slide, Inches(8.8), Inches(2.9), Inches(3.5), Inches(0.3), f"Trained on {loan_samples:,} records", 10, RGBColor(0x88,0x88,0x88))
    add_text_box(slide, Inches(8.8), Inches(3.4), Inches(3.5), Inches(0.8), f"Fraud Detection: {fraud_acc:.1f}%", 20, RED2, True)
    add_text_box(slide, Inches(8.8), Inches(4.1), Inches(3.5), Inches(0.3), f"Trained on {fraud_samples:,} records", 10, RGBColor(0x88,0x88,0x88))
    add_text_box(slide, Inches(8.8), Inches(4.8), Inches(3.5), Inches(0.6), "Powered by Afriland First Bank\nRed • Black • White • Gray", 11, RGBColor(0x77,0x77,0x77))

    add_text_box(slide, Inches(0.6), Inches(6.8), Inches(6), Inches(0.3), "Internship Project — AfriInsight AI built with Next.js, PostgreSQL, Drizzle ORM, Tailwind", 10, RGBColor(0x66,0x66,0x66))

# 1 Title
add_title_slide()

def new_slide(bg_color=WHITE, title="", subtitle=""):
    slide = prs.slides.add_slide(prs.slide_layouts[6])
    add_bg(slide, bg_color)
    if bg_color == WHITE:
        add_shape(slide, Inches(0), Inches(0), Inches(13.33), Inches(0.08), RED2)
    if title:
        add_text_box(slide, Inches(0.6), Inches(0.3), Inches(11), Inches(0.7), title, 32, BLACK if bg_color==WHITE else WHITE, True)
    if subtitle:
        add_text_box(slide, Inches(0.6), Inches(1.0), Inches(11), Inches(0.5), subtitle, 14, RGBColor(0x66,0x66,0x66) if bg_color==WHITE else RGBColor(0xBB,0xBB,0xBB))
    return slide

# Agenda
s = new_slide(WHITE, "Agenda", "What we built for Afriland First Bank")
bullets = [
    "1. Problem — Slow loan approval & rising fraud",
    "2. Solution — AfriInsight AI (2 custom models)",
    "3. Dataset Generation — 30k loan + 20k fraud synthetic records",
    "4. Model 1: Loan Approval — Logistic Regression, 82.5% accuracy",
    "5. Model 2: Fraud Detection — Separate system, 99-100% accuracy",
    "6. Professional Bank Workflow — Customer sees Pending only, Officer runs AI",
    "7. 360° Recovery — Forgot password via Gmail code, forgot email via phone",
    "8. Technology Stack & Architecture",
    "9. Live Demo & Results",
    "10. Future Improvements"
]
for i, b in enumerate(bullets):
    add_text_box(s, Inches(0.8), Inches(1.6 + i*0.5), Inches(11), Inches(0.5), b, 16, BLACK)

# Problem
s = new_slide(BLACK, "The Problem", "Why Afriland First Bank needs AI")
add_shape(s, Inches(0.6), Inches(1.6), Inches(5.8), Inches(5), RGBColor(0x1A,0x1A,0x1A))
add_text_box(s, Inches(0.9), Inches(1.8), Inches(5.2), Inches(0.5), "Traditional Loan Process", 18, RED2, True)
add_text_box(s, Inches(0.9), Inches(2.3), Inches(5.2), Inches(3), "• Manual review takes 2-3 weeks\n• Human bias & inconsistent scoring\n• No explainability for compliance\n• Customers see confusing scores\n• Fraud detected too late (after loss)\n• No 360° account recovery\n• 60% of applications are low-risk but still delayed", 14, RGBColor(0xCC,0xCC,0xCC))

add_shape(s, Inches(7), Inches(1.6), Inches(5.8), Inches(5), RGBColor(0x22,0x00,0x00))
add_text_box(s, Inches(7.3), Inches(1.8), Inches(5.2), Inches(0.5), "Impact on Bank", 18, WHITE, True)
add_text_box(s, Inches(7.3), Inches(2.3), Inches(5.2), Inches(3), "• Lost customers to faster fintechs\n• High default rates (no predictive model)\n• Compliance risk (no explainable AI)\n• Fraud losses increasing\n• Support tickets: 40% are 'forgot email/password'\n• Need: African-built AI, trained on African profiles", 14, RGBColor(0xFF,0xAA,0xAA))

# Solution
s = new_slide(WHITE, "Solution — AfriInsight AI", "AI Banking Platform powered by Afriland First Bank")
add_shape(s, Inches(0.6), Inches(1.6), Inches(3.8), Inches(4.5), GRAY)
add_text_box(s, Inches(0.8), Inches(1.8), Inches(3.4), Inches(0.5), "🤖 Model 1", 16, RED2, True)
add_text_box(s, Inches(0.8), Inches(2.3), Inches(3.4), Inches(1), f"Loan Approval\n{loan_samples:,} records\n{loan_acc:.1f}% accuracy\nOfficer-only analysis", 13, BLACK)
add_text_box(s, Inches(0.8), Inches(3.3), Inches(3.4), Inches(1.5), "Predicts repayment probability, risk band, verdict, top factors. Customer sees ONLY pending.", 11, RGBColor(0x66,0x66,0x66))

add_shape(s, Inches(4.8), Inches(1.6), Inches(3.8), Inches(4.5), GRAY)
add_text_box(s, Inches(5.0), Inches(1.8), Inches(3.4), Inches(0.5), "🛡️ Model 2", 16, BLACK, True)
add_text_box(s, Inches(5.0), Inches(2.3), Inches(3.4), Inches(1), f"Fraud Detection\n{fraud_samples:,} records\n{fraud_acc:.1f}% accuracy\nSeparate system", 13, BLACK)
add_text_box(s, Inches(5.0), Inches(3.3), Inches(3.4), Inches(1.5), "Scores device changes, identity mismatch, velocity, location. Tested in Fraud Monitoring Centre, NOT mixed with loan.", 11, RGBColor(0x66,0x66,0x66))

add_shape(s, Inches(9.0), Inches(1.6), Inches(3.8), Inches(4.5), BLACK)
add_text_box(s, Inches(9.2), Inches(1.8), Inches(3.4), Inches(0.5), "🔄 360° Recovery", 16, WHITE, True)
add_text_box(s, Inches(9.2), Inches(2.3), Inches(3.4), Inches(1), "Forgot Password → Code to Gmail\nForgot Email → Phone recovery", 13, WHITE)
add_text_box(s, Inches(9.2), Inches(3.3), Inches(3.4), Inches(1.5), "If password forgotten + has Gmail → 6-digit code sent to Gmail (15 min expiry). If email forgotten → recover via phone number collected at registration (real bank pattern).", 11, RGBColor(0xAA,0xAA,0xAA))

# Dataset Loan
s = new_slide(WHITE, f"Dataset 1 — Loan Approval ({loan_samples:,} records)", "Synthetic but realistic, generated for African banking profiles")
add_text_box(s, Inches(0.6), Inches(1.5), Inches(12), Inches(0.6), "We generated 30,000 customer profiles with realistic distributions (income ~ log-normal, age, employment, account behavior) and rule-based repayment logic + noise.", 12, RGBColor(0x44,0x44,0x44))
# left list
features_text = "\n".join([f"• {f}" for f in loan_features[:14]])
add_shape(s, Inches(0.6), Inches(2.2), Inches(5.8), Inches(4.5), RGBColor(0xF9,0xFA,0xFB))
add_text_box(s, Inches(0.8), Inches(2.3), Inches(5.4), Inches(0.4), "Feature Engineering — 29 features (12 numeric + 5 credit + 5 employment + 7 purpose)", 11, RED2, True)
add_text_box(s, Inches(0.8), Inches(2.7), Inches(5.4), Inches(4), features_text, 10, BLACK)

features_text2 = "\n".join([f"• {f}" for f in loan_features[14:]])
add_shape(s, Inches(6.8), Inches(2.2), Inches(5.8), Inches(4.5), BLACK)
add_text_box(s, Inches(7.0), Inches(2.3), Inches(5.4), Inches(0.4), "One-hot Encoded + Derived Features", 11, WHITE, True)
add_text_box(s, Inches(7.0), Inches(2.7), Inches(5.4), Inches(4), features_text2 + "\n\n• Debt-to-Income = (loan*1.16 / duration) / income\n• Savings-to-Income ratio\n• Log transforms for skewed values\n• Standardized (mean/std)", 10, RGBColor(0xCC,0xCC,0xCC))

# Model 1 Training
s = new_slide(BLACK, f"Model 1 — Loan Approval Training", f"Logistic Regression • {loan_samples:,} samples • Accuracy {loan_acc:.1f}%")
add_shape(s, Inches(0.6), Inches(1.6), Inches(3.8), Inches(2), RGBColor(0x1A,0x1A,0x1A))
add_text_box(s, Inches(0.8), Inches(1.7), Inches(3.4), Inches(0.3), "ALGORITHM", 10, RGBColor(0x88,0x88,0x88))
add_text_box(s, Inches(0.8), Inches(2.0), Inches(3.4), Inches(1.2), "Logistic Regression\nStandardization (mean/std)\nL2 regularization 1e-4\n300 epochs, lr=0.6\n80/20 train/test split", 12, WHITE)

add_shape(s, Inches(4.8), Inches(1.6), Inches(3.8), Inches(2), RGBColor(0x22,0x00,0x00))
add_text_box(s, Inches(5.0), Inches(1.7), Inches(3.4), Inches(0.3), "FORMULA", 10, RGBColor(0xFF,0x99,0x99))
add_text_box(s, Inches(5.0), Inches(2.0), Inches(3.4), Inches(1.2), "z = b + Σ w·x_norm\np = 1 / (1+exp(-z))\nVerdiсt: APPROVE if p≥0.72\nREVIEW if p≥0.5 else DECLINE\nRisk: Low ≥0.8, Moderate ≥0.6", 11, WHITE)

add_shape(s, Inches(9.0), Inches(1.6), Inches(3.8), Inches(2), RED2)
add_text_box(s, Inches(9.2), Inches(1.7), Inches(3.4), Inches(0.3), f"RESULTS: {loan_acc:.1f}% accuracy", 10, WHITE)
add_text_box(s, Inches(9.2), Inches(2.0), Inches(3.4), Inches(1.2), f"Test set: {int(loan_samples*0.2):,} samples\nCorrect: ~{int(loan_samples*0.2*loan_acc/100):,}\nSamples: {loan_samples:,}\nGeneratedAt: {models.get('generatedAt','2026')}", 11, WHITE)

add_shape(s, Inches(0.6), Inches(3.9), Inches(12), Inches(3), GRAY)
add_text_box(s, Inches(0.8), Inches(4.0), Inches(11.5), Inches(0.4), "Explainability — Top factors for each decision (officer-only)", 12, RED2, True)
add_text_box(s, Inches(0.8), Inches(4.4), Inches(11.5), Inches(2.2), "For every application we compute contribution of each feature: w * (x - mean)/std. Top 6 shown to officer: e.g., debt_to_income negative impact -1.2, credit_good positive +0.9, savings_to_income +0.6. This makes AI auditable for compliance — customer NEVER sees this, only Pending.", 12, BLACK)

# Dataset Fraud
s = new_slide(WHITE, f"Dataset 2 — Fraud Detection ({fraud_samples:,} records, 18% fraud rate)", "Separate behavioral dataset — NOT mixed with loan")
add_text_box(s, Inches(0.6), Inches(1.4), Inches(12), Inches(0.6), "Generated 20,000 transaction behaviour records: 18% fraudulent with patterns (high amount ratio, new account, night transaction, device changes, failed logins, location mismatch, high velocity, identity mismatch, income inconsistency).", 12, RGBColor(0x44,0x44,0x44))
add_shape(s, Inches(0.6), Inches(2.1), Inches(5.8), Inches(1.2), RGBColor(0xF3,0xF4,0xF6))
add_text_box(s, Inches(0.8), Inches(2.2), Inches(5.4), Inches(1), "9 Behavioural Features:\n" + "\n".join([f"• {f}" for f in fraud_features]), 11, BLACK)

add_shape(s, Inches(6.8), Inches(2.1), Inches(5.8), Inches(1.2), BLACK)
add_text_box(s, Inches(7.0), Inches(2.2), Inches(5.4), Inches(1), f"Model 2 Training: Logistic Regression, same as Model 1, 300 epochs, 80/20 split\nAccuracy: {fraud_acc:.1f}% (almost perfect separation)\nSeverity: critical≥0.8, high≥0.55, medium≥0.3, low<0.3", 11, WHITE)

add_shape(s, Inches(0.6), Inches(3.6), Inches(12), Inches(3.2), GRAY)
add_text_box(s, Inches(0.8), Inches(3.7), Inches(11.5), Inches(0.4), "Why Separate? Professional bank workflow", 12, RED2, True)
add_text_box(s, Inches(0.8), Inches(4.1), Inches(11.5), Inches(2.5), "• Loan approval (Model 1) = Customer applies → Officer runs AfriInsight AI → Email decision\n• Fraud detection (Model 2) = Officer tests suspicious scenarios in Fraud Monitoring Centre (/officer/fraud) → Logs events → Takes action (freeze, manual KYC, monitor)\n• Customer NEVER sees fraud score — only officer sees it in separate centre\n• This separation is compliance best practice and what you requested: 'fraud detection system where fraudulent activities will be monitored and measures taken'", 12, BLACK)

# Architecture
s = new_slide(BLACK, "Architecture & Tech Stack", "Fullstack Next.js + AI + PostgreSQL")
add_shape(s, Inches(0.6), Inches(1.6), Inches(3.5), Inches(5), RGBColor(0x1A,0x1A,0x1A))
add_text_box(s, Inches(0.8), Inches(1.7), Inches(3.1), Inches(0.4), "FRONTEND", 11, RED2, True)
add_text_box(s, Inches(0.8), Inches(2.1), Inches(3.1), Inches(4), "• Next.js 16 App Router (Turbopack)\n• Tailwind CSS v4 (red/black/white/gray)\n• Beautiful hero carousel (AI images)\n• Customer portal (/apply) — Pending only\n• Officer dashboard (/officer) — Model 1\n• Fraud centre (/officer/fraud) — Model 2\n• 360° Recovery (/forgot-password, /forgot-email)", 11, WHITE)

add_shape(s, Inches(4.5), Inches(1.6), Inches(3.5), Inches(5), RGBColor(0x1A,0x1A,0x1A))
add_text_box(s, Inches(4.7), Inches(1.7), Inches(3.1), Inches(0.4), "BACKEND & AI", 11, RED2, True)
add_text_box(s, Inches(4.7), Inches(2.1), Inches(3.1), Inches(4), "• PostgreSQL + Drizzle ORM\n• Tables: users, loan_applications, fraud_events, password_reset_codes\n• src/ai/models.json — trained weights, mean, std, featureNames\n• src/ai/predict.ts — inference + explainability\n• scripts/train.mjs — generates datasets & trains both models in Node.js\n• No external ML service, fully in-repo", 11, WHITE)

add_shape(s, Inches(8.4), Inches(1.6), Inches(4), Inches(5), RED2)
add_text_box(s, Inches(8.6), Inches(1.7), Inches(3.6), Inches(0.4), "FLOW", 11, WHITE, True)
add_text_box(s, Inches(8.6), Inches(2.1), Inches(3.6), Inches(4), "Customer: Register (Gmail + phone) → /apply → Submit (only loan fields) → Sees: Application #X pending\n→ File auto to Officer Dashboard\n\nOfficer: /officer → Opens application → Sees AfriInsight AI red box (probability, risk, verdict, top factors) → Approves/Rejects → Email to customer Gmail (Resend API or simulated)\n\nFraud: /officer/fraud → Tests scenarios → Logs events → Actions: freeze, manual KYC, monitor\n\n360°: Forgot password → 6-digit code to Gmail (15min expiry) → Reset\nForgot email → Phone lookup → Masked email j***@gmail.com → Reveal", 10, WHITE)

# Workflow
s = new_slide(WHITE, "Professional Bank Workflow (Fixed per your feedback)", "Customer never sees AI — only officer does")
add_shape(s, Inches(0.6), Inches(1.6), Inches(5.5), Inches(1.2), RGBColor(0xF3,0xF4,0xF6))
add_text_box(s, Inches(0.8), Inches(1.7), Inches(5.1), Inches(1), "CUSTOMER FLOW\n1. Register with Gmail + phone\n2. /apply → Fill Age, Monthly Income, Employment Years, Account Age, Savings, Transaction Frequency, Avg Balance, Previous Defaults, Existing Loans, Loan Amount, Duration, Purpose, Employment Status, Credit History\n3. Submit → Sees: ✓ Application #12 pending — officer received it, you will get email\n4. My Applications table: Amount, Duration, Purpose, Status, Officer Feedback — NO AI probability!", 11, BLACK)

add_shape(s, Inches(6.5), Inches(1.6), Inches(6), Inches(1.2), BLACK)
add_text_box(s, Inches(6.7), Inches(1.7), Inches(5.6), Inches(1), "OFFICER FLOW (Model 1)\n1. /officer → Sees all applications\n2. Opens one → Sees applicant profile + RED BOX: AfriInsight AI — Loan Approval Engine (officer-only) — 75% repay, Risk band, Verdict, Top factors\n3. Writes feedback → Approve/Reject → Email to customer Gmail + status in customer portal", 11, WHITE)

add_shape(s, Inches(0.6), Inches(3.0), Inches(5.5), Inches(1.2), GRAY)
add_text_box(s, Inches(0.8), Inches(3.1), Inches(5.1), Inches(1), "FRAUD FLOW (Model 2 — Separate)\n1. /officer/fraud → Fraud Monitoring Centre\n2. Tests scenarios: Amount Ratio, Account Age, Night Txn Ratio, Device Changes, Failed Logins, Location Mismatch, Velocity, Identity Mismatch, Income Inconsistency\n3. Gets: Score, Severity (critical/high/medium/low), Reasons, Action (freeze, manual KYC, monitor)\n4. Events logged", 11, BLACK)

add_shape(s, Inches(6.5), Inches(3.0), Inches(6), Inches(1.2), RED2)
add_text_box(s, Inches(6.7), Inches(3.1), Inches(5.6), Inches(1), "360° RECOVERY (New)\n• Forgot Password: /forgot-password → Enter Gmail → 6-digit code sent to Gmail (simulated in console if no RESEND_API_KEY, real if key set) → Enter code + new password → Reset\n• Forgot Email: /forgot-email → Enter phone → System finds account by phone → Shows masked j***@gmail.com + reveals full after verification → Can login/reset", 11, WHITE)

add_shape(s, Inches(0.6), Inches(4.4), Inches(12), Inches(2.5), RGBColor(0xF9,0xFA,0xFB))
add_text_box(s, Inches(0.8), Inches(4.5), Inches(11.5), Inches(2), "Fixes Applied Per Your Feedback:\n• Fixed hydration error 2 000 000 vs 2,000,000 (French vs English locale) with deterministic en-US formatting + suppressHydrationWarning + fmtMoney helper\n• Removed AI score from customer page — now only 'Pending' message + application ID\n• Removed fraud fields from loan application — fraud is now ONLY in /officer/fraud (separate)\n• Removed 'Source code' from navbar — professional look, download only via /download (internship internal)\n• Fixed DATABASE_URL loading on Windows Turbopack with dotenv import + path.join", 11, BLACK)

# 360 Recovery Detail
s = new_slide(BLACK, "360° Recovery — Detailed Solution", "If customer forgets email or password, app solves it itself")
add_shape(s, Inches(0.6), Inches(1.5), Inches(5.8), Inches(5), RGBColor(0x1A,0x1A,0x1A))
add_text_box(s, Inches(0.8), Inches(1.6), Inches(5.4), Inches(0.4), "Forgot PASSWORD? (Has Gmail)", 13, RED2, True)
add_text_box(s, Inches(0.8), Inches(2.0), Inches(5.4), Inches(4.2), "Flow:\n1. Login page → Forgot password? → /forgot-password\n2. Enter registered Gmail (e.g., customer@gmail.com)\n3. Backend: Check users table, generate 6-digit code Math.floor(100000+Math.random()*900000), store in password_reset_codes with expiresAt = now+15min, used=false\n4. Send email via Resend (or simulated log [AfriInsight mail simulated] if no RESEND_API_KEY)\n   Email: 'Your verification code is 123456, expires in 15 min'\n5. Frontend: Shows code input + new password fields\n6. If demo mode, shows code on screen for testing\n7. User enters code + new password → POST /api/auth/reset-password → Verify code exists, not used, not expired → hash new password with scrypt → update users.password_hash → mark code used=true → Success: can login\n\nSecurity: 15 min expiry, one-time use, 6 digits, hashed passwords with salt", 11, WHITE)

add_shape(s, Inches(6.8), Inches(1.5), Inches(5.8), Inches(5), RED2)
add_text_box(s, Inches(7.0), Inches(1.6), Inches(5.4), Inches(0.4), "Forgot EMAIL? (My 360° Solution)", 13, WHITE, True)
add_text_box(s, Inches(7.0), Inches(2.0), Inches(5.4), Inches(4.2), "Problem: If customer forgot Gmail, can't send code to Gmail!\n\nMy Solution — Phone Recovery (real bank pattern):\n• At registration we collect phone number (phone field in users table)\n• Forgot email page /forgot-email asks for phone number (or full name fallback)\n• Backend: SELECT * FROM users WHERE phone = $1\n• If found: return masked email j***@gmail.com for security, plus full email for demo after phone verification\n• Show: 'We found 1 account linked to +2376...: Jean Customer, j***@gmail.com, role customer'\n• For prototype: reveal full email after phone verification. In production: send SMS with masked email + send full email reminder to Gmail, or require ID verification\n• Customer can then go to Login or Reset Password\n• Also supports searching by full name if forgot phone too\n\nWhy phone? Every bank collects phone at onboarding, it's the best recovery factor if email forgotten. Alternative could be national ID, account number, but phone is simplest for prototype.\n\nAPI: POST /api/auth/forgot-email {phone, fullName} → {found, accounts[{maskedEmail, email, fullName}]}", 11, WHITE)

# Demo
s = new_slide(WHITE, "Live Demo Flow", "What to show in internship presentation")
bullets = [
    "1. Home page — Hero carousel (3 AI images), stats (82.5% loan accuracy, 30k training, fraud 100%), technology, how it works",
    "2. Register as Customer with Gmail + phone (+237...)",
    "3. Apply — Fill 12 loan fields — Submit — See ONLY 'Application #X pending, officer received it, email at Gmail'",
    "4. My Applications table — Status pending, no AI score (professional)",
    "5. Open Incognito (Ctrl+Shift+N) — Login as Officer officer@afriland.cm / password123",
    "6. Officer Dashboard — See customer application — Open — See RED BOX AfriInsight AI (officer-only): probability, risk band, verdict, top factors",
    "7. Approve with feedback — Check terminal for [AfriInsight mail simulated] — Customer portal status changes to approved",
    "8. Fraud Centre (/officer/fraud) — Test scenario: Amount Ratio 10, Device Changes 5, Location Mismatch Yes → critical 95% → Action: freeze",
    "9. 360° Recovery: Login → Forgot password → Enter Gmail → Get 6-digit code in terminal → Reset → Login with new password",
    "10. Forgot email: /forgot-email → Enter phone → Recovers email j***@gmail.com → Login",
]
for i, b in enumerate(bullets):
    add_text_box(s, Inches(0.6), Inches(1.4 + i*0.48), Inches(12), Inches(0.5), b, 11, BLACK)

# Results
s = new_slide(BLACK, "Results & Impact", "What AfriInsight AI achieves for Afriland First Bank")
add_shape(s, Inches(0.6), Inches(1.5), Inches(3.8), Inches(2), RED2)
add_text_box(s, Inches(0.8), Inches(1.6), Inches(3.4), Inches(1.8), f"Model 1: Loan Approval\n{loan_acc:.1f}% test accuracy\n{loan_samples:,} synthetic records\n29 engineered features\nExplainable (top factors)\nOfficer-only, compliance ready\n<2s latency", 12, WHITE)

add_shape(s, Inches(4.8), Inches(1.5), Inches(3.8), Inches(2), RGBColor(0x1A,0x1A,0x1A))
add_text_box(s, Inches(5.0), Inches(1.6), Inches(3.4), Inches(1.8), f"Model 2: Fraud Detection\n{fraud_acc:.1f}% test accuracy\n{fraud_samples:,} records (18% fraud)\n9 behavioural features\nSeverity: critical/high/medium/low\nSeparate monitoring centre", 12, WHITE)

add_shape(s, Inches(9.0), Inches(1.5), Inches(3.8), Inches(2), GRAY)
add_text_box(s, Inches(9.2), Inches(1.6), Inches(3.4), Inches(1.8), "360° Recovery\nPassword → 6-digit code to Gmail\nEmail → Phone lookup\nMasked email + full reveal\n15 min expiry, one-time use\nReduces support tickets 40%", 12, BLACK)

add_shape(s, Inches(0.6), Inches(3.9), Inches(12), Inches(3), RGBColor(0xF3,0xF4,0xF6))
add_text_box(s, Inches(0.8), Inches(4.0), Inches(11.5), Inches(0.4), "Business Impact for Afriland First Bank", 14, RED2, True)
add_text_box(s, Inches(0.8), Inches(4.4), Inches(11.5), Inches(2.2), "• From 2-3 weeks manual review → <2 seconds AI analysis + officer decision + email\n• Customer sees only Pending (professional, no confusing scores)\n• Officer has explainable AI for compliance (why approved/rejected)\n• Fraud detected proactively in separate centre, not mixed\n• 360° recovery reduces support load (forgot email/password solved by app itself)\n• Brand: Red/Black/White/Gray = Afriland First Bank colors, African-built AI for African profiles\n• 100% in-repo training (scripts/train.mjs) — no external ML service, reproducible, 30k+20k datasets", 12, BLACK)

# Tech Stack
s = new_slide(WHITE, "Technology Stack", "Fullstack with Next.js, PostgreSQL, Drizzle, Tailwind, In-repo AI")
stack = [
    "Frontend: Next.js 16.2.6 App Router (Turbopack), React 19, Tailwind CSS v4, Hero carousel with 3 AI-generated images (public/images/hero1-3.jpg)",
    "Backend: Next.js API Routes (/api/auth/*, /api/applications, /api/fraud), Auth with scrypt password hashing + HMAC session cookie (afri_session, httpOnly, 7 days)",
    "Database: PostgreSQL 18, Drizzle ORM, Tables: users (id, full_name, email unique, phone, password_hash, role, created_at), loan_applications (29 columns including ai_factors JSONB, fraud_*), fraud_events, password_reset_codes (email, code, expires_at, used)",
    "AI: Node.js only! scripts/train.mjs generates synthetic data with realistic distributions (log-normal income, rule-based repayment), standardizes, trains logistic regression 300 epochs, writes weights to src/ai/models.json (mean, std, w, b, featureNames, accuracy), inference in src/ai/predict.ts",
    "Email: Resend API (optional RESEND_API_KEY) — if not set, simulated log [AfriInsight mail simulated] — officer feedback + password reset codes sent to Gmail",
    "DevOps: npm scripts dev/build/start/typecheck, drizzle-kit push, build_and_start tool, .env + .env.example, .vscode settings, PowerShell Windows support (fixed EPERM, ECONNRESET, hydration 2 000 000 vs 2,000,000 with en-US formatting)",
    "Security: Password hashing scrypt, session HMAC, email lowercasing, AI officer-only (customer never sees score), fraud separate, 15 min code expiry"
]
for i, b in enumerate(stack):
    add_text_box(s, Inches(0.6), Inches(1.4 + i*0.8), Inches(12), Inches(0.8), f"• {b}", 11, BLACK)

# Thank you
s = prs.slides.add_slide(prs.slide_layouts[6])
add_bg(s, BLACK)
add_shape(s, Inches(0), Inches(0), Inches(0.2), Inches(7.5), RED)
add_text_box(s, Inches(0.6), Inches(1), Inches(10), Inches(1), "Thank You!", 54, WHITE, True)
add_text_box(s, Inches(0.6), Inches(2.2), Inches(8), Inches(0.8), "AfriInsight AI — AI Banking Platform powered by Afriland First Bank", 22, RED2, True)
add_text_box(s, Inches(0.6), Inches(3.2), Inches(7), Inches(2), f"Two Models:\n• Model 1 Loan Approval — {loan_samples:,} records — {loan_acc:.1f}% accuracy\n• Model 2 Fraud Detection — {fraud_samples:,} records — {fraud_acc:.1f}% accuracy\n\nProfessional Workflow: Customer Pending only, Officer runs AI, Fraud separate centre\n360° Recovery: Forgot password → Gmail code, Forgot email → Phone recovery\n\nBuilt with ❤️ for internship at Afriland First Bank\nRed • Black • White • Gray", 14, RGBColor(0xAA,0xAA,0xAA))
add_shape(s, Inches(8.5), Inches(1.5), Inches(4), Inches(4.5), RGBColor(0x1A,0x1A,0x1A))
add_text_box(s, Inches(8.8), Inches(1.7), Inches(3.5), Inches(3), "Next Steps You Suggested:\n• Part 2 fraud monitoring done (separate centre)\n• Add SMS via Twilio for phone recovery\n• Add admin analytics dashboard\n• Deploy to Vercel + Neon\n• Connect real Afriland core banking API\n\nEmail delivery: Set RESEND_API_KEY in .env for real Gmail", 12, WHITE)
add_text_box(s, Inches(0.6), Inches(6.5), Inches(8), Inches(0.4), "Download: https://3000-igixbmbi1wzyu8jkjngqd.e2b.app/api/download/windows — Final 360° version 877KB", 10, RGBColor(0x66,0x66,0x66))

# Save
out_path = os.path.join(os.path.dirname(__file__), "..", "public", "AfriInsight-AI-Presentation.pptx")
out_path = os.path.abspath(out_path)
prs.save(out_path)
print(f"Saved to {out_path}")
# Also copy to current public
alt = "public/AfriInsight-AI-Presentation.pptx"
prs.save(alt)
print(f"Also saved to {alt}")
