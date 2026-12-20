// Purple Dream Survivor — Sonido sintetizado con Web Audio (SND).
// Script clásico: comparte el ámbito global con los demás archivos de js/ (orden en index.html).

// ---------- Sonido: todo sintetizado con Web Audio (no pesa nada) ----------
const SND = (() => {
  let held = false, ctx = null, master, sfxBus, musBus, calmBus, bossBus, echoIn, noiseBuf, muted = false, cgMute = false, voices = {}, schedTimer = null;
  try { muted = localStorage.getItem('pds_mute') === '1'; } catch (e) {}
  // iOS deja el audio 'interrupted'/'suspended' al volver de otra app: solo se reanuda con un toque
  document.addEventListener('touchend', () => { if (ctx && !held && ctx.state !== 'running') ctx.resume(); });
  const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
  function init() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    ctx = new AC();
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 6; comp.connect(ctx.destination);
    master = ctx.createGain(); master.gain.value = muted || cgMute ? 0 : 1.4; master.connect(comp);
    sfxBus = ctx.createGain(); sfxBus.gain.value = 0.55; sfxBus.connect(master);
    musBus = ctx.createGain(); musBus.gain.value = 0.5; musBus.connect(master);
    calmBus = ctx.createGain(); calmBus.gain.value = 0; calmBus.connect(musBus);
    bossBus = ctx.createGain(); bossBus.gain.value = 0; bossBus.connect(musBus);
    // eco de sueño (delay con realimentación) compartido por música y efectos
    echoIn = ctx.createGain(); const dl = ctx.createDelay(1), fb = ctx.createGain(), lp = ctx.createBiquadFilter();
    dl.delayTime.value = 0.36; fb.gain.value = 0.42; lp.type = 'lowpass'; lp.frequency.value = 2200;
    echoIn.connect(dl); dl.connect(lp); lp.connect(fb); fb.connect(dl); lp.connect(master);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const nd = noiseBuf.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    if (ctx.state === 'suspended') ctx.resume();
    schedTimer = setInterval(schedule, 60);
  }
  // --- piezas básicas ---
  function env(g, t, a, d, peak) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); }
  function tone(o) {   // { f, f2, type, t, a, d, v, out, echo, det }
    const t = o.t || ctx.currentTime, osc = ctx.createOscillator(), g = ctx.createGain();
    osc.type = o.type || 'sine'; osc.frequency.setValueAtTime(o.f, t); if (o.f2) osc.frequency.exponentialRampToValueAtTime(o.f2, t + (o.a || 0.005) + o.d);
    if (o.det) osc.detune.value = o.det;
    env(g, t, o.a || 0.005, o.d, o.v); osc.connect(g); g.connect(o.out || sfxBus); if (o.echo) { const e = ctx.createGain(); e.gain.value = o.echo; g.connect(e); e.connect(echoIn); }
    osc.start(t); osc.stop(t + (o.a || 0.005) + o.d + 0.05);
  }
  function noise(o) {  // { t, a, d, v, type, f, f2, q, out, echo }
    const t = o.t || ctx.currentTime, src = ctx.createBufferSource(), flt = ctx.createBiquadFilter(), g = ctx.createGain();
    src.buffer = noiseBuf; src.loop = true; flt.type = o.type || 'bandpass'; flt.frequency.setValueAtTime(o.f || 1000, t); flt.Q.value = o.q || 1;
    if (o.f2) flt.frequency.exponentialRampToValueAtTime(o.f2, t + (o.a || 0.005) + o.d);
    env(g, t, o.a || 0.005, o.d, o.v); src.connect(flt); flt.connect(g); g.connect(o.out || sfxBus); if (o.echo) { const e = ctx.createGain(); e.gain.value = o.echo; g.connect(e); e.connect(echoIn); }
    src.start(t, Math.random() * 0.5); src.stop(t + (o.a || 0.005) + o.d + 0.05);
  }
  // --- efectos ---
  const FX = {
    ui: v => { noise({ f: 2400, q: 1.5, d: 0.03, v: 0.09 * v }); tone({ f: 540, f2: 380, type: 'triangle', d: 0.05, v: 0.04 * v }); },   // tocar papel/tinta
    page: v => { noise({ f: 800, f2: 3000, q: 0.8, a: 0.06, d: 0.24, v: 0.14 * v }); noise({ type: 'highpass', f: 4000, a: 0.08, d: 0.12, v: 0.05 * v, t: ctx.currentTime + 0.1 }); },   // pasar página
    eye: v => { tone({ f: 1300, f2: 420, type: 'triangle', d: 0.09, v: 0.16 * v, echo: 0.3 }); tone({ f: 2600, f2: 900, type: 'sine', d: 0.05, v: 0.05 * v }); },
    moon: v => { const f = pick([1046, 1175, 1318, 1568]); tone({ f, type: 'sine', d: 0.35, v: 0.1 * v, echo: 0.5 }); tone({ f: f * 2.76, type: 'sine', d: 0.12, v: 0.03 * v }); },
    chess: v => { tone({ f: 330, type: 'square', d: 0.07, v: 0.06 * v }); tone({ f: 494, type: 'square', d: 0.07, v: 0.06 * v, t: ctx.currentTime + 0.08 }); noise({ type: 'highpass', f: 5000, d: 0.04, v: 0.12 * v }); },
    portal: v => { noise({ f: 300, f2: 2400, q: 6, a: 0.25, d: 0.7, v: 0.22 * v, echo: 0.4 }); tone({ f: 110, f2: 55, type: 'sine', a: 0.1, d: 0.8, v: 0.2 * v }); tone({ f: 880, f2: 1760, type: 'sine', a: 0.3, d: 0.4, v: 0.04 * v, echo: 0.6 }); },
    storm: v => { noise({ type: 'highpass', f: 1800, d: 0.12, v: 0.4 * v }); noise({ type: 'lowpass', f: 400, f2: 90, a: 0.02, d: 0.7, v: 0.45 * v }); tone({ f: 70, f2: 35, type: 'sawtooth', d: 0.4, v: 0.08 * v }); },
    shroom: v => { tone({ f: 220, f2: 50, type: 'sine', d: 0.3, v: 0.35 * v }); noise({ f: 900, f2: 300, q: 4, a: 0.01, d: 0.35, v: 0.25 * v }); for (let i = 0; i < 3; i++) tone({ f: rand(500, 1100), f2: rand(1200, 2000), type: 'sine', d: 0.06, v: 0.05 * v, t: ctx.currentTime + 0.05 + i * 0.05 }); },
    bell: v => { const t = ctx.currentTime; [1, 2.01, 2.76, 4.07, 5.4].forEach((h, i) => tone({ f: 392 * h, type: 'sine', d: 1.6 / (i + 1) + 0.2, v: 0.13 * v / (i + 1), echo: 0.5, t })); tone({ f: 196, type: 'triangle', d: 1.1, v: 0.08 * v }); },
    stars: v => { tone({ f: 2600, f2: 500, type: 'sine', a: 0.05, d: 0.5, v: 0.05 * v, echo: 0.4 }); noise({ type: 'highpass', f: 4000, f2: 1500, a: 0.1, d: 0.4, v: 0.04 * v }); },
    meteor: v => { noise({ type: 'lowpass', f: 900, f2: 100, d: 0.45, v: 0.35 * v }); tone({ f: 95, f2: 38, type: 'sine', d: 0.35, v: 0.3 * v }); tone({ f: 1760, type: 'triangle', d: 0.15, v: 0.03 * v, echo: 0.5 }); },
    mirror: v => { for (let i = 0; i < 3; i++) tone({ f: rand(2500, 4200), type: 'triangle', d: 0.09, v: 0.05 * v, t: ctx.currentTime + i * 0.025, echo: 0.35 }); noise({ type: 'highpass', f: 6000, d: 0.05, v: 0.08 * v }); },
    ivy: v => { noise({ f: 2200, q: 3, a: 0.02, d: 0.1, v: 0.05 * v }); tone({ f: 140, f2: 90, type: 'triangle', d: 0.06, v: 0.04 * v }); },
    moth: v => { tone({ f: rand(600, 820), f2: 300, type: 'triangle', d: 0.05, v: 0.04 * v }); noise({ f: 3000, q: 2, d: 0.03, v: 0.03 * v }); },
    skull: v => { tone({ f: 200, f2: 420, type: 'sawtooth', a: 0.1, d: 0.45, v: 0.045 * v, echo: 0.5 }); tone({ f: 300, f2: 620, type: 'sine', a: 0.1, d: 0.5, v: 0.08 * v, det: 30, echo: 0.5 }); noise({ f: 600, f2: 1500, q: 5, a: 0.1, d: 0.4, v: 0.07 * v }); },
    lava: v => { tone({ f: 160, f2: 80, type: 'sawtooth', d: 0.2, v: 0.06 * v }); noise({ type: 'lowpass', f: 1400, f2: 300, a: 0.02, d: 0.25, v: 0.14 * v }); },
    sizzle: v => { noise({ type: 'highpass', f: 3200, d: 0.16, v: 0.06 * v }); },
    lantern: v => { noise({ f: 400, f2: 1700, q: 1.5, a: 0.08, d: 0.4, v: 0.22 * v }); tone({ f: 110, f2: 70, type: 'sine', d: 0.4, v: 0.1 * v }); },
    whip: v => { noise({ type: 'highpass', f: 2500, d: 0.04, v: 0.3 * v }); noise({ f: 900, f2: 3200, q: 2, a: 0.05, d: 0.08, v: 0.14 * v }); tone({ f: 1400, f2: 200, type: 'square', d: 0.04, v: 0.03 * v }); },
    clock: v => { const t = ctx.currentTime; [0, 0.22, 0.44, 0.58].forEach((d, i) => tone({ f: i % 2 ? 1150 : 1600, type: 'square', d: 0.02, v: 0.04 * v, t: t + d, echo: 0.4 })); tone({ f: 330, f2: 110, type: 'sine', a: 0.3, d: 0.9, v: 0.08 * v, echo: 0.5 }); },
    hit: v => { noise({ type: 'highpass', f: 2500, d: 0.03, v: 0.1 * v }); tone({ f: 180, f2: 120, type: 'square', d: 0.03, v: 0.03 * v }); },
    die: v => { tone({ f: rand(420, 520), f2: 110, type: 'triangle', d: 0.14, v: 0.14 * v }); noise({ f: 1400, f2: 500, q: 2, d: 0.12, v: 0.1 * v }); },
    gem: (v, n) => { const f = mtof(76 + [0, 2, 4, 7, 9, 12, 14, 16][Math.min(7, n)]); tone({ f, type: 'sine', d: 0.12, v: 0.09 * v, echo: 0.25 }); tone({ f: f * 2, type: 'triangle', d: 0.05, v: 0.03 * v }); },
    heal: v => { [72, 76, 79].forEach((m, i) => tone({ f: mtof(m), type: 'sine', d: 0.3, v: 0.12 * v, t: ctx.currentTime + i * 0.06, echo: 0.4 })); },
    levelup: v => { [60, 64, 67, 72, 76, 79].forEach((m, i) => { tone({ f: mtof(m), type: 'triangle', d: 0.35, v: 0.12 * v, t: ctx.currentTime + i * 0.07, echo: 0.4 }); tone({ f: mtof(m + 12), type: 'sine', d: 0.25, v: 0.04 * v, t: ctx.currentTime + i * 0.07 }); });
      noise({ type: 'highpass', f: 6000, a: 0.2, d: 0.5, v: 0.05 * v, t: ctx.currentTime + 0.3, echo: 0.5 }); },
    hurt: v => { tone({ f: 160, f2: 55, type: 'sawtooth', d: 0.22, v: 0.22 * v }); noise({ type: 'lowpass', f: 900, d: 0.15, v: 0.3 * v }); },
    eshot: v => { tone({ f: 520, f2: 260, type: 'square', d: 0.1, v: 0.035 * v }); },
    boss: v => { const t = ctx.currentTime;
      [33, 40].forEach(m => [-12, 9].forEach(dt => tone({ f: mtof(m), type: 'sawtooth', a: 1.2, d: 1.6, v: 0.12 * v, det: dt, t })));
      [1, 2.4, 3.9, 5.3].forEach((h, i) => tone({ f: 98 * h, type: 'sine', a: 0.01, d: 3 / (i + 1), v: 0.18 * v / (i + 1), t: t + 0.9, echo: 0.5 }));
      noise({ type: 'lowpass', f: 200, f2: 1200, a: 1.2, d: 0.8, v: 0.18 * v }); },
    bossDie: v => { noise({ type: 'lowpass', f: 1200, f2: 80, a: 0.02, d: 1.6, v: 0.6 * v }); tone({ f: 110, f2: 30, type: 'sawtooth', d: 1.2, v: 0.2 * v }); [72, 76, 79, 84].forEach((m, i) => tone({ f: mtof(m), type: 'triangle', d: 0.6, v: 0.1 * v, t: ctx.currentTime + 0.5 + i * 0.1, echo: 0.5 })); },
    chest: v => { [72, 76, 79, 84, 88].forEach((m, i) => tone({ f: mtof(m), type: 'triangle', d: 0.4, v: 0.11 * v, t: ctx.currentTime + 0.9 + i * 0.07, echo: 0.5 })); for (let i = 0; i < 6; i++) noise({ f: 1800, q: 3, d: 0.05, v: 0.12 * v, t: ctx.currentTime + i * 0.13 }); noise({ type: 'highpass', f: 2000, f2: 8000, a: 0.3, d: 0.6, v: 0.06 * v, t: ctx.currentTime + 0.9, echo: 0.5 }); },
    evolve: v => { const t = ctx.currentTime; for (let i = 0; i < 6; i++) noise({ f: 1500, q: 3, d: 0.05, v: 0.12 * v, t: t + i * 0.13 }); tone({ f: 55, f2: 30, type: 'sine', d: 1.2, v: 0.35 * v, t: t + 0.9 });
      [60, 67, 72, 76, 79, 84, 88].forEach((m, i) => { tone({ f: mtof(m), type: 'sine', a: 0.02, d: 1.4, v: 0.1 * v, t: t + 0.9 + i * 0.05, echo: 0.6 }); tone({ f: mtof(m) * 2.76, type: 'sine', d: 0.4, v: 0.02 * v, t: t + 0.9 + i * 0.05 }); }); },
    elite: v => { tone({ f: 70, f2: 42, type: 'sawtooth', a: 0.15, d: 0.9, v: 0.16 * v, det: 12 }); tone({ f: 73, f2: 44, type: 'sawtooth', a: 0.15, d: 0.9, v: 0.12 * v, det: -12 }); noise({ type: 'lowpass', f: 300, f2: 900, a: 0.3, d: 0.7, v: 0.2 * v, echo: 0.4 }); },
    slam: v => { noise({ type: 'lowpass', f: 700, f2: 70, d: 0.45, v: 0.5 * v }); tone({ f: 95, f2: 30, type: 'sine', d: 0.4, v: 0.4 * v }); },
    eat: v => { const t = ctx.currentTime; noise({ f: 2600, q: 2, d: 0.04, v: 0.25 * v, t }); noise({ f: 1900, q: 2, d: 0.05, v: 0.22 * v, t: t + 0.08 }); [76, 79, 83, 88].forEach((m, i) => tone({ f: mtof(m), type: 'sine', d: 0.35, v: 0.12 * v, t: t + 0.15 + i * 0.06, echo: 0.45 })); },
    sprout: v => { tone({ f: 330, f2: 990, type: 'sine', a: 0.2, d: 0.5, v: 0.05 * v, echo: 0.6 }); noise({ f: 900, q: 2, a: 0.2, d: 0.3, v: 0.03 * v }); },
    checkmate: v => { tone({ f: pick([660, 880, 990, 1320]), type: 'square', d: 0.05, v: 0.05 * v }); noise({ type: 'lowpass', f: 900, f2: 200, d: 0.12, v: 0.15 * v }); },
    nova: v => { noise({ type: 'lowpass', f: 1500, f2: 60, a: 0.01, d: 1.3, v: 0.6 * v }); tone({ f: 70, f2: 25, type: 'sine', d: 1.1, v: 0.45 * v }); [84, 88, 91].forEach((m, i) => tone({ f: mtof(m), type: 'triangle', d: 0.5, v: 0.05 * v, t: ctx.currentTime + 0.1 + i * 0.07, echo: 0.6 })); },
    jump: v => { noise({ f: 300, f2: 1600, q: 2, a: 0.3, d: 0.5, v: 0.2 * v }); tone({ f: 120, f2: 360, type: 'triangle', a: 0.3, d: 0.4, v: 0.08 * v }); },
    summon: v => { [55, 58, 62].forEach((m, i) => tone({ f: mtof(m), type: 'square', a: 0.05, d: 0.5, v: 0.05 * v, t: ctx.currentTime + i * 0.12, echo: 0.5 })); noise({ f: 700, f2: 2400, q: 4, a: 0.3, d: 0.5, v: 0.12 * v }); },
    beam: v => { noise({ type: 'highpass', f: 2500, d: 0.5, v: 0.35 * v }); tone({ f: 60, f2: 40, type: 'sawtooth', d: 0.6, v: 0.18 * v }); tone({ f: 1800, f2: 600, type: 'square', d: 0.3, v: 0.04 * v, echo: 0.5 }); },
    charge: v => { tone({ f: 140, f2: 520, type: 'sawtooth', a: 0.5, d: 0.5, v: 0.06 * v, echo: 0.3 }); noise({ f: 500, f2: 3000, q: 6, a: 0.6, d: 0.3, v: 0.1 * v }); },
    victory: v => { const t = ctx.currentTime; [60, 64, 67, 72, 67, 72, 76, 79, 84].forEach((m, i) => { tone({ f: mtof(m), type: 'triangle', d: 0.5, v: 0.12 * v, t: t + i * 0.14, echo: 0.5 }); tone({ f: mtof(m - 12), type: 'sine', d: 0.5, v: 0.06 * v, t: t + i * 0.14 }); }); [72, 76, 79, 84].forEach(m => tone({ f: mtof(m), type: 'sine', a: 0.1, d: 2.4, v: 0.07 * v, t: t + 1.3, echo: 0.6 })); },
    over: v => { [69, 65, 62, 57, 53].forEach((m, i) => { tone({ f: mtof(m), type: 'triangle', a: 0.05, d: 1.1, v: 0.13 * v, t: ctx.currentTime + i * 0.28, echo: 0.6 }); tone({ f: mtof(m - 12), type: 'sine', a: 0.05, d: 1.2, v: 0.08 * v, t: ctx.currentTime + i * 0.28 }); }); },
  };
  // Límite de voces: cuántos sonidos iguales a la vez, separación mínima y volumen menor si se repiten
  const LIMIT = { ui: [2, 0.04], page: [1, 0.15], eye: [3, 0.05], moon: [3, 0.07], hit: [3, 0.045], die: [4, 0.04], gem: [3, 0.035], eshot: [2, 0.12], chess: [1, 0.2], portal: [2, 0.2], storm: [2, 0.08], shroom: [3, 0.08],
    bell: [1, 0.3], stars: [2, 0.2], meteor: [3, 0.08], mirror: [2, 0.1], ivy: [1, 0.25], moth: [3, 0.06], skull: [2, 0.2], lava: [2, 0.15], sizzle: [2, 0.08], lantern: [1, 0.3], whip: [2, 0.1], clock: [1, 0.4],
    chest: [1, 0.5], evolve: [1, 0.5], elite: [1, 1], slam: [2, 0.1], eat: [1, 0.2], sprout: [1, 0.5], checkmate: [3, 0.05], nova: [1, 0.5], jump: [1, 0.3], summon: [1, 0.5], beam: [1, 0.3], charge: [2, 0.2], victory: [1, 2] };
  let gemN = 0, gemT = 0; const lastStart = {};
  function play(key, k = 1) {
    if (!ctx || muted || cgMute || ctx.state !== 'running') return;
    const now = ctx.currentTime, [max, gap] = LIMIT[key] || [4, 0], list = (voices[key] = (voices[key] || []).filter(t => t > now));
    if (list.length >= max || now - (lastStart[key] !== undefined ? lastStart[key] : -9) < gap) return;
    const v = k / (1 + list.length * 0.6);   // los repetidos suenan más bajo
    if (key === 'gem') { gemN = now - gemT < 0.4 ? gemN + 1 : 0; gemT = now; FX.gem(v, gemN); } else FX[key](v);
    list.push(now + 0.25); lastStart[key] = now;
  }
  // --- música: secuenciador por pasos de semicorchea ---
  const CALM = { bpm: 70, chords: [[57, 60, 64, 71], [53, 57, 60, 64], [50, 53, 57, 62], [52, 56, 59, 62]] };          // Am9 · Fmaj7 · Dm · E7 (inquietante)
  const BOSS = { bpm: 128, chords: [[45, 48, 52], [46, 49, 53], [45, 48, 52], [44, 47, 50]] };                         // Am · Bbm · Am · G#dim
  // Biblioteca Infinita (escenario 2): clavecín, reloj y órgano en re menor; jefe con tocata rápida
  const LIB = { bpm: 84, chords: [[50, 53, 57, 60], [46, 50, 53, 57], [43, 46, 50, 53], [45, 49, 52, 55]] };   // Dm7 · Bbmaj7 · Gm7 · A7
  const LIBB = { bpm: 138, chords: [[38, 41, 45], [39, 43, 46], [38, 41, 45], [37, 40, 44]] };                // Dm · Eb · Dm · C#dim
  // Pantano Ácido (escenario 3): bordón grave en mi frigio, gotas que caen con eco y croar de sapos; jefe con tambores tribales y bajo ácido
  const SWP = { bpm: 66, chords: [[52, 55, 59, 62], [53, 57, 60, 64], [50, 53, 57, 60], [52, 56, 59, 62]] };   // Em7 · Fmaj7 · Dm7 · E7
  const SWPB = { bpm: 132, chords: [[40, 43, 47], [41, 45, 48], [40, 43, 47], [38, 41, 45]] };               // Em · F · Em · Dm
  // Abismo Estelar (escenario 4): bordón grave, campanas de cristal con mucho eco y barridos cósmicos; jefe con arpegio rápido y coro
  const ABY = { bpm: 60, chords: [[49, 56, 61, 63], [45, 52, 57, 59], [47, 54, 59, 61], [44, 51, 56, 58]] };   // C#m9 · Amaj9 · Bsus2 · G#m
  const ABYB = { bpm: 140, chords: [[37, 40, 44], [33, 37, 40], [35, 38, 42], [32, 35, 39]] };               // C#m · A · Bm · G#m
  const stK = () => typeof STAGE === 'undefined' ? 'dream' : STAGE.k;
  const SONGS = { dream: [CALM, calmStep, BOSS, bossStep], library: [LIB, libStep, LIBB, libBossStep], swamp: [SWP, swampStep, SWPB, swampBossStep], abyss: [ABY, abyssStep, ABYB, abyssBossStep] };
  let mode = null, step = 0, next = 0;
  function music(m) {
    if (!ctx) return; const t = ctx.currentTime;
    for (const [bus, on] of [[calmBus, m === 'calm'], [bossBus, m === 'boss']]) { bus.gain.cancelScheduledValues(t); bus.gain.setValueAtTime(bus.gain.value, t); bus.gain.linearRampToValueAtTime(on ? 1 : 0, t + (on ? 1.5 : 1.2)); }
    if (m && m !== mode) { step = 0; next = t + 0.1; }
    mode = m;
  }
  function schedule() {
    if (!ctx || !mode || ctx.state !== 'running') return;
    if (next < ctx.currentTime - 0.1) next = ctx.currentTime + 0.05;   // tras una pausa no recupera pasos atrasados
    const S = SONGS[stK()], b = mode === 'boss' ? 2 : 0, fn = S[b + 1], bpm = S[b].bpm;
    while (next < ctx.currentTime + 0.3) { fn(step, next); next += 60 / bpm / 4; step++; }
  }
  function pad(notes, t, dur, out) {
    for (const m of notes) for (const dt of [-8, 8]) {
      const o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain();
      o.type = 'sawtooth'; o.frequency.value = mtof(m); o.detune.value = dt; f.type = 'lowpass'; f.frequency.setValueAtTime(500, t); f.frequency.linearRampToValueAtTime(1100, t + dur * 0.5); f.frequency.linearRampToValueAtTime(500, t + dur);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.022, t + 1.2); g.gain.setValueAtTime(0.022, t + dur - 0.6); g.gain.linearRampToValueAtTime(0.0001, t + dur + 0.8);
      o.connect(f); f.connect(g); g.connect(out); o.start(t); o.stop(t + dur + 0.9);
    }
  }
  function calmStep(s, t) {
    const bar = Math.floor(s / 16), ch = CALM.chords[Math.floor(bar / 2) % 4], beat = s % 32;
    if (beat === 0) { pad(ch, t, 60 / CALM.bpm * 8, calmBus); tone({ f: mtof(ch[0] - 24), type: 'triangle', a: 0.4, d: 3.5, v: 0.14, t, out: calmBus }); }
    if (beat === 16) tone({ f: mtof(ch[0] - 24), type: 'triangle', a: 0.3, d: 2.5, v: 0.1, t, out: calmBus });
    if (s % 2 === 0 && Math.random() < 0.7) {   // campanitas de caja de música con eco
      const pat = [0, 2, 1, 3, 2, 0, 3, 1], m = ch[pat[(s / 2) % 8]] + 12 + (Math.random() < 0.2 ? 12 : 0);
      tone({ f: mtof(m), type: 'sine', d: 0.9, v: 0.045, t, out: calmBus, echo: 0.55 }); tone({ f: mtof(m) * 3.01, type: 'sine', d: 0.25, v: 0.008, t, out: calmBus });
    }
    if (s % 128 === 96) tone({ f: mtof(88), f2: mtof(74), type: 'sine', a: 1.5, d: 2.5, v: 0.03, t, out: calmBus, echo: 0.7 });   // silbido raro que cae
  }
  function libStep(s, t) {
    const bar = Math.floor(s / 16), ch = LIB.chords[bar % 4], b = s % 16;
    if (b === 0) { pad(ch.map(m => m - 12), t, 60 / LIB.bpm * 4, calmBus); tone({ f: mtof(ch[0] - 24), type: 'sine', a: 0.05, d: 2.8, v: 0.16, t, out: calmBus }); }   // órgano grave
    if (b % 4 === 0) noise({ type: 'highpass', f: b % 8 ? 5200 : 3800, d: 0.025, v: 0.05, t, out: calmBus });                         // tic-tac del reloj
    if (b % 2 === 0 && Math.random() < 0.8) {   // clavecín: arpegio pulsado con eco
      const pat = [0, 1, 2, 3, 2, 1, 3, 2], m = ch[pat[(b / 2) % 8]] + 12 + (bar % 8 === 7 && b > 8 ? 12 : 0);
      tone({ f: mtof(m), type: 'square', a: 0.002, d: 0.32, v: 0.028, t, out: calmBus, echo: 0.4 }); tone({ f: mtof(m) * 2, type: 'sawtooth', a: 0.002, d: 0.12, v: 0.01, t, out: calmBus });
    }
    if (s % 64 === 48) tone({ f: mtof(ch[1] + 24), type: 'sine', a: 0.01, d: 3, v: 0.035, t, out: calmBus, echo: 0.7 });   // campana lejana
  }
  function libBossStep(s, t) {
    const bar = Math.floor(s / 16), ch = LIBB.chords[bar % 4], b = s % 16;
    if (b % 4 === 0) tone({ f: 140, f2: 40, type: 'sine', d: 0.22, v: 0.5, t, out: bossBus });                                       // bombo
    if (b === 4 || b === 12) noise({ f: 2400, q: 1, d: 0.1, v: 0.18, t, out: bossBus, echo: 0.3 });
    if (b % 2 === 0) tone({ f: mtof(ch[0] + (b === 6 || b === 14 ? 7 : 0)), type: 'sawtooth', d: 0.12, v: 0.1, t, out: bossBus });  // bajo
    if (b === 0 || b === 10) for (const m of ch) tone({ f: mtof(m + 24), type: 'square', a: 0.01, d: 0.35, v: 0.028, t, out: bossBus, echo: 0.3 });   // acordes de órgano
    const toc = [0, 2, 1, 2, 0, 2, 1, 2, 3, 2, 1, 2, 0, 2, 1, 0], m = (toc[b] === 3 ? ch[0] + 12 : ch[toc[b]]) + 36;
    tone({ f: mtof(m), type: 'square', a: 0.002, d: 0.08, v: 0.03, t, out: bossBus });                                                  // tocata
  }
  function swampStep(s, t) {
    const bar = Math.floor(s / 16), ch = SWP.chords[Math.floor(bar / 2) % 4], b = s % 32;
    if (b === 0) { pad(ch.map(m => m - 12), t, 60 / SWP.bpm * 8, calmBus); tone({ f: mtof(ch[0] - 24), type: 'sine', a: 0.6, d: 4, v: 0.17, t, out: calmBus }); }
    if (s % 2 === 0 && Math.random() < 0.3) { const m = ch[Math.random() * 4 | 0] + 24; tone({ f: mtof(m), f2: mtof(m) * 0.6, type: 'sine', a: 0.002, d: 0.16, v: 0.045, t, out: calmBus, echo: 0.6 }); }   // gotas
    if (s % 64 === 22 || s % 64 === 54) for (let i = 0; i < 3; i++) tone({ f: 110 - i * 6, f2: 70, type: 'square', a: 0.005, d: 0.06, v: 0.03, t: t + i * 0.07, out: calmBus });   // croar de sapo
    if (s % 128 === 80) noise({ type: 'lowpass', f: 400, f2: 1400, a: 0.8, d: 1.6, v: 0.05, t, out: calmBus, echo: 0.5 });   // burbujeo del agua
  }
  function swampBossStep(s, t) {
    const bar = Math.floor(s / 16), ch = SWPB.chords[bar % 4], b = s % 16;
    if (b % 4 === 0 || b === 10) tone({ f: 130, f2: 50, type: 'sine', d: 0.25, v: 0.5, t, out: bossBus });                       // tambor grave
    if (b === 6 || b === 14) tone({ f: 260, f2: 160, type: 'sine', d: 0.12, v: 0.25, t, out: bossBus });                         // tambor agudo
    if (b % 2 === 1) noise({ type: 'highpass', f: 5000, d: 0.05, v: 0.06, t, out: bossBus });                                     // maraca
    if (b % 2 === 0) tone({ f: mtof(ch[0] - 12 + (b === 12 ? 3 : 0)), type: 'sawtooth', d: 0.14, v: 0.11, t, out: bossBus });   // bajo
    const ac = [0, 2, 1, 2, 0, 1, 2, 1], m = ch[ac[b % 8]] + 24;
    if (b % 2 === 0) tone({ f: mtof(m), f2: b === 8 ? mtof(m + 5) : undefined, type: 'square', a: 0.003, d: 0.12, v: 0.03, t, out: bossBus, echo: 0.3 });   // línea ácida
  }
  function abyssStep(s, t) {
    const bar = Math.floor(s / 16), ch = ABY.chords[Math.floor(bar / 2) % 4], b = s % 32;
    if (b === 0) { pad(ch, t, 60 / ABY.bpm * 8, calmBus); tone({ f: mtof(ch[0] - 24), type: 'sine', a: 1.5, d: 6, v: 0.18, t, out: calmBus }); }
    if (s % 3 === 0 && Math.random() < 0.45) { const m = ch[Math.random() * 4 | 0] + 24 + (Math.random() < 0.3 ? 12 : 0);   // campanas de cristal
      tone({ f: mtof(m), type: 'sine', a: 0.005, d: 1.6, v: 0.04, t, out: calmBus, echo: 0.75 }); tone({ f: mtof(m) * 2.76, type: 'sine', d: 0.4, v: 0.008, t, out: calmBus }); }
    if (s % 128 === 64) noise({ type: 'bandpass', f: 300, f2: 3000, q: 4, a: 2, d: 2.5, v: 0.05, t, out: calmBus, echo: 0.6 });   // barrido cósmico
    if (s % 64 === 40) tone({ f: mtof(ch[2] + 36), f2: mtof(ch[2] + 24), type: 'sine', a: 1, d: 3, v: 0.025, t, out: calmBus, echo: 0.7 });   // estrella que cae
  }
  function abyssBossStep(s, t) {
    const bar = Math.floor(s / 16), ch = ABYB.chords[bar % 4], b = s % 16;
    if (b % 4 === 0) tone({ f: 150, f2: 38, type: 'sine', d: 0.24, v: 0.5, t, out: bossBus });                                      // bombo
    if (b === 4 || b === 12) noise({ f: 2200, q: 0.9, d: 0.12, v: 0.2, t, out: bossBus, echo: 0.35 });
    if (b % 2 === 1) noise({ type: 'highpass', f: 8000, d: 0.025, v: 0.05, t, out: bossBus });
    if (b % 2 === 0) tone({ f: mtof(ch[0] - 12 + (b === 14 ? 12 : 0)), type: 'sawtooth', d: 0.13, v: 0.1, t, out: bossBus });     // bajo
    if (b === 0 && bar % 2 === 0) for (const m of ch) tone({ f: mtof(m + 24), type: 'triangle', a: 0.3, d: 1.6, v: 0.035, t, out: bossBus, echo: 0.4 });   // coro
    const arp = [0, 1, 2, 1], m = ch[arp[b % 4]] + 36 + (b >= 8 ? 12 : 0);
    tone({ f: mtof(m), type: 'sine', a: 0.002, d: 0.09, v: 0.035, t, out: bossBus, echo: 0.3 });                                    // arpegio de estrellas
  }
  function bossStep(s, t) {
    const bar = Math.floor(s / 16), ch = BOSS.chords[bar % 4], b = s % 16;
    if (b % 4 === 0) { tone({ f: 150, f2: 42, type: 'sine', d: 0.22, v: 0.5, t, out: bossBus }); }                               // bombo
    if (b === 4 || b === 12) noise({ f: 1800, q: 0.8, d: 0.14, v: 0.22, t, out: bossBus, echo: 0.2 });                         // palmada
    if (b % 2 === 1) noise({ type: 'highpass', f: 7000, d: 0.03, v: 0.07, t, out: bossBus });                                   // charles
    if (b % 2 === 0) tone({ f: mtof(ch[0] - 12 + (b === 14 ? 12 : 0)), type: 'sawtooth', d: 0.13, v: 0.11, t, out: bossBus });  // bajo insistente
    if (b === 0) for (const m of ch) tone({ f: mtof(m + 12), type: 'square', a: 0.01, d: 0.5, v: 0.03, t, out: bossBus, echo: 0.3 });
    const arp = [0, 1, 2, 1, 2, 0, 2, 1]; tone({ f: mtof(ch[arp[b % 8]] + 24), type: 'triangle', d: 0.1, v: 0.04, t, out: bossBus, echo: 0.25 });
  }
  function setMuted(m) {
    muted = m; try { localStorage.setItem('pds_mute', m ? '1' : '0'); } catch (e) {}
    gain();
  }
  function gain() { if (ctx) { master.gain.cancelScheduledValues(ctx.currentTime); master.gain.setTargetAtTime(muted || cgMute ? 0 : 1.4, ctx.currentTime, 0.05); } }
  // CrazyGames (muteAudio): silencia aunque el jugador tenga el sonido activado
  function setCgMute(m) { cgMute = m; gain(); }
  return {
    init, play, music, setMuted, setCgMute, get muted() { return muted; },
    pause(on) { held = on; if (!ctx) return; on ? ctx.suspend() : ctx.resume(); },
  };
})();
// Botones de silencio (menú y partida), recuerdan la elección
function refreshMute() {   // muteBtn2 es la vela del libro del menú: apagada = silencio
  for (const id of ['muteBtn', 'muteBtn2']) { const b = $(id); if (id === 'muteBtn') b.innerHTML = icon(SND.muted ? 'mute' : 'sound'); else b.classList.toggle('apagada', SND.muted); b.setAttribute('aria-label', SND.muted ? 'Activar sonido' : 'Silenciar'); }
}
for (const id of ['muteBtn', 'muteBtn2']) $(id).onclick = e => { e.stopPropagation(); SND.setMuted(!SND.muted); refreshMute(); };
refreshMute(); CZ.watchMute();
addEventListener('keydown', e => { if (e.key === 'm' || e.key === 'M') { SND.setMuted(!SND.muted); refreshMute(); } });

// Sonidos de la interfaz: papel al tocar un botón y página al abrir una pantalla (el cofre ya tiene el suyo)
document.addEventListener('click', e => { if (!e.target.closest('button') || e.target.closest('[data-ya]')) return; if (state === 'start' || state === 'select') SND.init(); SND.play('ui'); }, true);   // en la pausa el audio sigue suspendido
const pageMO = new MutationObserver(ms => { for (const m of ms) if (!m.target.classList.contains('hidden') && m.oldValue.includes('hidden') && m.target.id !== 'reveal') SND.play('page', 0.8); });
document.querySelectorAll('.overlay').forEach(o => pageMO.observe(o, { attributes: true, attributeFilter: ['class'], attributeOldValue: true }));
