// Contact form handler for the static NovoTime site.
// Forwards each submission to the GoHighLevel inbound webhook in the NovoTime
// sub-account (workflow "NovoTime Website - Contact Form"), which creates the
// contact, emails contact@novo-time.com and texts Diana.
// GHL_WEBHOOK_URL in Vercel overrides the default below.
const DEFAULT_WEBHOOK =
  'https://services.leadconnectorhq.com/hooks/3Cos3NBEzMuHekZ1TXOg/webhook-trigger/926a3ca7-811f-4975-b43d-1ff3fa47ff19';

const clean = (v, max) => String(v ?? '').replace(/\u0000/g, '').trim().slice(0, max);

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false });
  }

  let body = req.body;
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch { body = {}; }
  }
  body = body || {};

  // Honeypot: real visitors never see or fill this field.
  if (clean(body.company, 200)) return res.status(200).json({ ok: true });

  const name = clean(body.name, 120);
  const email = clean(body.email, 200);
  const phone = clean(body.phone, 40);
  const message = clean(body.message, 4000);
  if (!name || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    return res.status(422).json({ ok: false });
  }

  const parts = name.split(/\s+/);
  const first_name = parts.shift() || name;
  const last_name = parts.join(' ');
  const submitted_at = new Date().toLocaleString('en-US', {
    timeZone: 'America/Chicago', dateStyle: 'medium', timeStyle: 'short',
  }) + ' CT';

  const payload = {
    form_name: 'contact',
    name, first_name, last_name, email, phone,
    message: message || 'No message entered',
    page_url: clean(body.page_url, 500) || 'https://novo-time.com/contact',
    submitted_at,
    source: 'NovoTime Website',
  };

  try {
    const r = await fetch(process.env.GHL_WEBHOOK_URL || DEFAULT_WEBHOOK, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!r.ok) {
      console.error('[lead] GHL webhook error', r.status, await r.text());
      return res.status(502).json({ ok: false });
    }
    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error('[lead] GHL webhook failed', err);
    return res.status(502).json({ ok: false });
  }
};
