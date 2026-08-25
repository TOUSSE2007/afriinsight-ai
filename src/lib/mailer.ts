export async function sendEmail(to: string, subject: string, html: string) {
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.log(`[AfriInsight mail simulated] to=${to} subject=${subject}`);
    return { delivered: false, simulated: true };
  }
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: "AfriInsight AI <onboarding@resend.dev>", to, subject, html }),
    });
    return { delivered: res.ok, simulated: false };
  } catch {
    return { delivered: false, simulated: true };
  }
}
