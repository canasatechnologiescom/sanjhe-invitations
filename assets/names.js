// The couple's names and date, shared by the landing page and the sample invitation.
// A visitor's own names travel in the part of the link after "#", which browsers never send to a server.
window.YOU = (() => {
  const day = { a: 'Aanya', b: 'Kabir', iso: '2027-12-12', own: false };
  const tidy = s => String(s || '').replace(/\s+/g, ' ').trim().slice(0, 14);
  const good = s => /^20\d\d-\d\d-\d\d$/.test(s) && !isNaN(Date.parse(s + 'T12:00:00'));
  const m = /^#for=([^~]*)~([^~]*)~(.*)$/.exec(location.hash);
  if (m) try {
    const a = tidy(decodeURIComponent(m[1])), b = tidy(decodeURIComponent(m[2]));
    if (a && b) Object.assign(day, { a, b, own: true });
    if (good(m[3])) { day.iso = m[3]; day.own = true; }
  } catch (e) {}

  // the wedding is on the chosen date; the first functions are the day before
  const at = k => { const d = new Date(day.iso + 'T12:00:00'); d.setDate(d.getDate() + k - 2); return d; };
  const f = (d, o) => d.toLocaleDateString('en-GB', o);
  const part = k => { const d = at(k); return { d: d.getDate(), wd: f(d, { weekday: 'long' }), mo: f(d, { month: 'long' }), yr: d.getFullYear() }; };
  const long = k => { const p = part(k); return `${p.wd}, ${p.d} ${p.mo}`; };
  const span = () => { const p = part(1), q = part(2); return p.mo === q.mo ? `${p.d} & ${q.d} ${q.mo} ${q.yr}` : `${p.d} ${p.mo} & ${q.d} ${q.mo} ${q.yr}`; };
  const stamp = k => { const d = at(k), z = n => String(n).padStart(2, 0); return `${d.getFullYear()}${z(d.getMonth() + 1)}${z(d.getDate())}`; };
  const link = () => `#for=${encodeURIComponent(day.a)}~${encodeURIComponent(day.b)}~${day.iso}`;

  // writes the names onto the blank card artwork (1200 x 1400)
  const write = (x, blank) => {
    x.clearRect(0, 0, 1200, 1400); x.drawImage(blank, 0, 0, 1200, 1400);
    x.save(); x.globalCompositeOperation = 'source-atop'; x.fillStyle = '#4a0c16'; x.textAlign = 'center'; x.textBaseline = 'alphabetic';
    x.translate(764, 479); x.rotate(2.6 * Math.PI / 180);
    const name = (t, px, dx, y) => { x.font = `${px}px Imperial, cursive`; const w = x.measureText(t).width; if (w > 335) x.font = `${px * 335 / w}px Imperial, cursive`; x.fillText(t, dx, y); };
    name(day.a, 118, 6, -58); name(day.b, 118, -4, 82);
    x.font = 'italic 28px Caslon, serif'; x.fillText('and', -2, -12);
    const s = span().toUpperCase(); let px = 19, w, sp = 2.5;
    do { x.font = `600 ${px}px Caslon, serif`; w = [...s].reduce((n, c) => n + x.measureText(c).width + sp, -sp); } while (w > 330 && (px -= 1) > 10);
    x.textAlign = 'left'; let l = -12 - w / 2; for (const c of s) { x.fillText(c, l, 146); l += x.measureText(c).width + sp; }
    x.restore();
  };
  return { day, tidy, good, part, long, span, stamp, link, write, at };
})();
