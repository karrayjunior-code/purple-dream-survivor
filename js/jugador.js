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
function setHero(k, sil) {
  heroK = HEROES[k] ? k : 'mage'; if (mage.root) mage.root.visible = heroK === 'mage';
  for (const h in HEROES) { HEROES[h].m.visible = h === heroK; HEROES[h].m.material = sil ? SIL : heroMat; }
  mageReset();
}
function heroAnim(dt, moving) {
  const H = HEROES[heroK]; if (!H) return; const F = H.F; let g; hs.t += dt;
  if (hs.die >= 0) { hs.die += dt; g = F.die[Math.min(F.die.length - 1, Math.floor(hs.die / DIE_DUR * F.die.length))]; }
  else if (hs.hit > 0) { hs.hit -= dt; g = F.hit[Math.min(F.hit.length - 1, Math.floor((1 - hs.hit / HIT_DUR) * F.hit.length))]; }
  else if (moving) { hs.ph = (hs.ph + dt * H.cyc) % 1; g = F.walk[Math.floor(hs.ph * F.walk.length) % F.walk.length]; }
  else { hs.ph = 0; g = F.walk[0]; }
  H.m.geometry = g;
  const br = moving || hs.die >= 0 ? 0 : Math.sin(hs.t * 2.4); H.m.position.y = H.y + br * 0.03; H.m.scale.y = H.m.scale.x * (1 + br * 0.012);   // respira
}
const HG = { torus: new THREE.TorusGeometry(1, 0.07, 4, 18) }; HG.torus.computeBoundingBox();
// Personajes por código (misma técnica que los enemigos de PROC: piezas + color por vértice). Siluetas muy distintas:
// sombrero de ala ancha, gorro alto con mochila y bastón, anillo de planeta y catalejo, corona de rayos, alas de polilla.
const HERO_PROC = {
  witch(R, anim, t) {   // Bruja del Pantano: piel verde ácido, vestido verde pantano roto, sombrero de ala ancha con setas brillantes
    const o = poseOf(anim, t), SK = 0xa8f060, DR = 0x2c9c46, HEM = 0x0e5a3a, HAT = 0x6a1ac0;
    R.push(0, o.bob, 0, o.lean * 0.6 - o.fall * 1.45);
    for (const s of [-1, 1]) { R.push(0.1 * s, 0.3, 0, o.leg * s * 0.6); R.add(CG.cyl, PAL.deep, 0.06, 0.28, 0.06, 0, -0.14, 0); R.add(CG.box, 0x0a0214, 0.12, 0.08, 0.22, 0, -0.3, 0.05, 0, 0, 0, 0.2); R.pop(); }
    R.push(0, 0.24, 0, 0, 0, 0, 1, o.sq, 1);
    R.add(CG.cone, DR, 0.44, 0.78, 0.44, 0, 0.33, 0);
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; R.add(CG.cone, HEM, 0.09, 0.18, 0.09, Math.sin(a) * 0.38, -0.04, Math.cos(a) * 0.38, Math.PI, 0, 0, 0.3); }
    R.fx(0.8).add(CG.cylT, PAL.acid, 0.2, 0.04, 0.2, 0, 0.5, 0, 0, 0, 0, 0).fx(0);
    for (const s of [-1, 1]) { R.push(0.17 * s, 0.62, 0, o.arm * s * 0.7 - o.up, 0, s * (0.35 + o.up * 0.5)); R.add(CG.cone, DR, 0.09, 0.34, 0.09, 0, -0.15, 0, Math.PI); R.add(CG.sph, SK, 0.065, 0.065, 0.065, 0, -0.34, 0); R.pop(); }
    R.push(0, 0.72, 0.02, o.head);
    R.add(CG.sph, SK, 0.2, 0.22, 0.2, 0, 0.14, 0);
    R.add(CG.cone, SK, 0.045, 0.22, 0.045, 0, 0.11, 0.26, Math.PI / 2 + 0.35, 0, 0, 0.2);
    for (const s of [-1, 1]) R.fx(1).add(CG.sph, 0xff9a00, 0.045, 0.05, 0.03, 0.08 * s, 0.19, 0.18, 0, 0, 0, 0).fx(0);
    R.add(CG.cone, 0x2a0a40, 0.27, 0.55, 0.2, 0, -0.06, -0.09, Math.PI, 0, 0, 0.3);
    R.add(CG.cylT, HAT, 0.5, 0.04, 0.5, 0, 0.3, 0, -0.1, 0, 0.08, 0.2);
    for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; R.fx(1).add(CG.sph, PAL.acid, 0.05, 0.025, 0.05, Math.sin(a) * 0.36, 0.33 - Math.cos(a) * 0.035, Math.cos(a) * 0.36, 0, 0, 0, 0).fx(0); }
    R.push(0, 0.3, 0, -0.1, 0, 0.1); R.add(CG.cone, HAT, 0.25, 0.52, 0.25, 0, 0.26, 0); R.push(0, 0.5, 0, -0.7); R.add(CG.cone, HAT, 0.12, 0.32, 0.12, 0, 0.13, 0); R.pop(); R.pop();
    R.pop(); R.pop(); R.pop();
  },
  gnome(R, anim, t) {   // Gnomo Errante: pequeño, gorro dorado muy alto, abrigo cian, barba naranja, mochila con farol y bastón
    const o = poseOf(anim, t), SK = 0xc89aff, COAT = 0x1590c0, HAT = PAL.gold, BEARD = 0xff6a10, PACK = 0x4a1288;
    R.push(0, o.bob, 0, o.lean - o.fall * 1.45);
    for (const s of [-1, 1]) { R.push(0.11 * s, 0.24, 0, o.leg * s); R.add(CG.cyl, 0x2a0650, 0.08, 0.2, 0.08, 0, -0.1, 0); R.add(CG.box, 0x12042a, 0.15, 0.09, 0.25, 0, -0.21, 0.04, 0, 0, 0, 0.2); R.pop(); }
    R.push(0, 0.22, 0, 0, 0, 0, 1, o.sq, 1);
    R.add(CG.sph, COAT, 0.27, 0.27, 0.25, 0, 0.2, 0);
    R.add(CG.cylT, PAL.deep, 0.27, 0.05, 0.25, 0, 0.1, 0, 0, 0, 0, 0.1);
    R.add(CG.box, PACK, 0.36, 0.4, 0.2, 0, 0.27, -0.3); R.add(CG.cyl, PAL.blood, 0.08, 0.42, 0.08, 0, 0.5, -0.3, 0, 0, Math.PI / 2);
    R.fx(1).add(CG.oct, PAL.gold, 0.08, 0.12, 0.08, 0.17, 0.6, -0.32, 0, 0, 0, 0).fx(0);
    for (const s of [-1, 1]) {
      R.push(0.25 * s, 0.3, 0, o.arm * s - o.up, 0, s * (0.3 + o.up * 0.5)); R.add(CG.cyl, COAT, 0.06, 0.24, 0.06, 0, -0.12, 0); R.add(CG.sph, SK, 0.075, 0.075, 0.075, 0, -0.26, 0);
      if (s === 1) { R.add(CG.cyl, 0x2a0650, 0.025, 0.95, 0.025, 0, -0.12, 0.05, 0, 0, 0, 0.2); R.fx(1).add(CG.oct, PAL.acid, 0.07, 0.11, 0.07, 0, 0.38, 0.05, 0, 0, 0, 0).fx(0); }
      R.pop();
    }
    R.push(0, 0.42, 0.02, o.head);
    R.add(CG.sph, SK, 0.27, 0.25, 0.25, 0, 0.18, 0);
    R.add(CG.cone, BEARD, 0.25, 0.42, 0.16, 0, -0.03, 0.15, Math.PI - 0.15, 0, 0, 0.3);
    R.add(CG.sph, BEARD, 0.18, 0.08, 0.09, 0, 0.11, 0.22, 0, 0, 0, 0.2); R.add(CG.sph, 0xe070ff, 0.09, 0.09, 0.09, 0, 0.17, 0.26, 0, 0, 0, 0.2);
    for (const s of [-1, 1]) R.fx(1).add(CG.sph, PAL.cyan, 0.055, 0.06, 0.03, 0.1 * s, 0.26, 0.22, 0, 0, 0, 0).fx(0);
    R.add(CG.cylT, HAT, 0.32, 0.06, 0.32, 0, 0.33, -0.02, -0.1, 0, 0, 0.2); R.add(CG.cylT, PAL.blood, 0.27, 0.07, 0.27, 0, 0.38, -0.03, -0.1, 0, 0, 0.1);
    R.push(0, 0.36, -0.03, -0.25); R.add(CG.cone, HAT, 0.25, 0.78, 0.25, 0, 0.38, 0); R.push(0, 0.74, 0, -0.9); R.add(CG.cone, HAT, 0.12, 0.42, 0.12, 0, 0.19, 0); R.pop(); R.pop();
    R.pop(); R.pop(); R.pop();
  },
  astro(R, anim, t) {   // Astrónoma: túnica azul eléctrico con oro, pelo cian, anillo de planeta sobre la cabeza y catalejo a la espalda
    const o = poseOf(anim, t), ROBE = 0x1e3aca, TRIM = PAL.gold, SK = 0xb8a8ff, HAIR = 0x7ff8ff;
    R.push(0, o.bob, 0, o.lean * 0.6 - o.fall * 1.45);
    for (const s of [-1, 1]) { R.push(0.09 * s, 0.3, 0, o.leg * s * 0.6); R.add(CG.cyl, PAL.deep, 0.055, 0.28, 0.055, 0, -0.14, 0); R.add(CG.box, 0x0a0214, 0.11, 0.08, 0.2, 0, -0.3, 0.05, 0, 0, 0, 0.2); R.pop(); }
    R.push(0, 0.24, 0, 0, 0, 0, 1, o.sq, 1);
    R.add(CG.cone, ROBE, 0.34, 0.82, 0.34, 0, 0.35, 0);
    R.fx(0.5).add(CG.cylT, TRIM, 0.27, 0.05, 0.27, 0, -0.04, 0, 0, 0, 0, 0).add(CG.cylT, TRIM, 0.14, 0.04, 0.14, 0, 0.52, 0, 0, 0, 0, 0).fx(0);
    R.add(CG.cone, 0x2a0650, 0.28, 0.62, 0.22, 0, 0.42, -0.08);
    R.add(CG.cyl, TRIM, 0.055, 0.85, 0.055, 0.1, 0.55, -0.24, 0, 0, 0.6, 0.3); R.fx(1).add(CG.sph, PAL.cyan, 0.07, 0.07, 0.07, -0.14, 0.9, -0.24, 0, 0, 0, 0).fx(0);
    for (const s of [-1, 1]) {
      R.push(0.15 * s, 0.62, 0, o.arm * s * 0.7 - o.up, 0, s * (0.3 + o.up * 0.5)); R.add(CG.cone, ROBE, 0.1, 0.34, 0.1, 0, -0.15, 0, Math.PI); R.add(CG.sph, SK, 0.06, 0.06, 0.06, 0, -0.34, 0);
      if (s === -1) R.fx(1).add(CG.oct, PAL.gold, 0.09, 0.09, 0.09, 0, -0.44, 0.04, 0, 0, 0, 0).fx(0);
      R.pop();
    }
    R.push(0, 0.72, 0.02, o.head);
    R.add(CG.sph, SK, 0.18, 0.2, 0.18, 0, 0.14, 0);
    R.add(CG.cone, HAIR, 0.2, 0.62, 0.17, 0, -0.1, -0.13, Math.PI, 0, 0, 0.3); R.add(CG.sph, HAIR, 0.19, 0.1, 0.17, 0, 0.27, -0.04, 0, 0, 0, 0.2);
    for (const s of [-1, 1]) R.fx(1).add(CG.sph, PAL.gold, 0.04, 0.045, 0.03, 0.075 * s, 0.17, 0.16, 0, 0, 0, 0).fx(0);
    R.fx(0.9).add(HG.torus, PAL.cyan, 0.34, 0.34, 0.34, 0, 0.5, 0, Math.PI / 2 + 0.35, 0, 0.15, 0);
    R.fx(1).add(CG.sph, PAL.fire, 0.08, 0.08, 0.08, 0.33, 0.47, 0.06, 0, 0, 0, 0).add(CG.sph, PAL.violet, 0.06, 0.06, 0.06, -0.3, 0.55, -0.1, 0, 0, 0, 0).fx(0);
    R.pop(); R.pop(); R.pop();
  },
  sun(R, anim, t) {   // Hijo del Sol: armadura dorada sobre túnica de fuego, cabeza de sol brillante con corona de rayos
    const o = poseOf(anim, t), TUN = PAL.fire, ARM = PAL.gold, DK = 0x6a0a14;
    R.push(0, o.bob, 0, o.lean - o.fall * 1.45);
    for (const s of [-1, 1]) { R.push(0.12 * s, 0.36, 0, o.leg * s); R.add(CG.cyl, DK, 0.08, 0.3, 0.08, 0, -0.15, 0); R.add(CG.box, 0x8a5200, 0.15, 0.1, 0.26, 0, -0.32, 0.04, 0, 0, 0, 0.2); R.pop(); }
    R.push(0, 0.34, 0, 0, 0, 0, 1, o.sq, 1);
    R.add(CG.cylT, DK, 0.27, 0.2, 0.23, 0, 0.06, 0, 0, 0, 0, 0.2);
    R.add(CG.sph, TUN, 0.25, 0.3, 0.2, 0, 0.25, 0);
    R.add(CG.box, ARM, 0.36, 0.26, 0.26, 0, 0.32, 0.02, 0, 0, 0, 0.35); R.fx(1).add(CG.oct, 0xfff08a, 0.06, 0.06, 0.03, 0, 0.34, 0.16, 0, 0, 0, 0).fx(0);
    for (const s of [-1, 1]) { R.add(CG.half, ARM, 0.13, 0.1, 0.13, 0.25 * s, 0.44, 0, 0, 0, 0, 0.3);
      R.push(0.26 * s, 0.4, 0, o.arm * s - o.up, 0, s * (0.25 + o.up * 0.5)); R.add(CG.cyl, TUN, 0.07, 0.3, 0.07, 0, -0.15, 0); R.add(CG.sph, ARM, 0.09, 0.09, 0.09, 0, -0.33, 0); R.pop(); }
    R.push(0, 0.56, 0, o.head);
    R.fx(1).add(CG.ico, 0xffa000, 0.22, 0.22, 0.2, 0, 0.2, 0, 0, 0, 0, 0);
    for (let i = 0; i < 11; i++) { const a = i / 11 * TAU; R.add(CG.cone, i % 2 ? 0xffe040 : PAL.fire, 0.06, i % 2 ? 0.2 : 0.28, 0.05, Math.sin(a) * (i % 2 ? 0.29 : 0.32), 0.2 + Math.cos(a) * (i % 2 ? 0.29 : 0.32), -0.03, 0, 0, -a, 0); }
    R.fx(0);
    for (const s of [-1, 1]) R.add(CG.box, 0x1a0010, 0.06, 0.035, 0.03, 0.08 * s, 0.24, 0.19, 0, 0, s * 0.25, 0);
    R.add(CG.box, 0x1a0010, 0.1, 0.025, 0.03, 0, 0.12, 0.19, 0, 0, 0, 0);
    R.pop(); R.pop(); R.pop();
  },
  moth(R, anim, t) {   // Polilla Nocturna: alas violetas enormes con ocelos cian, cuello de pelo lila, ojos grandes y antenas de pluma
    const o = poseOf(anim, t), BODY = 0x4a1288, FUR = 0xe2c4ff, WING = PAL.violet, EDGE = 0x1a0638, flap = anim === 'walk' ? Math.sin(o.p * 2) * 0.3 : 0;
    R.push(0, o.bob, 0, o.lean - o.fall * 1.45);
    for (const s of [-1, 1]) { R.push(0.08 * s, 0.34, 0, o.leg * s); R.add(CG.cyl, BODY, 0.045, 0.32, 0.045, 0, -0.16, 0); R.add(CG.cone, 0x12042a, 0.06, 0.1, 0.1, 0, -0.33, 0.03, Math.PI / 2, 0, 0, 0.2); R.pop(); }
    R.push(0, 0.32, 0, 0, 0, 0, 1, o.sq, 1);
    R.add(CG.sph, BODY, 0.18, 0.3, 0.16, 0, 0.2, 0); R.add(CG.ico, FUR, 0.24, 0.13, 0.21, 0, 0.42, 0, 0, 0, 0, 0.3);
    for (const s of [-1, 1]) {
      R.push(0.06 * s, 0.38, -0.12, 0, s * (-0.35 + flap), 0);
      R.add(CG.sph, EDGE, 0.53, 0.41, 0.02, s * 0.46, 0.2, -0.012, 0, 0, -s * 0.35, 0); R.add(CG.sph, WING, 0.5, 0.38, 0.03, s * 0.46, 0.2, 0, 0, 0, -s * 0.35, 0.5);
      R.add(CG.sph, EDGE, 0.34, 0.3, 0.02, s * 0.3, -0.18, -0.012, 0, 0, s * 0.4, 0); R.add(CG.sph, 0x7a1cff, 0.32, 0.28, 0.03, s * 0.3, -0.18, 0, 0, 0, s * 0.4, 0.5);
      R.fx(1).add(CG.sph, PAL.cyan, 0.11, 0.11, 0.035, s * 0.56, 0.26, 0.006, 0, 0, 0, 0).add(CG.sph, PAL.gold, 0.06, 0.06, 0.035, s * 0.3, -0.2, 0.006, 0, 0, 0, 0).fx(0);
      R.add(CG.sph, PAL.deep, 0.045, 0.045, 0.04, s * 0.56, 0.26, 0.01, 0, 0, 0, 0);
      R.pop();
      R.push(0.15 * s, 0.38, 0, o.arm * s - o.up, 0, s * (0.25 + o.up * 0.5)); R.add(CG.cyl, BODY, 0.04, 0.3, 0.04, 0, -0.15, 0); R.add(CG.sph, FUR, 0.05, 0.05, 0.05, 0, -0.31, 0); R.pop();
    }
    R.push(0, 0.5, 0.02, o.head);
    R.add(CG.sph, FUR, 0.16, 0.15, 0.15, 0, 0.1, 0, 0, 0, 0, 0.3);
    for (const s of [-1, 1]) {
      R.fx(1).add(CG.sph, PAL.cyan, 0.085, 0.1, 0.075, 0.1 * s, 0.12, 0.09, 0, 0, 0, 0).fx(0);
      R.push(0.05 * s, 0.22, 0.04, -0.35, 0, -s * 0.45); R.add(CG.cyl, PAL.gold, 0.012, 0.34, 0.012, 0, 0.17, 0, 0, 0, 0, 0); R.fx(0.4).add(CG.sph, PAL.gold, 0.07, 0.17, 0.02, 0.02 * s, 0.3, 0, 0, 0, 0, 0).fx(0); R.pop();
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
