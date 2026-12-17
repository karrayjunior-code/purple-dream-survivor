// Purple Dream Survivor — Jugador: aura bajo los pies y mago KayKit animado.
// Script clásico: comparte el ámbito global con los demás archivos de js/ (orden en index.html).

function buildPlayer() {
  const g = new THREE.Group();
  // círculo de luz suave bajo los pies para distinguir siempre al mago
  const auraTex = canvasTex(64, (c, s) => { const gr = c.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    gr.addColorStop(0, 'rgba(226,196,255,0.55)'); gr.addColorStop(0.5, 'rgba(176,74,255,0.3)'); gr.addColorStop(0.78, 'rgba(62,240,255,0.45)'); gr.addColorStop(0.86, 'rgba(62,240,255,0.1)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = gr; c.fillRect(0, 0, s, s); });
  const aura = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3.4), new THREE.MeshBasicMaterial({ map: auraTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  aura.rotation.x = -Math.PI / 2; aura.position.y = 0.06; g.add(aura); g.userData.aura = aura;
  const l = new THREE.PointLight(0xa070ff, 1.6, 12); l.position.set(0, 2.5, 0); g.add(l);
  return g;
}

// ---------- Mago (modelo KayKit animado) ----------
const mage = { mixer: null, A: {}, upper: null, uw: 0, rw: 0, castCd: 0, dead: false };
function setupMage(gltf) {
  const m = gltf.scene; m.updateMatrixWorld(true);
  const bb = new THREE.Box3().setFromObject(m), s = 2.8 / (bb.max.y - bb.min.y);
  m.scale.setScalar(s); m.position.y = -bb.min.y * s;
  let tex = null; m.traverse(o => { if (o.isMesh && o.material.map) tex = o.material.map; });
  tex.magFilter = THREE.LinearFilter; tex.minFilter = THREE.LinearMipmapLinearFilter; tex.generateMipmaps = true; tex.anisotropy = ANISO; tex.encoding = THREE.LinearEncoding; tex.needsUpdate = true;
  const mk = skinning => { const mt = new THREE.MeshPhongMaterial({ map: tex, flatShading: true, skinning, shininess: 22, specular: 0x4a2a88 }); mt.onBeforeCompile = sh => charShader(sh, { mage: true, scale: s }); return mt; };
  const mS = mk(true), mR = mk(false);
  m.traverse(o => { if (o.isMesh) { o.material = o.isSkinnedMesh ? mS : mR; o.frustumCulled = false; } });
  mage.mats = [mS, mR];   // aspecto alternativo: mismos materiales con el tono girado (los crea setHero la primera vez)
  mage.altMats = () => mage.alt || (mage.alt = [true, false].map(sk => { const mt = new THREE.MeshPhongMaterial({ map: tex, flatShading: true, skinning: sk, shininess: 22, specular: 0x4a2a88 }); mt.onBeforeCompile = sh => charShader(sh, { mage: true, scale: s, hue: DB.skins.mage.hue }); return mt; }));
  player.add(m); mage.root = m;
  const mixer = new THREE.AnimationMixer(m), clip = n => gltf.animations.find(a => a.name === n);
  const UP = /spine|chest|neck|head|shoulder|arm|wrist|hand|finger|thumb/i;
  const sub = (c, up) => new THREE.AnimationClip(c.name + (up ? '_up' : '_lo'), c.duration, c.tracks.filter(t => UP.test(t.name.split('.')[0]) === up));
  const act = (c, once) => { const a = mixer.clipAction(c); if (once) { a.setLoop(THREE.LoopOnce); a.clampWhenFinished = true; } return a; };
  Object.assign(mage.A, {
    idle: act(clip('idle')), run: act(clip('run')), idleLo: act(sub(clip('idle'), false)), runLo: act(sub(clip('run'), false)),
    cast: act(sub(clip('cast'), true), true), hit: act(sub(clip('hit'), true), true), die: act(clip('die'), true),
  });
  mage.A.cast.timeScale = 1.5; mage.A.hit.timeScale = 1.3;
  mage.mixer = mixer; mageReset();
}
function mageReset() {
  hs.hit = 0; hs.die = -1; hs.ph = 0;
  if (!mage.mixer) return;
  const A = mage.A; mage.mixer.stopAllAction(); mage.dead = false; mage.upper = null; mage.uw = 0; mage.castCd = 0;
  for (const k of ['idle', 'run', 'idleLo', 'runLo']) A[k].reset().play();
}
function mageUpper(name) {
  if (heroK !== 'mage') { if (name === 'hit' && hs.die < 0) hs.hit = HIT_DUR; return; }
  if (!mage.mixer || mage.dead) return;
  const a = mage.A[name]; if (mage.upper && mage.upper !== a) mage.upper.stop();
  a.reset().play(); mage.upper = a;
}
function castAnim() {
  if (heroK !== 'mage' || !mage.mixer || mage.castCd > 0 || (mage.upper === mage.A.hit && mage.A.hit.isRunning())) return;
  mage.castCd = 1.6; mageUpper('cast');
}
function mageDie() { if (heroK !== 'mage') { hs.die = 0; return; } if (!mage.mixer) return; mage.dead = true; mage.mixer.stopAllAction(); mage.A.die.reset().play(); }
function mageAnim(dt, moving) {
  if (heroK !== 'mage') return heroAnim(dt, moving);
  if (!mage.mixer) return;
  const A = mage.A;
  if (!mage.dead) {
    mage.castCd -= dt;
    mage.rw += ((moving ? 1 : 0) - mage.rw) * Math.min(1, dt * 10);
    mage.uw += ((mage.upper && mage.upper.isRunning() ? 1 : 0) - mage.uw) * Math.min(1, dt * 14);
    A.idle.setEffectiveWeight((1 - mage.rw) * (1 - mage.uw)); A.run.setEffectiveWeight(mage.rw * (1 - mage.uw));
    A.idleLo.setEffectiveWeight((1 - mage.rw) * mage.uw); A.runLo.setEffectiveWeight(mage.rw * mage.uw);
    if (mage.upper) mage.upper.setEffectiveWeight(mage.uw);
  }
  mage.mixer.update(dt);
}

// ---------- Personajes (Fase 5) ----------
// El Mago Estelar es el modelo KayKit animado de arriba. Los demás son mallas con fotogramas horneados como los enemigos
// (andar, golpe y morir; quieto = primer fotograma de andar con respiración): Caballero Hueco y Encapuchado Rojo son el
// esqueleto y el encapuchado de KayKit recoloreados con piezas añadidas (main.js); los otros cinco, por código (HERO_PROC).
const HEROES = {}, hs = { ph: 0, hit: 0, die: -1, t: 0 };
let heroK = 'mage';
const heroMat = new THREE.MeshPhongMaterial({ vertexColors: true, flatShading: true, shininess: 22, specular: 0x4a2a88 });
heroMat.onBeforeCompile = sh => charShader(sh, { rimK: 2.2 });   // borde de luz más fuerte que el de los enemigos
const SIL = new THREE.MeshBasicMaterial({ color: 0x0b0318 });   // personaje bloqueado: silueta oscura
// k: clave de DB.chars; F: fotogramas { walk, hit, die }; h: altura en el juego; cyc: pasos por segundo al correr
function addHero(k, F, h, cyc = 1.8) {
  const rest = F.walk[0].attributes.position; for (const a in F) for (const g of F[a]) g.setAttribute('rest', rest);
  F.walk[0].computeBoundingBox(); const bb = F.walk[0].boundingBox, s = h / (bb.max.y - bb.min.y);
  const m = new THREE.Mesh(F.walk[0], heroMat); m.scale.setScalar(s); m.position.y = -bb.min.y * s; m.visible = false; m.frustumCulled = false;
  player.add(m); HEROES[k] = { m, F, y: m.position.y, cyc };
}
// Cambia el modelo del jugador (sil: en silueta oscura, para los bloqueados de la pantalla de selección)
// Aspecto alternativo (Fase 8): material con el tono girado (DB.skins), uno por personaje, creado la primera vez
const heroAlt = {};
const altMat = k => heroAlt[k] || (heroAlt[k] = Object.assign(heroMat.clone(), { onBeforeCompile: sh => charShader(sh, { rimK: 2.2, hue: DB.skins[k].hue }) }));
function setHero(k, sil) {
  heroK = HEROES[k] ? k : 'mage'; if (mage.root) mage.root.visible = heroK === 'mage';
  const alt = !sil && skinOn(heroK);
  for (const h in HEROES) { HEROES[h].m.visible = h === heroK; HEROES[h].m.material = sil ? SIL : h === heroK && alt ? altMat(h) : heroMat; }
  if (mage.root && mage.mats) { const [mS, mR] = alt && heroK === 'mage' ? mage.altMats() : mage.mats; mage.root.traverse(o => { if (o.isMesh) o.material = o.isSkinnedMesh ? mS : mR; }); }
  mageReset();
}
function heroAnim(dt, moving) {
  const H = HEROES[heroK]; if (!H) return; const F = H.F; let g; hs.t += dt;
  if (hs.die >= 0) { hs.die += dt; g = F.die[Math.min(F.die.length - 1, Math.floor(hs.die / DIE_DUR * F.die.length))]; }
  else if (hs.hit > 0) { hs.hit -= dt; g = F.hit[Math.min(F.hit.length - 1, Math.floor((1 - hs.hit / HIT_DUR) * F.hit.length))]; }
  else if (moving) { hs.ph = (hs.ph + dt * H.cyc) % 1; g = F.walk[Math.floor(hs.ph * F.walk.length) % F.walk.length]; }
  else { hs.ph = 0; g = F.walk[0]; }
  H.m.geometry = g;
  if (heroK === 'moth' && moving && Math.random() < dt * 14) { const a = player.rotation.y + rand(-2.2, 2.2);   // polvo de las alas
    emit(player.position.x - Math.sin(a) * 0.6, rand(1, 2), player.position.z - Math.cos(a) * 0.6, rand(-0.3, 0.3), rand(-0.6, -0.2), rand(-0.3, 0.3), Math.random() < 0.5 ? PAL.violet : PAL.cyan, rand(0.6, 1.1)); }
  const br = moving || hs.die >= 0 ? 0 : Math.sin(hs.t * 2.4); H.m.position.y = H.y + br * 0.03; H.m.scale.y = H.m.scale.x * (1 + br * 0.012);   // respira
}
const HG = { torus: new THREE.TorusGeometry(1, 0.07, 4, 18) }; HG.torus.computeBoundingBox();
// Personajes por código (misma técnica que los enemigos de PROC: piezas + color por vértice). Siluetas muy distintas:
// sombrero de ala ancha, gorro alto con mochila y bastón, anillo de planeta y catalejo, corona de rayos, alas de polilla.
// Máscara del Hijo del Sol: media esfera esculpida por desplazamiento (cejas severas, cuencas hondas, nariz, pómulos, labios
// apretados y barbilla) con la sombra de las cavidades en el color de los vértices, como Helioth pero en oro.
const SUN_MASK = (() => {
  const g = new THREE.SphereGeometry(1, 34, 30, Math.PI * 0.12, Math.PI * 0.76, Math.PI * 0.12, Math.PI * 0.76), a = g.attributes.position, n = a.count;
  const G = (v, w) => Math.exp(-(v / w) * (v / w)), col = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const x = a.getX(i), y = a.getY(i), z = a.getZ(i), ax = Math.abs(x);
    const d = 0.13 * G(y - (0.22 + 0.15 * ax), 0.07) * G(ax - 0.28, 0.24)        // cejas caídas hacia dentro: gesto severo
      - 0.17 * G(ax - 0.3, 0.13) * G(y - 0.06, 0.1)                               // cuencas
      + 0.14 * G(x, 0.07) * G(y + 0.02, 0.17) + 0.16 * G(x, 0.1) * G(y + 0.22, 0.07) + 0.06 * G(ax - 0.11, 0.05) * G(y + 0.26, 0.05)   // nariz
      - 0.05 * G(x, 0.12) * G(y + 0.33, 0.03)
      + 0.08 * G(ax - 0.42, 0.12) * G(y + 0.06, 0.1) - 0.06 * G(ax - 0.38, 0.1) * G(y + 0.36, 0.1)   // pómulos y mejillas hundidas
      + 0.06 * G(x, 0.17) * G(y + 0.43 + 0.5 * x * x, 0.035) + 0.07 * G(x, 0.14) * G(y + 0.54 + 0.5 * x * x, 0.04) - 0.08 * G(x, 0.2) * G(y + 0.48 + 0.6 * x * x, 0.02)   // labios
      + 0.05 * G(ax - 0.19, 0.05) * G(y + 0.52, 0.04) + 0.09 * G(x, 0.16) * G(y + 0.72, 0.08);   // comisuras caídas y barbilla
    a.setXYZ(i, x * (1 + d), y * (1 + d), z * (1 + d));
    const c = Math.max(0.25, Math.min(1.35, 1 + Math.min(0, d) * 4.5 + Math.max(0, d) * 2)) * (0.55 + 0.45 * z);
    col[i * 3] = col[i * 3 + 1] = col[i * 3 + 2] = c;
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeBoundingBox(); return g;
})();
const HERO_PROC = {
  witch(R, anim, t) {   // Bruja del Pantano: encorvada, nariz larga, mechones, túnica raída, sombrero torcido con setas y bastón con seta de ácido
    const o = poseOf(anim, t), SK = 0x9ce858, SK2 = 0x6ac03a, DR = 0x1f7a3c, DR2 = 0x0e4a32, HAT = 0x3a0c80, HAIR = 0x4a2a8a, WD = 0x3a1430, DK = 0x1a0620;
    R.push(0, o.bob, 0, o.lean * 0.5 - o.fall * 1.45);
    for (const s of [-1, 1]) { R.push(0.09 * s, 0.3, 0, o.leg * s * 0.6); R.add(CG.cyl, 0x1a0a2a, 0.05, 0.28, 0.05, 0, -0.14, 0);
      R.add(CG.cone, 0x12041e, 0.06, 0.28, 0.06, 0, -0.29, 0.1, Math.PI / 2, 0, 0, 0.2); R.add(CG.cone, 0x12041e, 0.03, 0.1, 0.03, 0, -0.25, 0.25, 0.3, 0, 0, 0.2); R.pop(); }
    R.push(0, 0.24, 0, 0, 0, 0, 1, o.sq, 1);
    R.add(CG.cone, DR, 0.46, 0.8, 0.46, 0, 0.32, 0);
    for (let i = 0; i < 15; i++) { const a = i / 15 * TAU + (i % 3) * 0.12, len = 0.14 + (i * 7 % 5) * 0.05;   // bajo roto: jirones de largo distinto
      R.add(CG.box, i % 2 ? DR2 : DR, 0.17, len, 0.025, Math.sin(a) * 0.45, -0.06 - len * 0.35, Math.cos(a) * 0.45, 0, a, (i % 2 - 0.5) * 0.2, 0.3); }
    R.fx(0.7).add(CG.cylT, PAL.acid, 0.17, 0.035, 0.17, 0, 0.44, 0, 0, 0, 0, 0).fx(0);
    R.add(CG.sph, 0x3a1a10, 0.06, 0.07, 0.05, 0.14, 0.38, 0.1, 0, 0, 0, 0.3); R.fx(1).add(CG.sph, PAL.acid, 0.035, 0.05, 0.035, -0.13, 0.37, 0.11, 0, 0, 0, 0).fx(0);
    R.push(0, 0.5, 0, 0.35 + o.lean * 0.5);   // tronco encorvado con joroba
    R.add(CG.sph, DR, 0.19, 0.25, 0.17, 0, 0.1, 0); R.add(CG.sph, DR2, 0.17, 0.17, 0.15, 0, 0.2, -0.1);
    R.add(CG.cone, 0x2a0a40, 0.29, 0.28, 0.26, 0, 0.21, -0.01);
    for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, len = 0.08 + (i * 5 % 3) * 0.04; R.add(CG.box, 0x2a0a40, 0.14, len, 0.02, Math.sin(a) * 0.27, 0.07 - len * 0.4, Math.cos(a) * 0.25, 0, a, 0, 0.2); }
    for (const s of [-1, 1]) {
      const rx = s === 1 ? -0.55 + o.arm * 0.2 - o.up * 0.6 : -o.arm * 0.6 - o.up;
      R.push(0.17 * s, 0.25, 0, rx, 0, s * (s === 1 ? 0.2 : 0.3 + o.up * 0.5));
      R.add(CG.cone, DR, 0.1, 0.36, 0.1, 0, -0.16, 0);
      R.fx(0.15).add(CG.sph, SK, 0.05, 0.05, 0.05, 0, -0.37, 0);
      for (let f = -1; f <= 1; f++) R.add(CG.cone, SK2, 0.014, 0.12, 0.014, f * 0.025, -0.44, 0.02, Math.PI - f * 0.2, 0, 0, 0.2);
      R.fx(0);
      if (s === 1) {   // bastón retorcido con seta de ácido que gotea
        R.push(0, -0.38, 0.02, -rx - 0.35);
        R.add(CG.cyl, WD, 0.03, 0.62, 0.03, 0, -0.26, 0, 0, 0, 0.06); R.add(CG.cyl, WD, 0.03, 0.62, 0.03, 0.01, 0.34, 0, 0, 0, -0.08);
        R.add(CG.sph, WD, 0.045, 0.05, 0.045, 0, 0.05, 0); R.add(CG.sph, WD, 0.04, 0.04, 0.04, 0.02, 0.4, 0);
        R.add(CG.cyl, 0xd8c8ff, 0.035, 0.12, 0.035, 0.03, 0.68, 0, 0, 0, 0, 0.3);
        R.fx(1).add(CG.half, PAL.acid, 0.16, 0.12, 0.16, 0.03, 0.72, 0, 0, 0, 0, 0.5);
        for (let i = 0; i < 4; i++) { const a = i * 1.7; R.add(CG.sph, PAL.acid, 0.022, 0.034, 0.022, 0.03 + Math.sin(a) * 0.13, 0.66 - (i % 2) * 0.07, Math.cos(a) * 0.13, 0, 0, 0, 0); }
        R.add(CG.sph, PAL.gold, 0.025, 0.02, 0.025, 0.08, 0.83, 0.06, 0, 0, 0, 0).add(CG.sph, PAL.gold, 0.02, 0.016, 0.02, -0.05, 0.82, -0.07, 0, 0, 0, 0).fx(0);
        R.pop();
      }
      R.pop();
    }
    R.push(0, 0.4, 0.05, o.head - 0.3);
    R.fx(0.2).add(CG.sph, SK, 0.17, 0.2, 0.18, 0, 0.12, 0);
    R.add(CG.cone, SK, 0.07, 0.15, 0.06, 0, -0.04, 0.1, Math.PI - 0.6, 0, 0, 0.3);
    R.add(CG.cone, SK2, 0.045, 0.3, 0.045, 0, 0.09, 0.25, Math.PI / 2 + 0.4, 0, 0, 0.3);   // nariz larga y ganchuda
    R.add(CG.sph, SK2, 0.035, 0.04, 0.035, 0, -0.0, 0.37, 0, 0, 0, 0.2); R.add(CG.sph, 0x4a8a20, 0.022, 0.022, 0.022, 0.035, 0.1, 0.26, 0, 0, 0, 0);
    R.fx(0);
    for (const s of [-1, 1]) {
      R.add(CG.sph, DK, 0.055, 0.04, 0.03, 0.075 * s, 0.17, 0.15, 0, 0, 0, 0);
      R.fx(1).add(CG.sph, 0xff9a00, 0.03, 0.028, 0.02, 0.075 * s, 0.165, 0.168, 0, 0, 0, 0).fx(0);
      R.add(CG.box, DK, 0.08, 0.02, 0.03, 0.075 * s, 0.215, 0.155, 0, 0, s * 0.4, 0);
    }
    R.add(CG.box, 0x1a0010, 0.09, 0.016, 0.03, 0, 0.02, 0.165, 0, 0, 0.1, 0); R.add(CG.box, 0xe8e0c0, 0.016, 0.03, 0.02, 0.02, 0.01, 0.175, 0, 0, 0, 0);
    for (let i = 0; i < 11; i++) { const a = Math.PI + (i - 5) * 0.36, len = 0.3 + (i * 3 % 4) * 0.07;   // mechones largos por detrás y a los lados
      R.add(CG.cone, i % 2 ? HAIR : 0x6a4aaa, 0.05, len, 0.035, Math.sin(a) * 0.17, 0.2 - len * 0.45, Math.cos(a) * 0.16, Math.PI - Math.cos(a) * 0.15, 0, -Math.sin(a) * 0.3, 0.4); }
    R.push(0, 0.27, -0.02, -0.15, 0, 0.12);
    R.add(CG.cylT, HAT, 0.5, 0.035, 0.5, 0, 0, 0, 0, 0, 0, 0.2); R.add(CG.cylT, 0x3a0a80, 0.46, 0.03, 0.44, 0.02, -0.025, 0, 0.06, 0.4, 0, 0.2);
    R.add(CG.cylT, 0x2a0a40, 0.22, 0.07, 0.22, 0, 0.05, 0, 0, 0, 0, 0.1); R.fx(0.6).add(CG.box, PAL.gold, 0.07, 0.06, 0.02, 0, 0.05, 0.21, 0, 0, 0, 0).fx(0);
    for (let i = 0; i < 5; i++) { const a = i * 1.3 + 0.4, r = 0.3 + (i % 2) * 0.1;   // setas brillantes en el ala
      R.add(CG.cyl, 0xd8c8ff, 0.018, 0.06, 0.018, Math.sin(a) * r, 0.04, Math.cos(a) * r, 0, 0, 0, 0.2);
      R.fx(1).add(CG.half, i % 2 ? PAL.acid : PAL.cyan, 0.05, 0.035, 0.05, Math.sin(a) * r, 0.07, Math.cos(a) * r, 0, 0, 0, 0.4).fx(0); }
    R.push(0, 0.03, 0); R.add(CG.cylT, HAT, 0.21, 0.24, 0.21, 0, 0.12, 0); R.add(CG.box, 0x9a4ad8, 0.08, 0.08, 0.02, 0.05, 0.12, 0.18, 0, 0.25, 0.2, 0);
    R.push(0, 0.23, 0, -0.25, 0, -0.35); R.add(CG.cylT, HAT, 0.155, 0.22, 0.155, 0, 0.1, 0);   // punta doblada hacia un lado
    R.push(0, 0.2, 0, -0.2, 0, -0.6); R.add(CG.cone, HAT, 0.115, 0.3, 0.115, 0, 0.14, 0); R.pop(); R.pop(); R.pop();
    R.pop(); R.pop(); R.pop(); R.pop(); R.pop();
  },
  gnome(R, anim, t) {   // Gnomo Errante: cabezón y barrigudo, botas gordas, barba enorme, nariz de bulbo, gorro dorado doblado y bastón con farolillo
    const o = poseOf(anim, t), SK = 0xc89aff, NOSE = 0xff6ac8, COAT = 0x1590c0, COAT2 = 0x0c5a8a, HAT = PAL.gold, HAT2 = 0xc07000, BEARD = 0xff6a10, BEARD2 = 0xffa030, BOOT = 0x2a0650, PACK = 0x4a1288;
    R.push(0, o.bob, 0, o.lean - o.fall * 1.45);
    for (const s of [-1, 1]) { R.push(0.12 * s, 0.22, 0, o.leg * s); R.add(CG.cyl, 0x2a0650, 0.07, 0.14, 0.07, 0, -0.07, 0);
      R.add(CG.cylT, 0x4a1288, 0.09, 0.05, 0.09, 0, -0.12, 0.01, 0, 0, 0, 0.2); R.add(CG.sph, BOOT, 0.12, 0.09, 0.17, 0, -0.17, 0.05, 0, 0, 0, 0.3);
      R.add(CG.cone, BOOT, 0.04, 0.1, 0.04, 0, -0.14, 0.22, 0.9, 0, 0, 0.2); R.pop(); }
    R.push(0, 0.2, 0, 0, 0, 0, 1, o.sq, 1);
    R.add(CG.sph, COAT, 0.3, 0.3, 0.29, 0, 0.2, 0.02); R.add(CG.cylT, COAT2, 0.3, 0.14, 0.3, 0, 0.03, 0, 0, 0, 0, 0.3);
    R.add(CG.cylT, 0x3a1430, 0.3, 0.05, 0.29, 0, 0.14, 0.01, 0, 0, 0, 0.1); R.fx(0.6).add(CG.box, PAL.gold, 0.08, 0.06, 0.03, 0, 0.14, 0.3, 0, 0, 0, 0);
    R.add(CG.sph, PAL.gold, 0.02, 0.02, 0.02, 0, 0.27, 0.3, 0, 0, 0, 0).add(CG.sph, PAL.gold, 0.02, 0.02, 0.02, 0, 0.36, 0.27, 0, 0, 0, 0).fx(0);
    R.add(CG.box, PACK, 0.34, 0.36, 0.2, 0, 0.3, -0.3, 0, 0, 0, 0.4); R.add(CG.box, 0x2a0650, 0.36, 0.12, 0.22, 0, 0.44, -0.3, 0, 0, 0, 0.2);
    R.add(CG.cyl, PAL.blood, 0.08, 0.42, 0.08, 0, 0.53, -0.3, 0, 0, Math.PI / 2); R.add(CG.cyl, 0x6a0010, 0.085, 0.03, 0.085, 0.12, 0.53, -0.3, 0, 0, Math.PI / 2);
    for (const s of [-1, 1]) {
      const rx = s === 1 ? -0.45 + o.arm * 0.3 - o.up * 0.6 : -o.arm - o.up;
      R.push(0.27 * s, 0.32, 0, rx, 0, s * (s === 1 ? 0.25 : 0.3 + o.up * 0.5));
      R.add(CG.cyl, COAT, 0.07, 0.2, 0.07, 0, -0.1, 0); R.add(CG.cylT, COAT2, 0.085, 0.06, 0.085, 0, -0.2, 0, Math.PI, 0, 0, 0.2);
      R.fx(0.2).add(CG.sph, SK, 0.075, 0.075, 0.075, 0, -0.27, 0).fx(0);
      if (s === 1) {   // bastón con gancho y farolillo colgado
        R.push(0, -0.27, 0.02, -rx);
        R.add(CG.cyl, 0x5a2a10, 0.025, 1.05, 0.025, 0, 0.12, 0); R.add(CG.cyl, 0x5a2a10, 0.022, 0.16, 0.022, 0, 0.64, 0.07, Math.PI / 2, 0, 0);
        R.add(CG.cyl, 0x2a0650, 0.006, 0.08, 0.006, 0, 0.6, 0.15);
        R.add(CG.cylT, 0x2a0650, 0.06, 0.04, 0.06, 0, 0.55, 0.15, 0, 0, 0, 0.1); R.add(CG.cylT, 0x2a0650, 0.06, 0.03, 0.06, 0, 0.43, 0.15, Math.PI, 0, 0, 0.1);
        R.fx(1).add(CG.oct, PAL.gold, 0.06, 0.08, 0.06, 0, 0.49, 0.15, 0, 0, 0, 0).fx(0);
        for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + 0.78; R.add(CG.box, 0x2a0650, 0.012, 0.1, 0.012, Math.sin(a) * 0.055, 0.49, 0.15 + Math.cos(a) * 0.055, 0, 0, 0, 0); }
        R.pop();
      }
      R.pop();
    }
    R.push(0, 0.42, 0.03, o.head);
    R.fx(0.2).add(CG.sph, SK, 0.3, 0.28, 0.28, 0, 0.2, 0);
    for (const s of [-1, 1]) R.add(CG.cone, SK, 0.07, 0.2, 0.05, 0.3 * s, 0.24, -0.02, 0, 0, -s * 1.25, 0.3);
    R.add(CG.sph, NOSE, 0.11, 0.1, 0.1, 0, 0.17, 0.29, 0, 0, 0, 0.3); R.add(CG.sph, NOSE, 0.05, 0.05, 0.05, 0.07, 0.2, 0.26, 0, 0, 0, 0.3);   // nariz de bulbo
    for (const s of [-1, 1]) R.add(CG.sph, 0xe070ff, 0.07, 0.06, 0.05, 0.17 * s, 0.14, 0.22, 0, 0, 0, 0.2);
    R.fx(0);
    for (const s of [-1, 1]) {
      R.add(CG.sph, 0x1a0620, 0.055, 0.045, 0.03, 0.11 * s, 0.27, 0.24, 0, 0, 0, 0);
      R.fx(1).add(CG.sph, PAL.cyan, 0.035, 0.04, 0.02, 0.11 * s, 0.265, 0.26, 0, 0, 0, 0).fx(0);
      R.add(CG.cone, BEARD2, 0.06, 0.16, 0.04, 0.12 * s, 0.33, 0.24, 0, 0, s * 1.75, 0.3);   // cejas pobladas
      R.add(CG.cone, BEARD, 0.05, 0.18, 0.05, 0.1 * s, 0.09, 0.28, 0, 0, s * 1.9, 0.3);       // bigote
    }
    R.fx(0.15).add(CG.cone, BEARD, 0.34, 0.64, 0.22, 0, -0.12, 0.17, Math.PI - 0.15, 0, 0, 0.4);   // barba grande en capas
    R.add(CG.sph, BEARD2, 0.22, 0.14, 0.12, 0, 0.05, 0.22, 0, 0, 0, 0.3);
    for (const s of [-1, 1]) R.add(CG.cone, BEARD2, 0.12, 0.36, 0.1, 0.14 * s, -0.04, 0.16, Math.PI - 0.1, 0, -s * 0.25, 0.4);
    R.add(CG.cone, BEARD2, 0.07, 0.18, 0.07, 0, -0.44, 0.29, Math.PI - 0.6, 0, 0, 0.3).fx(0);
    R.add(CG.cylT, PAL.blood, 0.31, 0.08, 0.31, 0, 0.36, -0.02, -0.1, 0, 0, 0.2); R.add(CG.cylT, HAT, 0.28, 0.12, 0.28, 0, 0.43, -0.03, -0.1, 0, 0, 0.3);
    R.push(0, 0.47, -0.04, -0.12, 0, 0.05); R.add(CG.cylT, HAT, 0.25, 0.24, 0.25, 0, 0.12, 0);   // gorro alto con pliegues, doblado a un lado
    R.push(0, 0.24, 0, -0.1, 0, -0.3); R.add(CG.cylT, HAT2, 0.2, 0.04, 0.2, 0, 0, 0); R.add(CG.cylT, HAT, 0.19, 0.2, 0.19, 0, 0.1, 0);
    R.push(0, 0.2, 0, -0.1, 0, -0.55); R.add(CG.cylT, HAT2, 0.145, 0.035, 0.145, 0, 0, 0); R.add(CG.cylT, HAT, 0.14, 0.18, 0.14, 0, 0.09, 0);
    R.push(0, 0.18, 0, 0, 0, -0.75); R.add(CG.cone, HAT, 0.105, 0.24, 0.105, 0, 0.12, 0); R.fx(1).add(CG.oct, PAL.cyan, 0.05, 0.06, 0.05, 0, 0.27, 0, 0, 0, 0, 0).fx(0);
    R.pop(); R.pop(); R.pop(); R.pop();
    R.pop(); R.pop(); R.pop();
  },
  astro(R, anim, t) {   // Astrónoma: túnica azul eléctrico con oro, capa con constelaciones, pelo cian, anillo de planeta y astrolabio
    const o = poseOf(anim, t), ROBE = 0x1e3aca, CAPE = 0x0c1460, TRIM = PAL.gold, SK = 0xc8b8ff, HAIR = 0x7ff8ff, HAIR2 = 0x2ab8e0, DK = 0x1a0638;
    R.push(0, o.bob, 0, o.lean * 0.6 - o.fall * 1.45);
    for (const s of [-1, 1]) { R.push(0.09 * s, 0.3, 0, o.leg * s * 0.6); R.add(CG.cyl, PAL.deep, 0.055, 0.28, 0.055, 0, -0.14, 0); R.add(CG.cone, 0x0a0214, 0.06, 0.22, 0.06, 0, -0.29, 0.07, Math.PI / 2, 0, 0, 0.2); R.pop(); }
    R.push(0, 0.24, 0, 0, 0, 0, 1, o.sq, 1);
    R.add(CG.cone, ROBE, 0.34, 0.82, 0.34, 0, 0.35, 0);
    R.fx(0.5).add(CG.cylT, TRIM, 0.27, 0.05, 0.27, 0, -0.04, 0, 0, 0, 0, 0).add(CG.cylT, TRIM, 0.14, 0.04, 0.14, 0, 0.48, 0, 0, 0, 0, 0);
    R.add(CG.box, TRIM, 0.04, 0.5, 0.02, 0, 0.18, 0.21, -0.38, 0, 0, 0).fx(0);
    // capa con constelaciones que brillan (se ven desde la cámara de juego, detrás)
    const cz = (x, y) => { const k = (0.8 - y) / 0.95, rx = 0.42 * k, rz = 0.22 * k; return -0.17 - rz * Math.sqrt(Math.max(0, 1 - x * x / (rx * rx + 1e-4))) - 0.015; };
    R.add(CG.cone, CAPE, 0.42, 0.95, 0.22, 0, 0.325, -0.17, 0, 0, 0, 0.5);
    for (const C of [[[-0.17, 0.5], [-0.07, 0.36], [0.08, 0.42], [0.16, 0.24]], [[-0.22, 0.12], [-0.05, 0.02], [0.14, 0.08], [0.25, -0.05]]]) {
      for (let i = 0; i < C.length; i++) { const [x, y] = C[i]; R.fx(1).add(CG.oct, i % 2 ? PAL.gold : 0xffffff, 0.03, 0.03, 0.015, x, y, cz(x, y), 0, 0, 0.4, 0);
        if (i) { const [x0, y0] = C[i - 1], dx = x - x0, dy = y - y0; R.fx(0.8).add(CG.box, PAL.cyan, Math.hypot(dx, dy), 0.008, 0.006, (x + x0) / 2, (y + y0) / 2, cz((x + x0) / 2, (y + y0) / 2), 0, 0, Math.atan2(dy, dx), 0); } }
    }
    R.fx(0);
    R.add(CG.cyl, TRIM, 0.05, 0.8, 0.05, 0.12, 0.5, -0.32, 0, 0, 0.6, 0.3); R.add(CG.cylT, 0x8a5200, 0.06, 0.18, 0.06, 0.3, 0.24, -0.32, 0, 0, 0.6, 0.2);   // catalejo
    R.fx(1).add(CG.sph, PAL.cyan, 0.06, 0.06, 0.06, -0.12, 0.83, -0.32, 0, 0, 0, 0).fx(0);
    for (const s of [-1, 1]) {
      const rx = s === -1 ? -0.5 + o.arm * 0.3 - o.up * 0.6 : -o.arm * 0.7 - o.up;
      R.push(0.15 * s, 0.6, 0, rx, 0, s * (s === -1 ? 0.25 : 0.3 + o.up * 0.5));
      R.add(CG.cone, ROBE, 0.1, 0.34, 0.1, 0, -0.15, 0); R.fx(0.5).add(CG.cylT, TRIM, 0.1, 0.03, 0.1, 0, -0.31, 0, 0, 0, 0, 0).fx(0);
      R.fx(0.2).add(CG.sph, SK, 0.055, 0.055, 0.055, 0, -0.36, 0).fx(0);
      if (s === -1) {   // astrolabio: dos aros de oro cruzados con un núcleo cian
        R.push(0, -0.44, 0.08, -rx);
        R.fx(0.6).add(HG.torus, TRIM, 0.1, 0.1, 0.1, 0, 0, 0, 0, 0, 0, 0).add(HG.torus, TRIM, 0.085, 0.085, 0.085, 0, 0, 0, 0, Math.PI / 2, 0.4, 0);
        R.fx(1).add(CG.sph, PAL.cyan, 0.04, 0.04, 0.04, 0, 0, 0, 0, 0, 0, 0).add(CG.oct, 0xffffff, 0.015, 0.06, 0.015, 0, 0, 0, 0, 0, 0.8, 0).fx(0);
        R.pop();
      }
      R.pop();
    }
    R.add(CG.cylT, TRIM, 0.13, 0.08, 0.13, 0, 0.66, 0, 0, 0, 0, 0.3);   // cuello alto
    R.push(0, 0.72, 0.02, o.head);
    R.fx(0.22).add(CG.ico, SK, 0.165, 0.2, 0.17, 0, 0.14, 0);
    R.add(CG.cone, SK, 0.03, 0.07, 0.03, 0, 0.11, 0.17, Math.PI / 2 + 0.3, 0, 0, 0.2).fx(0);   // nariz
    for (const s of [-1, 1]) {
      R.add(CG.sph, 0xffffff, 0.04, 0.032, 0.02, 0.07 * s, 0.155, 0.148, 0, 0, 0, 0);
      R.fx(1).add(CG.sph, PAL.gold, 0.017, 0.022, 0.012, 0.07 * s, 0.153, 0.163, 0, 0, 0, 0).fx(0);
      R.add(CG.box, DK, 0.07, 0.014, 0.02, 0.07 * s, 0.19, 0.152, 0, 0, -s * 0.15, 0);   // pestañas
      R.add(CG.box, HAIR2, 0.06, 0.012, 0.02, 0.07 * s, 0.215, 0.15, 0, 0, s * 0.2, 0);
    }
    R.add(CG.sph, 0xa0005a, 0.04, 0.014, 0.02, 0, 0.05, 0.16, 0, 0, 0, 0);   // labios
    R.add(CG.ico, HAIR, 0.185, 0.13, 0.18, 0, 0.26, -0.02, 0, 0, 0, 0.3);
    for (let i = 0; i < 5; i++) R.add(CG.cone, HAIR, 0.05, 0.14, 0.03, (i - 2) * 0.055, 0.22, 0.14, Math.PI - 0.3, 0, (i - 2) * 0.12, 0.3);   // flequillo
    for (let i = 0; i < 9; i++) { const a = Math.PI + (i - 4) * 0.38, len = 0.4 + (i % 2) * 0.12;   // melena hasta los hombros
      R.add(CG.cone, i % 2 ? HAIR2 : HAIR, 0.06, len, 0.04, Math.sin(a) * 0.15, 0.2 - len * 0.42, Math.cos(a) * 0.15, Math.PI - Math.cos(a) * 0.2, 0, -Math.sin(a) * 0.25, 0.5); }
    R.fx(1).add(CG.oct, PAL.gold, 0.04, 0.04, 0.015, 0.12, 0.3, 0.08, 0, 0.5, 0.4, 0);   // horquilla de estrella
    R.fx(0.9).add(HG.torus, PAL.cyan, 0.34, 0.34, 0.34, 0, 0.5, 0, Math.PI / 2 + 0.35, 0, 0.15, 0);
    R.fx(1).add(CG.sph, PAL.fire, 0.08, 0.08, 0.08, 0.33, 0.47, 0.06, 0, 0, 0, 0).add(CG.sph, PAL.violet, 0.06, 0.06, 0.06, -0.3, 0.55, -0.1, 0, 0, 0, 0).fx(0);
    R.pop(); R.pop(); R.pop();
  },
  sun(R, anim, t) {   // Hijo del Sol: máscara de sol esculpida, corona de rayos y llamas, armadura dorada con grietas de lava y capa de llamas
    const o = poseOf(anim, t), TUN = PAL.fire, ARM = PAL.gold, ARM2 = 0xc07000, DK = 0x6a0a14, LAVA = 0xff7a10, fl = Math.sin(o.p * 2) * 0.15;
    const crack = (x, y, z, ry) => { R.fx(1); for (let i = 0; i < 3; i++) R.add(CG.box, i ? LAVA : 0xffd040, 0.012, 0.07, 0.01, x + (i % 2) * 0.02, y - i * 0.055, z, 0, ry, (i % 2 ? 0.5 : -0.4), 0); R.fx(0); };
    R.push(0, o.bob, 0, o.lean - o.fall * 1.45);
    for (const s of [-1, 1]) { R.push(0.12 * s, 0.36, 0, o.leg * s); R.add(CG.cyl, DK, 0.08, 0.3, 0.08, 0, -0.15, 0);
      R.add(CG.cylT, ARM, 0.09, 0.16, 0.09, 0, -0.18, 0.01, Math.PI, 0, 0, 0.4); R.add(CG.box, ARM2, 0.15, 0.1, 0.26, 0, -0.32, 0.04, 0, 0, 0, 0.3); R.pop(); }
    R.push(0, 0.34, 0, 0, 0, 0, 1, o.sq, 1);
    R.add(CG.cylT, TUN, 0.27, 0.22, 0.23, 0, 0.05, 0, 0, 0, 0, 0.3);
    R.fx(0.7); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; R.add(CG.cone, i % 2 ? PAL.gold : TUN, 0.06, 0.12 + (i % 3) * 0.03, 0.04, Math.sin(a) * 0.25, -0.1, Math.cos(a) * 0.22, Math.PI, a, 0, 0.6); } R.fx(0);
    // capa de llamas: lenguas que cuelgan de los hombros y ondean
    for (let i = 0; i < 7; i++) { const x = (i - 3) * 0.075, len = 0.55 + (i % 2) * 0.15 - Math.abs(i - 3) * 0.05;
      R.fx(0.75).add(CG.cone, i % 2 ? PAL.fire : PAL.blood, 0.08, len, 0.04, x, 0.45 - len / 2, -0.22 - Math.abs(i - 3) * 0.01, Math.PI - 0.15 - fl * (i % 2 ? 1 : -1), 0, x * 0.6, 0.8).fx(0); }
    R.add(CG.sph, TUN, 0.25, 0.3, 0.2, 0, 0.25, 0);
    R.add(CG.sph, ARM, 0.27, 0.22, 0.22, 0, 0.33, 0.03, 0, 0, 0, 0.4); R.add(CG.box, ARM2, 0.04, 0.3, 0.05, 0, 0.3, 0.22, 0, 0, 0, 0.2);   // peto
    for (let i = 0; i < 3; i++) R.add(CG.cylT, ARM2, 0.24 - i * 0.01, 0.04, 0.2, 0, 0.12 + i * 0.05, 0.01, 0, 0, 0, 0.2);
    crack(-0.1, 0.42, 0.2, -0.4); crack(0.12, 0.36, 0.2, 0.4); crack(0.03, 0.2, 0.22, 0);
    R.fx(1).add(CG.oct, 0xfff08a, 0.06, 0.06, 0.03, 0, 0.36, 0.25, 0, 0, 0, 0).fx(0);
    for (const s of [-1, 1]) {
      R.add(CG.half, ARM, 0.15, 0.11, 0.14, 0.25 * s, 0.45, 0, 0, 0, s * 0.2, 0.4); R.add(CG.half, ARM2, 0.11, 0.08, 0.1, 0.27 * s, 0.5, 0, 0, 0, s * 0.2, 0.4);
      R.fx(0.8).add(CG.cone, PAL.fire, 0.04, 0.14, 0.04, 0.29 * s, 0.58, 0, 0, 0, -s * 0.3, 0.4).fx(0);
      R.push(0.26 * s, 0.4, 0, o.arm * s - o.up, 0, s * (0.25 + o.up * 0.5)); R.add(CG.cyl, TUN, 0.07, 0.2, 0.07, 0, -0.1, 0);
      R.add(CG.cylT, ARM, 0.085, 0.14, 0.085, 0, -0.23, 0, Math.PI, 0, 0, 0.4); R.add(CG.sph, ARM2, 0.08, 0.08, 0.08, 0, -0.34, 0); R.pop(); }
    R.push(0, 0.56, 0, o.head);
    R.fx(0.9).add(CG.ico, 0xff8a00, 0.19, 0.2, 0.17, 0, 0.2, -0.04, 0, 0, 0, 0.3).fx(0);
    for (let i = 0; i < 14; i++) { const a = i / 14 * TAU, L = i % 2 ? 0.17 : 0.26, r = 0.25 + L / 2;   // corona: rayos de oro y llamas
      R.fx(i % 2 ? 0.9 : 0.35).add(CG.cone, i % 2 ? PAL.fire : ARM, 0.055, L, 0.04, Math.sin(a) * r, 0.2 + Math.cos(a) * r, -0.06, 0, 0, -a, 0.5); }
    R.fx(0.4).add(HG.torus, ARM2, 0.25, 0.27, 0.6, 0, 0.2, -0.01, 0, 0, 0, 0);
    R.fx(0.3).add(SUN_MASK, ARM, 0.24, 0.27, 0.2, 0, 0.2, 0, 0, 0, 0, 0.2).fx(0);
    for (const s of [-1, 1]) R.fx(1).add(CG.sph, 0xfff2b0, 0.045, 0.02, 0.015, 0.075 * s, 0.225, 0.155, 0, 0, s * 0.12, 0).fx(0);   // ojos: rendijas de luz en las cuencas
    R.pop(); R.pop(); R.pop();
  },
  moth(R, anim, t) {   // Polilla Nocturna: tórax peludo, abdomen por segmentos, antenas de pluma, 4 alas con ocelos y colas, ojos compuestos
    const o = poseOf(anim, t), BODY = 0x4a1288, BODY2 = 0x2a0650, FUR = 0xe2c4ff, FUR2 = 0xb48aff, EDGE = 0x1a0638, flap = anim === 'walk' ? Math.sin(o.p * 2) * 0.3 : 0;
    const ocel = (x, y, r, z) => { for (const q of [-1, 1]) { R.fx(0.6).add(HG.torus, PAL.gold, r, r, 0.3, x, y, z + q * 0.012, 0, 0, 0, 0); R.fx(0).add(CG.sph, PAL.deep, r * 0.85, r * 0.85, 0.03, x, y, z + q * 0.012, 0, 0, 0, 0);
      R.fx(1).add(CG.sph, PAL.cyan, r * 0.55, r * 0.55, 0.035, x, y, z + q * 0.016, 0, 0, 0, 0).add(CG.sph, 0xffffff, r * 0.18, r * 0.18, 0.04, x - r * 0.2, y + r * 0.2, z + q * 0.024, 0, 0, 0, 0).fx(0); } };   // ocelo por las dos caras
    R.push(0, o.bob, 0, o.lean - o.fall * 1.45);
    for (const s of [-1, 1]) { R.push(0.08 * s, 0.34, 0, o.leg * s); R.add(CG.cyl, BODY, 0.05, 0.32, 0.05, 0, -0.16, 0); R.add(CG.sph, FUR2, 0.08, 0.07, 0.08, 0, -0.02, 0, 0, 0, 0, 0.3); R.add(CG.sph, FUR2, 0.06, 0.05, 0.06, 0, -0.24, 0, 0, 0, 0, 0.3);
      R.add(CG.cone, BODY2, 0.05, 0.12, 0.08, 0, -0.33, 0.04, Math.PI / 2, 0, 0, 0.2); R.pop(); }
    R.push(0, 0.32, 0, 0, 0, 0, 1, o.sq, 1);
    for (let i = 0; i < 4; i++) R.add(CG.sph, i % 2 ? BODY2 : BODY, 0.17 - i * 0.03, 0.09, 0.15 - i * 0.025, 0, 0.12 - i * 0.075, -0.05 - i * 0.04, -0.3, 0, 0, 0.4);   // abdomen por segmentos
    R.fx(1).add(CG.sph, PAL.violet, 0.04, 0.04, 0.04, 0, -0.14, -0.19, 0, 0, 0, 0).fx(0);
    R.add(CG.ico, FUR, 0.2, 0.17, 0.18, 0, 0.3, 0, 0, 0, 0, 0.3);   // tórax peludo con mechones
    for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; R.add(CG.sph, i % 2 ? FUR : FUR2, 0.075, 0.06, 0.075, Math.sin(a) * 0.17, 0.4 + (i % 3) * 0.02, Math.cos(a) * 0.15, 0, 0, 0, 0.3); }
    for (const s of [-1, 1]) {
      R.push(0.06 * s, 0.36, -0.12, 0, s * (-0.35 + flap), 0);   // ala delantera: borde oscuro, degradado, banda clara, ocelo y punta
      R.add(CG.sph, EDGE, 0.54, 0.4, 0.018, s * 0.46, 0.22, 0, 0, 0, -s * 0.4, 0);
      R.fx(0.25).add(CG.sph, 0xd890ff, 0.5, 0.36, 0.024, s * 0.46, 0.22, 0, 0, 0, -s * 0.4, 0.5).fx(0);   // degradado: oscuro en la raíz, claro hacia el borde
      R.add(CG.sph, PAL.violet, 0.42, 0.3, 0.03, s * 0.4, 0.2, 0, 0, 0, -s * 0.4, 0.6);
      R.add(CG.sph, PAL.purple, 0.32, 0.23, 0.034, s * 0.31, 0.17, 0, 0, 0, -s * 0.4, 0.5);
      R.add(CG.sph, BODY, 0.2, 0.15, 0.038, s * 0.2, 0.13, 0, 0, 0, -s * 0.4, 0.3);
      R.add(CG.cone, EDGE, 0.08, 0.2, 0.02, s * 0.92, 0.56, 0, 0, 0, -s * 0.9, 0);
      ocel(s * 0.55, 0.26, 0.1, 0);
      R.add(CG.sph, EDGE, 0.34, 0.29, 0.018, s * 0.3, -0.18, -0.03, 0, 0, s * 0.4, 0);   // ala trasera con cola
      R.fx(0.2).add(CG.sph, 0xd890ff, 0.31, 0.26, 0.024, s * 0.3, -0.18, -0.03, 0, 0, s * 0.4, 0.5).fx(0);
      R.add(CG.sph, PAL.purple, 0.22, 0.18, 0.03, s * 0.24, -0.15, -0.03, 0, 0, s * 0.4, 0.5);
      R.add(CG.cone, 0x7a1cff, 0.06, 0.36, 0.02, s * 0.44, -0.52, -0.03, Math.PI, 0, -s * 0.35, 0.5);
      R.fx(1).add(CG.sph, PAL.cyan, 0.035, 0.05, 0.03, s * 0.51, -0.7, -0.03, 0, 0, 0, 0).fx(0);
      ocel(s * 0.32, -0.2, 0.06, -0.03);
      R.pop();
      for (const [y, k] of [[0.38, 1], [0.22, 0.6]]) {   // brazos: el par de arriba y uno pequeño de insecto
        R.push(0.15 * s, y, 0.02, (o.arm * s - o.up) * k - (1 - k) * 0.6, 0, s * (0.25 + o.up * 0.5));
        R.add(CG.cyl, BODY, 0.035, 0.3 * k, 0.035, 0, -0.15 * k, 0); R.add(CG.sph, FUR, 0.05 * k, 0.05 * k, 0.05 * k, 0, -0.31 * k, 0); R.pop();
      }
    }
    R.push(0, 0.47, 0.04, o.head);
    R.add(CG.ico, FUR, 0.14, 0.13, 0.13, 0, 0.1, 0, 0, 0, 0, 0.3);
    R.fx(0.8).add(HG.torus, PAL.gold, 0.03, 0.03, 0.05, 0, 0.0, 0.13, 0, 0, 0, 0).fx(0);   // trompa enrollada
    for (const s of [-1, 1]) {
      R.fx(1).add(CG.ico, PAL.cyan, 0.085, 0.1, 0.075, 0.1 * s, 0.12, 0.08, 0, 0, 0, 0.4).fx(0);   // ojos compuestos
      R.push(0.05 * s, 0.2, 0.05, -0.35, 0, -s * 0.45);   // antena de pluma: eje curvo con barbas a los lados
      R.add(CG.cyl, PAL.gold, 0.012, 0.2, 0.012, 0, 0.1, 0); R.push(0, 0.2, 0, -0.35);
      R.add(CG.cyl, PAL.gold, 0.01, 0.18, 0.01, 0, 0.09, 0);
      R.fx(0.45); for (let i = 0; i < 8; i++) { const y = -0.15 + i * 0.045, L = 0.1 - Math.abs(i - 3.5) * 0.017;
        for (const q of [-1, 1]) R.add(CG.cone, PAL.gold, 0.008, L, 0.008, q * L * 0.45, y, 0, 0, 0, -q * 1.15, 0); } R.fx(0);
      R.pop(); R.pop();
    }
    R.pop(); R.pop(); R.pop();
  },
};
// Opciones de horneado de los dos personajes KayKit (bakeGltf): recoloreados para no confundirse con los enemigos
// y con piezas en la cabeza (unidad = ancho de la cabeza, origen en lo alto, y hacia arriba, z hacia delante).
const _hsl = {};
const HERO_GLTF = {
  knight: {   // Caballero Hueco: huesos de marfil dorado, capa azul eléctrico, yelmo de acero violeta con cresta de fuego
    recolor(c) { c.getHSL(_hsl); const h = _hsl.h * 360;
      if (h > 200 && h < 260 && _hsl.s < 0.75) c.setHSL(0.12, 0.5, Math.min(0.85, _hsl.l * 1.05));   // hueso
      else if (h > 330 || h < 20) c.setHSL(0.6, 0.95, _hsl.l * 0.9);                               // capa
      else if (h > 260 && h < 330) c.setHSL(0.76, 0.6, _hsl.l * 0.55); },                          // cuero
    hat(R) {
      R.add(CG.half, 0x6a5ac0, 0.54, 0.42, 0.56, 0, -0.36, 0, 0, 0, 0, 0.4);
      R.add(CG.box, 0x6a5ac0, 0.12, 0.42, 0.1, 0, -0.5, 0.5, 0, 0, 0, 0.3);
      R.fx(0.5).add(CG.cylT, PAL.gold, 0.56, 0.07, 0.58, 0, -0.36, 0, 0, 0, 0, 0).fx(0);
      R.fx(0.9); for (let i = 0; i < 5; i++) R.add(CG.cone, i % 2 ? PAL.gold : PAL.fire, 0.1, 0.42 - Math.abs(i - 2) * 0.06, 0.08, 0, 0.18, 0.34 - i * 0.18, -0.3 - i * 0.12, 0, 0, 0);
      R.fx(0);
    },
  },
  hooded: {   // Encapuchado Rojo: capucha carmesí con cuernos de oro, ojos dorados; cuero negro y metal dorado
    eyes: { x: 0.17, y: 0.42, z: 0.22, r: 0.12, color: PAL.gold },
    recolor(c) { c.getHSL(_hsl); const h = _hsl.h * 360;
      if ((h > 330 || h < 15) && _hsl.s > 0.5) c.setHSL(0.985, 1, Math.min(0.55, _hsl.l * 1.35));   // capa más viva
      else if (h > 270 && h < 330) c.setHSL(0.75, 0.4, _hsl.l * 0.35);                              // cuero casi negro
      else if (h > 200 && h < 260) c.setHSL(0.12, 0.95, Math.max(0.4, _hsl.l)); },                  // metal dorado
    hat(R) {
      for (const s of [-1, 1]) { R.push(0.4 * s, -0.22, 0.12, 0.2, 0, -s * 0.75); R.add(CG.cone, PAL.gold, 0.1, 0.45, 0.1, 0, 0.2, 0, 0, 0, 0, 0.4); R.add(CG.cone, 0xfff08a, 0.05, 0.18, 0.05, 0, 0.48, 0, 0, 0, 0, 0); R.pop(); }
    },
  },
};
