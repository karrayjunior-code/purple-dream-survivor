// Purple Dream Survivor — Mallas y lógica de los poderes.
// Script clásico: comparte el ámbito global con los demás archivos de js/ (orden en index.html).

// ---------- Mallas de poderes ----------
function syncPowerMeshes() {
  const ne = P.powers.eye ? (P.powers.eye >= 5 ? 3 : P.powers.eye >= 3 ? 2 : 1) : 0;
  while (W.eyes.length < ne) {
    const g = new THREE.Group();
    part(G.sph, M.eyeOrb, 0.28, 0.28, 0.28, 0, 0, 0, g);
    part(G.sph, M.iris, 0.14, 0.14, 0.06, 0, 0, 0.26, g);
    part(G.sph, M.black, 0.07, 0.07, 0.04, 0, 0, 0.3, g);
    scene.add(g); W.eyes.push(g);
  }
  const nm = P.powers.moons ? Math.min(6, P.powers.moons + 1) : 0;
  while (W.moons.length < nm) { const m = new THREE.Mesh(G.sph, M.moon); m.scale.setScalar(0.38); scene.add(m); W.moons.push(m); }
}

function updatePowers(dt) {
  const pl = P.powers, cdm = cdMul(), dm = dmgMul();
  // Ojo vigilante
  if (pl.eye) {
    W.eyes.forEach((m, i) => { const a = time * 1.5 + i * TAU / W.eyes.length; m.position.set(P.pos.x + Math.cos(a) * 1.5, 2.7 + Math.sin(time * 3 + i) * 0.15, P.pos.z + Math.sin(a) * 1.5); });
    W.eyeT -= dt;
    if (W.eyeT <= 0) {
      W.eyeT = Math.max(0.28, 1.0 - 0.11 * pl.eye) * cdm; castAnim();
      for (const m of W.eyes) { const t = nearest(m.position, 18); if (t) { fireBolt(m.position, t.g.position.x, t.g.position.z, (5 + 3 * pl.eye) * dm, Math.floor(pl.eye / 2)); m.lookAt(t.g.position.x, 1, t.g.position.z); } }
    }
  }
  // Lunas orbitales
  if (pl.moons) {
    W.moonA += dt * 2.8; const r = 2.4 + 0.25 * pl.moons, dmg = (4 + 3 * pl.moons) * dm;
    W.moons.forEach((m, i) => {
      const a = W.moonA + i * TAU / W.moons.length;
      m.position.set(P.pos.x + Math.cos(a) * r, 1.1, P.pos.z + Math.sin(a) * r);
      if (Math.random() < 0.6) emit(m.position.x, m.position.y, m.position.z, rand(-0.5, 0.5), rand(0, 0.8), rand(-0.5, 0.5), pick([0xffe08a, 0xffb300, 0xfff6e8]), 0.45);
      for (const e of enemies) {
        if (e.dead || e.moonCd > 0) continue;
        const dx = e.g.position.x - m.position.x, dz = e.g.position.z - m.position.z, d = Math.hypot(dx, dz);
        if (d < e.r + 0.45) { hurt(e, dmg, 'moons'); e.moonCd = 0.45; SND.play('moon'); if (!e.def.boss && d > 0) { e.g.position.x += dx / d * 0.5; e.g.position.z += dz / d * 0.5; } }
      }
    });
  }
  // Suelo de ajedrez
  if (pl.chess) {
    W.chessT -= dt;
    if (W.chessT <= 0) {
      W.chessT = Math.max(2.2, 5.5 - 0.6 * pl.chess) * cdm; castAnim();
      const size = 4.5 + pl.chess * 1.0;
      const m = new THREE.Mesh(G.plane, new THREE.MeshBasicMaterial({ map: checkerTex, transparent: true, opacity: 0, depthWrite: false }));
      m.rotation.x = -Math.PI / 2; m.position.set(P.pos.x, 0.06, P.pos.z); m.scale.set(size, size, 1); scene.add(m);
      SND.play('chess'); zones.push({ mesh: m, x: P.pos.x, z: P.pos.z, half: size / 2, life: 2.6, max: 2.6, tick: 0, dmg: (2 + 1.8 * pl.chess) * dm });
    }
  }
  for (let i = zones.length - 1; i >= 0; i--) {
    const zn = zones[i]; zn.life -= dt; zn.tick -= dt;
    const k = zn.life / zn.max; zn.mesh.material.opacity = Math.min(1, (1 - k) * 6, k * 4) * (0.75 + Math.sin(time * 14) * 0.15);
    if (zn.tick <= 0) {
      zn.tick = 0.3;
      for (let k = 0; k < 6; k++) emit(zn.x + rand(-zn.half, zn.half), 0.15, zn.z + rand(-zn.half, zn.half), 0, rand(1, 2.5), 0, pick([0xe2c4ff, 0xffffff, 0xb04aff]), 0.6);
      for (const e of enemies) { if (e.dead) continue; if (Math.abs(e.g.position.x - zn.x) < zn.half && Math.abs(e.g.position.z - zn.z) < zn.half) { hurt(e, zn.dmg, 'chess'); e.slow = 0.4; } }
    }
    if (zn.life <= 0) { scene.remove(zn.mesh); zn.mesh.material.dispose(); zones.splice(i, 1); }
  }
  // Portal galáctico
  if (pl.portal) {
    W.portalT -= dt;
    if (W.portalT <= 0) {
      W.portalT = Math.max(3, 7.5 - 0.8 * pl.portal) * cdm; castAnim();
      const c = enemiesNear(P.pos.x, P.pos.z, 14); const t = c.length ? pick(c).g.position : { x: P.pos.x + rand(-5, 5), z: P.pos.z + rand(-5, 5) };
      const r = 2.6 + 0.5 * pl.portal;
      const m = new THREE.Mesh(G.circle, new THREE.MeshBasicMaterial({ map: spiralTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
      m.rotation.x = -Math.PI / 2; m.position.set(t.x, 0.08, t.z); m.scale.setScalar(0.01); scene.add(m);
      SND.play('portal'); portals.push({ mesh: m, x: t.x, z: t.z, r, life: 3.2, max: 3.2, tick: 0, dmg: (1.5 + 1.5 * pl.portal) * dm });
    }
  }
  for (let i = portals.length - 1; i >= 0; i--) {
    const p = portals[i]; p.life -= dt; p.tick -= dt;
    const k = p.life / p.max; p.mesh.scale.setScalar(p.r * 1.3 * Math.min(1, (1 - k) * 5, k * 4)); p.mesh.rotation.z += dt * 4;
    for (let q = 0; q < 3; q++) { const a = rand(0, TAU), rr = p.r * rand(0.6, 1.3); emit(p.x + Math.cos(a) * rr, rand(0.1, 0.6), p.z + Math.sin(a) * rr, -Math.sin(a) * rr * 2.2 - Math.cos(a) * 1.5, rand(0.2, 1), Math.cos(a) * rr * 2.2 - Math.sin(a) * 1.5, pick([0x3ef0ff, 0x1e5bff, 0xb04aff, 0xffffff]), 0.5); }   // remolino de estrellas
    for (const e of enemiesNear(p.x, p.z, p.r * 1.7)) {
      if (e.def.boss) continue;
      const dx = p.x - e.g.position.x, dz = p.z - e.g.position.z, d = Math.hypot(dx, dz) || 1;
      e.g.position.x += dx / d * Math.min(d, 6 * dt); e.g.position.z += dz / d * Math.min(d, 6 * dt);
    }
    if (p.tick <= 0) { p.tick = 0.25; hurtArea(p.x, p.z, p.r, p.dmg, 'portal'); }
    if (p.life <= 0) { scene.remove(p.mesh); p.mesh.material.dispose(); portals.splice(i, 1); }
  }
  // Tormenta morada
  if (pl.storm) {
    W.stormT -= dt;
    if (W.stormT <= 0) {
      W.stormT = Math.max(0.7, 2.4 - 0.3 * pl.storm) * cdm; castAnim();
      const c = enemiesNear(P.pos.x, P.pos.z, 15), n = 1 + Math.floor(pl.storm / 2);
      for (let i = 0; i < n && c.length; i++) {
        const e = c.splice(Math.floor(Math.random() * c.length), 1)[0], x = e.g.position.x, z = e.g.position.z;
        lightning(x, z); SND.play('storm'); hurtArea(x, z, 1.3, (12 + 7 * pl.storm) * dm, 'storm');
      }
    }
  }
  // Champiñón de ácido
  if (pl.shroom) {
    W.shroomT -= dt;
    if (W.shroomT <= 0) {
      W.shroomT = Math.max(1.4, 4 - 0.45 * pl.shroom) * cdm; castAnim();
      const g = new THREE.Group(); part(G.cyl, M.shroomStem, 0.12, 0.4, 0.12, 0, 0.2, 0, g); part(G.half, M.shroomCap, 0.42, 0.35, 0.42, 0, 0.38, 0, g);
      const x = P.pos.x + rand(-1.5, 1.5), z = P.pos.z + rand(-1.5, 1.5); g.position.set(x, 0, z); scene.add(g);
      shrooms.push({ mesh: g, x, z, fuse: 1.2, r: 2.4 + 0.4 * pl.shroom, dmg: (16 + 9 * pl.shroom) * dm });
    }
  }
  for (let i = shrooms.length - 1; i >= 0; i--) {
    const s = shrooms[i]; s.fuse -= dt; s.mesh.scale.setScalar(1 + (1.2 - s.fuse) * 0.6 + Math.sin(time * 30) * 0.05);
    if (s.fuse <= 0) {
      hurtArea(s.x, s.z, s.r, s.dmg, 'shroom'); SND.play('shroom'); burst(s.x, 0.4, s.z, 34, 0x8cff1a, s.r * 2.2, 3.5, 0.7); burst(s.x, 0.4, s.z, 10, 0xe8ff9a, s.r * 1.2, 5, 0.5);
      const b = new THREE.Mesh(G.sph, basicMat(0x66ff44, 0.6, true)); b.position.set(s.x, 0.3, s.z); b.scale.setScalar(0.4); addFx(b, 0.35, s.r, 0.6);
      scene.remove(s.mesh); shrooms.splice(i, 1);
    }
  }
}
