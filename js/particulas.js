// Purple Dream Survivor — Partículas de hechizos (emit / burst).
// Script clásico: comparte el ámbito global con los demás archivos de js/ (orden en index.html).

// Partículas de hechizos: un único sistema de puntos aditivos (una sola draw call)
const PN = 1000, pPos = new Float32Array(PN * 3).fill(-999), pCol = new Float32Array(PN * 3), pBase = new Float32Array(PN * 3), pVel = new Float32Array(PN * 3), pLife = new Float32Array(PN), pMax = new Float32Array(PN);
let pNext = 0;
const pGeo = new THREE.BufferGeometry();
pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3)); pGeo.setAttribute('color', new THREE.BufferAttribute(pCol, 3));
const glowTex = canvasTex(32, (g, s) => { const gr = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2); gr.addColorStop(0, '#fff'); gr.addColorStop(0.35, 'rgba(255,255,255,0.6)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, s, s); });
const particles = new THREE.Points(pGeo, new THREE.PointsMaterial({ size: 0.6, map: glowTex, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
particles.frustumCulled = false; scene.add(particles);
function emit(x, y, z, vx, vy, vz, hex, life) {
  if (Q.part < 1 && Math.random() > Q.part) return;                              // calidad: menos partículas
  const i = pNext; pNext = (pNext + 1) % PN; _c.setHex(hex);
  pPos[i * 3] = x; pPos[i * 3 + 1] = y; pPos[i * 3 + 2] = z; pVel[i * 3] = vx; pVel[i * 3 + 1] = vy; pVel[i * 3 + 2] = vz;
  pBase[i * 3] = _c.r; pBase[i * 3 + 1] = _c.g; pBase[i * 3 + 2] = _c.b; pLife[i] = pMax[i] = life;
}
function burst(x, y, z, n, hex, sp, up, life) { for (let i = 0; i < n; i++) { const a = rand(0, TAU), s = rand(0.3, 1) * sp; emit(x, y, z, Math.cos(a) * s, rand(0.3, 1) * up, Math.sin(a) * s, hex, life * rand(0.7, 1.2)); } }
function updateParticles(dt) {
  const damp = Math.max(0, 1 - dt * 2.5);
  for (let i = 0; i < PN; i++) {
    if (pLife[i] <= 0) continue;
    pLife[i] -= dt; const k = Math.max(0, pLife[i] / pMax[i]), j = i * 3;
    pPos[j] += pVel[j] * dt; pPos[j + 1] += pVel[j + 1] * dt; pPos[j + 2] += pVel[j + 2] * dt;
    pVel[j] *= damp; pVel[j + 1] *= damp; pVel[j + 2] *= damp;
    pCol[j] = pBase[j] * k; pCol[j + 1] = pBase[j + 1] * k; pCol[j + 2] = pBase[j + 2] * k;
    if (pLife[i] <= 0) pPos[j + 1] = -999;
  }
  pGeo.attributes.position.needsUpdate = true; pGeo.attributes.color.needsUpdate = true;
}
function clearParticles() { pLife.fill(0); pCol.fill(0); for (let i = 0; i < PN; i++) pPos[i * 3 + 1] = -999; }
