/* melhorias visuais: não altera o app.js, só enfeita o que ele desenha na tela */
(() => {
'use strict';
const mmss = s => `${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`;

// classList.add regrava o atributo mesmo sem mudança, o que acordaria o observador sem parar
const mark = (el, c) => { if (el && !el.classList.contains(c)) el.classList.add(c); };

/* ---------- player de áudio ---------- */
function player(a) {
  a.classList.add('tem-player');
  const box = document.createElement('div'), btn = document.createElement('button'),
    bar = document.createElement('input'), time = document.createElement('small');
  box.className = 'player'; btn.type = 'button'; bar.type = 'range'; bar.className = 'barra';
  bar.min = 0; bar.max = 1000; bar.value = 0; bar.setAttribute('aria-label', 'Posição do áudio');
  box.append(btn, bar, time);
  box.onclick = e => e.stopPropagation();
  let fixing = false;
  const dur = () => Number.isFinite(a.duration) ? a.duration : 0;
  const draw = () => {
    if (fixing) return;
    const p = dur() ? a.currentTime / dur() : 0;
    bar.value = p * 1000; bar.style.setProperty('--p', p * 100 + '%');
    time.textContent = mmss(a.paused && !a.currentTime ? dur() : a.currentTime);
    bar.setAttribute('aria-valuetext', `${mmss(a.currentTime)} de ${mmss(dur())}`);
    box.classList.toggle('tocando', !a.paused);
    btn.setAttribute('aria-label', a.paused ? 'Tocar áudio' : 'Pausar áudio');
  };
  // áudio gravado no Chrome vem sem duração: pular para o fim faz o navegador calcular
  const fix = () => { if (a.duration === Infinity) { fixing = true; a.currentTime = 1e7; } else draw(); };
  a.addEventListener('loadedmetadata', fix);
  a.addEventListener('durationchange', () => { if (fixing && dur()) { fixing = false; a.currentTime = 0; } draw(); });
  for (const ev of ['play','pause','timeupdate','seeked']) a.addEventListener(ev, draw);
  a.addEventListener('ended', () => { a.currentTime = 0; });
  btn.onclick = () => {
    if (!a.paused) return a.pause();
    document.querySelectorAll('audio.tem-player').forEach(o => o.pause());
    a.play().catch(() => {});
  };
  bar.oninput = () => { if (dur()) a.currentTime = bar.value / 1000 * dur(); };
  a.after(box);
  if (a.readyState) fix(); else draw();
}

/* ---------- links que abrem ao tocar ---------- */
function linkify(bub) {
  bub.dataset.links = '1';
  for (const node of [...bub.childNodes]) {
    if (node.nodeType !== 3) continue;
    const parts = node.data.split(/(https?:\/\/(?:\([^\s<>"()]*\)|[^\s<>"])*?(?=[.,;:!?)\]]*(?:[\s<>"]|$)))/);
    if (parts.length < 2) continue;
    node.replaceWith(...parts.map((p, i) => {
      if (!(i % 2)) return p;
      const a = document.createElement('a');
      a.href = a.textContent = p; a.target = '_blank'; a.rel = 'noopener noreferrer';
      a.onclick = e => e.stopPropagation();
      return a;
    }));
  }
}

/* ---------- mensagens seguidas (mesma pessoa, até 5 min) ---------- */
const minutes = row => { const m = row.querySelector('.meta')?.textContent.match(/^(\d\d):(\d\d)/); return m ? m[1]*60 + +m[2] : null; };
function together(a, b) {
  if (!a?.classList.contains('row') || !b?.classList.contains('row')) return false;
  if (a.classList.contains('me') !== b.classList.contains('me') || a.querySelector('.acts')) return false;
  const x = minutes(a), y = minutes(b);
  return x != null && y != null && y - x >= 0 && y - x <= 5;
}

/* ---------- datas em cartões ---------- */
function card(strip) {
  const span = strip.querySelector('span'), m = span?.textContent.match(/^([\s\S]*): (faltam \d+ dia\(s\)|é hoje! 🎉)$/);
  if (!m) return;
  strip.classList.add('cartao');
  const title = document.createElement('em'), big = document.createElement('b');
  title.textContent = m[1]; big.textContent = m[2] === 'faltam 1 dia(s)' ? 'falta 1 dia' : m[2].replace('dia(s)', 'dias');
  span.replaceChildren(title, big);
}

/* ---------- tela de chamada (reconhecida pelos textos dos botões) ---------- */
const kind = t => /^(desligar|encerrar|recusar)/i.test(t) ? 'fim' : /^(atender|aceitar)/i.test(t) ? 'atender'
  : /^silenciar/i.test(t) ? 'mic' : /^(ativar (som|microfone|mic)|reativar|com som|dessilenciar)/i.test(t) ? 'mudo' : null;
function call() {
  for (const b of document.querySelectorAll('button')) {
    if (b.closest('#app, .sheet, #login')) continue;
    const k = kind(b.textContent.trim()); if (!k) continue;
    let screen = b; while (screen.parentElement && screen.parentElement !== document.body) screen = screen.parentElement;
    mark(screen, 'chamada'); mark(b, 'redondo');
    if (b.dataset.k !== k || b.dataset.rotulo !== b.textContent.trim()) {
      b.dataset.k = k; b.dataset.rotulo = b.textContent.trim(); b.setAttribute('aria-label', b.dataset.rotulo);
    }
    const bar = b.parentElement;
    if (bar !== screen && [...bar.children].every(e => e.tagName === 'BUTTON')) mark(bar, 'controles');
  }
  for (const screen of document.querySelectorAll('.chamada')) {
    const av = [...screen.querySelectorAll('img, div, span')].find(e => !e.classList.contains('fundo') &&
      (e.tagName === 'IMG' || e.style.backgroundImage || e.classList.contains('ava')));
    if (!av) continue;
    mark(av, 'avatar-chamada');
    const img = av.tagName === 'IMG' ? (av.src ? `url("${av.src}")` : '') : getComputedStyle(av).backgroundImage;
    let bg = screen.querySelector(':scope > .fundo');
    if (!bg) { bg = document.createElement('div'); bg.className = 'fundo'; screen.prepend(bg); }
    if (bg.dataset.img !== img) { bg.dataset.img = img; bg.style.backgroundImage = img === 'none' ? '' : img; }
  }
}

/* 62:46 vira 1:02:46, antes de a tela ser redesenhada */
function clock() {
  for (const screen of document.querySelectorAll('.chamada')) {
    const texts = document.createTreeWalker(screen, NodeFilter.SHOW_TEXT);
    for (let n; (n = texts.nextNode());) {
      const m = n.data.match(/^(\s*Em chamada )(\d+):(\d\d)\s*$/);
      if (m && m[2] >= 60) n.data = `${m[1]}${Math.floor(m[2]/60)}:${String(m[2]%60).padStart(2,'0')}:${m[3]}`;
    }
  }
}

/* ---------- configurações ---------- */
const groups = { 'Cor do tema':'cores', 'Modo':'modo', 'Plano de fundo':'grade', 'Efeito':'grade', 'Backup das conversas':'duplo', 'Outros':'outros' };
const ends = { 'Formato dos balões':['Mais reto','Mais redondo'], 'Tamanho da letra':['Menor','Maior'] };
let focused = null;
document.getElementById('setBody')?.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (b && e.detail === 0) focused = b.getAttribute('aria-label') || b.textContent; // só quando veio do teclado
});
function settings() {
  const body = document.getElementById('setBody'); if (!body) return;
  for (const h of body.querySelectorAll('h3')) {
    const next = h.nextElementSibling, name = h.textContent;
    if (groups[name]) mark(next, 'g-' + groups[name]);
    if (ends[name] && next?.type === 'range' && !next.nextElementSibling?.classList.contains('pontas')) {
      const d = document.createElement('div'); d.className = 'pontas'; d.setAttribute('aria-hidden', 'true');
      d.append(...ends[name].map(t => Object.assign(document.createElement('span'), { textContent:t })));
      next.after(d);
    }
  }
  for (const b of body.querySelectorAll('button')) {
    if (b.matches('.g-modo .chip, .g-grade .chip, .dot')) b.setAttribute('aria-pressed', b.classList.contains('on'));
    if (b.textContent === 'Sair da sala') mark(b, 'perigo');
  }
  if (focused) {
    const b = [...body.querySelectorAll('button')].find(b => (b.getAttribute('aria-label') || b.textContent) === focused);
    if (b) { b.focus({ preventScroll:true }); focused = null; }
  }
}

/* ---------- nosso cantinho no teclado ---------- */
function album() {
  for (const img of document.querySelectorAll('#coupleBody .album img:not([tabindex])')) {
    img.tabIndex = 0; img.setAttribute('role', 'button'); img.alt = 'Abrir foto';
    img.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); img.click(); } };
  }
}
document.getElementById('coupleBody')?.addEventListener('keydown', e => {
  if (e.key === 'Enter' && e.target.matches('input')) { e.preventDefault(); e.target.closest('.chips')?.querySelector('button')?.click(); }
});

/* ---------- entrada com cara de produto ---------- */
const make = (tag, cls, text) => Object.assign(document.createElement(tag), { className:cls || '', textContent:text || '' });
(function entrance() {
  const login = document.getElementById('login'), form = document.getElementById('loginForm');
  if (!login || !form) return;
  const intro = make('section', 'intro'), brand = make('div', 'marca'), demo = make('div', 'demo');
  brand.append(make('i'), make('span', '', 'Nosso Cantinho'));
  demo.setAttribute('aria-hidden', 'true'); // conversa de exemplo, só ilustração
  demo.append(...['chegou bem?', 'cheguei! já com saudade', 'sexta é nosso dia, lembra?', 'já tá marcado ♥'].map(t => make('span', '', t)));
  intro.append(brand, make('h1', '', 'O app de vocês dois.'), make('p', '', 'Mensagens cifradas, fotos, áudios e datas especiais. Sem cadastro: é só combinar um código secreto.'), demo);
  login.prepend(intro);
  form.querySelector('h2').textContent = 'Entrar na sala';
  for (const [id, label, hint] of [['nick', 'Seu nome', 'Nome ou apelido'], ['code', 'Código secreto', 'O mesmo para os dois']]) {
    const input = document.getElementById(id), l = make('label', '', label);
    l.htmlFor = id; input.placeholder = hint; input.before(l);
  }
  document.getElementById('gen').textContent = 'Gerar um código novo';
  form.querySelector('.big').textContent = 'Entrar no cantinho';
})();

/* ---------- computador: "Nosso cantinho" vira painel ao lado da conversa ---------- */
const wide = matchMedia('(min-width:1100px)');
let docked = false;
function dock() {
  if (docked || !wide.matches || !document.getElementById('login').hidden) return;
  docked = true; document.getElementById('coupleBtn').click();
}
wide.addEventListener('change', () => {
  if (!wide.matches) { document.getElementById('couple').hidden = true; docked = false; } else dock();
});

let waiting = false;
function apply() {
  waiting = false;
  document.querySelectorAll('.bub audio:not(.tem-player)').forEach(player);
  document.querySelectorAll('.bub:not([data-links])').forEach(linkify);
  for (const row of document.querySelectorAll('#msgs > .row')) {
    row.classList.toggle('grp-next', together(row, row.nextElementSibling));
    row.classList.toggle('grp-prev', together(row.previousElementSibling, row));
  }
  document.querySelectorAll('#coupleBody .strip:not(.cartao)').forEach(card);
  dock();
  settings();
  album();
  call();
  clock();
}
new MutationObserver(() => { clock(); if (!waiting) { waiting = true; setTimeout(apply, 30); } })
  .observe(document.body, { subtree:true, childList:true, characterData:true, attributes:true, attributeFilter:['class','src','hidden'] });
apply();
})();
