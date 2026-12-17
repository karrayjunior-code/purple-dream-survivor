// Purple Dream Survivor — Tipos de enemigo, oleadas, animación horneada con InstancedMesh y zona de aparición.
// Script clásico: comparte el ámbito global con los demás archivos de js/ (orden en index.html).


const ETYPES = {
  // Tamaño y radio al 110%, velocidad ~62%, daño por contacto ~50% respecto a la versión original
  goblin:    { hp: 6,   speed: 2.6, dmg: 3,  r: 0.56, xp: 1, sc: 1.1,  color: 0x55ff55 },
  eye:       { hp: 10,  speed: 2.0, dmg: 4,  r: 0.66, xp: 2, sc: 1.1,  color: 0xff8888 },
  gnome:     { hp: 12,  speed: 1.85, dmg: 4, r: 0.56, xp: 2, sc: 1.1,  color: 0x6688ff, split: true },
  minignome: { hp: 4,   speed: 3.0, dmg: 2,  r: 0.36, xp: 1, sc: 0.65, color: 0x6688ff },
  skeleton:  { hp: 24,  speed: 1.25, dmg: 5, r: 0.6,  xp: 3, sc: 1.1,  color: 0xeeeedd },
  hooded:    { hp: 16,  speed: 1.6, dmg: 4,  r: 0.6,  xp: 3, sc: 1.1,  color: 0xff3333, shoots: true },
  // Jefes (vida, daño y minuto en DB.balance.bosses): Helioth flota y no choca; el Rey Gnomo y el Gigante rodean obstáculos
  helioth:   { hp: 900, speed: 1.7, dmg: 25, r: 2.6,  xp: 0, sc: 1,    color: 0xffaa33, boss: true, fly: true },
  gnomeking: { hp: 900, speed: 2.3, dmg: 25, r: 2.2,  xp: 0, sc: 1,    color: 0x8cff1a, boss: true },
  giant:     { hp: 900, speed: 1.5, dmg: 25, r: 2.3,  xp: 0, sc: 1,    color: 0x3ef0ff, boss: true },
};
const WAVES0 = [
  { t: 0, type: 'goblin', w: 4 },
  { t: 30, type: 'eye', w: 3, ic: 'eye', msg: 'Los ojos te observan…' },
  { t: 60, type: 'gnome', w: 2.5, ic: 'gnome', msg: 'Llegan los gnomos raros…' },
  { t: 120, type: 'skeleton', w: 2, ic: 'skull', msg: 'Los esqueletos despiertan…' },
  { t: 240, type: 'hooded', w: 1, ic: 'hood', msg: 'Los encapuchados rojos se acercan…' },
];
let WAVES = WAVES0;   // oleadas del escenario activo (setStage en biblioteca.js)

// ---------- Enemigos instanciados con animación horneada ----------
// Cada fotograma de cada animación es una geometría fija; todos los enemigos que están en ese
// fotograma se dibujan juntos con un InstancedMesh (pocas draw calls aunque haya 400 enemigos).
const MAX_ENEMIES = 400, INST_CAP = 560, HIT_DUR = 0.3, DIE_DUR = 0.75;
const PLAN = { walk: 10, hit: 4, die: 8 };
const GFX = {}, corpses = [], dying = [];
const frameT = (anim, f, n) => anim === 'walk' ? f / n : anim === 'hit' ? (f + 0.5) / n : f / (n - 1);
function registerType(rk, frames) {
  const T = {}, rest = frames.walk[0].attributes.position;
  for (const anim in frames) for (const g of frames[anim]) g.setAttribute('rest', rest);
  for (const anim in frames) T[anim] = frames[anim].map(geo => {
    const cap = anim === 'walk' ? INST_CAP : 300, im = new THREE.InstancedMesh(geo, charMat, cap);
    for (let i = 0; i < cap; i++) im.setColorAt(i, _c.setScalar(1));
    im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); im.frustumCulled = false; im.count = 0; im.visible = false;
    scene.add(im); return { im, cap, n: 0 };
  });
  GFX[rk] = T;
}
function bakeProc(build) {
  const out = {};
  for (const anim in PLAN) { out[anim] = []; for (let f = 0; f < PLAN[anim]; f++) { const R = Rig(); build(R, anim, frameT(anim, f, PLAN[anim])); out[anim].push(mergeParts(R.parts)); } }
  return out;
}
// Hornea un modelo glTF con esqueleto (KayKit) a fotogramas fijos.
// opt.eyes: añade ojos brillantes pegados al hueso de la cabeza; opt.vein(r,g,b): qué vértices llevan venas.
// opt.recolor(color): cambia el color de cada vértice (THREE.Color); opt.hat(R): piezas por código pegadas a la cabeza
// (Rig con origen en lo alto de la cabeza y unidad = ancho de la cabeza; personajes del jugador).
const EYE_MARK = [160 / 255, 1, 32 / 255];   // color marcador de ojos emisivos (lo pone tools/prepare-models.mjs)
function bakeGltf(gltf, height, opt = {}) {
  const root = gltf.scene, mixer = new THREE.AnimationMixer(root), skinned = [];
  root.traverse(o => { if (o.isSkinnedMesh) skinned.push(o); });
  // atributos fijos por vértice: color y efectos (brillo, venas)
  const base = skinned.map(m => {
    const c = m.geometry.attributes.color, n = c.count, col = new Float32Array(n * 3), fx = new Float32Array(n * 2);
    for (let i = 0; i < n; i++) {
      const r = c.getX(i), g = c.getY(i), b = c.getZ(i);
      if (opt.recolor) { _c.setRGB(r, g, b); opt.recolor(_c); col[i * 3] = _c.r; col[i * 3 + 1] = _c.g; col[i * 3 + 2] = _c.b; } else { col[i * 3] = r; col[i * 3 + 1] = g; col[i * 3 + 2] = b; }
      if (Math.abs(r - EYE_MARK[0]) + Math.abs(g - EYE_MARK[1]) + Math.abs(b - EYE_MARK[2]) < 0.08) fx[i * 2] = 1;
      else if (opt.vein && opt.vein(r, g, b)) fx[i * 2 + 1] = 1;
    }
    return { col, fx, idx: m.geometry.index.array };
  });
  let head = null, eyeL = null, eyeR = null, hatL = null;
  if (opt.eyes || opt.hat) root.traverse(o => { if (o.isBone && o.name === 'head') head = o; });
  const eyeGeo = CG.sph, eyeN = eyeGeo.attributes.position.count;
  const raw = {};
  for (const anim in PLAN) {
    const clip = gltf.animations.find(a => a.name === anim), n = PLAN[anim];
    mixer.stopAllAction(); const act = mixer.clipAction(clip);
    if (anim !== 'walk') { act.setLoop(THREE.LoopOnce); act.clampWhenFinished = true; }
    act.play(); raw[anim] = [];
    for (let f = 0; f < n; f++) {
      mixer.setTime(frameT(anim, f, n) * clip.duration * (anim === 'walk' ? 1 : 0.999)); root.updateMatrixWorld(true);
      const parts = skinned.map((m, k) => {
        const a = m.geometry.attributes.position, pos = new Float32Array(a.count * 3);
        for (let i = 0; i < a.count; i++) { m.boneTransform(i, _v); _v.applyMatrix4(m.matrixWorld); pos[i * 3] = _v.x; pos[i * 3 + 1] = _v.y; pos[i * 3 + 2] = _v.z; }
        return Object.assign({ pos }, base[k]);
      });
      if (head) {
        if (!hatL) {   // primera vez: sitúa los ojos en la cara de la malla de cabeza y los fija al hueso
          const hm = skinned.findIndex(m => /head/i.test(m.name)), p = parts[hm].pos, bb = new THREE.Box3();
          for (let i = 0; i < p.length; i += 3) bb.expandByPoint(_v.set(p[i], p[i + 1], p[i + 2]));
          const sz = bb.getSize(new THREE.Vector3()), inv = head.matrixWorld.clone().invert(), e = opt.eyes;
          hatL = inv.clone().multiply(mtx((bb.min.x + bb.max.x) / 2, bb.max.y, (bb.min.z + bb.max.z) / 2, 0, 0, 0, sz.x));
          if (e) { const at = sx => new THREE.Vector3(bb.min.x + sz.x * (0.5 + sx * e.x), bb.min.y + sz.y * e.y, bb.max.z - sz.z * e.z).applyMatrix4(inv);
            eyeL = at(-1); eyeR = at(1); opt.eyeR = sz.x * e.r; }
        }
        if (opt.hat) { const R = Rig(head.matrixWorld.clone().multiply(hatL)); opt.hat(R); const g = mergeParts(R.parts);
          parts.push({ pos: g.attributes.position.array, col: g.attributes.color.array, fx: g.attributes.fx.array, idx: g.index.array }); }
        if (opt.eyes) for (const ep of [eyeL, eyeR]) {
          const c = _v.copy(ep).applyMatrix4(head.matrixWorld), pos = new Float32Array(eyeN * 3), col = new Float32Array(eyeN * 3), fx = new Float32Array(eyeN * 2);
          const ea = eyeGeo.attributes.position; _c.set(opt.eyes.color);
          for (let i = 0; i < eyeN; i++) {
            pos[i * 3] = c.x + ea.getX(i) * opt.eyeR; pos[i * 3 + 1] = c.y + ea.getY(i) * opt.eyeR * 0.7; pos[i * 3 + 2] = c.z + ea.getZ(i) * opt.eyeR * 0.6;
            col[i * 3] = _c.r; col[i * 3 + 1] = _c.g; col[i * 3 + 2] = _c.b; fx[i * 2] = 1;
          }
          parts.push({ pos, col, fx, idx: eyeGeo.index.array });
        }
      }
      raw[anim].push(parts);
    }
  }
  let minY = Infinity, maxY = -Infinity;
  for (const p of raw.walk[0]) for (let i = 1; i < p.pos.length; i += 3) { minY = Math.min(minY, p.pos[i]); maxY = Math.max(maxY, p.pos[i]); }
  const k = height / (maxY - minY), out = {};
  for (const anim in raw) out[anim] = raw[anim].map(parts => {
    let nv = 0, ni = 0; for (const p of parts) { nv += p.pos.length / 3; ni += p.idx.length; }
    const pos = new Float32Array(nv * 3), col = new Float32Array(nv * 3), fx = new Float32Array(nv * 2), idx = new (nv > 65535 ? Uint32Array : Uint16Array)(ni);
    let vo = 0, io = 0;
    for (const p of parts) {
      const n = p.pos.length / 3;
      for (let i = 0; i < n; i++) { pos[(vo + i) * 3] = p.pos[i * 3] * k; pos[(vo + i) * 3 + 1] = (p.pos[i * 3 + 1] - minY) * k; pos[(vo + i) * 3 + 2] = p.pos[i * 3 + 2] * k; }
      col.set(p.col, vo * 3); fx.set(p.fx, vo * 2);
      for (let i = 0; i < p.idx.length; i++) idx[io + i] = p.idx[i] + vo;
      vo += n; io += p.idx.length;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setIndex(new THREE.BufferAttribute(idx, 1));
    g.setAttribute('fx', new THREE.BufferAttribute(fx, 2));
    return g;
  });
  return out;
}
registerType('goblin', bakeProc(PROC.goblin));
registerType('gnome', bakeProc(PROC.gnome));
registerType('eye', bakeProc(PROC.eye));
const _im = new THREE.Matrix4(), _flash = new THREE.Color();
// rare: variante rara dorada (con Polvo extra)
function putInst(fm, m, flash, rare) { if (fm.n >= fm.cap) return; fm.im.setMatrixAt(fm.n, m); fm.im.setColorAt(fm.n, rare ? _flash.setRGB(1.9 * flash, 1.35 * flash, 0.45 * flash) : _flash.setScalar(flash)); fm.n++; }
function renderEnemies() {
  for (const rk in GFX) for (const anim in GFX[rk]) for (const fm of GFX[rk][anim]) fm.n = 0;
  for (const e of enemies) {
    if (e.dead || !e.rk || !GFX[e.rk]) continue;
    const T = GFX[e.rk]; let fm = null;
    if (e.hitA > 0) fm = T.hit[Math.min(T.hit.length - 1, Math.floor((1 - e.hitA / HIT_DUR) * T.hit.length))];
    const ph = ((time * (0.55 + e.speed * 0.32) + e.ph / TAU) % 1 + 1) % 1;
    if (!fm) fm = T.walk[Math.floor(ph * T.walk.length) % T.walk.length];
    e.g.updateMatrix();
    // golpe: parpadeo blanco (color > 6,5 en charShader); élite que carga su golpe: late en rojo
    if (e.warn && e.hitT <= 0) { const k = 0.5 + 0.5 * Math.sin(time * 22); _flash.setRGB(1.6 + k, 0.5, 0.45 + k * 0.3); if (fm.n < fm.cap) { fm.im.setMatrixAt(fm.n, enemyMatrix(e, ph, _im)); fm.im.setColorAt(fm.n, _flash); fm.n++; } continue; }
    putInst(fm, enemyMatrix(e, ph, _im), e.hitT > 0 ? 3 : 1, e.rare);
  }
  for (const c of corpses) {
    const T = GFX[c.rk]; if (!T) continue;
    const f = Math.min(T.die.length - 1, Math.floor(c.t / DIE_DUR * T.die.length));
    _im.copy(c.m); if (c.t > DIE_DUR) { const k = Math.max(0.01, 1 - (c.t - DIE_DUR) / 0.5); _im.multiply(_sm.makeScale(k, k * k, k)); }   // se disuelve: encoge hacia el suelo
    putInst(T.die[f], _im, 1);
  }
  for (const rk in GFX) for (const anim in GFX[rk]) for (const fm of GFX[rk][anim]) {
    fm.im.count = fm.n; fm.im.visible = fm.n > 0;
    if (fm.n) { fm.im.instanceMatrix.needsUpdate = true; fm.im.instanceColor.needsUpdate = true; }
  }
}
function updateCorpses(dt) {
  for (let i = corpses.length - 1; i >= 0; i--) {
    const c = corpses[i], t0 = c.t; c.t += dt;
    if (t0 <= DIE_DUR && c.t > DIE_DUR && c.col !== undefined && Q.jc) { const e = c.m.elements; burst(e[12], 0.6, e[14], 7, c.col, 1.2, 2.2, 0.7); }   // se deshace en partículas de su color
    if (c.t > DIE_DUR + 0.5) corpses.splice(i, 1);
  }
  for (let i = dying.length - 1; i >= 0; i--) {
    const d = dying[i]; d.t += dt; const k = Math.min(1, d.t / 1.3);
    d.g.rotation.y += dt * (3 + k * 16); d.g.scale.setScalar(Math.max(0.01, 1 - k * k)); d.g.position.y = k * 2.5;
    if (k >= 1) { scene.remove(d.g); dying.splice(i, 1); }
  }
}

// ---------- Zona de aparición: siempre fuera de la vista (o dentro de la niebla al frente) ----------
const SPAWN_MIN = 26, SPAWN_MAX = 54, DESPAWN = 72;
const _frus = new THREE.Frustum(), _pm = new THREE.Matrix4(), _sph = new THREE.Sphere(new THREE.Vector3(), 1.6);
function spawnPoint(min = SPAWN_MIN) {
  camera.updateMatrixWorld(); _pm.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); _frus.setFromProjectionMatrix(_pm);
  const a = rand(0, TAU), cx = Math.cos(a), cz = Math.sin(a);
  let d = min;
  while (d < SPAWN_MAX) { _sph.center.set(P.pos.x + cx * d, 1, P.pos.z + cz * d); if (!_frus.intersectsSphere(_sph)) break; d += 2; }
  return [P.pos.x + cx * d, P.pos.z + cz * d];
}
