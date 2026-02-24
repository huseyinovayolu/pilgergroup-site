const express = require("express");
const path = require("path");

const app = express();
app.use(express.json({ limit: "1mb" }));

// Serve static site from repo root
app.use(express.static(__dirname, { extensions: ["html"] }));

// Lead endpoint
app.post("/api/lead", async (req, res) => {
  try {
    const body = req.body || {};
    const required = ["fullName","email","country","phone","address","message","lang","persona"];
    const missing = required.filter(k => !body[k] || String(body[k]).trim() === "");
    if (missing.length) return res.status(400).send(`Missing: ${missing.join(", ")}`);

    // Honeypot
    if (body.companyfax) return res.status(200).send("ok");

    const to = String(body.routeEmail || "contact@pilgergroup.ch").trim();
    const from = process.env.SEND_FROM_EMAIL || "no-reply@pilgergroup.ch";
    const subject = `[PilgerGroup] Lead (${body.lang}/${body.persona}) — ${body.fullName}`;
    const text =
`Language: ${body.lang}
Persona: ${body.persona}

Name: ${body.fullName}
Email: ${body.email}
Country: ${body.country}
Phone: ${body.phone}
Address: ${body.address}
Website: ${body.website || "-"}

Message:
${body.message}
`;

    // Optional SendGrid
    const key = process.env.SENDGRID_API_KEY;
    if (key) {
      const r = await fetch("https://api.sendgrid.com/v3/mail/send", {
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

      if (!r.ok) {
        const t = await r.text();
        console.error("SendGrid error:", r.status, t);
      }
    }

    return res.status(200).send("ok");
  } catch (e) {
    console.error(e);
    return res.status(500).send("server_error");
  }
});

// Fallback
app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log("Pilger Group listening on", port));
