// Morins Fönsterhantverk — Worker för statisk hemsida + offertförfrågan.
//
// Alla sidor serveras som statiska assets exakt som förut. Dynamiska
// vägar: POST /api/offert från "Bygg ditt fönster" (kulturfonster.html#bygg)
// och POST /api/kontakt från kontaktformuläret (kontakt.html, med upp till
// 6 bilder). Båda mejlar via Resend med bilagorna som riktiga bilagor.
//
// Uppsättning (gjord 2026-12-29): domänen morinsfonsterhantverk.se är
// verifierad i Resend (DKIM/SPF) och API-nyckeln ligger som Secret
// RESEND_API_KEY i Cloudflare-projektet. Nyckeln ska aldrig finnas i kod.
// Saknas nyckeln svarar funktionen 503 och sidan visar fallback
// (öppna i mejl / ladda ner ritningen / ring).

import { IKONER } from './icons.js';

const MOTTAGARE = 'robin@morinsfonsterhantverk.se';
const AVSANDARE = 'Morins Fönsterhantverk <offert@morinsfonsterhantverk.se>';

function svar(status, body) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
}

function text(v, max) {
  return typeof v === 'string' ? v.trim().slice(0, max) : '';
}

async function hanteraOffert(request, env) {
  let data;
  try {
    data = await request.json();
  } catch {
    return svar(400, { ok: false, error: 'ogiltig-forfragan' });
  }

  // Spam-skydd: honeypot + tidsfälla (formuläret ifyllt på under 3 sekunder).
  if (text(data.website, 200)) return svar(200, { ok: true });
  const startedAt = Number(data.startedAt) || 0;
  if (startedAt && Date.now() - startedAt < 3000) {
    return svar(400, { ok: false, error: 'for-snabbt' });
  }

  const name = text(data.name, 120);
  const phone = text(data.phone, 40);
  const email = text(data.email, 160);
  const place = text(data.place, 120);
  const job = text(data.job, 80);
  const count = text(String(data.count ?? ''), 10);
  const message = text(data.message, 4000);
  const underlag = text(data.underlag, 20000);
  const png = typeof data.png === 'string' ? data.png : '';

  if (!name || (!phone && !email)) {
    return svar(400, { ok: false, error: 'saknar-uppgifter' });
  }
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return svar(400, { ok: false, error: 'ogiltig-epost' });
  }
  // Ritningen är en PNG på några hundra kB; 4 MB base64 är generöst tak.
  if (png.length > 4_000_000 || (png && !/^[A-Za-z0-9+/=]+$/.test(png))) {
    return svar(400, { ok: false, error: 'ogiltig-ritning' });
  }

  // Kundens egna foton: högst 6, nedskalade i webbläsaren till JPEG
  // (samma tak som kontaktformuläret).
  const bilder = Array.isArray(data.bilder) ? data.bilder : [];
  if (bilder.length > 6) {
    return svar(400, { ok: false, error: 'for-manga-bilder' });
  }
  let bilderTotal = 0;
  const fotoBilagor = [];
  for (let i = 0; i < bilder.length; i++) {
    const b = bilder[i] && typeof bilder[i].data === 'string' ? bilder[i].data : '';
    bilderTotal += b.length;
    if (!b || b.length > 3_000_000 || !/^[A-Za-z0-9+/=]+$/.test(b)) {
      return svar(400, { ok: false, error: 'ogiltig-bild' });
    }
    fotoBilagor.push({ filename: `foto-${i + 1}.jpg`, content: b });
  }
  if (bilderTotal > 12_000_000) {
    return svar(400, { ok: false, error: 'bilder-for-stora' });
  }

  if (!env.RESEND_API_KEY) {
    return svar(503, { ok: false, error: 'ej-konfigurerad' });
  }

  const amne = `Offertförfrågan: ${job || 'Fönster'} — ${name}${place ? ', ' + place : ''}`;
  const rader = [
    `Namn: ${name}`,
    phone ? `Telefon: ${phone}` : null,
    email ? `E-post: ${email}` : null,
    place ? `Ort: ${place}` : null,
    job ? `Typ av jobb: ${job}` : null,
    count ? `Antal fönster: ${count}` : null,
    '',
    '— Offertunderlag från Bygg ditt fönster —',
    underlag || '(inget underlag)',
    '',
    message ? `Meddelande:\n${message}` : null,
    png ? 'Ritningen bifogas som PNG.' : null,
    fotoBilagor.length ? `Foton: ${fotoBilagor.length} bifogade` : null,
  ].filter((r) => r !== null);

  const payload = {
    from: AVSANDARE,
    to: [MOTTAGARE],
    subject: amne,
    text: rader.join('\n'),
  };
  if (email) payload.reply_to = email;
  const bilagor = [];
  if (png) bilagor.push({ filename: 'ritning.png', content: png });
  bilagor.push(...fotoBilagor);
  if (bilagor.length) payload.attachments = bilagor;

  let res;
  try {
    res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });
  } catch {
    return svar(502, { ok: false, error: 'skickning-misslyckades' });
  }
  if (!res.ok) {
    return svar(502, { ok: false, error: 'skickning-misslyckades' });
  }
  return svar(200, { ok: true });
}

const AMNEN = {
  renovering: 'Renoveringsförfrågan',
  kulturfönster: 'Nya kulturfönster',
  annat: 'Kontakt',
};

async function hanteraKontakt(request, env) {
  let data;
  try {
    data = await request.json();
  } catch {
    return svar(400, { ok: false, error: 'ogiltig-forfragan' });
  }

  if (text(data.website, 200)) return svar(200, { ok: true });
  const startedAt = Number(data.startedAt) || 0;
  if (startedAt && Date.now() - startedAt < 3000) {
    return svar(400, { ok: false, error: 'for-snabbt' });
  }

  const name = text(data.name, 120);
  const email = text(data.email, 160);
  const phone = text(data.phone, 40);
  const message = text(data.message, 6000);
  const amneNyckel = AMNEN[data.amne] ? data.amne : 'annat';

  if (!name || !email || !message) {
    return svar(400, { ok: false, error: 'saknar-uppgifter' });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return svar(400, { ok: false, error: 'ogiltig-epost' });
  }

  // Bilder: högst 6, nedskalade i webbläsaren till JPEG. Tak per bild och
  // totalt så mejlet håller sig rimligt (base64-längder).
  const bilder = Array.isArray(data.bilder) ? data.bilder : [];
  if (bilder.length > 6) {
    return svar(400, { ok: false, error: 'for-manga-bilder' });
  }
  let total = 0;
  const bilagor = [];
  for (let i = 0; i < bilder.length; i++) {
    const b = bilder[i] && typeof bilder[i].data === 'string' ? bilder[i].data : '';
    total += b.length;
    if (!b || b.length > 3_000_000 || !/^[A-Za-z0-9+/=]+$/.test(b)) {
      return svar(400, { ok: false, error: 'ogiltig-bild' });
    }
    bilagor.push({ filename: `bild-${i + 1}.jpg`, content: b });
  }
  if (total > 12_000_000) {
    return svar(400, { ok: false, error: 'bilder-for-stora' });
  }

  if (!env.RESEND_API_KEY) {
    return svar(503, { ok: false, error: 'ej-konfigurerad' });
  }

  const rader = [
    `Namn: ${name}`,
    `E-post: ${email}`,
    phone ? `Telefon: ${phone}` : null,
    `Ärende: ${AMNEN[amneNyckel]}`,
    bilagor.length ? `Bilder: ${bilagor.length} bifogade` : null,
    '',
    message,
  ].filter((r) => r !== null);

  const payload = {
    from: 'Morins Fönsterhantverk <kontakt@morinsfonsterhantverk.se>',
    to: [MOTTAGARE],
    reply_to: email,
    subject: `${AMNEN[amneNyckel]} — ${name}`,
    text: rader.join('\n'),
  };
  if (bilagor.length) payload.attachments = bilagor;

  let res;
  try {
    res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });
  } catch {
    return svar(502, { ok: false, error: 'skickning-misslyckades' });
  }
  if (!res.ok) {
    return svar(502, { ok: false, error: 'skickning-misslyckades' });
  }
  return svar(200, { ok: true });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const ikon = { '/images/apple-touch-icon.png': 'apple', '/images/icon-192.png': 'i192', '/images/icon-512.png': 'i512' }[url.pathname];
    if (ikon) {
      const bytes = Uint8Array.from(atob(IKONER[ikon]), (c) => c.charCodeAt(0));
      return new Response(bytes, { headers: { 'Content-Type': 'image/png', 'Cache-Control': 'public, max-age=604800' } });
    }
    if (url.pathname === '/api/offert') {
      if (request.method !== 'POST') {
        return svar(405, { ok: false, error: 'metod-ej-tillaten' });
      }
      return hanteraOffert(request, env);
    }
    if (url.pathname === '/api/kontakt') {
      if (request.method !== 'POST') {
        return svar(405, { ok: false, error: 'metod-ej-tillaten' });
      }
      return hanteraKontakt(request, env);
    }
    if (url.pathname.startsWith('/api/')) {
      return svar(404, { ok: false, error: 'hittades-inte' });
    }
    // Allt annat: statiska sidor/filer, exakt som förut.
    return env.ASSETS.fetch(request);
  },
};
