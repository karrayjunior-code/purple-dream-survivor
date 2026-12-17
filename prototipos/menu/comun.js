// Prototipos de menú: utilidades comunes (NO forman parte del juego).
// Fondo = el juego real en un iframe con su interfaz oculta; iconos = los del juego (icon() de base.js).
const PROTO = {}, PROTO_SRC = document.currentScript.src;
PROTO.mundo = () => PROTO._m || (PROTO._m = new Promise(ok => {
  const f = document.createElement('iframe');
  f.src = new URL('../../index.html', PROTO_SRC).href; f.id = 'mundo'; f.setAttribute('aria-hidden', 'true'); f.tabIndex = -1;
  f.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;border:0;pointer-events:none;z-index:0';
  f.onload = () => {
    const w = f.contentWindow, s = w.document.createElement('style');
    s.textContent = '#start,#hud,#joy,#muteBtn2{display:none!important}';
    w.document.head.appendChild(s);
    ok(w);
  };
  document.body.prepend(f);
}));
// Sonidos de interfaz sintetizados (como SND del juego: sin archivos)
PROTO.sfx = (() => {
  let ac, out, muted = false;
  const init = () => { if (ac) return; ac = new (window.AudioContext || window.webkitAudioContext)(); out = ac.createGain(); out.gain.value = .35; out.connect(ac.destination); };
  addEventListener('pointerdown', init, { once: true }); addEventListener('keydown', init, { once: true });
  const tone = (f, f2, dur, type = 'sine', vol = .3, delay = 0) => {
    if (!ac || muted) return;
    const t = ac.currentTime + delay, o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(.001, t + dur);
    o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + .02);
  };
  const noise = (dur, f, vol = .2) => {
    if (!ac || muted) return;
    const b = ac.createBuffer(1, ac.sampleRate * dur, ac.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
    const s = ac.createBufferSource(), bp = ac.createBiquadFilter(), g = ac.createGain();
    bp.type = 'bandpass'; bp.frequency.value = f; bp.Q.value = .8; g.gain.value = vol;
    s.buffer = b; s.connect(bp); bp.connect(g); g.connect(out); s.start();
  };
  return {
    hover: () => { tone(1320, 1480, .12, 'triangle', .08); tone(1980, 2200, .1, 'sine', .04, .03); },
    press: () => { tone(220, 110, .25, 'triangle', .25); tone(660, 330, .18, 'square', .05); noise(.12, 900, .12); },
    play: () => { [392, 494, 587, 784].forEach((f, i) => tone(f, f * 1.01, .9, 'triangle', .14, i * .07)); noise(.6, 2400, .08); },
    open: () => { noise(.5, 500, .18); tone(160, 320, .5, 'sine', .12); },
    tick: () => tone(2400, 1800, .04, 'square', .03),
    pick: () => { [523, 659, 784, 1047].forEach((f, i) => tone(f, f, .5, 'triangle', .12, i * .05)); tone(1568, 2093, .6, 'sine', .06, .2); noise(.4, 4000, .06); },
    card: () => { noise(.18, 3200, .12); tone(880, 1320, .08, 'sine', .05); },
    toggle: () => { muted = !muted; return muted; },
    get muted() { return muted; }
  };
})();
// Enlaza sonido y clase de pulsado a todo lo que tenga [data-s]
PROTO.wire = root => root.querySelectorAll('[data-s]').forEach(el => {
  el.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') PROTO.sfx.hover(); });
  el.addEventListener('focus', () => PROTO.sfx.hover());
  el.addEventListener('click', () => { PROTO.sfx[el.dataset.s](); el.classList.remove('hit'); void el.offsetWidth; el.classList.add('hit'); });
});
