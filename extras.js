/* melhorias visuais: não altera o app.js, só enfeita o que ele desenha na tela */
(() => {
'use strict';
const mmss = s => `${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`;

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
  title.textContent = m[1]; big.textContent = m[2].replace('dia(s)', m[2] === 'faltam 1 dia(s)' ? 'dia' : 'dias');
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
    screen.classList.add('chamada'); b.classList.add('redondo');
    if (b.dataset.k !== k) { b.dataset.k = k; b.setAttribute('aria-label', b.textContent.trim()); }
  }
  for (const screen of document.querySelectorAll('.chamada')) {
    const av = [...screen.querySelectorAll('img, div, span')].find(e => !e.classList.contains('fundo') &&
      (e.tagName === 'IMG' || e.style.backgroundImage || e.classList.contains('ava')));
    if (!av) continue;
    av.classList.add('avatar-chamada');
    const img = av.tagName === 'IMG' ? (av.src ? `url("${av.src}")` : '') : getComputedStyle(av).backgroundImage;
    let bg = screen.querySelector(':scope > .fundo');
    if (!bg) { bg = document.createElement('div'); bg.className = 'fundo'; screen.prepend(bg); }
    if (bg.dataset.img !== img) { bg.dataset.img = img; bg.style.backgroundImage = img === 'none' ? '' : img; }
  }
}

let waiting = false;
function apply() {
  waiting = false;
  document.querySelectorAll('.bub audio:not(.tem-player)').forEach(player);
  for (const row of document.querySelectorAll('#msgs > .row')) {
    row.classList.toggle('grp-next', together(row, row.nextElementSibling));
    row.classList.toggle('grp-prev', together(row.previousElementSibling, row));
  }
  document.querySelectorAll('#coupleBody .strip:not(.cartao)').forEach(card);
  call();
}
new MutationObserver(() => { if (!waiting) { waiting = true; setTimeout(apply, 30); } })
  .observe(document.body, { subtree:true, childList:true, characterData:true, attributes:true, attributeFilter:['class','src','hidden'] });
apply();
})();
