// Purple Dream Survivor — Mallas, efectos y lógica de los 16 poderes.
// Script clásico: comparte el ámbito global con los demás archivos de js/ (orden en index.html).
// Los números de cada nivel están en DB.powers[k].st (js/datos.js); aquí solo se leen con ST(k).

// Estadísticas del poder 'k' en su nivel actual
function ST(k) { const d = DB.powers[k], i = P.powers[k] - 1, o = {}; for (const s in d.st) o[s] = d.st[s][i]; return o; }
const faceDir = () => [Math.sin(player.rotation.y), Math.cos(player.rotation.y)];   // hacia donde mira el mago

// ---------- Materiales, texturas y geometrías de los poderes ----------
const PM = {
  bell: mat(0xffb300, 0x6a3000, { shininess: 90 }),
  star: new THREE.MeshBasicMaterial({ color: 0xfff08a }),
  shard: new THREE.MeshBasicMaterial({ color: 0xbff8ff, side: THREE.DoubleSide }),
  lava: new THREE.MeshBasicMaterial({ color: 0xff5a00 }), lavaCore: new THREE.MeshBasicMaterial({ color: 0xffd040 }),
  skull: mat(0xd8ccff, 0x2a1450), acid: new THREE.MeshBasicMaterial({ color: PAL.acid }), dark: new THREE.MeshBasicMaterial({ color: 0x12041f }),
  lantern: mat(0x2a2050, 0x0a0420, { shininess: 60 }), flameCore: new THREE.MeshBasicMaterial({ color: 0xffb300 }),
  hand: new THREE.MeshBasicMaterial({ color: 0xffb300, transparent: true, depthWrite: false }),
  eclipse: mat(0x1a0638, 0x2a0a52, { shininess: 80 }), rotCap: mat(0x7a1c8a, 0x3a0a40), shardEvo: new THREE.MeshBasicMaterial({ color: 0xfff08a, side: THREE.DoubleSide }),
  beam: new THREE.MeshBasicMaterial({ color: 0x9ff3ff, transparent: true, opacity: 0.85, depthWrite: false, blending: THREE.AdditiveBlending }),
  beamCore: new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9, depthWrite: false, blending: THREE.AdditiveBlending }),
  pool: new THREE.MeshBasicMaterial({ color: 0xff5a00, transparent: true, opacity: 0.75, depthWrite: false, blending: THREE.AdditiveBlending }),
  poolCore: new THREE.MeshBasicMaterial({ color: 0xffd040, transparent: true, opacity: 0.7, depthWrite: false, blending: THREE.AdditiveBlending }),
};
const EVO = k => P.evo[k], FUSED = k => P.fused[k];
const _up = new THREE.Vector3(0, 1, 0), _dir = new THREE.Vector3();
// Coloca un cilindro fino entre dos puntos (rayos de Mil Ojos)
function stretch(m, x1, y1, z1, x2, y2, z2, w) {
  _dir.set(x2 - x1, y2 - y1, z2 - z1); const len = _dir.length() || 0.001; _dir.multiplyScalar(1 / len);
  m.position.set((x1 + x2) / 2, (y1 + y2) / 2, (z1 + z2) / 2); m.quaternion.setFromUnitVectors(_up, _dir); m.scale.set(w, len, w);
}
// Arco eléctrico en zigzag entre dos puntos (Cólera del Cielo, Lunas Eléctricas)
function arc(x1, y1, z1, x2, y2, z2, color = 0xb07bff) {
  const grp = new THREE.Group(), m1 = basicMat(0xeeddff, 1, true), m2 = basicMat(color, 0.6, true); let px = x1, py = y1, pz = z1;
  for (let i = 1; i <= 4; i++) {
    const k = i / 4, j = i < 4 ? 0.35 : 0, nx = x1 + (x2 - x1) * k + rand(-j, j), ny = y1 + (y2 - y1) * k + rand(-j, j) * 0.5, nz = z1 + (z2 - z1) * k + rand(-j, j);
    for (const [mm, w] of [[m1, 0.05], [m2, 0.16]]) { const c = new THREE.Mesh(G.cyl4, mm); stretch(c, px, py, pz, nx, ny, nz, w); grp.add(c); }
    px = nx; py = ny; pz = nz;
  }
  grp.userData.mats = [m1, m2]; addFx(grp, 0.18, 0, 1);
  burst(x2, y2, z2, 6, 0xe2c4ff, 2.5, 2, 0.35);
}
// Quemadura (lava, Mirada Ardiente, Enjambre de Ceniza) y sangrado de sombra (Danza de Sombras)
function ignite(e, d, src) { e.burnT = 2; if (d >= e.burnD) { e.burnD = d; e.burnSrc = src; } }
function stunE(e, t) { if (!e.big) e.stun = Math.max(e.stun, t); }
// Plaga Lunar: cada enemigo que matan las mariposas suelta una nueva (temporal, hasta 20 extra)
function mothSpawn(x, z) {
  if (W.moths.filter(m => m.tmp).length >= 20) return;
  const m = mothMesh(); m.position.set(x, 1.2, z); m.scale.setScalar(0.8); scene.add(m); W.moths.push({ mesh: m, t: null, cd: 0, ph: rand(0, TAU), tmp: 12 });
  burst(x, 1.2, z, 8, 0xb04aff, 2, 1.5, 0.4);
}
const glowSprite = (color, s) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color, transparent: true, opacity: 0.9, depthWrite: false, blending: THREE.AdditiveBlending })); sp.scale.setScalar(s); return sp; };
const PG = {
  cone: (() => { const g = new THREE.ConeGeometry(1, 1, 14, 1, true); g.translate(0, -0.5, 0); g.rotateX(-Math.PI / 2); return g; })(),   // punta en el origen, abre hacia +z
};
// Alas de polilla: morado con un ojo verde ácido
const mothTex = canvasTex(32, (g, s) => {
  g.fillStyle = '#7a1cff'; g.beginPath(); g.ellipse(s * 0.5, s * 0.5, s * 0.48, s * 0.34, 0, 0, TAU); g.fill();
  g.fillStyle = '#b04aff'; g.beginPath(); g.ellipse(s * 0.45, s * 0.42, s * 0.3, s * 0.16, 0, 0, TAU); g.fill();
  g.fillStyle = '#8cff1a'; g.beginPath(); g.arc(s * 0.66, s * 0.52, s * 0.1, 0, TAU); g.fill();
  g.fillStyle = '#12041f'; g.beginPath(); g.arc(s * 0.66, s * 0.52, s * 0.045, 0, TAU); g.fill();
});
const mothMat = new THREE.MeshBasicMaterial({ map: mothTex, transparent: true, alphaTest: 0.3, side: THREE.DoubleSide });
// Esfera de reloj rota: aro dorado, marcas y grietas azules
const clockTex = canvasTex(128, (g, s) => {
  const c = s / 2;
  g.fillStyle = 'rgba(26,6,56,0.8)'; g.beginPath(); g.arc(c, c, c * 0.98, 0, TAU); g.fill();
  g.strokeStyle = '#ffb300'; g.lineWidth = s * 0.05; g.beginPath(); g.arc(c, c, c * 0.9, 0, TAU); g.stroke();
  g.strokeStyle = '#3ef0ff'; g.lineWidth = s * 0.012; g.beginPath(); g.arc(c, c, c * 0.76, 0, TAU); g.stroke();
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * TAU, r1 = c * 0.62, r2 = c * (i % 3 ? 0.7 : 0.78);
    g.strokeStyle = i % 3 ? '#e2c4ff' : '#ffb300'; g.lineWidth = s * (i % 3 ? 0.015 : 0.035);
    g.beginPath(); g.moveTo(c + Math.cos(a) * r1, c + Math.sin(a) * r1); g.lineTo(c + Math.cos(a) * r2, c + Math.sin(a) * r2); g.stroke();
  }
  g.strokeStyle = '#1e5bff'; g.lineWidth = s * 0.014; g.beginPath();
  g.moveTo(c * 0.45, c * 0.35); g.lineTo(c * 0.8, c * 0.7); g.lineTo(c * 0.7, c * 1.05); g.lineTo(c * 1.1, c * 1.35); g.lineTo(c * 1.05, c * 1.7);
  g.moveTo(c * 0.8, c * 0.7); g.lineTo(c * 1.15, c * 0.6); g.lineTo(c * 1.5, c * 0.75); g.stroke();
});
// Mata de espinas: conos verdes con puntas brillantes y hojas moradas (una sola geometría, una draw call por mata)
const IVY_GEO = (() => {
  const R = Rig();
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4, d = i ? 0.22 + (i % 3) * 0.2 : 0, h = 0.35 + (i * 37 % 10) / 30, x = Math.cos(a) * d, z = Math.sin(a) * d;
    R.push(x, 0, z, Math.sin(a) * 0.35, 0, -Math.cos(a) * 0.35);
    R.fx(0).add(CG.cone, i % 2 ? 0x2f9a0c : 0x1f6a06, 0.08, h, 0.08, 0, h / 2, 0);
    R.fx(1).add(CG.cone, i % 3 ? PAL.acid : 0xff2a4a, 0.035, 0.12, 0.035, 0, h + 0.04, 0, 0, 0, 0, 0);
    R.pop();
  }
  for (let i = 0; i < 5; i++) { const a = i * 1.3; R.fx(0).add(CG.oct, 0x4a1288, 0.22, 0.05, 0.12, Math.cos(a) * 0.4, 0.04, Math.sin(a) * 0.4, 0, a, 0); }
  return mergeParts(R.parts);
})();

function bellMesh() {
  const g = new THREE.Group(), b = new THREE.Group();
  part(G.cone6, PM.bell, 0.42, 0.55, 0.42, 0, -0.3, 0, b);
  part(G.cyl, PM.bell, 0.46, 0.08, 0.46, 0, -0.58, 0, b);
  part(G.sph, PM.lavaCore, 0.11, 0.11, 0.11, 0, -0.68, 0, b);
  part(G.sph, PM.bell, 0.09, 0.09, 0.09, 0, 0.0, 0, b);
  b.add(glowSprite(0xffc040, 1.6)); g.add(b); g.userData.b = b; return g;
}
function lanternMesh() {
  const g = new THREE.Group();
  part(G.box, PM.lantern, 0.26, 0.05, 0.26, 0, 0.2, 0, g); part(G.box, PM.lantern, 0.26, 0.05, 0.26, 0, -0.2, 0, g);
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) part(G.box, PM.lantern, 0.04, 0.4, 0.04, x * 0.11, 0, z * 0.11, g);
  part(G.cone, PM.lantern, 0.14, 0.16, 0.14, 0, 0.3, 0, g);
  part(G.oct, PM.flameCore, 0.1, 0.16, 0.1, 0, 0, 0, g);
  const glow = glowSprite(0xff7a1a, 1.3); g.add(glow); g.userData.glow = glow; return g;
}
function mothMesh() {
  const g = new THREE.Group(), wings = [];
  part(G.sph, PM.dark, 0.06, 0.06, 0.18, 0, 0, 0, g);
  for (const s of [-1, 1]) { const pv = new THREE.Group(), w = new THREE.Mesh(G.plane, mothMat); w.rotation.x = -Math.PI / 2; w.scale.set(0.44 * s, 0.36, 1); w.position.x = 0.22 * s; pv.add(w); g.add(pv); wings.push(pv); }
  g.userData.wings = wings; return g;
}
function skullMesh(sz) {
  const g = new THREE.Group();
  part(G.sph, PM.skull, 0.42, 0.4, 0.44, 0, 0.05, 0, g);
  part(G.box, PM.skull, 0.3, 0.16, 0.26, 0, -0.27, 0.08, g);
  for (const s of [-1, 1]) part(G.sph, PM.acid, 0.1, 0.12, 0.06, 0.15 * s, 0.08, 0.38, g);
  part(G.sph, PM.dark, 0.13, 0.1, 0.05, 0, -0.16, 0.42, g);   // boca abierta (aúlla)
  g.add(glowSprite(PAL.acid, 1.4)); g.scale.setScalar(sz); return g;
}
function lavaMesh() {
  const m = new THREE.Mesh(G.sph, PM.lava); m.scale.setScalar(0.32);
  part(G.sph, PM.lavaCore, 0.6, 0.6, 0.6, 0, 0, 0, m); m.add(glowSprite(0xff6a10, 3.2)); return m;
}
function groundRing(x, z, color, op, from, grow, life) {
  const ring = new THREE.Mesh(G.ring, basicMat(color, op, true)); ring.rotation.x = -Math.PI / 2; ring.position.set(x, 0.14, z); ring.scale.setScalar(from); addFx(ring, life, grow, op);
}

// ---------- Mallas que acompañan al mago ----------
function syncPowerMeshes() {
  const pl = P.powers, xp = nProj();
  const ne = pl.eye ? ST('eye').n + xp + (EVO('eye') ? 3 : 0) : 0;   // Mil Ojos: +3 ojos
  while (W.eyes.length < ne) {
    const g = new THREE.Group();
    part(G.sph, M.eyeOrb, 0.28, 0.28, 0.28, 0, 0, 0, g);
    part(G.sph, M.iris, 0.14, 0.14, 0.06, 0, 0, 0.26, g);
    part(G.sph, M.black, 0.07, 0.07, 0.04, 0, 0, 0.3, g);
    scene.add(g); W.eyes.push(g);
  }
  const nm = pl.moons ? ST('moons').n + xp + (EVO('moons') ? 2 : 0) : 0;   // Eclipse Eterno: +2 lunas
  while (W.moons.length < nm) { const m = new THREE.Mesh(G.sph, M.moon); m.scale.setScalar(0.38); scene.add(m); W.moons.push(m); }
  if (EVO('moons')) for (const m of W.moons) if (!m.userData.ec) { m.userData.ec = true; m.material = PM.eclipse; m.add(glowSprite(0xffb300, 3.4)); }   // lunas negras con corona de oro
  const nt = pl.moths ? ST('moths').n + xp : 0;
  while (W.moths.filter(m => !m.tmp).length < nt) { const m = mothMesh(); m.position.set(P.pos.x, 2, P.pos.z); scene.add(m); W.moths.push({ mesh: m, t: null, cd: 0, ph: rand(0, TAU) }); }
  if (pl.lantern && !W.lantern) { W.lantern = lanternMesh(); scene.add(W.lantern); }
  if (W.lantern) W.lantern.visible = !!pl.lantern;
  if (pl.bell && !W.bell) { W.bell = bellMesh(); W.bell.visible = false; scene.add(W.bell); }
}

function nextLavaTarget(L) {
  const p = L.mesh.position; let best = null, bd = 49;
  for (const e of enemies) { if (e.dead || L.hit.has(e)) continue; const dx = e.g.position.x - p.x, dz = e.g.position.z - p.z, d = dx * dx + dz * dz; if (d < bd) { bd = d; best = e; } }
  return best;
}

function updatePowers(dt) {
  const pl = P.powers, cdm = cdMul(), dm = dmgMul(), am = areaMul(), du = durMul(), xp = nProj(), ps = projSpd();
  // Ojo vigilante
  if (pl.eye) {
    const s = ST('eye'), ev = EVO('eye'), er = ev ? 2.4 : 1.5;
    W.eyes.forEach((m, i) => { const a = time * (ev ? 0.9 : 1.5) + i * TAU / W.eyes.length; m.position.set(P.pos.x + Math.cos(a) * er, 2.7 + Math.sin(time * 3 + i) * 0.15, P.pos.z + Math.sin(a) * er); });
    W.eyeT -= dt;
    if (ev) {   // Mil Ojos: cada ojo mantiene un rayo continuo sobre el enemigo más cercano a él
      const tick = W.eyeT <= 0; if (tick) W.eyeT = 0.15;
      W.eyes.forEach((m, i) => {
        let b = W.beams[i]; if (!b) { b = new THREE.Group(); b.add(new THREE.Mesh(G.cyl4, PM.beam)); const c = new THREE.Mesh(G.cyl4, PM.beamCore); c.scale.set(0.35, 1, 0.35); b.add(c); scene.add(b); W.beams[i] = b; }
        const t = nearest(m.position, 15); b.visible = !!t; if (!t) return;
        const tp = t.g.position; stretch(b, m.position.x, m.position.y, m.position.z, tp.x, 1, tp.z, 0.09 + Math.sin(time * 40 + i) * 0.025); m.lookAt(tp.x, 1, tp.z);
        if (tick) { hurt(t, s.dmg * dm * 0.4, 'eye'); if (FUSED('eyeFire')) ignite(t, 12 * dm, 'eye'); emit(tp.x, 1, tp.z, rand(-1, 1), rand(0.5, 2), rand(-1, 1), pick([0x9ffbff, 0xffffff, 0x3ef0ff]), 0.3); if (Math.random() < 0.15) SND.play('eye'); }
      });
    } else if (W.eyeT <= 0) {
      W.eyeT = s.cd * cdm; castAnim();
      for (const m of W.eyes) { const t = nearest(m.position, 18); if (t) { const b = fireBolt(m.position, t.g.position.x, t.g.position.z, s.dmg * dm, s.pierce); if (FUSED('eyeFire')) { b.onHit = (b, e) => ignite(e, 12 * dm, 'eye'); b.trail = [0xff5a00, 0xffb300, 0x9ffbff]; } m.lookAt(t.g.position.x, 1, t.g.position.z); } }   // Mirada Ardiente: queman
    }
  }
  // Lunas orbitales
  if (pl.moons) {
    const s = ST('moons'), ev = EVO('moons'); W.moonA += dt * s.spin;
    // Eclipse Eterno: las lunas crecen hasta el doble en 20 s y laten; más órbita y daño
    if (ev) W.eclipse = Math.min(1, W.eclipse + dt / 20);
    const grow = ev ? 1.3 + 0.7 * W.eclipse + Math.sin(time * 2) * 0.08 : 1, r = s.r * am * (ev ? 1.2 : 1), dmg = s.dmg * dm * (ev ? 1.7 : 1);
    const zap = FUSED('moonStorm') && (W.zapT -= dt) <= 0; if (zap) W.zapT = 1.2;
    W.moons.forEach((m, i) => {
      const a = W.moonA + i * TAU / W.moons.length;
      m.position.set(P.pos.x + Math.cos(a) * r, 1.1, P.pos.z + Math.sin(a) * r); m.scale.setScalar(0.38 * grow);
      if (Math.random() < 0.6) emit(m.position.x, m.position.y, m.position.z, rand(-0.5, 0.5), rand(0, 0.8), rand(-0.5, 0.5), FUSED('moonStorm') ? pick([0xe2c4ff, 0x3ef0ff, 0x1e5bff]) : pick([0xffe08a, 0xffb300, 0xfff6e8]), 0.45);
      if (zap) {   // Lunas Eléctricas: cada luna lanza un rayo al enemigo más cercano a ella
        const t = nearest(m.position, 5.5); if (t) { arc(m.position.x, 1.1, m.position.z, t.g.position.x, 1, t.g.position.z, 0x3ef0ff); hurt(t, ST('storm').dmg * dm * 0.6, 'storm'); if (i === 0) SND.play('storm'); }
      }
      for (const e of enemies) {
        if (e.dead || e.moonCd > 0) continue;
        const dx = e.g.position.x - m.position.x, dz = e.g.position.z - m.position.z, d = Math.hypot(dx, dz);
        if (d < e.r + 0.45 * grow) {
          hurt(e, dmg, 'moons'); e.moonCd = 0.45; SND.play('moon'); if (!e.big && d > 0) { e.g.position.x += dx / d * 0.5; e.g.position.z += dz / d * 0.5; }
          if (s.wave) { const ep = e.g.position; for (const o of enemiesNear(ep.x, ep.z, 1.6 * am)) if (o !== e) hurt(o, dmg * 0.5, 'moons'); groundRing(ep.x, ep.z, 0xffe08a, 0.7, 0.3, 1.6 * am, 0.25); }   // nivel 7: onda expansiva
        }
      }
    });
  }
  // Suelo de ajedrez
  if (pl.chess) {
    W.chessT -= dt;
    if (W.chessT <= 0) {
      const s = ST('chess'), qr = FUSED('queenRealm'), size = s.r * am * (qr ? 1.25 : 1), life = s.dur * du; W.chessT = s.cd * cdm * (EVO('chess') ? 0.85 : 1); castAnim();
      const m = new THREE.Mesh(G.plane, new THREE.MeshBasicMaterial({ map: checkerTex, transparent: true, opacity: 0, depthWrite: false }));
      m.rotation.x = -Math.PI / 2; m.position.set(P.pos.x, 0.06, P.pos.z); m.scale.set(size, size, 1); scene.add(m);
      const zn = { mesh: m, x: P.pos.x, z: P.pos.z, half: size / 2, life, max: life, tick: 0, dmg: s.dmg * dm, chain: null };
      SND.play('chess'); zones.push(zn);
      if (EVO('chess')) {   // Jaque Mate: 16 casillas estallan en cadena desde una al azar
        const n = 8, c = size / n, si = Math.floor(rand(0, n)), sj = Math.floor(rand(0, n)), cells = [];
        for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if ((i + j) % 2 === (si + sj) % 2) cells.push({ x: zn.x - size / 2 + (i + 0.5) * c, z: zn.z - size / 2 + (j + 0.5) * c, d: Math.max(Math.abs(i - si), Math.abs(j - sj)) + rand(0, 0.8) });
        cells.sort((a, b) => a.d - b.d); zn.chain = cells.slice(0, 16).map((q, i) => Object.assign(q, { t: 0.35 + i * 0.09, r: c * 1.05, dmg: s.dmg * dm * 5 }));
      }
      if (qr) {   // Reino de la Reina: la campana suena en el tablero y aturde a todos los que están encima
        const b = ST('bell'); SND.play('bell'); groundRing(zn.x, zn.z, 0xffd040, 0.9, 0.5, size * 0.7, 0.5);
        for (const e of enemies) if (!e.dead && Math.abs(e.g.position.x - zn.x) < zn.half && Math.abs(e.g.position.z - zn.z) < zn.half) { hurt(e, b.dmg * dm * 0.6, 'bell'); stunE(e, 1.2); }
      }
    }
  }
  for (let i = zones.length - 1; i >= 0; i--) {
    const zn = zones[i]; zn.life -= dt; zn.tick -= dt;
    if (zn.chain) for (const q of zn.chain) if (q.t > 0 && (q.t -= dt) <= 0) {
      hurtArea(q.x, q.z, q.r, q.dmg, 'chess'); SND.play('checkmate'); groundRing(q.x, q.z, 0xffffff, 0.9, 0.2, q.r, 0.3);
      burst(q.x, 0.3, q.z, 10, pick([0xf2f0ff, 0xb04aff]), 3, 4, 0.45); burst(q.x, 0.3, q.z, 5, 0x1e5bff, 2, 2, 0.5);
    }
    const k = zn.life / zn.max; zn.mesh.material.opacity = Math.min(1, (1 - k) * 6, k * 4) * (0.75 + Math.sin(time * 14) * 0.15);
    if (zn.tick <= 0) {
      zn.tick = 0.3;
      for (let k = 0; k < 6; k++) emit(zn.x + rand(-zn.half, zn.half), 0.15, zn.z + rand(-zn.half, zn.half), 0, rand(1, 2.5), 0, pick([0xe2c4ff, 0xffffff, 0xb04aff]), 0.6);
      for (const e of enemies) { if (e.dead) continue; if (Math.abs(e.g.position.x - zn.x) < zn.half && Math.abs(e.g.position.z - zn.z) < zn.half) { hurt(e, zn.dmg, 'chess'); e.slow = 0.4; } }
    }
    if (zn.life <= 0) { scene.remove(zn.mesh); zn.mesh.material.dispose(); zones.splice(i, 1); }
  }
  // Campana del sueño: onda que daña y aturde (los jefes no se aturden)
  if (pl.bell) {
    W.bellT -= dt;
    if (W.bellT <= 0) {
      const s = ST('bell'); W.bellT = s.cd * cdm; castAnim();
      W.bell.visible = true; W.bellA = 0.7; bellWave(s.r * am, s.dmg * dm, s.stun);
      if (EVO('bell')) W.bell2T = 0.4;   // Repique del Alba: segunda onda más grande
    }
    if (W.bell2T > 0 && (W.bell2T -= dt) <= 0) { const s = ST('bell'); bellWave(s.r * am * 1.3, s.dmg * dm, s.stun); W.bellA = 0.7; }
    if (W.bell.visible) {
      W.bellA -= dt; W.bell.position.set(P.pos.x, 3.5, P.pos.z); W.bell.userData.b.rotation.z = Math.sin(W.bellA * 22) * 0.6 * W.bellA;
      if (W.bellA <= 0) W.bell.visible = false;
    }
  }
  // Portal galáctico (Agujero Negro: más grande, absorbe más fuerte y te manda las bolitas cercanas)
  if (pl.portal) {
    W.portalT -= dt;
    if (W.portalT <= 0) {
      const s = ST('portal'), life = s.dur * du; W.portalT = s.cd * cdm; castAnim();
      const c = enemiesNear(P.pos.x, P.pos.z, 14); const t = c.length ? pick(c).g.position : { x: P.pos.x + rand(-5, 5), z: P.pos.z + rand(-5, 5) };
      const ev = EVO('portal'), r = s.r * am * (ev ? 1.35 : 1);
      const m = new THREE.Mesh(G.circle, new THREE.MeshBasicMaterial({ map: spiralTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
      m.rotation.x = -Math.PI / 2; m.position.set(t.x, 0.08, t.z); m.scale.setScalar(0.01); scene.add(m);
      if (ev) { const core = new THREE.Mesh(G.circle, PM.dark); core.scale.setScalar(0.28); core.position.z = 0.01; m.add(core); }   // centro negro
      SND.play('portal'); portals.push({ mesh: m, x: t.x, z: t.z, r, life, max: life, tick: 0, dmg: s.dmg * dm * (ev ? 1.8 : 1), ev });
      if (FUSED('voidSwamp')) { const sh = ST('shroom'); for (let q = 0; q < 3; q++) { const a = q * TAU / 3 + rand(0, 1); addShroom(t.x + Math.cos(a) * r * 0.8, t.z + Math.sin(a) * r * 0.8, sh.r * am * 0.8, sh.dmg * dm); } }   // Pantano del Vacío
    }
  }
  for (let i = portals.length - 1; i >= 0; i--) {
    const p = portals[i]; p.life -= dt; p.tick -= dt;
    const k = p.life / p.max; p.mesh.scale.setScalar(p.r * 1.3 * Math.min(1, (1 - k) * 5, k * 4)); p.mesh.rotation.z += dt * 4;
    for (let q = 0; q < 3; q++) { const a = rand(0, TAU), rr = p.r * rand(0.6, 1.3); emit(p.x + Math.cos(a) * rr, rand(0.1, 0.6), p.z + Math.sin(a) * rr, -Math.sin(a) * rr * 2.2 - Math.cos(a) * 1.5, rand(0.2, 1), Math.cos(a) * rr * 2.2 - Math.sin(a) * 1.5, pick([0x3ef0ff, 0x1e5bff, 0xb04aff, 0xffffff]), 0.5); }   // remolino de estrellas
    for (const e of enemiesNear(p.x, p.z, p.r * 1.7)) {
      if (e.big) continue;
      const dx = p.x - e.g.position.x, dz = p.z - e.g.position.z, d = Math.hypot(dx, dz) || 1;
      const pull = p.ev ? 9 : 6; e.g.position.x += dx / d * Math.min(d, pull * dt); e.g.position.z += dz / d * Math.min(d, pull * dt);
    }
    if (p.ev) for (const gm of gems) if (!gm.pull && Math.hypot(gm.mesh.position.x - p.x, gm.mesh.position.z - p.z) < p.r * 4) gm.pull = true;
    if (p.tick <= 0) { p.tick = 0.25; hurtArea(p.x, p.z, p.r, p.dmg, 'portal'); }
    if (p.life <= 0) {
      if (FUSED('voidSwamp')) { const sh = ST('shroom'); hurtArea(p.x, p.z, p.r * 1.2, sh.dmg * dm * 1.5, 'shroom'); SND.play('shroom'); burst(p.x, 0.4, p.z, 30, 0x8cff1a, p.r * 2.5, 3, 0.7); burst(p.x, 0.4, p.z, 14, 0xb04aff, p.r * 2, 2, 0.6); }
      scene.remove(p.mesh); p.mesh.material.dispose(); portals.splice(i, 1);
    }
  }
  // Tormenta morada
  if (pl.storm) {
    W.stormT -= dt;
    if (W.stormT <= 0) {
      const s = ST('storm'); W.stormT = s.cd * cdm; castAnim();
      const c = enemiesNear(P.pos.x, P.pos.z, 15), n = s.n + xp;
      for (let i = 0; i < n && c.length; i++) {
        const e = c.splice(Math.floor(Math.random() * c.length), 1)[0], x = e.g.position.x, z = e.g.position.z;
        lightning(x, z); SND.play('storm'); hurtArea(x, z, s.r * am, s.dmg * dm, 'storm');
        if (EVO('storm')) {   // Cólera del Cielo: el rayo salta a 4 enemigos más
          const hit = new Set([e]); let px = x, pz = z;
          for (let j = 0; j < 4; j++) {
            let nb = null, nd = 36; for (const o of enemiesNear(px, pz, 6)) { if (hit.has(o)) continue; const dd = (o.g.position.x - px) ** 2 + (o.g.position.z - pz) ** 2; if (dd < nd) { nd = dd; nb = o; } }
            if (!nb) break; hit.add(nb); arc(px, 1, pz, nb.g.position.x, 1, nb.g.position.z); hurt(nb, s.dmg * dm * 0.7, 'storm'); px = nb.g.position.x; pz = nb.g.position.z;
          }
        }
      }
    }
  }
  // Lluvia de estrellas: aviso en el suelo y meteorito que cae en diagonal
  if (pl.stars) {
    W.starsT -= dt;
    if (W.starsT <= 0) {
      // cae sobre el grupo más denso de enemigos cercanos (los siguientes meteoritos, sobre otros grupos)
      const s = ST('stars'), n = s.n + xp, r = s.r * am, c = enemiesNear(P.pos.x, P.pos.z, 14); W.starsT = s.cd * cdm; castAnim(); SND.play('stars');
      const cand = c.length > 30 ? Array.from({ length: 30 }, () => pick(c)) : c, cnt = cand.map(e => [e.g.position, enemiesNear(e.g.position.x, e.g.position.z, r).length]).sort((u, v) => v[1] - u[1]), taken = [];
      for (let i = 0; i < n; i++) {
        const best = cnt.find(([q]) => taken.every(t => Math.hypot(t.x - q.x, t.z - q.z) > r)), t = best ? best[0] : { x: P.pos.x + rand(-6, 6), z: P.pos.z + rand(-6, 6) };
        taken.push({ x: t.x, z: t.z }); const x = t.x, z = t.z, delay = 0.6 + i * 0.15;
        const warn = new THREE.Mesh(G.ring, basicMat(0xff5a00, 0, true)); warn.rotation.x = -Math.PI / 2; warn.position.set(x, 0.1, z); warn.scale.setScalar(r); scene.add(warn);
        const m = new THREE.Mesh(G.oct, PM.star); m.scale.setScalar(0.7); m.add(glowSprite(0xffc030, 7)); scene.add(m);
        meteors.push({ mesh: m, warn, x, z, r, t: delay, max: delay, dmg: s.dmg * dm, burn: s.burn * dm });
      }
    }
    if (EVO('stars') && (W.novaT -= dt) <= 0) {   // Supernova: un meteorito gigante cada 10 s
      const s = ST('stars'), c = enemiesNear(P.pos.x, P.pos.z, 14), t = c.length ? pick(c).g.position : P.pos, r = 7 * am; W.novaT = 10 * cdm; SND.play('stars');
      const warn = new THREE.Mesh(G.ring, basicMat(0xff2a4a, 0, true)); warn.rotation.x = -Math.PI / 2; warn.position.set(t.x, 0.1, t.z); warn.scale.setScalar(r); scene.add(warn);
      const m = new THREE.Mesh(G.oct, PM.star); m.scale.setScalar(1.4); m.add(glowSprite(0xff8a20, 9)); scene.add(m);
      meteors.push({ mesh: m, warn, x: t.x, z: t.z, r, t: 1.3, max: 1.3, dmg: s.dmg * dm * 8, big: true });
    }
  }
  for (let i = meteors.length - 1; i >= 0; i--) {
    const mt = meteors[i], m = mt.mesh; mt.t -= dt; const k = Math.max(0, mt.t / mt.max);
    m.position.set(mt.x + k * (mt.big ? 12 : 6), 0.3 + k * (mt.big ? 30 : 16), mt.z - k * (mt.big ? 8 : 4)); m.rotation.x += dt * 9; m.rotation.y += dt * 7;
    mt.warn.material.opacity = (0.25 + 0.5 * (1 - k)) * (0.6 + 0.4 * Math.sin(time * 30));
    emit(m.position.x, m.position.y, m.position.z, rand(2, 4), rand(4, 6), rand(-3, -1), pick([0xffb300, 0xfff08a, 0xff5a00]), 0.45);
    if (mt.t <= 0) {
      hurtArea(mt.x, mt.z, mt.r, mt.dmg, 'stars'); SND.play('meteor');
      burst(mt.x, 0.3, mt.z, 24, 0xffb300, mt.r * 2.5, 4, 0.6); burst(mt.x, 0.3, mt.z, 10, 0xfff6e8, mt.r * 1.5, 6, 0.4); burst(mt.x, 0.3, mt.z, 8, 0xb04aff, mt.r * 2, 2, 0.7);
      groundRing(mt.x, mt.z, 0xffd040, 0.9, mt.r * 0.4, mt.r, 0.35); groundRing(mt.x, mt.z, 0xff5a00, 0.8, mt.r * 0.6, mt.r * 1.4, 0.5); puff(mt.x, mt.z, 0xff8a20, mt.big ? 3 : 2);
      if (mt.burn) addPool(mt.x, mt.z, mt.r * 0.8, mt.burn, 3);   // cráter que quema 3 s
      if (mt.big) { SND.play('nova'); burst(mt.x, 0.5, mt.z, 60, pick([0xffb300, 0xff5a00]), mt.r * 2, 6, 0.9); groundRing(mt.x, mt.z, 0xff2a4a, 0.8, mt.r * 0.2, mt.r * 1.2, 0.6); }
      if (FUSED('brokenSky')) { const ms = ST('mirror'); for (let q = 0; q < 6; q++) shard(mt.x, mt.z, q * TAU / 6 + rand(0, 0.5), ms.dmg * dm * 0.7, 1, 0.5, true); }   // Cielo Quebrado
      scene.remove(m); scene.remove(mt.warn); mt.warn.material.dispose(); meteors.splice(i, 1);
    }
  }
  // Espejo roto: abanico de fragmentos hacia donde caminas
  if (pl.mirror) {
    W.mirrorT -= dt;
    if (W.mirrorT <= 0) {
      // Caleidoscopio: +2 fragmentos, +60% daño, atraviesan 1 más, −20% recarga y cada uno se divide en tres al primer golpe
      const ev = EVO('mirror'), s = ST('mirror'), n = s.n + xp + (ev ? 2 : 0), [fx, fz] = faceDir(), base = Math.atan2(fx, fz); W.mirrorT = s.cd * cdm * (ev ? 0.8 : 1); castAnim(); SND.play('mirror');
      for (let i = 0; i < n; i++) {
        const b = shard(P.pos.x, P.pos.z, base + (i - (n - 1) / 2) * (ev ? 0.14 : 0.17), s.dmg * dm * (ev ? 1.6 : 1), s.pierce + (ev ? 1 : 0), 0.75);
        if (ev) b.onHit = (b, e) => { if (b.split) return; b.split = true; const a0 = Math.atan2(b.vx, b.vz), p = b.mesh.position;
          for (const da of [-0.55, 0, 0.55]) { const c = shard(p.x, p.z, a0 + da, b.dmg * 0.6, 1, 0.4, true); c.hit = new Set(b.hit); } };
      }
      burst(P.pos.x + fx, 1.1, P.pos.z + fz, 8, 0xbff8ff, 3, 1, 0.3);
    }
  }
  // Champiñón de ácido (Bosque Podrido: +1 seta, más daño y área; cada explosión te cura)
  if (pl.shroom) {
    W.shroomT -= dt;
    if (W.shroomT <= 0) {
      const s = ST('shroom'), ev = EVO('shroom'); W.shroomT = s.cd * cdm; castAnim();
      for (let q = 0, n = s.n + xp + (ev ? 1 : 0); q < n; q++) { const sp = 1.5 + q * 1.2; addShroom(P.pos.x + rand(-sp, sp), P.pos.z + rand(-sp, sp), s.r * am * (ev ? 1.2 : 1), s.dmg * dm * (ev ? 1.5 : 1)); }
    }
  }
  for (let i = shrooms.length - 1; i >= 0; i--) {
    const s = shrooms[i]; s.fuse -= dt; s.mesh.scale.setScalar(1 + (1.2 - s.fuse) * 0.6 + Math.sin(time * 30) * 0.05);
    if (s.fuse <= 0) {
      const hitN = enemiesNear(s.x, s.z, s.r + 0.3).length; hurtArea(s.x, s.z, s.r, s.dmg, 'shroom'); SND.play('shroom');
      if (s.rot) { P.hp = Math.min(P.maxHp, P.hp + Math.min(4, 1.5 + hitN * 0.3) * healK()); burst(s.x, 0.6, s.z, 8, 0xff2a4a, 2, 3, 0.6); } burst(s.x, 0.4, s.z, 34, 0x8cff1a, s.r * 2.2, 3.5, 0.7); burst(s.x, 0.4, s.z, 10, 0xe8ff9a, s.r * 1.2, 5, 0.5);
      const b = new THREE.Mesh(G.sph, basicMat(0x66ff44, 0.6, true)); b.position.set(s.x, 0.3, s.z); b.scale.setScalar(0.4); addFx(b, 0.35, s.r, 0.6);
      scene.remove(s.mesh); shrooms.splice(i, 1);
    }
  }
  // Hiedra de espinas: matas que brotan detrás del mago al andar
  if (pl.ivy && P.moving) {
    W.ivyT -= dt;
    if (W.ivyT <= 0) {
      const s = ST('ivy'), r = s.r * am, life = s.dur * du; W.ivyT = s.every * cdm;
      const x = P.pos.x + rand(-0.2, 0.2), z = P.pos.z + rand(-0.2, 0.2), m = new THREE.Mesh(IVY_GEO, charMat);
      m.position.set(x, 0, z); m.rotation.y = rand(0, TAU); m.scale.set(r * 1.25, 0.01, r * 1.25); scene.add(m);
      ivies.push({ mesh: m, x, z, r, life, max: life, tick: 0.15, dmg: s.dmg * dm * (EVO('ivy') ? 1.6 : 1) });
      if (ivies.length > 40) scene.remove(ivies.shift().mesh);
      if (Math.random() < 0.35) SND.play('ivy');
    }
  }
  for (let i = ivies.length - 1; i >= 0; i--) {
    const v = ivies[i]; v.life -= dt; v.tick -= dt; const k = v.life / v.max;
    if (EVO('ivy')) {   // Zarza Viva: la mata repta hacia el enemigo más cercano
      const t = nearest(v, 6); if (t) { const dx = t.g.position.x - v.x, dz = t.g.position.z - v.z, d = Math.hypot(dx, dz) || 1, st = Math.min(d, 2.6 * dt); v.x += dx / d * st; v.z += dz / d * st; v.mesh.position.set(v.x, 0, v.z); }
    }
    v.mesh.scale.y = Math.max(0.01, v.r * 1.1 * Math.min(1, (1 - k) * 10, k * 5));
    if (v.tick <= 0) {
      v.tick = 0.4;
      for (const e of enemiesNear(v.x, v.z, v.r)) { hurt(e, v.dmg, 'ivy'); e.slow = 0.5; if (EVO('ivy') && e.rootCd <= 0 && !e.big) { stunE(e, 1); e.rootCd = 2.5; } emit(e.g.position.x, 0.5, e.g.position.z, rand(-1, 1), rand(1, 2), rand(-1, 1), pick([0x8cff1a, 0xff2a4a]), 0.4); }
    }
    if (v.life <= 0) { scene.remove(v.mesh); ivies.splice(i, 1); }
  }
  // Mariposas nocturnas: cada una elige el enemigo más cercano a ella, lo persigue y muerde
  if (pl.moths) {
    const s = ST('moths'), sp = 8.5 * ps;
    for (let i = W.moths.length - 1; i >= 0; i--) if (W.moths[i].tmp !== undefined && (W.moths[i].tmp -= dt) <= 0) { burst(W.moths[i].mesh.position.x, W.moths[i].mesh.position.y, W.moths[i].mesh.position.z, 6, 0xb04aff, 1.5, 1, 0.4); scene.remove(W.moths[i].mesh); W.moths.splice(i, 1); }
    const ash = FUSED('ashSwarm'), md = s.dmg * dm * (EVO('moths') ? 1.3 : 1);
    W.moths.forEach((mo, i) => {
      const m = mo.mesh; mo.cd -= dt;
      if (mo.t && (mo.t.dead || Math.hypot(mo.t.g.position.x - P.pos.x, mo.t.g.position.z - P.pos.z) > 13)) mo.t = null;
      if (!mo.t) { const t = nearest(m.position, 9); if (t && Math.hypot(t.g.position.x - P.pos.x, t.g.position.z - P.pos.z) < 12) mo.t = t; }
      let tx, ty, tz;
      if (mo.t) { tx = mo.t.g.position.x; tz = mo.t.g.position.z; ty = 1.1; }
      else { const a = time * 1.8 + i * TAU / W.moths.length + mo.ph; tx = P.pos.x + Math.cos(a) * 1.8; tz = P.pos.z + Math.sin(a) * 1.8; ty = 2.3 + Math.sin(time * 3 + i) * 0.4; }
      const dx = tx - m.position.x, dz = tz - m.position.z, d = Math.hypot(dx, dz) || 0.001, st = Math.min(d, sp * dt);
      m.position.x += dx / d * st + Math.sin(time * 7 + mo.ph) * dt * 1.5; m.position.z += dz / d * st + Math.cos(time * 6 + mo.ph) * dt * 1.5;
      m.position.y += (ty - m.position.y) * Math.min(1, dt * 4); m.rotation.y = Math.atan2(dx, dz);
      const fl = Math.sin(time * 26 + mo.ph) * 0.8; m.userData.wings[0].rotation.z = -fl; m.userData.wings[1].rotation.z = fl;
      if (mo.t && d < mo.t.r + 0.4 && mo.cd <= 0) { if (ash) ignite(mo.t, ST('lava').burn * dm, 'lava'); hurt(mo.t, md, 'moths'); mo.cd = s.cd * cdm; SND.play('moth'); burst(m.position.x, m.position.y, m.position.z, 4, 0xb04aff, 1.5, 1, 0.4); }
      if (Math.random() < 0.3) emit(m.position.x, m.position.y, m.position.z, rand(-0.3, 0.3), rand(-0.2, 0.3), rand(-0.3, 0.3), ash ? pick([0xff5a00, 0xffb300, 0xb04aff]) : pick([0xb04aff, 0x8cff1a, 0xe2c4ff]), 0.35);
    });
  }
  // Calavera aullante: atraviesa todo y empuja
  if (pl.skull) {
    W.skullT -= dt;
    if (W.skullT <= 0) {
      const s = ST('skull'), n = s.n + xp, t = nearest(P.pos, 16); W.skullT = s.cd * cdm; castAnim(); SND.play('skull');
      const base = t ? Math.atan2(t.g.position.x - P.pos.x, t.g.position.z - P.pos.z) : Math.atan2(...faceDir());
      for (let i = 0; i < n; i++) {
        const a = base + (i - (n - 1) / 2) * 0.5, sp = 9 * ps, m = skullMesh(s.r); m.rotation.y = a;
        shoot({ mesh: m, x: P.pos.x, y: 1.3, z: P.pos.z, vx: Math.sin(a) * sp, vz: Math.cos(a) * sp, dmg: s.dmg * dm, pierce: 999, life: 1.7, src: 'skull', hr: 0.45 * s.r, knock: 0.9, trail: [0x8cff1a, 0x2f9a0c, 0xe2c4ff] });
      }
    }
  }
  // Coro de Réquiem: calaveras que giran a tu alrededor, golpean y cada 2,5 s aúllan y hacen huir a los enemigos
  if (pl.skull && EVO('skull')) {
    const s = ST('skull'), n = 3 + s.n, r = 3.2 * am; W.choirA += dt * 1.7;
    while (W.choir.length < n) { const m = skullMesh(s.r * 0.9); scene.add(m); W.choir.push(m); }
    W.choir.forEach((m, i) => {
      const a = W.choirA + i * TAU / W.choir.length; m.position.set(P.pos.x + Math.cos(a) * r, 1.3 + Math.sin(time * 4 + i) * 0.15, P.pos.z + Math.sin(a) * r); m.rotation.y = a + Math.PI;
      for (const e of enemiesNear(m.position.x, m.position.z, 0.7 * s.r)) if ((e.choirCd || 0) < time) { e.choirCd = time + 0.4; hurt(e, s.dmg * dm * 0.8, 'skull'); }
    });
    if ((W.howlT -= dt) <= 0) {
      W.howlT = 2.5; SND.play('skull'); groundRing(P.pos.x, P.pos.z, PAL.acid, 0.7, 0.5, 7, 0.6);
      for (const e of enemiesNear(P.pos.x, P.pos.z, 7)) if (!e.big) e.fear = 1.5;
    }
  }
  // Bola de lava: salta de enemigo en enemigo y los deja ardiendo
  if (pl.lava) {
    W.lavaT -= dt;
    if (W.lavaT <= 0) {
      const s = ST('lava'), n = s.n + xp, c = enemiesNear(P.pos.x, P.pos.z, 14); W.lavaT = c.length ? s.cd * cdm : 0.3;
      if (c.length) {
        castAnim(); SND.play('lava');
        for (let i = 0; i < n; i++) { const m = lavaMesh(); m.position.set(P.pos.x, 1.4, P.pos.z); scene.add(m); lavas.push({ mesh: m, t: i ? pick(c) : nearest(P.pos, 14), left: s.bounce + (FUSED('ashSwarm') ? 2 : 0), hit: new Set(), dmg: s.dmg * dm, burn: s.burn * dm, sp: 13 * ps, life: 4, hop: 0 }); }
      }
    }
  }
  for (let i = lavas.length - 1; i >= 0; i--) {
    const L = lavas[i], m = L.mesh; L.life -= dt; L.hop += dt * 5;
    let end = L.life <= 0 || !L.t;
    if (!end && L.t.dead) { L.t = nextLavaTarget(L); end = !L.t; }
    if (!end) {
      const tp = L.t.g.position, dx = tp.x - m.position.x, dz = tp.z - m.position.z, d = Math.hypot(dx, dz) || 0.001, st = Math.min(d, L.sp * dt);
      m.position.x += dx / d * st; m.position.z += dz / d * st; m.position.y = 0.9 + Math.abs(Math.sin(L.hop)) * 1.1;
      emit(m.position.x, m.position.y, m.position.z, rand(-0.6, 0.6), rand(0.5, 1.5), rand(-0.6, 0.6), pick([0xff5a00, 0xffb300, 0xb0001e]), 0.4);
      if (d < L.t.r + 0.35) {
        const e = L.t; hurt(e, L.dmg, 'lava'); ignite(e, L.burn, 'lava'); L.hit.add(e); SND.play('sizzle');
        if (EVO('lava') && !pools.some(q => Math.hypot(q.x - tp.x, q.z - tp.z) < 2.5)) addPool(tp.x, tp.z);   // Corazón de Volcán
        burst(tp.x, 1, tp.z, 10, 0xff5a00, 3, 2, 0.5);
        if (--L.left < 0) end = true; else { L.t = nextLavaTarget(L); end = !L.t; }
      }
    }
    if (end) { burst(m.position.x, m.position.y, m.position.z, 8, 0xffb300, 2, 1, 0.4); scene.remove(m); lavas.splice(i, 1); }
  }
  // Charcos de lava permanentes (Corazón de Volcán): como mucho 8; se borran el más viejo o los que quedan muy lejos
  for (let i = pools.length - 1; i >= 0; i--) {
    const q = pools[i]; q.tick -= dt; q.mesh.material.opacity = 0.6 + Math.sin(time * 3 + i) * 0.15;
    if (Math.random() < 0.35) emit(q.x + rand(-q.r, q.r) * 0.7, 0.15, q.z + rand(-q.r, q.r) * 0.7, 0, rand(0.6, 1.6), 0, pick([0xff5a00, 0xffb300, 0xb0001e]), 0.6);
    if (q.tick <= 0) { q.tick = 0.5; if (q.life) for (const e of enemiesNear(q.x, q.z, q.r)) ignite(e, q.burn, 'stars'); else { const s = ST('lava'); for (const e of enemiesNear(q.x, q.z, q.r)) { hurt(e, s.burn * dm, 'lava'); ignite(e, s.burn * dm, 'lava'); } } }
    if (q.life && (q.life -= dt) < 0.5) q.mesh.scale.setScalar(q.r * Math.max(0.01, q.life * 2));   // el cráter se apaga
    if (q.life ? q.life <= 0 : Math.hypot(q.x - P.pos.x, q.z - P.pos.z) > 45 || !pl.lava) { scene.remove(q.mesh); pools.splice(i, 1); }
  }
  // Linterna de almas: flota junto al mago y escupe un cono de fuego hacia donde mira
  if (pl.lantern) {
    const L = W.lantern, [fx, fz] = faceDir();
    L.position.set(P.pos.x + fz * 0.9, 2.1 + Math.sin(time * 2.5) * 0.12, P.pos.z - fx * 0.9); L.rotation.y = time * 0.8;
    L.userData.glow.material.opacity = 0.55 + (flames.length ? 0.45 : 0.1 * Math.sin(time * 9));
    W.lanternT -= dt;
    if (W.lanternT <= 0) {
      const s = ST('lantern'), len = s.r * am, w = len * Math.tan(s.ang); W.lanternT = s.cd * cdm * (FUSED('eyeFire') ? 0.7 : 1); castAnim(); SND.play('lantern');
      const m = new THREE.Mesh(PG.cone, basicMat(0xff6a10, 0, true)); m.scale.set(w, w * 0.45, len); scene.add(m);
      const t = nearest(P.pos, len + 2), dir = t ? Math.atan2(t.g.position.x - P.pos.x, t.g.position.z - P.pos.z) : Math.atan2(fx, fz);   // apunta al más cercano
      flames.push({ mesh: m, t: 0, ticks: 3, tick: 0.05, len, ang: s.ang, dmg: s.dmg * dm, dir });
    }
  }
  for (let i = flames.length - 1; i >= 0; i--) {
    const f = flames[i]; f.t += dt; f.tick -= dt;
    const a = f.dir;
    f.mesh.position.set(P.pos.x, 1.0, P.pos.z); f.mesh.rotation.y = a; f.mesh.material.opacity = 0.5 * Math.sin(Math.min(1, f.t / 0.6) * Math.PI);
    for (let q = 0; q < 4; q++) { const d = rand(0.6, f.len), b = a + rand(-f.ang, f.ang) * d / f.len; emit(P.pos.x + Math.sin(b) * d, rand(0.6, 1.4), P.pos.z + Math.cos(b) * d, Math.sin(b) * 3, rand(0.5, 2), Math.cos(b) * 3, pick([0xff5a00, 0xffb300, 0xb0001e, 0xff2a4a]), 0.35); }
    if (f.tick <= 0 && f.ticks > 0) {
      f.ticks--; f.tick = 0.2;
      for (const e of enemiesNear(P.pos.x, P.pos.z, f.len + 1)) {
        const dx = e.g.position.x - P.pos.x, dz = e.g.position.z - P.pos.z, d = Math.hypot(dx, dz);
        let da = Math.atan2(dx, dz) - a; da = Math.atan2(Math.sin(da), Math.cos(da));
        if (d < 1 || (d < f.len + e.r && Math.abs(da) < f.ang + e.r / Math.max(d, 0.5))) hurt(e, f.dmg, 'lantern');
      }
    }
    if (f.t >= 0.6) { scene.remove(f.mesh); f.mesh.material.dispose(); flames.splice(i, 1); }
  }
  // Faro de Almas: dos haces de fuego opuestos giran sin parar alrededor del mago (además del cono normal)
  if (pl.lantern && EVO('lantern')) {
    const s = ST('lantern'), len = s.r * am * 1.15, w = len * Math.tan(s.ang);
    if (!W.faro) { W.faro = new THREE.Group(); for (const sd of [0, Math.PI]) { const c = new THREE.Mesh(PG.cone, basicMat(0xff6a10, 0.4, true)); c.rotation.y = sd; W.faro.add(c); } scene.add(W.faro); }
    W.faroA += dt * 2.2; W.faro.position.set(P.pos.x, 1.0, P.pos.z); W.faro.rotation.y = W.faroA;
    W.faro.children.forEach(c => { c.scale.set(w, w * 0.45, len); c.material.opacity = 0.32 + Math.sin(time * 12) * 0.06; });
    for (const sd of [0, Math.PI]) { const d = rand(0.6, len), b = W.faroA + sd + rand(-s.ang, s.ang) * d / len; emit(P.pos.x + Math.sin(b) * d, rand(0.6, 1.4), P.pos.z + Math.cos(b) * d, Math.sin(b) * 3, rand(0.5, 2), Math.cos(b) * 3, pick([0xff5a00, 0xffb300, 0xb0001e]), 0.35); }
    if ((W.faroT -= dt) <= 0) {
      W.faroT = 0.2;
      for (const e of enemiesNear(P.pos.x, P.pos.z, len + 1)) {
        const dx = e.g.position.x - P.pos.x, dz = e.g.position.z - P.pos.z, d = Math.hypot(dx, dz);
        for (const sd of [0, Math.PI]) { let da = Math.atan2(dx, dz) - W.faroA - sd; da = Math.atan2(Math.sin(da), Math.cos(da)); if (d < len + e.r && Math.abs(da) < s.ang + e.r / Math.max(d, 0.5)) hurt(e, s.dmg * dm * 0.6, 'lantern'); }
      }
    }
  }
  // Látigo de sombra: barrido circular de defensa que empuja con fuerza y cura 1 por enemigo golpeado (hasta 5)
  // (Danza de Sombras: dos barridos seguidos, sangrado de sombra y hasta 8 de curación)
  if (pl.whip) {
    W.whipT -= dt;
    if (W.whip2 > 0 && (W.whip2 -= dt) <= 0) whipSweep(true);
    if (W.whipT <= 0) { const ev = EVO('whip'); W.whipT = ST('whip').cd * cdm; castAnim(); whipSweep(ev); if (ev) W.whip2 = 0.3; }
  }
  // Reloj roto: esfera en el suelo que frena el tiempo de los enemigos
  if (pl.clock && EVO('clock')) {   // Reloj sin Horas: esfera enorme que te sigue, frena siempre y congela 1 s cada 3 s
    const s = ST('clock'), r = s.r * am * 2;
    if (!W.bigClock) {
      const g = new THREE.Group(), face = new THREE.Mesh(G.circle, new THREE.MeshBasicMaterial({ map: clockTex, transparent: true, opacity: 0.5, depthWrite: false })); face.rotation.x = -Math.PI / 2; g.add(face);
      g.userData.hands = [[0.7, 0.03], [0.45, 0.05]].map(([l, w]) => { const pv = new THREE.Group(), h = new THREE.Mesh(G.box, PM.hand); h.scale.set(w, 0.02, l); h.position.set(0, 0.03, l / 2); pv.add(h); g.add(pv); return pv; });
      g.userData.face = face; scene.add(g); W.bigClock = g;
    }
    const g = W.bigClock; g.position.set(P.pos.x, 0.05, P.pos.z); g.scale.setScalar(r); g.userData.hands[0].rotation.y -= dt * 2; g.userData.hands[1].rotation.y -= dt * 0.25;
    g.userData.face.material.opacity = 0.45 + Math.max(0, W.bigClockT - 2.4) * 0.8;
    const inside = enemiesNear(P.pos.x, P.pos.z, r); for (const e of inside) { e.tslow = 0.25; e.tslowK = 0.3; }
    if ((W.bigClockT -= dt) <= 0) {
      W.bigClockT = 3; SND.play('clock'); groundRing(P.pos.x, P.pos.z, 0x3ef0ff, 0.8, r * 0.3, r, 0.5);
      for (const e of inside) { hurt(e, s.dmg * dm * 4, 'clock'); stunE(e, 1); emit(e.g.position.x, 1.2, e.g.position.z, 0, 1, 0, 0x9ffbff, 0.8); }
    }
  }
  if (pl.clock && !EVO('clock')) {
    W.clockT -= dt;
    if (W.clockT <= 0) {
      const s = ST('clock'), r = s.r * am, life = s.dur * du; W.clockT = s.cd * cdm; castAnim(); SND.play('clock');
      const g = new THREE.Group(), face = new THREE.Mesh(G.circle, new THREE.MeshBasicMaterial({ map: clockTex, transparent: true, opacity: 0, depthWrite: false }));
      face.rotation.x = -Math.PI / 2; g.add(face);
      const hands = [[0.7, 0.05], [0.45, 0.09]].map(([l, w]) => { const pv = new THREE.Group(), h = new THREE.Mesh(G.box, PM.hand); h.scale.set(w, 0.02, l); h.position.set(0, 0.03, l / 2); pv.add(h); g.add(pv); return pv; });
      const dome = new THREE.Mesh(G.sph, basicMat(0x3ef0ff, 0, true)); dome.scale.set(1, 0.6, 1); g.add(dome);   // burbuja
      g.position.set(P.pos.x, 0.07, P.pos.z); g.scale.setScalar(r); scene.add(g);
      clocks.push({ mesh: g, face, dome, hands, x: P.pos.x, z: P.pos.z, r, life, max: life, tick: 0.2, dmg: s.dmg * dm });
    }
  }
  for (let i = clocks.length - 1; i >= 0; i--) {
    const c = clocks[i]; c.life -= dt; c.tick -= dt; const k = c.life / c.max;
    c.face.material.opacity = Math.min(1, (1 - k) * 6, k * 4) * 0.9; c.dome.material.opacity = Math.min(1, (1 - k) * 6, k * 4) * (0.16 + 0.04 * Math.sin(time * 6));
    c.hands[0].rotation.y -= dt * (Math.random() < 0.04 ? 20 : 0.7); c.hands[1].rotation.y += dt * 0.15;   // agujas que tartamudean
    if (Math.random() < 0.5) { const a = rand(0, TAU), rr = c.r * Math.sqrt(Math.random()); emit(c.x + Math.cos(a) * rr, 0.15, c.z + Math.sin(a) * rr, 0, rand(0.2, 0.6), 0, pick([0x3ef0ff, 0xffb300, 0xe2c4ff]), 1); }
    // tiempo parado: los enemigos dentro se congelan y acumulan el daño (los jefes solo van más lentos)
    const inside = enemiesNear(c.x, c.z, c.r);
    for (const e of inside) {
      if (e.big) { e.tslow = 0.25; e.tslowK = 0.4; continue; }
      stunE(e, 0.15); if (!e.chrono) { e.chrono = c; e.chronoAcc = {}; }
      if (Math.random() < 0.08) emit(e.g.position.x, 1.4, e.g.position.z, 0, 0.3, 0, pick([0x3ef0ff, 0xe2c4ff]), 0.6);
    }
    if (c.tick <= 0) { c.tick = 0.5; for (const e of inside) hurt(e, c.dmg, 'clock'); }
    if (c.life <= 0) {   // se rompe la burbuja: cada enemigo recibe de golpe el daño acumulado ×1,5
      for (const e of enemies) if (e.chrono === c) chronoPop(e);
      SND.play('bell'); groundRing(c.x, c.z, 0xffb300, 0.9, c.r * 0.5, c.r * 1.3, 0.4); burst(c.x, 1, c.z, 30, 0x3ef0ff, c.r * 2, 4, 0.5);
      scene.remove(c.mesh); c.face.material.dispose(); c.dome.material.dispose(); clocks.splice(i, 1);
    }
  }
  // Quemaduras (Bola de lava) y estrellitas sobre los aturdidos (Campana)
  for (const e of enemies) {
    if (e.dead) continue;
    if (e.burnT > 0) {
      e.burnT -= dt; e.burnTick -= dt;
      if (e.burnTick <= 0) { e.burnTick = 0.5; hurt(e, e.burnD * 0.5, e.burnSrc || 'lava'); emit(e.g.position.x, 1.2, e.g.position.z, rand(-0.4, 0.4), rand(1, 2), rand(-0.4, 0.4), pick([0xff5a00, 0xffb300]), 0.45); }
      if (e.burnT <= 0) e.burnD = 0;
    }
    if (e.bleedT > 0) {   // sangrado de sombra (Danza de Sombras)
      e.bleedT -= dt; if (Math.floor(e.bleedT * 2) !== Math.floor((e.bleedT + dt) * 2)) { hurt(e, e.bleedD * 0.5, 'whip'); emit(e.g.position.x, 1, e.g.position.z, rand(-0.4, 0.4), rand(-0.5, 0.5), rand(-0.4, 0.4), pick([0x7a1cff, 0x2a0a52, 0xb04aff]), 0.5); }
      if (e.bleedT <= 0) e.bleedD = 0;
    }
    if (e.stun > 0 && Math.random() < 4 * dt) emit(e.g.position.x + rand(-0.3, 0.3), 2 * e.sc, e.g.position.z + rand(-0.3, 0.3), rand(-0.6, 0.6), 0.3, rand(-0.6, 0.6), pick([0xffe08a, 0xfff6e8]), 0.4);
  }
}

// ---------- Piezas compartidas por evoluciones y fusiones ----------
// Onda de la Campana (Repique del Alba: aturde 2 s y cada enemigo aturdido te cura 0,5, como mucho 10 por onda)
function bellWave(r, dmg, stun) {
  const ev = EVO('bell'); let heal = 0; SND.play('bell');
  for (const e of enemiesNear(P.pos.x, P.pos.z, r)) { hurt(e, dmg, 'bell'); if (!e.big) { stunE(e, ev ? 2 : stun); heal += 0.5; } }
  if (ev && heal) P.hp = Math.min(P.maxHp, P.hp + Math.min(10, heal) * healK());
  groundRing(P.pos.x, P.pos.z, 0xffd040, 0.9, 0.5, r, 0.45); groundRing(P.pos.x, P.pos.z, ev ? 0xff8ac8 : 0xb04aff, 0.6, 0.3, r * 0.8, 0.55);
  burst(P.pos.x, 3.2, P.pos.z, 14, 0xffe08a, 3, 1, 0.5);
}
// Seta de ácido (Champiñón; Bosque Podrido usa sombrero morado podrido y cura)
function chronoPop(e) {
  const acc = e.chronoAcc; e.chrono = null; if (e.dead) return; let tot = 0;
  for (const k in acc) { tot += acc[k]; hurt(e, acc[k], k || null, true); }
  if (tot) { hurt(e, tot * 0.5, 'clock', true); const p = e.g.position; burst(p.x, 1, p.z, 10, pick([0xffb300, 0x3ef0ff]), 4, 4, 0.45); puff(p.x, p.z, 0xffd040, 0.8); }
}
// Balas enemigas dentro de una burbuja del Reloj roto: muy lentas
const chronoSlow = p => clocks.some(c => (p.x - c.x) ** 2 + (p.z - c.z) ** 2 < c.r * c.r) ? 0.15 : 1;
function whipSweep(ev) {
  const s = ST('whip'), r = s.r * areaMul(), dmg = s.dmg * dmgMul() * (ev ? 1.2 : 1); let n = 0; SND.play('whip');
  for (const e of enemiesNear(P.pos.x, P.pos.z, r + 0.5)) {
    hurt(e, dmg, 'whip'); n++;
    if (ev) { e.bleedT = 3; e.bleedD = Math.max(e.bleedD, dmg * 0.5); }
    if (!e.big) { const p = e.g.position, dx = p.x - P.pos.x, dz = p.z - P.pos.z, l = Math.hypot(dx, dz) || 1, k = s.push * (1 - Math.min(1, l / (r + 0.5)) * 0.5); p.x += dx / l * k; p.z += dz / l * k; stunE(e, 0.3); }
  }
  if (n && !P.gifts.lavaPact) P.hp = Math.min(P.maxHp, P.hp + Math.min(n, ev ? 8 : 5) * healK());   // el Pacto de Lava y la Sequía impiden curarse
  groundRing(P.pos.x, P.pos.z, 0xb04aff, 0.9, 0.5, r, 0.3); groundRing(P.pos.x, P.pos.z, 0x1e5bff, 0.6, 0.3, r * 1.1, 0.4);
  for (let q = 0; q < 24; q++) { const a = q / 24 * TAU + rand(0, 0.2), d = r * rand(0.6, 1); emit(P.pos.x + Math.cos(a) * d, 1, P.pos.z + Math.sin(a) * d, -Math.sin(a) * 6, rand(0, 1), Math.cos(a) * 6, pick([0x7a1cff, 0xb04aff, 0x1e5bff]), 0.35); }
  if (n >= 4) burst(P.pos.x, 1.2, P.pos.z, 8, 0x8cff1a, 2, 2, 0.4);   // te rodeaban: chispas verdes de curación
}
function addShroom(x, z, r, dmg) {
  const rot = EVO('shroom'), g = new THREE.Group(); part(G.cyl, M.shroomStem, 0.12, 0.4, 0.12, 0, 0.2, 0, g); part(G.half, rot ? PM.rotCap : M.shroomCap, 0.42, 0.35, 0.42, 0, 0.38, 0, g);
  g.position.set(x, 0, z); scene.add(g); shrooms.push({ mesh: g, x, z, fuse: 1.2, r, dmg, rot });
}
// Fragmento de espejo (Espejo roto, Caleidoscopio y Cielo Quebrado)
function shard(x, z, a, dmg, pierce, life, small) {
  const sp = 17 * projSpd(), m = new THREE.Mesh(G.oct, small ? PM.shardEvo : PM.shard); m.scale.set(0.09, 0.2, small ? 0.28 : 0.38); m.rotation.y = a;
  return shoot({ mesh: m, x, y: 1.1, z, vx: Math.sin(a) * sp, vz: Math.cos(a) * sp, dmg, pierce, life, src: 'mirror', hr: 0.3, trail: small ? [0xfff08a, 0x3ef0ff, 0xff8ac8] : [0xbff8ff, 0x3ef0ff, 0xfff6e8], spin: 14 });
}
// Charco de lava permanente (Corazón de Volcán)
// Charco de lava (Corazón de Volcán, permanente) o cráter de meteorito (life s, quema 'burn' por segundo)
function addPool(x, z, r = 1.5 * areaMul(), burn, life) {
  if (pools.length >= 14) scene.remove(pools.shift().mesh);
  const m = new THREE.Mesh(G.circle, PM.pool.clone()); m.rotation.x = -Math.PI / 2; m.position.set(x, 0.09, z); m.scale.setScalar(r);
  const core = new THREE.Mesh(G.circle, PM.poolCore); core.scale.setScalar(0.55); core.position.z = 0.01; m.add(core); m.add(glowSprite(0xff6a10, 2));
  scene.add(m); pools.push({ mesh: m, x, z, r, tick: 0.2, burn, life });
}
