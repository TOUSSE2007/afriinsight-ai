"use client";

export function exportLoanPdf(app: any, customer: any) {
  const w = window.open("", "_blank");
  if (!w) return;
  w.document.write(`
    <html>
      <head><title>Loan Agreement #${app.id}</title>
      <style>
        body{font-family:Arial,sans-serif;padding:40px;color:#111}
        .header{border-bottom:4px solid #C8102E;padding-bottom:16px;display:flex;justify-content:space-between}
        .red{color:#C8102E} .black{background:#000;color:#fff;padding:8px 12px;border-radius:8px}
        .box{border:1px solid #ddd;border-radius:12px;padding:16px;margin:16px 0}
        .grid{display:grid;grid-template-columns:1fr 1fr;gap:12px}
      </style>
      </head>
      <body>
        <div class="header">
          <div><h1>AfriInsight AI</h1><p>Afriland First Bank — Loan Agreement</p></div>
          <div class="black">Application #${app.id}</div>
        </div>
        <h2 class="red">Customer: ${customer.fullName} (${customer.email})</h2>
        <div class="grid">
          <div class="box"><b>Loan Amount:</b> ${app.loanAmount} XAF<br/><b>Duration:</b> ${app.loanDurationMonths} months<br/><b>Purpose:</b> ${app.purpose}</div>
          <div class="box"><b>Monthly Income:</b> ${app.monthlyIncome} XAF<br/><b>Employment:</b> ${app.employmentStatus}<br/><b>Credit:</b> ${app.creditHistory}</div>
        </div>
        <div class="box">
          <h3 class="red">AfriInsight AI Analysis (Officer-only)</h3>
          <p><b>Repayment Probability:</b> ${((app.repaymentProbability ?? 0) * 100).toFixed(1)}%<br/>
          <b>Risk Band:</b> ${app.riskBand}<br/>
          <b>Verdict:</b> ${app.aiVerdict}</p>
          <p><b>Top Factors:</b> ${(app.aiFactors as any[])?.map((f: any) => `${f.name} (${f.weight})`).join(", ")}</p>
        </div>
        <div class="box">
          <h3>Officer Decision: <span class="black">${app.status.toUpperCase()}</span></h3>
          <p><b>Feedback:</b> ${app.officerFeedback ?? "—"}</p>
          <p><b>Date:</b> ${new Date().toLocaleString()}</p>
        </div>
        <p style="margin-top:40px">Signature: ___________________  Afriland First Bank</p>
        <script>window.print()</script>
      </body>
    </html>
  `);
  w.document.close();
}
