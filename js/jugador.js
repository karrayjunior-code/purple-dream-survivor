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
  player.add(m);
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
  if (!mage.mixer) return;
  const A = mage.A; mage.mixer.stopAllAction(); mage.dead = false; mage.upper = null; mage.uw = 0; mage.castCd = 0;
  for (const k of ['idle', 'run', 'idleLo', 'runLo']) A[k].reset().play();
}
function mageUpper(name) {
  if (!mage.mixer || mage.dead) return;
  const a = mage.A[name]; if (mage.upper && mage.upper !== a) mage.upper.stop();
  a.reset().play(); mage.upper = a;
}
function castAnim() {
  if (!mage.mixer || mage.castCd > 0 || (mage.upper === mage.A.hit && mage.A.hit.isRunning())) return;
  mage.castCd = 1.6; mageUpper('cast');
}
function mageDie() { if (!mage.mixer) return; mage.dead = true; mage.mixer.stopAllAction(); mage.A.die.reset().play(); }
function mageAnim(dt, moving) {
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
