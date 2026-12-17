// Recibe el formulario de contacto y lo reenvía por correo con Resend.
// Variables de entorno (Vercel): RESEND_API_KEY, CONTACT_TO, CONTACT_FROM.
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clip = (s, n) => String(s ?? '').trim().slice(0, n);

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ ok: false });

  const b = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
  if (b.web) return res.status(200).json({ ok: true }); // trampa para bots

  const d = {
    nombre: clip(b.nombre, 120), org: clip(b.org, 160), correo: clip(b.correo, 160),
    tel: clip(b.tel, 40), tipo: clip(b.tipo, 80), msg: clip(b.msg, 5000), aviso: b.aviso === true,
  };
  if (!d.nombre || !d.msg || !d.aviso || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.correo)) {
    return res.status(400).json({ ok: false, error: 'Faltan datos obligatorios.' });
  }

  const key = process.env.RESEND_API_KEY, to = process.env.CONTACT_TO;
  if (!key || !to) return res.status(503).json({ ok: false, error: 'Envío no configurado.' });

  const rows = [['Nombre', d.nombre], ['Organización', d.org], ['Correo', d.correo], ['Teléfono', d.tel], ['Tipo de proyecto', d.tipo]]
    .map(([k, v]) => `<tr><td style="padding:4px 12px 4px 0;color:#666">${k}</td><td>${esc(v) || '—'}</td></tr>`).join('');

  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: process.env.CONTACT_FROM || 'Sitio anglard.com <onboarding@resend.dev>',
      to: [to],
      reply_to: d.correo,
      subject: `Contacto web: ${d.nombre}${d.org ? ' · ' + d.org : ''}`,
      html: `<table>${rows}</table><p style="white-space:pre-wrap">${esc(d.msg)}</p>`,
    }),
  });
  if (!r.ok) return res.status(502).json({ ok: false, error: 'No se pudo enviar.' });
  return res.status(200).json({ ok: true });
}
