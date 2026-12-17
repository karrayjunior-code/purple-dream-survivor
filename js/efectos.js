// Purple Dream Survivor — Sensación de juego (Fase 8): números de daño, temblor de pantalla, pausa de impacto,
// cámara lenta, balanceo propio de cada enemigo al andar y aparición de enemigos.
// Script clásico: comparte el ámbito global con los demás archivos de js/ (orden en index.html).
// Lo que cuesta rendimiento (números y partículas extra) se apaga con la calidad Baja (Q.jc = 0 en FX de render.js).

// ---------- Números de daño ----------
// Grupo fijo de etiquetas DOM que se reutilizan: nunca más de NUM_CAP a la vez (con 400 enemigos no llenan la pantalla)
// y como mucho uno por enemigo cada 0,3 s (los críticos siempre salen).
const NUM_CAP = IS_MOBILE ? 14 : 24, nums = [], _np = new THREE.Vector3();
{
  const box = document.createElement('div'); box.id = 'dmgnums'; document.body.insertBefore(box, $('dmgflash'));
  for (let i = 0; i < NUM_CAP; i++) { const d = document.createElement('div'); d.className = 'dnum'; box.appendChild(d); nums.push({ el: d, t: 0, x: 0, y: 0, z: 0 }); }
}
const fmtDmg = v => v >= 10000 ? Math.round(v / 1000) + 'k' : v >= 1000 ? (v / 1000).toFixed(1).replace('.', ',') + 'k' : String(Math.max(1, Math.round(v)));
function dmgNum(e, dmg, crit) {
  if (SIM || !Q.jc || (!crit && e.numT > time)) return;
  const n = nums.find(o => o.t <= 0); if (!n) return;
  e.numT = time + 0.3; const p = e.g.position;
  n.t = 0.7; n.x = p.x + rand(-0.4, 0.4); n.y = (e.big ? e.r * 1.6 : 1.6 * e.sc) + rand(0, 0.4); n.z = p.z;
  n.el.textContent = fmtDmg(dmg); n.el.className = 'dnum' + (crit ? ' crit' : e.big ? ' big' : ''); n.el.style.display = 'block';
}
function updateNums(dt) {
  const w = innerWidth / 2, h = innerHeight / 2;
  for (const n of nums) {
    if (n.t <= 0) continue;
    n.t -= dt; n.y += dt * 1.6;
    if (n.t <= 0 || state !== 'play') { n.t = 0; n.el.style.display = 'none'; continue; }
    _np.set(n.x, n.y, n.z).project(camera);
    if (_np.z > 1) { n.el.style.display = 'none'; continue; }
    n.el.style.transform = `translate(${(_np.x * w + w) | 0}px,${(-_np.y * h + h) | 0}px) translate(-50%,-50%) scale(${n.t > 0.55 ? 1 + (n.t - 0.55) * 4 : 1})`;
    n.el.style.opacity = Math.min(1, n.t * 3);
  }
}
function clearNums() { for (const n of nums) { n.t = 0; n.el.style.display = 'none'; } }

// ---------- Temblor de pantalla, pausa de impacto y cámara lenta ----------
let shakeOn = true, shakeT = 0, shakeA = 0, stopT = 0, slowT = 0;
try { shakeOn = localStorage.getItem('pds_shake') !== '0'; } catch (e) {}
const _shk = new THREE.Vector3();
function shake(a, t = 0.25) { if (SIM || !shakeOn) return; shakeA = Math.max(shakeA * (shakeT > 0 ? 1 : 0), a); shakeT = Math.max(shakeT, t); }
function hitStop(t) { if (!SIM) stopT = Math.max(stopT, t); }
function slowMo(t) { if (!SIM) slowT = Math.max(slowT, t); }
// escala de tiempo del bucle (como introStep): casi parado en la pausa de impacto, a un 30% en la cámara lenta
function juiceStep(dt) {
  if (stopT > 0) { stopT -= dt; return 0.05; }
  if (slowT > 0) { slowT -= dt; return 0.3; }
  return 1;
}
// se suma a la cámara solo para dibujar el fotograma (no se acumula en su seguimiento)
function shakeCam(dt) {
  if (shakeT <= 0) return false;
  shakeT -= dt; const a = shakeA * Math.min(1, shakeT * 6);
  _shk.set(rand(-a, a), rand(-a, a) * 0.6, rand(-a, a)); camera.position.add(_shk); return true;
}
function resetJuice() { shakeT = stopT = slowT = 0; clearNums(); }
function refreshShake() { $('shakeBtn').textContent = 'Temblor: ' + (shakeOn ? 'Sí' : 'No'); }
$('shakeBtn').onclick = e => { e.stopPropagation(); shakeOn = !shakeOn; try { localStorage.setItem('pds_shake', shakeOn ? '1' : '0'); } catch (er) {} refreshShake(); };
refreshShake();

// ---------- Balanceo propio de cada tipo al andar ----------
// [giro de lado (rad), bote (m), vaivenes por paso]; los que no están en la tabla sacan el suyo de su nombre
const SWAY = {
  goblin: [0.16, 0.06, 1], gnome: [0.2, 0.04, 1], minignome: [0.26, 0.07, 1], skeleton: [0.07, 0.02, 1], hooded: [0.04, 0.1, 0.5], eye: [0.08, 0.22, 0.5],
  pawn: [0.05, 0.12, 1], book: [0.12, 0.25, 0.5], toad: [0.1, 0.05, 1], slug: [0.03, 0.02, 0.5], jelly: [0.1, 0.3, 0.5],
};
function swayOf(t) {
  if (!SWAY[t]) { let h = 7; for (const c of t) h = (h * 31 + c.charCodeAt(0)) >>> 0; SWAY[t] = [0.04 + (h % 6) * 0.025, ((h >> 4) % 4) * 0.04, (h >> 8) % 2 ? 1 : 0.5]; }
  return SWAY[t];
}
const _rz = new THREE.Matrix4(), _sm = new THREE.Matrix4();
const SPAWN_DUR = 0.45;
// Matriz con la que se dibuja un enemigo: balanceo al andar y aparición (sale del suelo; los voladores, de una nube)
function enemyMatrix(e, ph, out) {
  out.copy(e.g.matrix);
  if (e.hitA <= 0) {
    const sw = swayOf(e.type), s = Math.sin(ph * TAU * sw[2]);
    out.multiply(_rz.makeRotationZ(s * sw[0])); out.elements[13] += Math.abs(s) * sw[1] * e.sc;
  }
  const a = (time - e.born) / SPAWN_DUR;
  if (a < 1) { if (e.def.fly) out.multiply(_sm.makeScale(a, a, a)); else out.elements[13] -= (1 - a) * (1 - a) * 2 * e.sc; }
  return out;
}
// nube o tierra al aparecer (solo cerca del jugador; con calidad Baja, nada)
function spawnFx(e) {
  if (SIM || !Q.jc || e.big) return; const p = e.g.position;
  if (Math.abs(p.x - P.pos.x) + Math.abs(p.z - P.pos.z) > 34) return;
  if (e.def.fly) burst(p.x, 1.2 * e.sc, p.z, 8, 0xb04aff, 1.6, 0.8, 0.6);
  else burst(p.x, 0.1, p.z, 6, 0x6a4a9a, 2.2, 2.5, 0.45);
}
