'use strict';
/* Nora: reine Webseite. Das Denken übernehmen offene KI-Modelle über puter.js. */

// ---------- Einstellungen: hier lassen sich Modelle und Stimmen ändern ----------
const MODELS = [
  { id: 'mini',  name: 'Funke 1.1',  short: 'Funke',  about: 'Am schnellsten, für einfache Fragen', base: 'Gemma 4',         api: 'gemma-4-26b-a4b-it',   see: true,  rays: 3 },
  { id: 'basis', name: 'Komet 1.1', short: 'Komet', about: 'Gut für den Alltag',                  base: 'DeepSeek 4.1',    api: 'deepseek-v4.1-flash',  see: true,  rays: 5, effort: 'low' },
  { id: 'plus',  name: 'Stern 1.1',  short: 'Stern',  about: 'Denkt gründlicher nach',              base: 'Qwen 3.8',        api: 'qwen3.8-27b',          see: true,  rays: 7, effort: 'medium' },
  { id: 'pro',   name: 'Sonne 1.1',   short: 'Sonne',   about: 'Stark bei Programmieren und Mathe',   base: 'DeepSeek 4 Pro',  api: 'deepseek-v4-pro-0813', see: false, rays: 10, effort: 'medium' },
  { id: 'max',   name: 'Supernova 1.1',   short: 'Supernova',   about: 'Am schlausten, braucht am längsten', base: 'Qwen 3.8 (2,4 T)', api: 'qwen3.8-2.4t-a95b',   see: false, rays: 14, effort: 'high' },
];
const IMAGE = { quick: { model: '@cf/black-forest-labs/flux-1-schnell' }, fine: { model: 'seedream-5-0-lite-260128', quality: '2K' } };
const VIDEO = { quick: { model: 'minimax-h3-lite', size: '480p', cent: 2.5 }, fine: { model: 'minimax-h3', size: '768p', cent: 8 } };
const VOICES = [
  { id: 'Vicki',  about: 'Frauenstimme', local: /katja|hedda|female|anna/i },
  { id: 'Daniel', about: 'Männerstimme', local: /stefan|conrad|markus|male/i },
];

// ---------- Helfer ----------
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const P = {
  menu: 'M4 7h16M4 12h16M4 17h10', x: 'M6 6l12 12M18 6L6 18', plus: 'M12 5v14M5 12h14', pen: 'M4 20l1-4L16 5l3 3L8 19l-4 1M14 7l3 3',
  mic: 'M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3M5 11a7 7 0 0 0 14 0M12 18v3', wave: 'M4 10v4M8 6v12M12 3v18M16 7v10M20 10v4',
  up: 'M12 20V5M5 12l7-7 7 7', stop: 'M7 7h10v10H7z', img: 'M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15 9h.01', vid: 'M3 6h12v12H3zM15 10l6-3v10l-6-3',
  clip: 'M20 11l-8.5 8.5a5 5 0 0 1-7-7L13 4a3.4 3.4 0 0 1 5 5l-8.500 8.500a1.700 1.700 0 0 1-2.500-2.500L14 8', copy: 'M9 9h11v11H9zM5 15H4V4h11v1', say: 'M4 10v4h4l5 4V6L8 10zM17 9a4 4 0 0 1 0 6',
  redo: 'M4 12a8 8 0 1 0 3-6.200M4 4v5h5', save: 'M12 4v11M7 11l5 5 5-5M5 20h14', bin: 'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13', code: 'M8 7l-5 5 5 5M16 7l5 5-5 5', out: 'M10 4H5v16h5M14 8l4 4-4 4M18 12H9', bulb: 'M9 18h6M10 21h4M12 3a6 6 0 0 0-3.500 11V16h7v-2A6 6 0 0 0 12 3'
};
const icon = (n, s = 20) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${P[n]}"/></svg>`;
const spark = n => { const w = n > 8 ? 4.6 : 7; let s = ''; for (let i = 0; i < n; i++) s += `<path d="M0-47C${w - 2}-20 ${w}-12 ${w} 0a${w} ${w} 0 0 1-${2 * w} 0C-${w}-12-${w - 2}-20 0-47Z" transform="rotate(${360 / n * i})"/>`; return `<svg viewBox="-50 -50 100 100" fill="currentColor" aria-hidden="true">${s}</svg>`; };
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('nora.' + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('nora.' + k, JSON.stringify(v)); } catch { /* Speicher voll oder gesperrt */ } } };
const setIcon = (id, n, s) => { $(id).innerHTML = icon(n, s); };
function btn(name, label, fn) { const b = el('button', 'ic'); b.type = 'button'; b.innerHTML = icon(name, 18); b.setAttribute('aria-label', label); b.title = label; b.onclick = fn; return b; }
function toast(text, label, fn) { const t = $('toast'); t.replaceChildren(el('span', '', text)); if (label) { const b = el('button', '', label); b.onclick = () => { t.replaceChildren(); fn(); }; t.append(b); } clearTimeout(toast.t); toast.t = setTimeout(() => t.replaceChildren(), 6000); }

// ---------- Zustand ----------
let chats = [], cur = null, mode = 'chat', tool = null, files = [], busy = null, user = null;
let model = MODELS.find(m => m.id === store.get('model')) || MODELS[1];
let voice = VOICES.find(v => v.id === store.get('voice')) || VOICES[0];
let fine = store.get('fine', false), secs = store.get('secs', 5);
const signed = () => { try { return !!window.puter?.auth?.isSignedIn(); } catch { return false; } };

// ---------- Text schön darstellen (alles wird zuerst entschärft) ----------
function inline(s) {
  const keep = []; const hold = h => `\u0001${keep.push(h) - 1}\u0001`;
  s = s.replace(/`([^`\n]+)`/g, (_, c) => hold(`<code>${esc(c)}</code>`));
  s = esc(s)
    .replace(/\[([^\]\n]+)\]\((https?:\/\/[^\s)]+)\)/g, (_, t, u) => hold(`<a href="${u}" target="_blank" rel="noopener noreferrer">${t}</a>`))
    .replace(/\*\*([^*\n]+(?:\*[^*\n]+)*)\*\*/g, '<b>$1</b>').replace(/(^|[^\w*])\*([^*\s][^*\n]*)\*(?!\w)/g, '$1<i>$2</i>').replace(/~~([^~\n]+)~~/g, '<s>$1</s>');
  for (let i = 0; i < 3; i++) s = s.replace(/\u0001(\d+)\u0001/g, (_, n) => keep[n]);
  return s;
}
function md(src) {
  const L = src.replace(/\r/g, '').replace(/\u0001/g, '').split('\n'), out = []; let i = 0;
  const isList = s => /^\s*([-*+]|\d+[.)])\s+/.test(s);
  while (i < L.length) {
    const l = L[i]; let m;
    if ((m = l.match(/^\s*(```+|~~~+)\s*([\w+#.-]*)/))) {
      const end = m[1].slice(0, 3), b = []; i++;
      while (i < L.length && !L[i].trim().startsWith(end)) b.push(L[i++]);
      const done = i < L.length; i++;
      out.push(`<div class="code" data-lang="${esc(m[2])}" data-done="${done ? 1 : ''}"><pre><code>${esc(b.join('\n'))}</code></pre></div>`); continue;
    }
    if (!l.trim()) { i++; continue; }
    if ((m = l.match(/^(#{1,6})\s+(.*)/))) { const h = Math.min(4, m[1].length + 1); out.push(`<h${h}>${inline(m[2])}</h${h}>`); i++; continue; }
    if (/^\s*([-*_])(\s*\1){2,}\s*$/.test(l)) { out.push('<hr>'); i++; continue; }
    if (l.includes('|') && /^\s*\|?[\s:|-]*-[\s:|-]*$/.test(L[i + 1] || '') && L[i + 1].includes('|')) {
      const cells = r => r.trim().replace(/^\||\|$/g, '').split('|').map(c => inline(c.trim())); let t = `<tr>${cells(l).map(c => `<th>${c}</th>`).join('')}</tr>`; i += 2;
      while (i < L.length && L[i].includes('|') && L[i].trim()) t += `<tr>${cells(L[i++]).map(c => `<td>${c}</td>`).join('')}</tr>`;
      out.push(`<div class="tab"><table>${t}</table></div>`); continue;
    }
    if (/^\s*>/.test(l)) { const b = []; while (i < L.length && /^\s*>/.test(L[i])) b.push(L[i++].replace(/^\s*>\s?/, '')); out.push(`<blockquote>${md(b.join('\n'))}</blockquote>`); continue; }
    if (isList(l)) {
      const base = l.match(/^\s*/)[0].length, num = l.match(/^\s*(\d+)[.)]/), items = [];
      while (i < L.length) {
        const ind = L[i].match(/^\s*/)[0].length;
        if (isList(L[i]) && ind <= base + 1) { if (!!L[i].match(/^\s*\d+[.)]/) !== !!num) break; items.push([L[i++].replace(/^\s*([-*+]|\d+[.)])\s+/, '')]); }
        else if (L[i].trim() && ind > base) items.at(-1).push(L[i++].slice(Math.min(ind, base + 2)));
        else if (!L[i].trim() && L[i + 1] !== undefined && (L[i + 1].match(/^\s*/)[0].length > base || isList(L[i + 1]))) { items.at(-1).push(''); i++; }
        else break;
      }
      out.push(`<${num ? `ol start="${num[1]}"` : 'ul'}>${items.map(x => `<li>${inline(x[0])}${x.length > 1 && x.slice(1).some(y => y.trim()) ? md(x.slice(1).join('\n')) : ''}</li>`).join('')}</${num ? 'ol' : 'ul'}>`); continue;
    }
    const b = [l]; i++;
    while (i < L.length && L[i].trim() && !isList(L[i]) && !/^\s*(#{1,6}\s|>|```|~~~)/.test(L[i])) b.push(L[i++]);
    out.push(`<p>${b.map(inline).join('<br>')}</p>`);
  }
  return out.join('');
}
const plain = s => s.replace(/```[\s\S]*?(```|$)/g, ' Den Programmcode siehst du im Chat. ').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/^\s*\|?[\s:|-]+\|[\s:|-]*$/gm, '').replace(/^\s*(#{1,6}|>|[-*+])\s+/gm, '').replace(/[*_`~#|]+/g, ' ').replace(/[ \t]+/g, ' ').trim();

// ---------- Fehlertexte ----------
function why(e) {
  const c = [e?.code, e?.errorCode, e?.error?.code, e?.error, e?.message, e?.error?.message].filter(x => typeof x === 'string').join(' ');
  if (/insufficient_funds|usage.?limit|allowance|402/i.test(c)) return 'Dein kostenloses Guthaben reicht dafür nicht mehr. Es füllt sich jeden Monat neu auf. Ein kleineres Modell verbraucht weniger.';
  if (/moderation_flagged|content_filter/i.test(c)) return 'Das wurde vom Inhaltsfilter abgelehnt. Beschreibe es bitte anders.';
  if (/too_many_requests|rate_limit|429/i.test(c)) return 'Gerade sind es zu viele Anfragen. Warte kurz und versuche es dann noch einmal.';
  if (/auth_window_closed|popup_blocked|token_|unauthorized|401/i.test(c)) return 'Du bist nicht angemeldet. Melde dich an und versuche es noch einmal.';
  if (/network|failed to fetch|timeout/i.test(c)) return 'Die Verbindung ist abgebrochen. Prüfe dein Internet und versuche es noch einmal.';
  if (/not.?found|provider_unavailable|upstream/i.test(c)) return 'Dieses Modell antwortet gerade nicht. Wähle ein anderes oder versuche es später.';
  return 'Das hat nicht geklappt. Versuche es bitte noch einmal.';
}

// ---------- Konto ----------
let afterLogin = null;
function askLogin(then) { afterLogin = then || null; $('loginErr').textContent = ''; $('login').hidden = false; $('loginGo').focus(); }
$('loginGo').onclick = async () => {
  if (!window.puter) { $('loginErr').textContent = 'Der Anmeldedienst ist nicht erreichbar. Prüfe dein Internet oder deinen Werbeblocker und lade die Seite neu.'; return; }
  $('loginGo').disabled = true;
  try { await puter.auth.signIn(); $('login').hidden = true; await loadAccount(); const f = afterLogin; afterLogin = null; f?.(); }
  catch (e) { $('loginErr').textContent = e?.error === 'popup_blocked' ? 'Dein Browser hat das Anmeldefenster blockiert. Erlaube Pop-ups für diese Seite.' : 'Die Anmeldung wurde nicht abgeschlossen.'; }
  finally { $('loginGo').disabled = false; }
};
$('loginNo').onclick = () => { $('login').hidden = true; afterLogin = null; };
async function loadAccount() {
  if (!signed()) { user = null; drawAccount(); return; }
  try { user = await puter.auth.getUser(); } catch { user = { username: 'Dein Konto' }; }
  drawAccount();
  try {
    const got = await puter.kv.list('chat:', true), known = new Map(chats.map(c => [c.id, c]));
    for (const { value: c } of got || []) if (c?.id && Array.isArray(c.m) && !(known.get(c.id)?.at >= c.at)) known.set(c.id, c);
    const fresh = chats.filter(c => !(got || []).some(g => g.value?.id === c.id));
    chats = [...known.values()].sort((a, b) => b.at - a.at);
    if (cur) cur = chats.find(c => c.id === cur.id) === cur ? cur : (busy ? cur : chats.find(c => c.id === cur.id) || cur);
    fresh.forEach(save); store.set('chats', []); drawList();
  } catch { toast('Deine gespeicherten Gespräche sind gerade nicht erreichbar.'); }
}
async function logout() { await puter.auth.signOut(); user = null; chats = []; openChat(null); drawAccount(); drawList(); }
function drawAccount() {
  const a = $('account'), b = el('button', 'row'); const name = user?.username || '';
  b.innerHTML = user ? `<span class="avatar">${esc(name.slice(0, 1).toUpperCase())}</span><span>${esc(name)}<small>Konto und Guthaben</small></span>` : `<span class="avatar">?</span><span>Anmelden<small>Auch mit Google möglich</small></span>`;
  b.onclick = () => user ? accountMenu(b) : askLogin(); a.replaceChildren(b);
}
async function accountMenu(at) {
  menu(at, [{ h: 'Guthaben in diesem Monat' }, { t: 'Wird geladen …', s: '', key: 'left' }, { i: 'out', t: 'Abmelden', f: logout }]);
  try {
    const a = (await puter.auth.getMonthlyUsage()).allowanceInfo, p = Math.max(0, Math.round(a.remaining / a.monthUsageAllowance * 100));
    const k = $('menu').querySelector('[data-k=left]'); if (k) k.textContent = `Noch ${p} Prozent übrig`;
  } catch { const k = $('menu').querySelector('[data-k=left]'); if (k) k.textContent = 'Nicht abrufbar'; }
}

// ---------- Speichern ----------
const clean = c => JSON.parse(JSON.stringify(c, (k, v) => k.startsWith('_') ? undefined : v));
const queue = {};
function save(c) {
  if (!c.m.length) return;
  if (!signed()) { store.set('chats', chats.slice(0, 20).map(clean)); return; }
  queue[c.id] = (queue[c.id] || Promise.resolve()).then(async () => {
    if (c._gone) return; const d = clean(c);
    while (new Blob([JSON.stringify(d)]).size > 380000 && d.m.length > 2) d.m.splice(0, 2);
    await puter.kv.set('chat:' + c.id, d);
  }).catch(() => toast('Das Gespräch konnte nicht gespeichert werden.'));
}

// ---------- Seitenleiste ----------
function drawList() {
  const q = $('q').value.trim().toLowerCase(), box = $('list'); box.replaceChildren();
  const show = chats.filter(c => !q || (c.title + ' ' + c.m.map(m => m.t || m.p || '').join(' ')).toLowerCase().includes(q));
  if (!show.length) { box.append(el('p', '', q ? 'Nichts gefunden.' : 'Noch keine Gespräche. Schreib Nora einfach etwas.')); return; }
  const day = t => { const d = new Date(); d.setHours(0, 0, 0, 0); return t >= d ? 'Heute' : t >= d - 864e5 ? 'Gestern' : 'Früher'; }; let last = '';
  for (const c of show) {
    const g = day(c.at); if (g !== last) box.append(el('h3', '', last = g));
    const r = el('div', 'item' + (c === cur ? ' on' : '')), b = el('button', '', c.title); b.onclick = () => { openChat(c); narrow(); };
    r.append(b, btn('pen', 'Umbenennen', () => { const i = el('input'); i.value = c.title; i.setAttribute('aria-label', 'Neuer Name'); let over = false; const done = ok => { if (over) return; over = true; if (ok && i.value.trim()) { c.title = i.value.trim(); save(c); } drawList(); }; i.onkeydown = e => { if (e.key === 'Enter') done(true); if (e.key === 'Escape') done(false); }; i.onblur = () => done(true); r.replaceChildren(i); i.focus(); i.select(); }),
      btn('bin', 'Löschen', () => remove(c)));
    box.append(r);
  }
}
function remove(c) {
  const at = chats.indexOf(c); chats.splice(at, 1); c._gone = true; if (cur === c) { busy?.abort(); openChat(null); } drawList();
  if (signed()) puter.kv.del('chat:' + c.id).catch(() => {}); else store.set('chats', chats.map(clean));
  toast('Gespräch gelöscht.', 'Rückgängig', () => { c._gone = false; chats.splice(at, 0, c); save(c); drawList(); });
}
const narrow = () => { if (innerWidth <= 820) document.body.classList.add('closed'); };
function openChat(c) { hush(); cur = c; if (c) setMode(c.mode || 'chat', true); drawThread(); drawList(); }

// ---------- Nachrichten zeichnen ----------
const nodes = new WeakMap();
function drawThread() { $('main').classList.toggle('home', !cur?.m.length); $('thread').replaceChildren(...(cur?.m || []).map(node)); down(true); }
function paint(m) { const old = nodes.get(m); if (old?.isConnected) { const near = nearEnd(); old.replaceWith(node(m)); if (near) down(true); } }
const nearEnd = () => { const s = $('scroll'); return s.scrollHeight - s.scrollTop - s.clientHeight < 130; };
const down = force => { const s = $('scroll'); if (force || nearEnd()) s.scrollTop = s.scrollHeight; };
function node(m) { const n = m.r === 'u' ? userNode(m) : noraNode(m); nodes.set(m, n); return n; }
function userNode(m) {
  const n = el('div', 'u');
  if (m.f?.length) { const p = el('div', 'pics'); for (const f of m.f) { if (f.pic) { const i = el('img'); i.alt = f.n; fileUrl(f).then(u => i.src = u, () => i.replaceWith(el('span', 'f', f.n))); p.append(i); } else p.append(el('span', 'f', f.n)); } n.append(p); }
  if (m.t) n.append(el('div', 't', m.t));
  if (m.t && !busy && cur?.m.at(-2) === m) { const a = el('div', 'acts'); a.append(btn('pen', 'Nachricht bearbeiten', () => { const i = cur.m.indexOf(m); cur.m.splice(i); $('box').value = m.t; grow(); save(cur); drawThread(); $('box').focus(); })); n.append(a); }
  return n;
}
function noraNode(m) {
  const n = el('div', 'a' + (m._s ? ' busy' : '')), k = el('span', 'mark'), b = el('div'); k.innerHTML = spark((MODELS.find(x => x.id === m.lv) || model).rays); n.append(k, b);
  if (m.k === 'img' || m.k === 'vid') {
    const box = el('div', 'media'); b.append(box);
    if (m._s) { const w = el('div', 'wait'); w.innerHTML = `<span class="mark">${spark(9)}</span>`; w.append(el('span', 'st', m._s)); box.append(w); }
    else if (m.path || m._url) {
      const v = el(m.k === 'img' ? 'img' : 'video'); if (m.k === 'vid') { v.controls = true; v.playsInline = true; v.loop = true; } else v.alt = m.p;
      v.onload = v.onloadeddata = () => down(); box.append(v);
      mediaUrl(m).then(u => v.src = u, () => v.replaceWith(el('p', 'err', 'Diese Datei ist nicht mehr vorhanden.')));
    }
    if (m.p && !m.err) box.append(el('p', '', m.p));
  } else if (m.k === 'ask') {
    const q = el('div', 'ask'), c = VIDEO[fine ? 'fine' : 'quick'].cent * secs;
    q.append(el('p', '', `Soll ich dieses Video erstellen? ${secs} Sekunden brauchen etwa ${c.toLocaleString('de-DE', { maximumFractionDigits: 0 })} US-Cent von deinem Guthaben.`), el('p', 'st', m.p));
    const y = el('button', 'main', 'Video erstellen'), x = el('button', 'quiet', 'Nein'); y.onclick = () => { if (!busy) run(m, () => makeVideo(m, m.p)); }; x.onclick = () => { m.k = 'text'; m.t = 'Alles klar, ich erstelle das Video nicht.'; paint(m); save(cur); }; q.append(y, x); b.append(q);
  } else {
    const t = el('div', 'md'); if (m.t) { t.innerHTML = md(m.t); if (!m._s) codeBars(t); } b.append(t);
    if (m._s && !m.t) b.append(el('span', 'st', m._s));
  }
  if (m.err) b.append(el('p', 'err', m.err));
  if (!m._s && m.k !== 'ask') {
    const a = el('div', 'acts');
    if (m.k === 'text' && m.t) { a.append(btn('copy', 'Kopieren', () => copy(m.t)), btn('say', 'Vorlesen', e => { const b = e.currentTarget; if (talking) { hush(); return; } b.classList.add('on'); speak(m.t).finally(() => b.classList.remove('on')); }), btn('save', 'Als Datei speichern', () => download(new Blob([m.t], { type: 'text/markdown' }), 'nora-text.md'))); }
    if ((m.k === 'img' || m.k === 'vid') && (m.path || m._url)) a.append(btn('save', 'Herunterladen', async () => { try { const u = await mediaUrl(m); if (u.startsWith('blob:') || u.startsWith('data:')) download(u, m.k === 'img' ? 'nora-bild.png' : 'nora-video.mp4'); else open(u, '_blank', 'noopener'); } catch { toast('Die Datei ist nicht mehr vorhanden.'); } }));
    if (cur?.m.at(-1) === m) a.append(btn('redo', 'Neu erstellen', () => { if (busy) return; const u = cur.m.at(-2); if (u?.r === 'u') { cur.m.pop(); reply(cur, u); } }));
    const lv = MODELS.find(x => x.id === m.lv); if (lv) a.append(el('small', '', m.note || lv.name)); b.append(a);
  }
  return n;
}
function codeBars(root) {
  root.querySelectorAll('.code').forEach(c => {
    const src = c.querySelector('code').textContent, lang = c.dataset.lang.toLowerCase(), bar = el('div'), add = (t, f) => { const b = el('button', '', t); b.type = 'button'; b.onclick = f; bar.append(b); return b; };
    bar.append(el('span', '', lang || 'Code'), el('span', 'gap'));
    if (/^(html|svg)$/.test(lang) || /^\s*<!doctype html/i.test(src)) { const r = add('Starten', () => { const f = c.querySelector('iframe'); if (f) { f.remove(); r.textContent = 'Starten'; return; } const i = el('iframe'); i.sandbox = 'allow-scripts allow-modals allow-pointer-lock'; i.title = 'Vorschau'; i.srcdoc = src; c.append(i); r.textContent = 'Beenden'; i.scrollIntoView({ block: 'nearest' }); }); }
    add('Kopieren', () => copy(src));
    const ext = { python: 'py', javascript: 'js', typescript: 'ts', markdown: 'md', bash: 'sh', csharp: 'cs', 'c++': 'cpp', text: 'txt' }[lang] || lang.replace(/[^a-z0-9]/g, '') || 'txt';
    add('Speichern', () => download(new Blob([src], { type: 'text/plain' }), 'nora-code.' + ext)); c.prepend(bar);
  });
}
const copy = t => navigator.clipboard.writeText(t).then(() => toast('Kopiert.'), () => toast('Kopieren ist hier nicht erlaubt.'));
function download(what, name) { const a = el('a'); const u = typeof what === 'string' ? what : URL.createObjectURL(what); a.href = u; a.download = name; document.body.append(a); a.click(); a.remove(); if (typeof what !== 'string') setTimeout(() => URL.revokeObjectURL(u), 5000); }
async function mediaUrl(m) { if (m._url) return m._url; return m._url = URL.createObjectURL(await puter.fs.read(m.path)); }
async function fileUrl(f) { if (f._url) return f._url; return f._url = URL.createObjectURL(await puter.fs.read(f.path)); }

// ---------- Die KI fragen ----------
function rules(spoken) {
  return `Du bist Nora, eine freundliche, kluge KI. Du antwortest in der Sprache der Person, meistens auf Deutsch, und sagst du.
Heute ist ${new Date().toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}. Du hast keinen Zugriff auf das Internet: Sag ehrlich, wenn du etwas Aktuelles nicht wissen kannst, und erfinde nichts.
Du läufst als "${model.name}". Technisch steckt dahinter das offene Modell ${model.base}. Sag das ehrlich, wenn jemand danach fragt.
Du kannst alles beantworten, erklären, schreiben, rechnen, übersetzen und programmieren. Gib Programmcode immer vollständig in einem Codeblock mit Sprachangabe. Webseiten und kleine Spiele schreibst du als eine einzige HTML-Datei, denn die Person kann sie direkt im Chat starten. Schreibe Formeln als normalen Text, nicht in LaTeX.
Du kannst Bilder und Videos erstellen. Möchte die Person ein Bild, dann antworte NUR mit [[BILD: genaue Beschreibung des Bildes]]. Möchte sie ein Video, dann antworte NUR mit [[VIDEO: genaue Beschreibung von Szene, Bewegung und Ton]]. Schreibe dabei die ganze Beschreibung neu, auch wenn ein früheres Bild geändert werden soll.
${mode === 'work' ? 'Gerade ist der Modus Arbeiten aktiv. Liefere ein fertiges, gut gegliedertes Ergebnis, das man direkt verwenden kann, und nenne am Ende kurz, was noch offen ist.' : 'Antworte klar und so kurz wie sinnvoll.'}
${spoken ? 'Die Person spricht gerade mit dir, deine Antwort wird vorgelesen. Antworte in ein bis vier natürlichen Sätzen, ohne Listen, Überschriften oder Zeichen wie Sternchen.' : ''}`;
}
function history(c, upto) {
  const all = c.m.slice(0, c.m.indexOf(upto) + 1), out = []; let size = 0, pics = false;
  for (let i = all.length - 1; i >= 0 && out.length < 40; i--) {
    const m = all[i]; let t = m.r === 'u' ? m.t || '' : m.k === 'img' ? `[[BILD: ${m.p}]]` : m.k === 'vid' || m.k === 'ask' ? `[[VIDEO: ${m.p}]]` : m.t || '';
    if (m.r === 'u') for (const f of m.f || []) if (f.text) t += `\n\nDatei "${f.n}":\n${f.text}`;
    if (!t && !m.f?.length) continue; size += t.length; if (size > 160000 && out.length) break;
    const p = !pics && m.r === 'u' ? (m.f || []).filter(f => f.pic && f.path) : [];
    if (p.length) { pics = true; out.unshift({ role: 'user', content: [...p.map(f => ({ type: 'file', puter_path: f.path })), { type: 'text', text: t || 'Was siehst du auf dem Bild?' }] }); }
    else out.unshift({ role: m.r === 'u' ? 'user' : 'assistant', content: t || '(Bild)' });
  }
  return { list: out, pics };
}
async function think(c, u, a, spoken) {
  const h = history(c, u); let m = model;
  if (h.pics && !m.see) { m = MODELS.find(x => x.id === 'plus'); a.note = `${m.name}, weil ${model.short} keine Bilder sehen kann`; }
  const opt = { model: m.api, stream: true, signal: busy.signal }; if (m.effort) opt.reasoning_effort = spoken ? 'low' : m.effort;
  const res = await puter.ai.chat([{ role: 'system', content: rules(spoken) }, ...h.list], opt);
  let text = '', drawn = 0;
  for await (const p of res) {
    if (busy.signal.aborted) break;
    if (p.type === 'error') throw p;
    if (p.type === 'text' || (!p.type && p.text)) {
      text += p.text; if (/^\s*\[/.test(text) && text.length < 9 || /^\s*\[\[(BILD|VIDEO)/i.test(text)) continue;
      a.t = text; if (performance.now() - drawn > 90) { drawn = performance.now(); live(a); }
    }
  }
  if (busy.signal.aborted) { a.t = /^\s*\[\[/.test(text) ? '' : text; if (!a.t) a.err = 'Angehalten.'; return; }
  const g = text.match(/\[\[(BILD|VIDEO)\s*:\s*([\s\S]+?)\]\]/i);
  if (g) { a.t = ''; a.p = g[2].trim(); if (/bild/i.test(g[1])) await makeImage(a, a.p); else a.k = 'ask'; return; }
  a.t = text.trim(); if (!a.t) throw { code: 'empty' };
}
function live(a) { const n = nodes.get(a)?.querySelector('.md'); if (!n) return; const near = nearEnd(); n.innerHTML = md(a.t); n.parentNode.querySelector('.st')?.remove(); if (near) down(true); }
async function makeImage(a, prompt, u) {
  a.k = 'img'; a.p = prompt; a._s = 'Ich male dein Bild …'; paint(a);
  const src = (u?.f || []).filter(f => f.pic && f.path).map(f => f.path), q = src.length || fine ? IMAGE.fine : IMAGE.quick, path = `nora-bild-${uid()}.png`;
  const o = { ...q, puter_output_path: path }; if (src.length) o.input_images = src; else if (fine) o.ratio = { w: 4, h: 3 };
  const img = await puter.ai.txt2img(prompt, o); if (busy?.signal.aborted) { a.err = 'Angehalten.'; return; }
  a._url = img.src; a.path = path;
}
async function makeVideo(a, prompt, u) {
  a.k = 'vid'; a.p = prompt; a._s = 'Ich drehe dein Video. Das kann einige Minuten dauern.'; paint(a);
  const q = VIDEO[fine ? 'fine' : 'quick'], path = `nora-video-${uid()}.mp4`, pic = (u?.f || []).find(f => f.pic && f.path);
  const o = { model: q.model, size: q.size, seconds: secs, puter_output_path: path }; if (pic) o.input_reference = pic.path;
  const v = await puter.ai.txt2vid(prompt, o); if (busy?.signal.aborted) { a.err = 'Angehalten.'; return; }
  a._url = v.src; a.path = path;
}
async function run(a, job) {
  const c = cur; busy = new AbortController(); const mine = busy; a.err = ''; a._s = a._s || 'Nora denkt nach …'; setGo(); paint(a);
  const t0 = Date.now(), tick = setInterval(() => { const s = nodes.get(a)?.querySelector('.st'); if (s && a._s) s.textContent = `${a._s} ${Math.round((Date.now() - t0) / 1000)} s`; }, 1000);
  const stop = new Promise((_, no) => mine.signal.addEventListener('abort', () => no({ stopped: true })));
  try { await Promise.race([job(), stop]); }
  catch (e) { if (e?.stopped || e?.name === 'AbortError') { if (!a.t) a.err = 'Angehalten.'; } else { console.error('Nora:', e); a.err = why(e); if (/nicht angemeldet/.test(a.err)) askLogin(); } }
  finally { clearInterval(tick); delete a._s; if (busy === mine) busy = null; c.at = Date.now(); setGo(); if (cur === c) { const near = nearEnd(); paint(a); const u = c.m.at(-2); if (u) paint(u); if (near) down(true); } if (chats.includes(c)) { chats.sort((x, y) => y.at - x.at); save(c); drawList(); } }
}
async function reply(c, u, spoken) {
  const a = { r: 'a', k: 'text', t: '', lv: model.id }; c.m.push(a); drawThread();
  await run(a, () => u.tool === 'img' ? makeImage(a, u.t, u) : u.tool === 'vid' ? makeVideo(a, u.t, u) : think(c, u, a, spoken));
  return a;
}
async function send(text, spoken) {
  text = text.trim(); if (busy) { toast('Nora ist noch mit der letzten Antwort beschäftigt.'); return; } if (!text && !files.length) return;
  if (!signed()) { askLogin(() => send(text, spoken)); return; }
  if (tool && !text) { toast('Beschreibe kurz, was du sehen möchtest.'); return; }
  const list = files, t = tool; files = []; $('box').value = ''; grow(); drawFiles(); setTool(null);
  try {
    for (const f of list) if (f.blob && !f.path) { f.path = `nora-datei-${uid()}.jpg`; await puter.fs.write(f.path, f.blob); }
  } catch (e) { files = list; $('box').value = text; drawFiles(); setTool(t); toast(why(e)); return; }
  if (!cur) { cur = { id: uid(), title: (text || list[0].n).replace(/\s+/g, ' ').slice(0, 48), mode, at: Date.now(), m: [] }; chats.unshift(cur); }
  const u = { r: 'u', t: text, tool: t || undefined, f: list.map(({ n, pic, path, text, _url }) => ({ n, pic, path, text, _url })) }; cur.m.push(u);
  return reply(cur, u, spoken);
}

// ---------- Eingabe ----------
const grow = () => { const b = $('box'); b.style.height = 'auto'; b.style.height = Math.min(230, b.scrollHeight) + 'px'; setGo(); };
function setGo() { const g = $('go'), typed = $('box').value.trim() || files.length; const s = busy ? ['stop', 'Anhalten'] : typed ? ['up', 'Senden'] : ['wave', 'Mit Nora sprechen']; g.innerHTML = icon(s[0], 21); g.setAttribute('aria-label', s[1]); g.title = s[1]; }
$('box').oninput = grow;
$('box').onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); send($('box').value); } };
$('form').onsubmit = e => { e.preventDefault(); if (busy) busy.abort(); else if ($('box').value.trim() || files.length) send($('box').value); else openVoice(); };
const TOOLS = { img: ['img', 'Bild', 'Beschreibe dein Bild'], vid: ['vid', 'Video', 'Beschreibe dein Video'] };
function setTool(t) { tool = t; const c = $('tool'); c.hidden = !t; if (t) { c.innerHTML = icon(TOOLS[t][0], 17) + TOOLS[t][1] + icon('x', 14); c.setAttribute('aria-label', TOOLS[t][1] + ' ausschalten'); } $('box').placeholder = t ? TOOLS[t][2] : mode === 'work' ? 'Mit Nora arbeiten' : 'Nora fragen'; }
$('tool').onclick = () => setTool(null);
async function addFiles(list) {
  for (const f of list) {
    if (files.length >= 6) { toast('Höchstens sechs Dateien auf einmal.'); break; }
    if (f.type.startsWith('image/')) { try { files.push(await shrink(f)); } catch { toast(`${f.name} lässt sich nicht öffnen.`); } }
    else if (f.size > 1.5e6) toast(`${f.name} ist zu groß.`);
    else { const t = await f.text(); if (t.includes('\u0000')) toast(`${f.name} ist keine Textdatei.`); else files.push({ n: f.name, text: t.slice(0, 80000) }); }
  }
  drawFiles(); setGo();
}
async function shrink(f) { const b = await createImageBitmap(f), k = Math.min(1, 1400 / Math.max(b.width, b.height)), c = el('canvas'); c.width = b.width * k; c.height = b.height * k; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(b, 0, 0, c.width, c.height); const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', .88)); return { n: f.name, pic: true, blob, _url: URL.createObjectURL(blob) }; }
function drawFiles() { $('files').replaceChildren(...files.map(f => { const d = el('div', 'f'); if (f.pic) { const i = el('img'); i.src = f._url; i.alt = ''; d.append(i); } d.append(el('span', '', f.n), btn('x', f.n + ' entfernen', () => { files = files.filter(x => x !== f); drawFiles(); setGo(); })); return d; })); }
$('file').onchange = e => { addFiles([...e.target.files]); e.target.value = ''; };
$('box').onpaste = e => { const f = [...e.clipboardData.files]; if (f.length) { e.preventDefault(); addFiles(f); } };
addEventListener('dragover', e => { e.preventDefault(); $('form').classList.add('drop'); });
addEventListener('dragleave', e => { if (!e.relatedTarget) $('form').classList.remove('drop'); });
addEventListener('drop', e => { e.preventDefault(); $('form').classList.remove('drop'); addFiles([...e.dataTransfer.files]); });

// ---------- Menüs ----------
let menuAt = null;
function menu(at, items) {
  const box = $('menu'); if (menuAt === at) return closeMenu(); menuAt = at; box.replaceChildren();
  for (const x of items) {
    if (x.h) { box.append(el('h4', '', x.h)); continue; }
    const b = el('button', x.on ? 'on' : ''); b.type = 'button'; b.setAttribute('role', 'menuitem'); b.innerHTML = (x.rays ? `<span class="mark">${spark(x.rays)}</span>` : x.i ? icon(x.i) : '') + `<span><span${x.key ? ` data-k="${x.key}"` : ''}>${esc(x.t)}</span>${x.s ? `<small>${esc(x.s)}</small>` : ''}</span>`;
    b.onclick = () => { if (!x.f) return; closeMenu(); x.f(); }; box.append(b);
  }
  box.hidden = false; const r = at.getBoundingClientRect(), w = box.offsetWidth, h = box.offsetHeight;
  box.style.left = Math.max(12, Math.min(r.left, innerWidth - w - 12)) + 'px'; box.style.top = Math.max(12, r.top - h - 8 > 0 ? r.top - h - 8 : Math.min(r.bottom + 8, innerHeight - h - 12)) + 'px';
  box.querySelector('button')?.focus();
}
function closeMenu() { $('menu').hidden = true; menuAt?.focus?.(); menuAt = null; }
addEventListener('pointerdown', e => { if (menuAt && !$('menu').contains(e.target) && !menuAt.contains(e.target)) { $('menu').hidden = true; menuAt = null; } });
addEventListener('keydown', e => {
  if (menuAt && /^Arrow(Up|Down)$/.test(e.key)) { e.preventDefault(); const b = [...$('menu').querySelectorAll('button')], i = b.indexOf(document.activeElement); b[(i + (e.key === 'ArrowDown' ? 1 : -1) + b.length) % b.length].focus(); }
  if (e.key === 'Escape') { if (menuAt) closeMenu(); else if (!$('voice').hidden) closeVoice(); else if (!$('login').hidden) $('loginNo').click(); }
});
$('plus').onclick = () => menu($('plus'), [
  { i: 'img', t: 'Bild erstellen', s: 'Beschreibe es, Nora malt es', f: () => { setTool('img'); $('box').focus(); } },
  { i: 'vid', t: 'Video erstellen', s: `${secs} Sekunden mit Ton`, f: () => { setTool('vid'); $('box').focus(); } },
  { i: 'clip', t: 'Bild oder Datei anhängen', s: 'Fotos, Texte und Programmcode', f: () => $('file').click() },
  { h: 'Bilder und Videos' },
  { i: fine ? 'bulb' : 'up', t: fine ? 'Qualität: Hoch' : 'Qualität: Schnell', s: fine ? 'Schöner, verbraucht mehr Guthaben' : 'Verbraucht wenig Guthaben', f: () => { fine = !fine; store.set('fine', fine); toast(fine ? 'Hohe Qualität ist an.' : 'Schnelle Qualität ist an.'); } },
  { i: 'redo', t: `Videolänge: ${secs} Sekunden`, s: 'Antippen zum Ändern', f: () => { secs = { 5: 10, 10: 15, 15: 5 }[secs] || 5; store.set('secs', secs); toast(`Videos dauern jetzt ${secs} Sekunden.`); } },
]);
$('model').onclick = () => menu($('model'), [{ h: 'Modelle' }, ...MODELS.map(m => ({ rays: m.rays, t: m.name, s: `${m.about}. Läuft mit ${m.base}.`, on: m === model, f: () => setModel(m) }))]);
function setModel(m) { model = m; store.set('model', m.id); $('model').innerHTML = `${m.short}<span>1.1</span>`; $('model').setAttribute('aria-label', 'Modell: ' + m.name); $('bigMark').innerHTML = spark(m.rays); $('orbMark').innerHTML = spark(m.rays); }
const IDEAS = {
  chat: [['bulb', 'Erkläre schwarze Löcher', 'Erkläre mir einfach, was ein schwarzes Loch ist.'], ['img', 'Bild malen', 'Eine gelbe Stadtbahn fährt bei Sonnenuntergang durch Stuttgart', 'img'], ['vid', 'Video drehen', 'Eine Stadtbahn fährt durch eine verschneite Stadt, sanfte Kamerafahrt, leise Fahrgeräusche', 'vid'], ['code', 'Spiel programmieren', 'Programmiere mir ein Snake-Spiel, das ich mit den Pfeiltasten steuern kann.']],
  work: [['pen', 'Bewerbung schreiben', 'Schreibe mir eine Bewerbung für ein Schülerpraktikum. Frage zuerst nach den wichtigsten Angaben.'], ['bulb', 'Referat vorbereiten', 'Hilf mir, ein Referat von zehn Minuten vorzubereiten. Thema: '], ['code', 'Webseite bauen', 'Baue mir eine schöne Webseite für meinen Verein.']],
};
function setMode(m, quiet) { mode = m; $('mChat').setAttribute('aria-pressed', m === 'chat'); $('mWork').setAttribute('aria-pressed', m === 'work'); $('greet').textContent = m === 'work' ? 'Woran sollen wir arbeiten?' : 'Was beschäftigt dich heute?'; setTool(tool); $('ideas').replaceChildren(...IDEAS[m].map(([i, t, text, k]) => { const b = el('button'); b.innerHTML = icon(i, 18) + esc(t); b.onclick = () => { $('box').value = text; setTool(k || null); grow(); $('box').focus(); }; return b; })); if (!quiet && cur) { cur.mode = m; save(cur); } }
$('mChat').onclick = () => setMode('chat'); $('mWork').onclick = () => setMode('work');

// ---------- Sprechen: Nora liest vor ----------
let talking = null;
function hush() { if (!talking) return; const t = talking; talking = null; t.audio?.pause(); window.speechSynthesis?.cancel(); t.end(); }
async function speak(text) {
  hush(); const me = { end: () => {} }; const over = new Promise(r => me.end = r); talking = me;
  const parts = (plain(text).match(/[^.!?\n]+[.!?]*\s*/g) || []).reduce((a, s) => { if (a.length && (a.at(-1) + s).length < 420) a[a.length - 1] += s; else a.push(s.slice(0, 2900)); return a; }, []).filter(s => /[\p{L}\p{N}]/u.test(s));
  const make = s => puter.ai.txt2speech(s, { provider: 'aws-polly', voice: voice.id, engine: 'neural', language: 'de-DE' }); let next = null, local = !signed();
  try {
    for (let i = 0; i < parts.length && talking === me; i++) {
      let audio = null;
      if (!local) { try { audio = await (next || make(parts[i])); } catch (e) { console.warn('Nora Stimme:', e); local = true; } next = null; }
      if (talking !== me) break;
      if (audio) { if (parts[i + 1]) { next = make(parts[i + 1]); next.catch(() => {}); } me.audio = audio; await Promise.race([over, new Promise((ok, no) => { audio.onended = ok; audio.onerror = no; audio.play().catch(no); })]); }
      else await Promise.race([over, sayLocal(parts[i])]);
    }
  } catch (e) { console.warn('Nora Stimme:', e); toast('Das Vorlesen hat nicht geklappt.'); }
  finally { if (talking === me) talking = null; }
}
function sayLocal(s) { return new Promise((ok, no) => { if (!window.speechSynthesis) return no({ code: 'no_voice' }); const u = new SpeechSynthesisUtterance(s), de = speechSynthesis.getVoices().filter(v => v.lang.startsWith('de')); u.lang = 'de-DE'; u.voice = de.find(v => voice.local.test(v.name)) || de[VOICES.indexOf(voice)] || de[0] || null; u.onend = ok; u.onerror = ok; speechSynthesis.speak(u); }); }

// ---------- Zuhören ----------
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
let ear = null;
/* Hört einen Satz lang zu. onText bekommt den Zwischenstand, das Ergebnis ist der ganze Text. */
function listen(onText) {
  if (SR) return new Promise((ok, no) => {
    const r = new SR(); let text = '', bad = null; r.lang = 'de-DE'; r.interimResults = true; r.continuous = false; ear = { stop: () => r.stop() };
    r.onresult = e => { text = [...e.results].map(x => x[0].transcript).join(''); onText(text); }; r.onerror = e => { if (!/no-speech|aborted/.test(e.error)) bad = e.error; }; r.onend = () => { ear = null; bad ? no({ code: bad }) : ok(text.trim()); };
    try { r.start(); } catch (e) { ear = null; no(e); }
  });
  return record();
}
async function record() {
  if (!signed()) throw { code: 'login' };
  const s = await navigator.mediaDevices.getUserMedia({ audio: true }), r = new MediaRecorder(s), d = []; r.ondataavailable = e => d.push(e.data);
  const end = new Promise(x => r.onstop = x); r.start(); const t = setTimeout(() => r.state !== 'inactive' && r.stop(), 60000); ear = { stop: () => r.state !== 'inactive' && r.stop() };
  await end; clearTimeout(t); ear = null; s.getTracks().forEach(x => x.stop()); const o = await puter.ai.speech2txt(new Blob(d, { type: r.mimeType.split(';')[0] }), { language: 'de' }); return (typeof o === 'string' ? o : o.text || '').trim();
}
const earErr = e => /not-allowed|NotAllowed|service-not-allowed/.test((e?.code || '') + (e?.name || '')) ? 'Erlaube bitte das Mikrofon für diese Seite.' : e?.code === 'login' ? 'Melde dich an, um zu sprechen.' : 'Das Mikrofon funktioniert hier nicht.';
$('mic').onclick = async () => {
  if (ear) { ear.stop(); return; } hush(); const b = $('box'), before = b.value ? b.value.replace(/\s*$/, ' ') : ''; $('mic').classList.add('on');
  try { const t = await listen(x => { b.value = before + x; grow(); }); if (t) b.value = before + t; grow(); b.focus(); } catch (e) { toast(earErr(e)); } finally { $('mic').classList.remove('on'); }
};

// ---------- Sprachgespräch ----------
let talkOn = 0;
function openVoice() { if (!signed()) { askLogin(openVoice); return; } $('voice').hidden = false; drawVoices(); $('vText').textContent = ''; $('orb').focus(); turn(); }
function closeVoice() { talkOn++; ear?.stop(); hush(); busy?.abort(); $('voice').hidden = true; $('orb').className = ''; $('go').focus(); }
function face(cls, text) { $('orb').className = cls; $('vState').textContent = text; }
async function turn() {
  const me = ++talkOn, on = () => me === talkOn; let quiet = 0;
  while (on()) {
    face('hear', SR ? 'Ich höre dir zu.' : 'Sprich und tippe dann auf den Funken.'); let t;
    try { t = await listen(x => { if (on()) $('vText').textContent = x; }); } catch (e) { if (on()) face('', earErr(e)); return; }
    if (!on()) return; if (!t) { if (++quiet > 1) { face('', 'Tippe auf den Funken und sprich.'); return; } continue; } quiet = 0;
    $('vText').textContent = t; face('think', 'Nora denkt nach …'); const a = await send(t, true); if (!on()) return;
    const say = !a ? 'Das hat nicht geklappt.' : a.err ? a.err : a.k === 'img' ? 'Dein Bild ist fertig. Du siehst es im Chat.' : a.k === 'ask' ? 'Soll ich das Video wirklich erstellen? Bestätige es bitte im Chat.' : a.t;
    $('vText').textContent = plain(say); face('say', 'Nora spricht. Tippe zum Unterbrechen.'); await speak(say); if (a?.k === 'ask') { closeVoice(); return; }
  }
}
$('orb').onclick = () => { if (ear) ear.stop(); else if (talking) hush(); else if (busy) busy.abort(); else turn(); };
$('vClose').onclick = closeVoice;
function drawVoices() { $('vPick').replaceChildren(...VOICES.map(v => { const b = el('button', v === voice ? 'on' : '', `${v.id}, ${v.about}`); b.setAttribute('aria-pressed', v === voice); b.onclick = () => { voice = v; store.set('voice', v.id); drawVoices(); }; return b; })); }

// ---------- Start ----------
$('brandMark').innerHTML = $('loginMark').innerHTML = spark(7);
setIcon('sideClose', 'menu'); setIcon('sideOpen', 'menu'); setIcon('plus', 'plus', 22); setIcon('mic', 'mic'); setIcon('vClose', 'x');
$('newChat').innerHTML = icon('pen') + 'Neues Gespräch';
$('newChat').onclick = () => { openChat(null); narrow(); $('box').focus(); };
const side = () => document.body.classList.toggle('closed'); $('sideOpen').onclick = side; $('sideClose').onclick = side; $('shade').onclick = side;
$('q').oninput = drawList;
narrow(); setModel(model); setMode('chat', true); setGo();
chats = store.get('chats', []); drawAccount(); drawList(); loadAccount();
if (!window.puter) toast('Der KI-Dienst ist nicht erreichbar. Prüfe dein Internet oder deinen Werbeblocker.');
window.speechSynthesis?.getVoices();
