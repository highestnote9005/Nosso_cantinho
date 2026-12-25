(() => {
'use strict';
const $ = id => document.getElementById(id);
const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } } };
const safeAudio = s => typeof s === 'string' && s.startsWith('data:audio/');
const safeImg = s => typeof s === 'string' && s.startsWith('data:image/');

/* ---------- aparência ---------- */
const DEF = { color:'#ff6fa5', dark:matchMedia('(prefers-color-scheme: dark)').matches, bg:'plain', fx:'none', radius:22, fs:15, photo:null };
const look = { ...DEF, ...store.get('look', {}) };
const COLORS = [['Rosa','#ff6fa5'],['Azul piscina','#19c3d6'],['Lilás','#a57cf0'],['Pêssego','#ff8f6b'],['Menta','#2fbf8f'],['Cereja','#e0446a'],['Céu','#5b9dff']];
const BGS = [['plain','Liso'],['hearts','Corações'],['dots','Bolinhas'],['grad','Degradê'],['pool','Piscina'],['night','Estrelinhas'],['photo','Minha foto']];
const FXS = [['none','Nenhum'],['hearts','Corações'],['bubbles','Bolhas'],['petals','Pétalas'],['stars','Brilhos'],['snow','Neve']];

function applyLook() {
  const r = document.documentElement.style, c = look.color;
  document.body.classList.toggle('dark', look.dark);
  const n = parseInt(c.slice(1), 16), lum = .299*(n>>16) + .587*(n>>8&255) + .114*(n&255);
  for (const s of [document.body.style]) {
    s.setProperty('--c', c); s.setProperty('--on', lum > 170 ? '#222' : '#fff');
    s.setProperty('--r', look.radius + 'px'); s.setProperty('--fs', look.fs + 'px');
  }
  document.querySelector('meta[name=theme-color]').content = c;
  $('darkBtn').textContent = look.dark ? '☀️' : '🌙';
  const b = $('bg').style, tint = `color-mix(in srgb, ${c} 22%, transparent)`;
  b.background = ''; b.backgroundSize = '';
  const tile = ch => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='70' height='70'><text x='8' y='28' font-size='18' fill='${c}' fill-opacity='.22'>${ch}</text><text x='42' y='60' font-size='12' fill='${c}' fill-opacity='.22'>${ch}</text></svg>`)}")`;
  if (look.bg === 'hearts') b.background = tile('♥');
  if (look.bg === 'night') b.background = tile('✦');
  if (look.bg === 'dots') { b.background = `radial-gradient(${tint} 3px, transparent 4px)`; b.backgroundSize = '26px 26px'; }
  if (look.bg === 'grad') b.background = `linear-gradient(160deg, ${tint}, transparent 45%, color-mix(in srgb, ${c} 45%, transparent))`;
  if (look.bg === 'pool') b.background = `radial-gradient(circle at 20% 15%, #5fe0e855, transparent 45%), radial-gradient(circle at 85% 70%, #19c3d666, transparent 50%), linear-gradient(#19c3d622, #19c3d644)`;
  if (look.bg === 'photo' && safeImg(look.photo)) b.background = `linear-gradient(${look.dark ? '#0008' : '#fff5'}, ${look.dark ? '#0008' : '#fff5'}), url("${look.photo}") center/cover`;
  seed();
}
function save() { if (!store.set('look', look)) alert('Não consegui guardar (foto muito grande?).'); applyLook(); }

/* efeitos */
const cv = $('fx'), cx = cv.getContext('2d');
let parts = [], bursts = [];
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const SYM = { hearts:'♥', petals:'🌸', stars:'✦', snow:'❄', bubbles:'○' };
function resize() { cv.width = innerWidth; cv.height = innerHeight; }
addEventListener('resize', resize); resize();
function seed() {
  wake();
  parts = (look.fx === 'none' || still) ? [] : Array.from({ length: 18 }, () => ({ x:Math.random()*cv.width, y:Math.random()*cv.height, s:10+Math.random()*16, v:.25+Math.random()*.6, p:Math.random()*6 }));
}
let raf = 0;
function wake() { if (!raf && !document.hidden) raf = requestAnimationFrame(frame); }
document.addEventListener('visibilitychange', wake);
function frame() {
  raf = 0;
  cx.clearRect(0, 0, cv.width, cv.height);
  const up = look.fx === 'bubbles' || look.fx === 'hearts';
  cx.fillStyle = look.fx === 'snow' && look.dark ? '#fff' : look.color;
  for (const q of parts) {
    q.y += up ? -q.v : q.v; q.p += .01; q.x += Math.sin(q.p)*.3;
    if (q.y < -30) q.y = cv.height+20; if (q.y > cv.height+30) q.y = -20;
    cx.globalAlpha = look.fx === 'stars' ? .15+.35*Math.abs(Math.sin(q.p*3)) : .35;
    cx.font = q.s + 'px sans-serif'; cx.fillText(SYM[look.fx] || '', q.x, q.y);
  }
  bursts = bursts.filter(q => q.a > 0);
  for (const q of bursts) { q.x += q.dx; q.y += q.dy; q.dy += .15; q.a -= .012; cx.globalAlpha = Math.max(q.a,0); cx.font = q.s+'px sans-serif'; cx.fillText(q.ch, q.x, q.y); }
  cx.globalAlpha = 1; if (parts.length || bursts.length) wake();
}
function burst(ch) { if (still) return; wake(); for (let i=0;i<35;i++) bursts.push({ ch, x:cv.width/2, y:cv.height*.7, dx:(Math.random()-.5)*9, dy:-4-Math.random()*8, s:18+Math.random()*20, a:1 }); }

/* ---------- figurinhas do app (desenhadas aqui) ---------- */
const uri = s => 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 120'>${s}</svg>`);
const face = (y=55, wink) => `<g stroke='#4a2b3a' stroke-width='4' fill='none' stroke-linecap='round'><path d='M44 ${y}h.1'/>${wink ? `<path d='M70 ${y}q6 -5 12 0'/>` : `<path d='M76 ${y}h.1'/>`}<path d='M52 ${y+10}q8 8 16 0'/></g><g fill='#ff5c8a' opacity='.45'><circle cx='35' cy='${y+9}' r='6'/><circle cx='85' cy='${y+9}' r='6'/></g>`;
const word = t => `<text x='60' y='114' font-family='sans-serif' font-weight='900' font-size='17' text-anchor='middle' fill='#e0447a' stroke='#fff' stroke-width='5' paint-order='stroke'>${t}</text>`;
const HEART = c => `<path d='M60 96C30 76 14 60 14 40c0-14 11-24 24-24 9 0 17 5 22 13 5-8 13-13 22-13 13 0 24 10 24 24 0 20-16 36-46 56z' fill='${c}' stroke='#fff' stroke-width='5'/>`;
const CLOUD = `<path d='M30 88c-14 0-22-9-22-20s9-19 20-18c2-17 16-28 32-28s29 11 32 28c12-1 20 8 20 18s-9 20-22 20z' fill='#fff' stroke='#19c3d6' stroke-width='4'/>`;
const BUILT = [
  HEART('#ff7aa8') + face(46) + word('te amo'),
  CLOUD + face(56) + word('saudade'),
  `<circle cx='60' cy='54' r='38' fill='#ffd45c' stroke='#fff' stroke-width='5'/>` + face(48) + word('bom dia'),
  `<path d='M78 14a44 44 0 1 0 24 68 36 36 0 0 1-24-68z' fill='#b9a5ff' stroke='#fff' stroke-width='5'/><g stroke='#4a2b3a' stroke-width='4' fill='none' stroke-linecap='round'><path d='M36 54q5 5 10 0M58 62q5 5 10 0'/></g>` + word('boa noite'),
  `<circle cx='30' cy='26' r='16' fill='#f2b98a'/><circle cx='90' cy='26' r='16' fill='#f2b98a'/><circle cx='60' cy='55' r='40' fill='#f2b98a' stroke='#fff' stroke-width='4'/>` + face(48,true) + word('oi, amor'),
  HEART('#19c3d6') + face(46,true) + word('lindo(a)'),
  `<circle cx='60' cy='56' r='40' fill='#8fe3ec' stroke='#fff' stroke-width='5'/><g stroke='#4a2b3a' stroke-width='4' fill='none' stroke-linecap='round'><path d='M40 48h12M68 48h12M50 74q10 -9 20 0'/></g><path d='M46 56q-8 12 0 15q8-3 0-15' fill='#3a8dff'/>` + word('volta logo'),
  `<rect x='16' y='26' width='88' height='62' rx='12' fill='#fff' stroke='#ff7aa8' stroke-width='5'/><path d='M20 32l40 32 40-32' fill='none' stroke='#ff7aa8' stroke-width='5'/><g transform='translate(42 46) scale(.3)'>${HEART('#ff4f8b')}</g>` + word('um beijo'),
].map(uri);

/* ---------- sala secreta (mensagens cifradas com o código) ---------- */
let me = '', other = '', msgs = [], custom = [], limitN = 80, openId = null, api = { ping() {} };
const other_ = { read:0 };
const BROKERS = ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt'];

const idb = new Promise(ok => { try { const r = indexedDB.open('cantinho', 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => ok(r.result); r.onerror = () => ok(null); } catch { ok(null); } });
const dbGet = async k => { const d = await idb; return d && new Promise(ok => { const r = d.transaction('kv').objectStore('kv').get(k); r.onsuccess = () => ok(r.result); r.onerror = () => ok(null); }); };
const dbSet = async (k, v) => { const d = await idb; d?.transaction('kv','readwrite').objectStore('kv').put(v, k); };

async function room(nick, code) {
  if (!window.mqtt) throw new Error('Sem internet: não consegui carregar o app.');
  if (!crypto.subtle) throw new Error('Abra pelo link https ou pelo Chrome/Edge no computador.');
  const enc = new TextEncoder(), dec = new TextDecoder();
  const base = await crypto.subtle.importKey('raw', enc.encode(code), 'PBKDF2', false, ['deriveBits']);
  const bits = new Uint8Array(await crypto.subtle.deriveBits({ name:'PBKDF2', hash:'SHA-256', salt:enc.encode('nosso-cantinho-v1'), iterations:250000 }, base, 512));
  const key = await crypto.subtle.importKey('raw', bits.slice(0,32), 'AES-GCM', false, ['encrypt','decrypt']);
  const root = 'ncant/' + [...bits.slice(32,48)].map(b => b.toString(16).padStart(2,'0')).join('');
  me = nick.toLocaleLowerCase('pt-BR');
  const saved = await dbGet(root) || {};
  const data = { m:new Map(saved.m || []), s:new Map(saved.s || []), c:new Map(saved.c || []) };
  const seenNudge = new Set();
  let coupleSig = '';
  let dirty = false, stkSig = '', peer = saved.peer || null, typingNow = false, readAt = 0, active = true, saveT, drawT;
  const resent = new Set();

  const seal = async o => { const iv = crypto.getRandomValues(new Uint8Array(12));
    const c = new Uint8Array(await crypto.subtle.encrypt({ name:'AES-GCM', iv }, key, enc.encode(JSON.stringify(o))));
    const out = new Uint8Array(12 + c.length); out.set(iv); out.set(c, 12); return out; };
  const open = async b => JSON.parse(dec.decode(await crypto.subtle.decrypt({ name:'AES-GCM', iv:b.slice(0,12) }, key, b.slice(12))));

  const clients = BROKERS.map(url => mqtt.connect(url, { reconnectPeriod:4000, connectTimeout:10000 }));
  const publish = async (path, o) => { const body = await seal(o); clients.forEach(c => c.publish(root + '/' + path, body, { qos:1, retain:true })); };
  const online = () => {
    const ok = clients.some(c => c.connected);
    $('note').hidden = ok; if (!ok) note('Conectando à sala... verifique a internet.');
  };

  function refresh() {
    clearTimeout(drawT); drawT = setTimeout(() => {
      msgs = [...data.m.values()].filter(m => !m.gone).sort((a,b) => a.ts - b.ts).slice(-limitN);
      custom = [...data.s.values()].filter(x => !x.gone);
      render(); markRead(); paintAva();
      const sig = custom.map(x => x.id + ':' + x.v).join();
      const cs = [...data.c.values()].map(x => x.id + x.v).join() + [...data.m.values()].filter(m => m.type === 'img' && !m.gone).length;
      if (cs !== coupleSig && !(document.activeElement?.tagName === 'INPUT' && $('couple').contains(document.activeElement))) { coupleSig = cs; if (!$('couple').hidden) drawCouple(); }
      if (sig !== stkSig) { stkSig = sig; drawPicker(); }
    }, 80);
    clearTimeout(saveT); saveT = setTimeout(() => {
      if (!dirty) return; dirty = false;
      const keep = [...data.m].sort((a,b) => a[1].ts - b[1].ts).slice(-5000);
      dbSet(root, { m:keep, s:[...data.s], c:[...data.c], peer });
    }, 500);
  }
  function put(kind, o) {
    const old = data[kind].get(o.id);
    if (old && old.v >= o.v) return false;
    data[kind].set(o.id, o); dirty = true; refresh(); return !old;
  }
  async function write(kind, o) { put(kind, o); await publish(kind + '/' + o.id, o); }

  function status() {
    if (!peer) { $('stat').textContent = 'esperando o seu amor entrar...'; return; }
    const age = Date.now() - peer.seen;
    $('name').textContent = peer.name; other = peer.id; other_.read = peer.read || 0;
    $('stat').textContent = age < 45000 && peer.online ? (peer.typing ? 'digitando...' : 'online agora 💚')
      : 'visto ' + new Date(peer.seen).toLocaleString('pt-BR', { day:'2-digit', month:'2-digit', hour:'2-digit', minute:'2-digit' });
  }
  const ping = (x = {}) => { if (!active) return; if ('typing' in x) typingNow = x.typing;
    publish('p/' + encodeURIComponent(me), { id:me, name:nick, seen:Date.now(), online:!document.hidden, typing:typingNow, read:readAt }); };
  function markRead() {
    const l = msgs.filter(m => m.from !== me).at(-1);
    if (l && !document.hidden && l.ts > readAt) { readAt = l.ts; ping(); }
  }

  let queue = Promise.resolve();
  const startedAt = Date.now();
  clients.forEach(c => {
    c.on('connect', () => { c.subscribe(root + '/#', { qos:1 }); online(); ping(); });
    c.on('close', online); c.on('error', () => {});
    c.on('message', (topic, buf) => { queue = queue.then(async () => {
      const [kind] = topic.slice(root.length + 1).split('/');
      const o = await open(new Uint8Array(buf));
      if (kind === 'p') {
        if (o.id === me || (peer && peer.seen > o.seen)) return;
        if (!peer) dirty = true; peer = o; status(); refresh();
        // reenvia minha foto de perfil, caso o broker não a tenha guardado
        const av = data.c.get('ava:' + me);
        if (av && !resent.has(av.id)) { resent.add(av.id); publish('c/' + av.id, av); }
        // reenvia o que a outra pessoa talvez não tenha recebido
        for (const m of data.m.values()) if (m.from === me && !m.gone && m.ts > (o.read || 0) && m.ts < startedAt && !resent.has(m.id)) { resent.add(m.id); publish('m/' + m.id, m); }
      } else if (kind === 'x') {
        if (o.from === me || seenNudge.has(o.id) || Date.now() - o.ts > 300000) return;
        seenNudge.add(o.id); burst('♥'); navigator.vibrate?.([200,100,200,100,400]);
        toast(`${peer?.name || 'Seu amor'} está pensando em você 💕`);
        if (document.hidden) notify('Pensando em você 💕');
      } else if (kind === 'k') {
        if (o.from === me || seenNudge.has(o.id) || Math.abs(Date.now() - o.ts) > 120000) return;
        seenNudge.add(o.id); onCall(o);
      } else if (kind === 'c') { put(kind, o);
      } else if (kind === 'm' || kind === 's') {
        const isNew = put(kind, o);
        if (isNew && kind === 'm' && !o.gone && o.from !== me && o.ts > startedAt) {
          burst('♥');
          if (document.hidden) { document.title = '💌 Nova mensagem'; notify('Chegou mensagem 💕'); }
        }
      }
    }).catch(() => {}); });
  });
  const uid = () => Date.now().toString(36) + '-' + crypto.getRandomValues(new Uint32Array(1))[0].toString(36);
  const change = (kind, id, x) => { const o = data[kind].get(id); return o && write(kind, { ...o, ...x, v:Math.max(Date.now(), o.v + 1) }); };
  setInterval(() => { if (!document.hidden) ping(); status(); }, 15000);
  document.addEventListener('visibilitychange', () => { ping({ typing:false }); if (!document.hidden) { document.title = 'Nosso Cantinho'; markRead(); } });
  $('name').textContent = 'Seu amor'; online(); status(); refresh();
  return {
    ping,
    more: refresh,
    signal: async x => { const body = await seal({ ...x, id:uid(), from:me, ts:Date.now() }); clients.forEach(c => c.publish(root + '/k/' + encodeURIComponent(me), body, { qos:1 })); },
    me,
    react: (id, emoji) => {
      const o = data.m.get(id); if (!o) return;
      const r = { ...o.r }; if (o.heart && o.from !== me && !r[me]) r[me] = '❤️';
      if (r[me] === emoji) delete r[me]; else r[me] = emoji;
      return change('m', id, { r, heart:false });
    },
    couple: () => [...data.c.values()].filter(x => !x.gone),
    setCouple: o => write('c', { ...o, id:o.id || uid(), v:Math.max(Date.now(), (data.c.get(o.id)?.v || 0) + 1) }),
    photos: () => [...data.m.values()].filter(m => m.type === 'img' && !m.gone && safeImg(m.data)).sort((a,b) => b.ts - a.ts),
    nudge: async () => { const body = await seal({ id:uid(), from:me, ts:Date.now() }); clients.forEach(c => c.publish(root + '/x/' + encodeURIComponent(me), body, { qos:1 })); },
    backup: () => seal({ app:'nosso-cantinho', m:[...data.m.values()], s:[...data.s.values()], c:[...data.c.values()] }),
    restore: async buf => {
      const b = await open(buf);
      if (b.app !== 'nosso-cantinho') throw new Error('formato');
      let n = 0;
      for (const kind of ['m','s','c']) for (const o of b[kind] || []) if (o && typeof o.id === 'string' && Number.isFinite(o.v) && put(kind, o) && !o.gone) n++;
      return n;
    },
    send: m => write('m', { ...m, id:uid(), from:me, ts:Date.now(), v:Date.now(), heart:false }),
    heart: (id, v) => change('m', id, { heart:v }),
    del: id => change('m', id, { gone:true, text:'', data:'' }),
    addStk: d => write('s', { id:uid(), data:d, v:Date.now() }),
    delStk: id => change('s', id, { gone:true, data:'' }),
    logout: () => { active = false; store.set('room', null); location.reload(); }
  };
}

/* ---------- avisos ---------- */
async function notify(body) {
  if (window.Notification?.permission !== 'granted') return false;
  const opts = { body, icon:'icon-192.png', tag:'cantinho', renotify:true, vibrate:[200,100,200] };
  try {
    const reg = await navigator.serviceWorker?.getRegistration();
    if (reg?.active) await reg.showNotification('Nosso Cantinho', opts);
    else new Notification('Nosso Cantinho', opts);
    return true;
  } catch (e) { console.warn('Aviso falhou:', e); return false; }
}

/* ---------- tela ---------- */
function note(t) { $('note').textContent = t; $('note').hidden = false; }
let lastLast = null, stick = true;
const nodes = new Map();
function makeRow(first) {
  const row = el('div'), bub = el('div','bub'), meta = el('span','meta'), it = { row, m:first };
  if (first.re) {
    const q = el('span','quote', `${first.re.who === api.me ? 'Você' : $('name').textContent}: ${first.re.txt}`);
    q.onclick = e => { e.stopPropagation(); const t = nodes.get('m:' + first.re.id); if (t) t.row.scrollIntoView({ block:'center', behavior:'smooth' }); else toast('A mensagem não está carregada ou foi apagada.'); };
    bub.append(q);
  }
  if (first.type === 'text') bub.append(first.text);
  else if (first.type === 'audio') {
    const a = el('audio'); a.controls = true; if (safeAudio(first.data)) a.src = first.data;
    a.onclick = e => e.stopPropagation(); bub.append(a);
  } else {
    const src = first.type === 'built' ? BUILT[first.n] : safeImg(first.data) ? first.data : null;
    const img = el('img'); img.alt = first.type === 'img' ? 'Foto' : 'Figurinha'; if (src) img.src = src;
    img.onload = () => { if (stick) $('msgs').scrollTop = $('msgs').scrollHeight; };
    bub.classList.add(first.type === 'img' ? 'media' : 'stk'); bub.append(img);
    if (first.type === 'img') img.onclick = e => { e.stopPropagation(); $('viewImg').src = src; $('view').hidden = false; };
  }
  let tap = 0;
  bub.onclick = () => {
    if (tap) { clearTimeout(tap); tap = 0; api.react(it.m.id, '❤️'); return; }
    tap = setTimeout(() => { tap = 0; openId = openId === it.m.id ? null : it.m.id; render(); }, 280);
  };
  row.append(bub, meta);
  let heart, acts, sig;
  it.update = (m, seen) => {
    it.m = m;
    const open = openId === m.id, next = [m.v, open, seen, m.from === me].join();
    if (next === sig) return;
    sig = next;
    row.className = 'row' + (m.from === me ? ' me' : '');
    heart?.remove(); heart = null;
    const em = [...(m.heart ? ['❤️'] : []), ...Object.values(m.r || {})].join('');
    if (em) bub.append(heart = el('span','heart', em));
    acts?.remove(); acts = null;
    if (open) {
      acts = el('div','acts');
      for (const e of ['❤️','😂','😍','🥺','😮','👍']) { const h = el('button','',e); h.setAttribute('aria-label','Reagir ' + e); h.onclick = () => { openId = null; api.react(m.id, e); render(); }; acts.append(h); }
      const rp = el('button','','Responder ↩️'); rp.onclick = () => { openId = null; reply(it.m); render(); }; acts.append(rp);
      if (m.from === me) { const x = el('button','','Apagar 🗑️'); x.onclick = () => { if (confirm('Apagar para os dois?')) api.del(m.id); }; acts.append(x); }
      row.insertBefore(acts, meta);
    }
    meta.textContent = new Date(m.ts).toLocaleTimeString('pt-BR', { hour:'2-digit', minute:'2-digit' }) + (seen ? ' · visto 💕' : '');
  };
  return it;
}
function render() {
  const box = $('msgs'), oldH = box.scrollHeight, oldT = box.scrollTop;
  stick = oldH - oldT - box.clientHeight < 120;
  const list = [], used = new Set();
  const node = (key, make) => { let it = nodes.get(key); if (!it) nodes.set(key, it = make()); used.add(key); list.push(it.row); return it; };
  if (msgs.length >= limitN) node('more', () => { const b = el('button','','Ver mensagens antigas'); b.id = 'more'; b.onclick = () => { limitN += 80; api.more(); }; return { row:b }; });
  if (!msgs.length) node('empty', () => ({ row:el('div','day','Mande o primeiro "oi" 💌') }));
  let day = '';
  const lastMine = msgs.filter(m => m.from === me).at(-1);
  for (const m of msgs) {
    const ds = new Date(m.ts).toLocaleDateString('pt-BR', { day:'numeric', month:'long', year:'numeric' });
    if (ds !== day) { day = ds; node('day:' + ds, () => ({ row:el('div','day', ds) })); }
    node('m:' + m.id, () => makeRow(m)).update(m, m === lastMine && other_.read >= m.ts);
  }
  for (const [key, it] of nodes) if (!used.has(key)) { it.row.remove(); nodes.delete(key); }
  list.forEach((n, i) => { if (box.children[i] !== n) box.insertBefore(n, box.children[i] || null); });
  const last = msgs.at(-1)?.id, changed = last !== lastLast;
  if (stick || (changed && msgs.at(-1)?.from === me)) box.scrollTop = box.scrollHeight;
  else if (!changed && box.scrollHeight > oldH && oldT < 60) box.scrollTop = oldT + box.scrollHeight - oldH;
  lastLast = last;
}
let replying = null;
function reply(m) {
  const who = m.from === api.me ? 'Você' : $('name').textContent;
  const txt = m.type === 'text' ? m.text.slice(0,80) : { img:'📷 Foto', audio:'🎤 Áudio' }[m.type] || 'Figurinha';
  replying = { id:m.id, who:m.from, txt };
  $('replyTxt').textContent = `Respondendo ${who}: ${txt}`; $('replyBar').hidden = false; $('text').focus();
}
function endReply() { replying = null; $('replyBar').hidden = true; }
$('replyX').onclick = endReply;
let toastT;
function toast(t) { $('toast').textContent = t; $('toast').hidden = false; clearTimeout(toastT); toastT = setTimeout(() => $('toast').hidden = true, 4000); }

/* áudio */
let rec = null;
$('micBtn').onclick = async () => {
  if (rec) return rec.stop();
  if ($('micBtn').disabled) return;
  $('micBtn').disabled = true;
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio:true });
    const type = ['audio/mp4','audio/webm'].find(t => MediaRecorder.isTypeSupported(t));
    const r = rec = new MediaRecorder(stream, { ...(type && { mimeType:type }), audioBitsPerSecond:24000 });
    const chunks = []; let secs = 0;
    const show = () => $('recTime').textContent = `🔴 Gravando ${secs}s de 30s. Toque em ⏹️ para enviar.`;
    const timer = setInterval(() => { secs++; show(); if (secs >= 30) r.stop(); }, 1000);
    r.ondataavailable = e => chunks.push(e.data);
    r.onstop = async () => {
      clearInterval(timer); stream.getTracks().forEach(t => t.stop()); rec = null; $('recBar').hidden = true; $('micBtn').textContent = '🎤';
      if (r.discard) return;
      const data = await raw(new Blob(chunks, { type:r.mimeType }));
      if (data.length > 400000) return alert('Áudio grande demais.');
      send({ type:'audio', data });
    };
    r.start(); show(); $('recBar').hidden = false; $('micBtn').textContent = '⏹️';
  } catch { rec = null; alert('Não consegui usar o microfone. Confira a permissão.'); }
  finally { $('micBtn').disabled = false; }
};
$('recX').onclick = () => { if (rec) { rec.discard = true; rec.stop(); } };

/* pensando em você */
$('nudgeBtn').onclick = async () => {
  if (!api.nudge) return;
  $('nudgeBtn').disabled = true; setTimeout(() => $('nudgeBtn').disabled = false, 10000);
  await api.nudge(); toast('Carinho enviado 💭');
};

/* chamada de voz (WebRTC): o sinal vai cifrado pela sala, o áudio vai direto entre os aparelhos */
let call = null;
const ICE = { iceServers:[{ urls:['stun:stun.l.google.com:19302','stun:stun.cloudflare.com:3478'] }] };
function callUI(stat, ringing) {
  $('call').hidden = false; $('callName').textContent = $('name').textContent; setAva($('callAva'), avaOf(false));
  $('callStat').textContent = stat; $('callYes').hidden = !ringing; $('callMute').hidden = ringing;
  $('callNo').textContent = ringing ? 'Recusar' : 'Desligar';
}
function endCall(msg) {
  const c = call; if (!c) return; call = null;
  clearTimeout(c.timer); clearInterval(c.clock); c.stream?.getTracks().forEach(t => t.stop()); c.pc?.close();
  $('remote').srcObject = null; $('call').hidden = true; $('callMute').textContent = 'Silenciar'; navigator.vibrate?.(0);
  if (msg) toast(msg);
}
function hangUp() { if (call) api.signal({ call:call.id, t:'end' }); endCall('Chamada encerrada'); }
async function peerFor(c) {
  c.stream = await navigator.mediaDevices.getUserMedia({ audio:true });
  if (call !== c) { c.stream.getTracks().forEach(t => t.stop()); throw new Error('cancelada'); }
  const pc = c.pc = new RTCPeerConnection(ICE);
  c.stream.getTracks().forEach(t => pc.addTrack(t, c.stream));
  pc.ontrack = e => { $('remote').srcObject = e.streams[0]; $('remote').play().catch(() => {}); };
  pc.onconnectionstatechange = () => {
    if (call !== c) return;
    if (pc.connectionState === 'connected' && !c.clock) {
      clearTimeout(c.timer); let s = 0;
      const show = () => callUI(`Em chamada ${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`);
      show(); c.clock = setInterval(() => { s++; show(); }, 1000);
    }
    if (pc.connectionState === 'failed') { api.signal({ call:c.id, t:'end' }); endCall('Não consegui conectar. Tentem em outra rede.'); }
  };
  return pc;
}
async function localSdp(pc, desc) {
  await pc.setLocalDescription(desc);
  await new Promise(ok => { if (pc.iceGatheringState === 'complete') return ok(); pc.onicegatheringstatechange = () => pc.iceGatheringState === 'complete' && ok(); setTimeout(ok, 3000); });
  return pc.localDescription.sdp;
}
const failCall = (c, e) => { if (call !== c) return; console.warn(e); api.signal({ call:c.id, t:'end' }); endCall('Não consegui iniciar. Confira a permissão do microfone.'); };
$('callBtn').onclick = async () => {
  if (call || !api.signal) return;
  if (rec) return toast('Termine o áudio antes de ligar.');
  const c = call = { id:String(Date.now()) };
  callUI('Chamando...');
  c.timer = setTimeout(() => { api.signal({ call:c.id, t:'end' }); endCall('Ninguém atendeu'); }, 45000);
  try {
    const pc = await peerFor(c);
    const sdp = await localSdp(pc, await pc.createOffer());
    if (call === c) await api.signal({ call:c.id, t:'offer', sdp });
  } catch (e) { failCall(c, e); }
};
$('callYes').onclick = async () => {
  const c = call; if (!c?.offer || c.answering) return; c.answering = true;
  clearTimeout(c.timer); navigator.vibrate?.(0); callUI('Conectando...');
  c.timer = setTimeout(() => { hangUp(); toast('Não consegui conectar.'); }, 30000);
  try {
    const pc = await peerFor(c);
    await pc.setRemoteDescription({ type:'offer', sdp:c.offer });
    const sdp = await localSdp(pc, await pc.createAnswer());
    if (call === c) await api.signal({ call:c.id, t:'answer', sdp });
  } catch (e) { failCall(c, e); }
};
$('callNo').onclick = hangUp;
$('callMute').onclick = () => {
  const t = call?.stream?.getAudioTracks()[0]; if (!t) return;
  t.enabled = !t.enabled; $('callMute').textContent = t.enabled ? 'Silenciar' : 'Ativar microfone';
};
function onCall(o) {
  if (o.t === 'offer') {
    if (call || rec) return api.signal({ call:o.call, t:'busy' });
    const c = call = { id:o.call, offer:o.sdp };
    callUI('Chamada de voz recebida', true); navigator.vibrate?.([600,400,600,400,600]);
    if (document.hidden) notify('Chamada de voz 📞');
    c.timer = setTimeout(() => endCall('Chamada perdida'), 45000);
  } else if (call?.id === o.call) {
    if (o.t === 'answer') { callUI('Conectando...'); call.pc?.setRemoteDescription({ type:'answer', sdp:o.sdp }).catch(e => console.warn(e)); }
    else endCall(o.t === 'busy' ? 'Seu amor está ocupado' : 'Chamada encerrada');
  }
}

/* nosso cantinho */
const dayNum = (y, m, d) => Date.UTC(y, m, d) / 864e5;
function drawCouple() {
  const s = $('coupleBody'), items = api.couple(), now = new Date(), today = dayNum(now.getFullYear(), now.getMonth(), now.getDate());
  const parts = v => { const [y,m,d] = v.split('-').map(Number); return [y, m-1, d]; };
  const h = el('h2','','Nosso cantinho'), x = el('button','ib','✕'); x.setAttribute('aria-label','Fechar'); x.onclick = () => $('couple').hidden = true; h.append(x);
  s.replaceChildren(h);
  const since = items.find(i => i.id === 'since');
  if (since) { const n = today - dayNum(...parts(since.date)); s.append(el('div','days', String(n)), el('p','', n === 1 ? 'dia juntos' : 'dias juntos')); }
  const start = el('input'); start.type = 'date'; start.value = since?.date || ''; start.setAttribute('aria-label','Início do namoro');
  const okDate = v => v >= '1900-01-01' && v <= '2100-12-31';
  const save = el('button','chip','Salvar'), sinceBox = el('div','chips');
  save.onclick = () => { if (!okDate(start.value)) return alert('Confira a data, com o ano completo.'); document.activeElement?.blur(); api.setCouple({ id:'since', date:start.value }); };
  sinceBox.append(start, save);
  s.append(el('h3','','Juntos desde'), sinceBox, el('h3','','Datas especiais'));
  const next = i => { const [,m,d] = parts(i.date); let t = dayNum(now.getFullYear(), m, d); if (t < today) t = dayNum(now.getFullYear()+1, m, d); return t - today; };
  for (const i of items.filter(i => i.id !== 'since' && i.title).sort((a,b) => next(a) - next(b))) {
    const row = el('div','strip'), n = next(i), del = el('button','chip','Apagar');
    del.onclick = () => confirm('Apagar essa data?') && api.setCouple({ ...i, gone:true });
    row.append(el('span','', `${i.title}: ${n ? `faltam ${n} dia(s)` : 'é hoje! 🎉'}`), del); s.append(row);
  }
  const title = el('input'), date = el('input'), add = el('button','chip','Adicionar data'), form = el('div','chips');
  title.placeholder = 'Ex.: aniversário'; title.maxLength = 40; date.type = 'date'; date.setAttribute('aria-label','Data');
  add.onclick = () => { if (!title.value.trim() || !okDate(date.value)) return alert('Preencha o nome e a data, com o ano completo.'); document.activeElement?.blur(); api.setCouple({ title:title.value.trim(), date:date.value }); };
  form.append(title, date, add); s.append(form, el('h3','','Álbum'));
  const album = el('div','album');
  for (const p of api.photos()) { const i = el('img'); i.src = p.data; i.alt = 'Foto'; i.loading = 'lazy'; i.onclick = () => { $('viewImg').src = p.data; $('view').hidden = false; }; album.append(i); }
  s.append(album.children.length ? album : el('p','','As fotos que vocês enviarem aparecem aqui.'));
}
$('coupleBtn').onclick = () => { if (!api.couple) return; drawCouple(); $('couple').hidden = false; };
$('couple').onclick = e => { if (e.target === $('couple')) $('couple').hidden = true; };

const send = m => api.send(replying ? (m = { ...m, re:replying }, endReply(), m) : m).catch(e => alert('Não foi possível enviar: ' + (e.code || e.message)));
function sendText() {
  const t = $('text').value.trim(); if (!t) return;
  if (t.length > 5000) return alert('Mensagem muito longa.');
  $('text').value = ''; grow(); send({ type:'text', text:t });
  if (/❤|💕|💖|😘|te amo/i.test(t)) burst('♥');
}

/* imagens */
function compress(file, max, type, limit) {
  return new Promise((ok, no) => {
    const url = URL.createObjectURL(file), img = new Image();
    img.onerror = () => { URL.revokeObjectURL(url); no(new Error('Não consegui abrir essa imagem.')); };
    img.onload = () => {
      let m = max, q = .85, out;
      do {
        const k = Math.min(1, m / Math.max(img.width, img.height)), c = el('canvas');
        c.width = Math.max(1, img.width*k|0); c.height = Math.max(1, img.height*k|0);
        const g = c.getContext('2d');
        if (type === 'image/jpeg') { g.fillStyle = '#fff'; g.fillRect(0,0,c.width,c.height); }
        g.drawImage(img, 0, 0, c.width, c.height);
        out = c.toDataURL(type, q); m *= .8; q = Math.max(.6, q - .07);
      } while (out.length > limit && m > 90);
      URL.revokeObjectURL(url); ok(out);
    };
    img.src = url;
  });
}
const raw = f => new Promise(ok => { const r = new FileReader(); r.onload = () => ok(r.result); r.readAsDataURL(f); });
const small = (f, max, type, limit) => f.type === 'image/gif' && f.size*1.37 < limit ? raw(f) : compress(f, max, type, limit);
let pending = null;
async function offer(file) {
  if (!file?.type.startsWith('image/') || !$('login').hidden) return;
  try { pending = await small(file, 1400, 'image/jpeg', 250000); $('prevImg').src = pending; $('preview').hidden = false; }
  catch (e) { alert(e.message); }
}
$('okImg').onclick = () => { if (pending) send({ type:'img', data:pending }); pending = null; $('preview').hidden = true; };
$('cancelImg').onclick = () => { pending = null; $('preview').hidden = true; };
$('view').onclick = () => $('view').hidden = true;
$('imgBtn').onclick = () => $('fImg').click();
$('fImg').onchange = e => { offer(e.target.files[0]); e.target.value = ''; };
addEventListener('paste', e => { const f = [...e.clipboardData.files].find(f => f.type.startsWith('image/')); if (f) { e.preventDefault(); offer(f); } });
addEventListener('dragover', e => { if (e.dataTransfer.types.includes('Files')) { e.preventDefault(); $('drop').hidden = false; } });
addEventListener('dragleave', e => { if (!e.relatedTarget) $('drop').hidden = true; });
addEventListener('drop', e => { e.preventDefault(); $('drop').hidden = true; offer(e.dataTransfer.files[0]); });

/* figurinhas */
$('fStk').onchange = async e => {
  for (const f of e.target.files) try {
    const d = await small(f, 320, 'image/webp', 100000);
    await api.addStk(d);
  } catch (x) { alert(x.message || 'Erro ao criar figurinha'); }
  e.target.value = '';
};
function drawPicker() {
  const p = $('picker'); p.replaceChildren();
  const emo = el('div','emo');
  for (const c of ['❤️','💕','😘','🥰','😍','😂','🥺','😭','😊','🤗','😴','🙈','✨','🌸','🔥','👍']) {
    const b = el('button','',c); b.onclick = () => { const t = $('text'); t.setRangeText(c, t.selectionStart, t.selectionEnd, 'end'); grow(); }; emo.append(b);
  }
  const cell = (src, msg, del) => {
    const w = el('div'), b = el('button','s'), i = el('img'); i.src = src; i.alt = 'Figurinha';
    b.append(i); b.onclick = () => { send(msg); p.hidden = true; }; w.append(b);
    if (del) { const x = el('button','x','✕'); x.setAttribute('aria-label','Excluir figurinha'); x.onclick = () => { if (confirm('Excluir figurinha?')) del(); }; w.append(x); }
    return w;
  };
  const mine = el('div','grid'), add = el('button','s add','+'); add.title = 'Criar figurinha a partir de uma imagem'; add.onclick = () => $('fStk').click();
  const aw = el('div'); aw.append(add); mine.append(aw);
  for (const s of custom) if (safeImg(s.data)) mine.append(cell(s.data, { type:'stk', data:s.data }, () => api.delStk(s.id)));
  const built = el('div','grid'); BUILT.forEach((src, n) => built.append(cell(src, { type:'built', n })));
  p.append(emo, el('h4','','Nossas figurinhas (toque no + para criar)'), mine, el('h4','','Figurinhas do app'), built);
}
$('stkBtn').onclick = () => { $('picker').hidden = !$('picker').hidden; };

/* personalização */
async function saveBackup() {
  const a = el('a'), url = URL.createObjectURL(new Blob([await api.backup()]));
  a.href = url; a.download = `cantinho-${new Date().toISOString().slice(0,10)}.backup`;
  document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 30000);
}
function loadBackup() {
  const f = el('input'); f.type = 'file';
  f.onchange = async () => {
    if (!f.files[0]) return;
    try { const n = await api.restore(new Uint8Array(await f.files[0].arrayBuffer())); alert(`Backup restaurado. Itens recuperados: ${n}.`); }
    catch { alert('Não consegui abrir. Use um arquivo de backup desta sala (mesmo código secreto).'); }
  };
  f.click();
}
const avaOf = mine => api.couple?.().find(i => i.id === 'ava:' + (mine ? api.me : other) && safeImg(i.data))?.data;
function setAva(node, data) {
  node.style.backgroundImage = data ? `url("${data}")` : '';
  node.textContent = data ? '' : '💕';
}
function paintAva() { if (api.couple) setAva(document.querySelector('header .ava'), avaOf(false)); }
function pickAva() {
  const f = el('input'); f.type = 'file'; f.accept = 'image/*';
  f.onchange = async () => {
    if (!f.files[0]) return;
    try { await api.setCouple({ id:'ava:' + api.me, data:await compress(f.files[0], 320, 'image/jpeg', 60000) }); drawSettings(); }
    catch (e) { alert(e.message); }
  };
  f.click();
}
function drawSettings() {
  const s = $('setBody'), top = s.scrollTop; s.replaceChildren();
  const h = el('h2','','Deixar com a nossa cara'), x = el('button','ib','✕'); x.setAttribute('aria-label','Fechar'); x.onclick = () => $('settings').hidden = true; h.append(x); s.append(h);
  const group = (title, nodes) => { const d = el('div','chips'); d.append(...nodes); s.append(el('h3','',title), d); };
  const set = (k, v) => { look[k] = v; save(); drawSettings(); };
  const chip = (label, on, fn) => { const b = el('button','chip' + (on ? ' on' : ''), label); b.onclick = fn; return b; };
  const picker = el('input'); picker.type = 'color'; picker.value = look.color; picker.title = 'Escolher qualquer cor'; picker.onchange = () => set('color', picker.value);
  if (api.couple) {
    const mine = avaOf(true), prev = el('div','ava'); setAva(prev, mine);
    const nodes = [prev, chip(mine ? 'Trocar foto' : 'Escolher foto', false, pickAva)];
    if (mine) nodes.push(chip('Remover', false, async () => { await api.setCouple({ id:'ava:' + api.me, data:'' }); drawSettings(); }));
    group('Sua foto de perfil', nodes);
  }
  group('Cor do tema', [...COLORS.map(([n,c]) => { const b = el('button','dot' + (look.color === c ? ' on' : '')); b.style.background = c; b.title = n; b.setAttribute('aria-label', n); b.onclick = () => set('color', c); return b; }), picker]);
  group('Modo', [chip('☀️ Claro', !look.dark, () => set('dark', false)), chip('🌙 Escuro', look.dark, () => set('dark', true))]);
  group('Plano de fundo', BGS.map(([k,n]) => chip(n, look.bg === k, () => { if (k === 'photo') $('fBg').click(); else set('bg', k); })));
  group('Efeito', FXS.map(([k,n]) => chip(n, look.fx === k, () => set('fx', k))));
  for (const [k, title, a, b] of [['radius','Formato dos balões',6,28], ['fs','Tamanho da letra',13,21]]) {
    const r = el('input'); r.type = 'range'; r.min = a; r.max = b; r.value = look[k]; r.setAttribute('aria-label', title);
    r.oninput = () => { look[k] = +r.value; save(); }; s.append(el('h3','',title), r);
  }
  const extra = [chip('Voltar ao rosa original', false, () => { Object.assign(look, DEF); save(); drawSettings(); })];
  if (window.Notification && Notification.permission === 'default') extra.push(chip('🔔 Ativar avisos', false, () => Notification.requestPermission().then(drawSettings)));
  if (api.logout) extra.push(chip('Sair da sala', false, leave));
  if (window.Notification?.permission === 'granted') extra.push(chip('🔔 Testar aviso', false, async () => { if (!await notify('Os avisos estão funcionando 💕')) alert('O aviso não apareceu. Confira o sw.js e as permissões do navegador.'); }));
  if (api.backup) group('Backup das conversas', [chip('Salvar backup', false, saveBackup), chip('Restaurar backup', false, loadBackup)]);
  group('Outros', extra);
  s.scrollTop = top;
}
$('fBg').onchange = async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  try { look.photo = await compress(f, 1400, 'image/jpeg', 700000); look.bg = 'photo'; save(); drawSettings(); } catch (x) { alert(x.message); }
};
$('setBtn').onclick = () => { drawSettings(); $('settings').hidden = false; };
$('settings').onclick = e => { if (e.target === $('settings')) $('settings').hidden = true; };
function leave() {
  if (!api.logout || !confirm('Sair da sala? Para voltar, vocês precisam do mesmo código secreto.')) return;
  if (call) hangUp();
  setTimeout(() => api.logout(), 300);
}
$('outBtn').onclick = leave;
$('darkBtn').onclick = () => { look.dark = !look.dark; save(); };

/* digitação */
function grow() { const t = $('text'); t.style.height = 'auto'; t.style.height = t.scrollHeight + 2 + 'px'; }
let typingT, typing = false;
$('text').oninput = () => {
  grow();
  if (!typing) { typing = true; api?.ping({ typing:true }); }
  clearTimeout(typingT); typingT = setTimeout(() => { typing = false; api?.ping({ typing:false }); }, 2500);
};
$('text').onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && matchMedia('(pointer:fine)').matches) { e.preventDefault(); sendText(); } };
$('sendBtn').onpointerdown = e => e.preventDefault();
$('sendBtn').onclick = sendText;

/* início */
async function enter(nick, code) {
  $('err').textContent = 'Abrindo a sala...';
  try { api = await room(nick, code); store.set('room', { nick, code }); $('login').hidden = true; navigator.storage?.persist?.().catch(() => {}); }
  catch (e) { $('err').textContent = e.message; $('login').hidden = false; }
}
$('gen').onclick = () => {
  const abc = 'abcdefghjkmnpqrstuvwxyz23456789';
  $('code').value = [...crypto.getRandomValues(new Uint8Array(16))].map((n,i) => (i && i%4 === 0 ? '-' : '') + abc[n % abc.length]).join('');
};
$('loginForm').onsubmit = e => {
  e.preventDefault();
  const nick = $('nick').value.trim(), code = $('code').value.trim().toLowerCase();
  if (!nick || code.length < 12) { $('err').textContent = 'Use um código com 12 letras ou mais (ou toque no 🎲).'; return; }
  window.Notification?.requestPermission?.();
  enter(nick, code);
};
applyLook(); drawPicker();
$('login').hidden = false;
const last = store.get('room', null);
if (last) { $('nick').value = last.nick; $('code').value = last.code; enter(last.nick, last.code); }
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
})();
