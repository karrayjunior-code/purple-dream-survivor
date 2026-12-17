// Anillo de runas: anillos que giran, runas que se encienden, chispas y escenario al girar el aro exterior.
const GL = ['M-3-4v8M-3 0l4-4M-3 0l4 4', 'M-3-4l3 8 3-8', 'M-3-4h6M0-4v8', 'M-3 4l3-8 3 8M-2 1h4', 'M-3-4v8h6', 'M-3-4l6 8M3-4l-6 8', 'M0-4v8M-3-1l3-3 3 3', 'M-3 4V-4l6 8V-4'];
const runas = (n, r, cls, sc) => Array.from({ length: n }, (_, i) => `<path class="runa ${cls}" style="--rd:${(i / n * 3.2).toFixed(2)}s" transform="rotate(${i / n * 360}) translate(0 ${-r}) scale(${sc})" d="${GL[i * 3 % GL.length]}"/>`).join('');
document.getElementById('r2').insertAdjacentHTML('beforeend', runas(18, 74, '', 1));
document.getElementById('r4').innerHTML = runas(10, 44, 'c', .75);
document.getElementById('ticks').innerHTML = Array.from({ length: 36 }, (_, i) => i % 9 ? `<path transform="rotate(${i * 10})" d="M0-86v${i % 3 ? 3 : 6}"/>` : '').join('');
const SIG = ['eye', 'book', 'toad', 'sstar'], sigs = document.getElementById('sigs');
sigs.innerHTML = SIG.map((k, i) => `<g class="sig${i ? '' : ' on'}" transform="rotate(${i * 90}) translate(0 -92) rotate(${-i * 90})"><circle r="11" fill="#1a0638" stroke="#c8902a" stroke-width="1.5"/><g class="ic" data-k="${k}"></g></g>`).join('');
PROTO.mundo().then(w => sigs.querySelectorAll('.ic').forEach(g => g.innerHTML = w.icon(g.dataset.k).replace('<svg', '<svg x="-7" y="-7" width="14" height="14"')));
// giro del aro exterior
const an = document.getElementById('anillo'), r1 = document.getElementById('r1'), lbl = document.getElementById('escen');
let rot = 0, drag = null, lastTick = 0;
const setRot = a => { rot = a; r1.style.transform = `rotate(${a}deg)`; };
const ang = e => { const b = an.getBoundingClientRect(); return Math.atan2(e.clientY - b.top - b.height / 2, e.clientX - b.left - b.width / 2) * 180 / Math.PI; };
const elegir = i => {
  const target = -i * 90, cur = rot; let t = target; while (t - cur > 180) t -= 360; while (t - cur < -180) t += 360;
  an.classList.remove('arrastra'); setRot(t);
  const k = ((i % 4) + 4) % 4; if (k !== esc) { PROTO.sfx.card(); lbl.style.opacity = 0; setTimeout(() => { setEsc(k - esc); lbl.style.opacity = 1; }, 150); }
  sigs.querySelectorAll('.sig').forEach((s, j) => s.classList.toggle('on', j === k));
};
an.addEventListener('pointerdown', e => {
  const b = an.getBoundingClientRect(), d = Math.hypot(e.clientX - b.left - b.width / 2, e.clientY - b.top - b.height / 2) / (b.width / 2);
  if (d < .5 || d > 1.15) return;
  drag = { a0: ang(e), r0: rot, moved: false }; an.classList.add('arrastra'); an.setPointerCapture(e.pointerId);
});
an.addEventListener('pointermove', e => {
  if (!drag) return; let da = ang(e) - drag.a0; if (da > 180) da -= 360; if (da < -180) da += 360;
  if (Math.abs(da) > 3) drag.moved = true;
  setRot(drag.r0 + da);
  if (Math.abs(rot - lastTick) > 12) { lastTick = rot; PROTO.sfx.tick(); }
});
an.addEventListener('pointerup', e => {
  if (!drag) return; const d = drag; drag = null;
  if (d.moved) return elegir(Math.round(-rot / 90));
  // toque sin arrastrar: lleva arriba el símbolo tocado
  const a = (ang(e) + 90 - rot + 720) % 360; elegir(Math.round(a / 90) % 4);
});
addEventListener('keydown', e => { if (e.key === 'ArrowRight') elegir(Math.round(-rot / 90) + 1); if (e.key === 'ArrowLeft') elegir(Math.round(-rot / 90) - 1); });
document.getElementById('jugar').addEventListener('click', () => { an.classList.remove('hit'); void an.offsetWidth; an.classList.add('hit'); for (let i = 0; i < 40; i++) spark(true); });
// chispas
const cv = document.getElementById('chispas'), cx = cv.getContext('2d'), P = [];
const COL = ['#fff08a', '#ffb300', '#3ef0ff', '#b04aff'];
function spark(boom) {
  const a = Math.random() * 6.28, r = boom ? .3 : .55 + Math.random() * .2, sp = boom ? 1.5 + Math.random() * 2 : .2 + Math.random() * .5;
  P.push({ x: Math.cos(a) * r, y: Math.sin(a) * r, vx: Math.cos(a) * sp * .006 + (boom ? 0 : -Math.sin(a) * .004), vy: Math.sin(a) * sp * .006 - .002, l: 1, c: COL[Math.random() * 4 | 0], s: 1 + Math.random() * 2 });
}
(function loop() {
  const W = cv.clientWidth * devicePixelRatio, H = cv.clientHeight * devicePixelRatio;
  if (cv.width !== W) { cv.width = W; cv.height = H; }
  cx.clearRect(0, 0, W, H); cx.globalCompositeOperation = 'lighter';
  if (P.length < 70 && Math.random() < .6) spark(false);
  const k = W / 2 / 1.36; // radio del anillo en píxeles del canvas
  for (let i = P.length - 1; i >= 0; i--) {
    const p = P[i]; p.x += p.vx; p.y += p.vy; p.l -= .012;
    if (p.l <= 0) { P.splice(i, 1); continue; }
    cx.globalAlpha = p.l; cx.fillStyle = p.c;
    const s = p.s * devicePixelRatio; cx.fillRect(W / 2 + p.x * k - s / 2, H / 2 + p.y * k - s / 2, s, s);
  }
  requestAnimationFrame(loop);
})();
