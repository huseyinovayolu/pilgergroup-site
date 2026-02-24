const crypto = require("crypto");

async function sendViaSendGrid({to, from, subject, text}) {
  const key = process.env.SENDGRID_API_KEY;
  if (!key) return { skipped: true };

  const res = await fetch("https://api.sendgrid.com/v3/mail/send", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${key}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      personalizations: [{ to: [{ email: to }] }],
      from: { email: from },
      subject,
      content: [{ type: "text/plain", value: text }]
    })
  });

  if (!res.ok) {
    const t = await res.text();
    throw new Error(`SendGrid error: ${res.status} ${t}`);
  }
  return { ok: true };
}

module.exports = async function (context, req) {
  try {
    if (req.method !== "POST") {
      context.res = { status: 405, body: "Method not allowed" };
      return;
    }

    const body = req.body || {};
    const required = ["fullName","email","country","phone","address","message","lang","persona"];
    const missing = required.filter(k => !body[k] || String(body[k]).trim() === "");
    if (missing.length) {
      context.res = { status: 400, body: `Missing: ${missing.join(", ")}` };
      return;
    }

    if (body.companyfax) { // honeypot
      context.res = { status: 200, body: "ok" };
      return;
    }

    const routeEmail = String(body.routeEmail || "contact@pilgergroup.ch").trim();
    const from = process.env.SEND_FROM_EMAIL || "no-reply@pilgergroup.ch";
    const archive = process.env.ARCHIVE_EMAIL;

    const id = crypto.randomUUID();
    const subject = `[PilgerGroup] Lead (${body.lang}/${body.persona}) — ${body.fullName}`;
    const text =
`Lead ID: ${id}
Language: ${body.lang}
Persona: ${body.persona}

Name: ${body.fullName}
Email: ${body.email}
Country: ${body.country}
Phone: ${body.phone}
Address: ${body.address}
Website: ${body.website || "-"}

Message:
${body.message}

---`;

    await sendViaSendGrid({ to: routeEmail, from, subject, text }).catch(err => {
      context.log("Email send failed:", err.message);
    });

    if (archive) {
      await sendViaSendGrid({ to: archive, from, subject: `[ARCHIVE] ${subject}`, text }).catch(()=>{});
    }

    context.res = { status: 200, body: "ok" };
  } catch (err) {
    context.log("Lead API error:", err);
    context.res = { status: 500, body: "server_error" };
  }
};
