// Purple Dream Survivor — Modelos y animación de los jefes: Helioth, Rey Gnomo y Gigante de Piedra (la lógica de ataques va en jefes-ataques.js).
// Script clásico: comparte el ámbito global con los demás archivos de js/ (orden en index.html).

// Jefe Helioth, el Sol que Sueña (modelo único, no instanciado): cara hecha por código con rasgos grandes y de colores
// incrustada en una esfera de lava, con rayos de fuego alrededor
const HR = 2.1;                                                              // radio de la esfera
// Material de lava común a cara y esfera: piel rugosa naranja-roja (relieve por ruido), venas amarillas brillantes
// y oclusión por vértice (color) para que ojos, nariz y boca queden en sombra profunda
const lavaMat = new THREE.MeshPhongMaterial({ color: 0xd8461a, vertexColors: true, shininess: 18, specular: 0x5a1a04 });
const uLava = { uTime: { value: 0 }, uGlow: { value: 0 } };
lavaMat.extensions = { derivatives: true };
const lavaCompile = vein => sh => {
  Object.assign(sh.uniforms, uLava); sh.uniforms.uVein = { value: vein }; sh.uniforms.uFace = { value: vein < 1 ? 1 : 0 };
  sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vObj;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvObj = position;');
  sh.fragmentShader = sh.fragmentShader
    .replace('#include <common>', '#include <common>\nvarying vec3 vObj; uniform float uTime, uGlow, uVein, uFace;' + NOISE_GLSL + `
      float rough(vec3 p) { return n3(p * 3.5) * 0.6 + n3(p * 8.0) * 0.4; }
      float veins(vec3 p) { float v = n3(p * 1.3 + vec3(0.0, uTime * 0.05, 0.0)) * 0.65 + n3(p * 3.4) * 0.35; return 1.0 - smoothstep(0.0, 0.028, abs(v - 0.5)); }`)
    .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      { // relieve rugoso: perturba la normal con las derivadas del ruido (como un bump map)
        float hgt = rough(vObj); vec3 dpx = dFdx(-vViewPosition), dpy = dFdy(-vViewPosition);
        float dhx = dFdx(hgt), dhy = dFdy(hgt); vec3 r1 = cross(dpy, normal), r2 = cross(normal, dpx);
        float det = dot(dpx, r1); vec3 grad = sign(det) * (dhx * r1 + dhy * r2);
        normal = normalize(abs(det) * normal - grad * mix(0.25, 0.05, max(uFace, smoothstep(0.9, 1.6, vObj.z))));
      }`)
    .replace('#include <color_fragment>', `#include <color_fragment>
      float ao = vColor.r;                                                         // 1 = expuesto, 0 = hueco profundo
      float mot = rough(vObj * 0.7);
      diffuseColor.rgb = mix(vec3(0.45, 0.08, 0.02), vec3(0.95, 0.38, 0.1), mix(0.55 + 0.45 * mot, 0.78 + 0.22 * mot, max(uFace, smoothstep(0.9, 1.6, vObj.z)))) * mix(0.02, 1.0, pow(ao, 2.5)) * mix(1.0, 0.55, uFace);`)
    .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      float vn = veins(vObj) * (1.0 - smoothstep(0.9, 1.6, vObj.z));   // la cara queda limpia para que se lean los rasgos
      totalEmissiveRadiance += vec3(1.4, 0.8, 0.1) * vn * smoothstep(0.55, 0.95, vColor.r) * uVein * (0.85 + 0.15 * sin(uTime * 2.0 + vObj.y * 3.0));
      // luz falsa cálida desde abajo a la izquierda (sin añadir luces a la escena): sombras siniestras en ojos, nariz y boca
      totalEmissiveRadiance += diffuseColor.rgb * vec3(1.3, 0.8, 0.5) * pow(max(dot(normal, normalize(vec3(-0.5, -0.6, 0.62))), 0.0), 2.0) * mix(0.9, 2.6, uFace);
      totalEmissiveRadiance += vec3(0.35, 0.1, 0.8) * pow(1.0 - abs(dot(normal, normalize(vViewPosition))), 3.0) * 0.5;   // borde morado
      totalEmissiveRadiance += vec3(1.0, 0.35, 0.05) * uGlow;`);
};
lavaMat.onBeforeCompile = lavaCompile(1.0);
// Oclusión aproximada por vértice: cuánto se hunde cada punto respecto a sus vecinos (huecos = oscuros)
function bakeCavity(geo, strength, blur = 2) {
  const p = geo.attributes.position, n = p.count, idx = geo.index ? geo.index.array : null;
  const nb = Array.from({ length: n }, () => new Set());
  const tri = idx || Array.from({ length: n }, (_, i) => i);
  for (let i = 0; i < tri.length; i += 3) { const a = tri[i], b = tri[i + 1], c = tri[i + 2]; nb[a].add(b).add(c); nb[b].add(a).add(c); nb[c].add(a).add(b); }
  geo.computeVertexNormals(); const nr = geo.attributes.normal;
  let cav = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    let ax = 0, ay = 0, az = 0, k = 0; for (const j of nb[i]) { ax += p.getX(j); ay += p.getY(j); az += p.getZ(j); k++; }
    if (!k) continue; ax = ax / k - p.getX(i); ay = ay / k - p.getY(i); az = az / k - p.getZ(i);
    cav[i] = ax * nr.getX(i) + ay * nr.getY(i) + az * nr.getZ(i);
  }
  for (let r = 0; r < blur; r++) { const nx = new Float32Array(n); for (let i = 0; i < n; i++) { let s = cav[i], k = 1; for (const j of nb[i]) { s += cav[j]; k++; } nx[i] = s / k; } cav = nx; }
  const col = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const ao = Math.max(0, Math.min(1, 1 - Math.max(0, cav[i]) * strength)); col[i * 3] = col[i * 3 + 1] = col[i * 3 + 2] = ao; }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return cav;
}
// Llamaradas: conos fusionados con un shader de fuego que ondula y parpadea
const flameMat = new THREE.ShaderMaterial({
  uniforms: { uTime: { value: 0 } },
  vertexShader: `attribute float aRay; attribute vec3 aDir, aTan; uniform float uTime; varying vec2 vUv; varying float vRay;
    void main() {
      vUv = uv; vRay = aRay; float t = uv.y;
      vec3 p = position + aTan * sin(uTime * 3.2 + aRay * 1.7 + t * 4.5) * 0.35 * t * t + aDir * sin(uTime * 2.3 + aRay * 2.9) * 0.35 * t;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
    }`,
  fragmentShader: `uniform float uTime; varying vec2 vUv; varying float vRay;
    float hh(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hh(i), hh(i + vec2(1.0, 0.0)), f.x), mix(hh(i + vec2(0.0, 1.0)), hh(i + vec2(1.0, 1.0)), f.x), f.y); }
    void main() {
      vec2 q = vec2(vUv.x * 7.0 + vRay * 3.1, vUv.y * 5.0 - uTime * 2.6);
      float n = vn(q) * 0.6 + vn(q * 2.3 + 4.0) * 0.4;
      vec3 col = mix(vec3(1.0, 0.95, 0.5), vec3(1.0, 0.5, 0.05), smoothstep(0.1, 0.6, vUv.y));
      col = mix(col, vec3(0.85, 0.08, 0.02), smoothstep(0.55, 1.0, vUv.y));
      float a = (0.55 + 0.75 * n) * (1.0 - smoothstep(0.7, 1.0, vUv.y) * (1.2 - n));
      gl_FragColor = vec4(col * a * 1.5, 1.0);
    }`,
  transparent: true, blending: THREE.AdditiveBlending, depthWrite: false,
});
function buildFlames() {
  const N = 16, base = new THREE.ConeGeometry(0.5, 1, 7, 6, true), bp = base.attributes.position, bu = base.attributes.uv, bi = base.index.array, nv = bp.count;
  const pos = new Float32Array(N * nv * 3), uv = new Float32Array(N * nv * 2), ray = new Float32Array(N * nv), dir = new Float32Array(N * nv * 3), tan = new Float32Array(N * nv * 3), idx = [];
  for (let k = 0; k < N; k++) {
    const a = k / N * TAU, L = k % 2 ? 1.5 : 2.3, w = k % 2 ? 0.75 : 1, m = mtx(Math.cos(a) * (HR + L / 2 - 0.25), Math.sin(a) * (HR + L / 2 - 0.25), -0.5, 0, 0, a - Math.PI / 2, w, L, w * 0.45);
    for (let i = 0; i < nv; i++) {
      const o = k * nv + i; _v.fromBufferAttribute(bp, i).applyMatrix4(m);
      pos.set([_v.x, _v.y, _v.z], o * 3); uv.set([bu.getX(i), bu.getY(i)], o * 2); ray[o] = k;
      dir.set([Math.cos(a), Math.sin(a), 0], o * 3); tan.set([-Math.sin(a), Math.cos(a), 0], o * 3);
    }
    for (const j of bi) idx.push(j + k * nv);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setAttribute('aRay', new THREE.BufferAttribute(ray, 1));
  g.setAttribute('aDir', new THREE.BufferAttribute(dir, 3)); g.setAttribute('aTan', new THREE.BufferAttribute(tan, 3)); g.setIndex(idx);
  return g;
}
// Rasgos de la cara: piezas grandes y de colores distintos a la piel para que se lean a la distancia de juego
const featMat = charMat.clone(); featMat.onBeforeCompile = sh => charShader(sh, { rimK: 0.25 });
const irisMat = new THREE.MeshBasicMaterial({ color: 0x1c2f9a });
const lidMat = new THREE.MeshPhongMaterial({ color: 0xa8300a, emissive: 0x2a0600, flatShading: true, shininess: 10 });
const surfZ = (x, y) => Math.sqrt(Math.max(0, HR * HR - x * x - y * y));           // punto de la esfera delante de (x, y)
function buildBoss() {
  const g = new THREE.Group(), h = new THREE.Group(); h.position.y = 3.4; g.add(h); g.userData.float = h; g.userData.fy = 3.4;
  const sway = new THREE.Group(); h.add(sway); g.userData.sway = sway;
  const sg = new THREE.SphereGeometry(HR, 64, 40); bakeCavity(sg, 0); sway.add(new THREE.Mesh(sg, lavaMat));   // esfera de lava
  const BROW = 0x14030c, SCL = 0xf2ece4, LIP = 0xd9a014, LIPD = 0x8a5a0a, SHADOW = 0x3a0600, NOSE = 0xe0581a;
  let R = Rig();
  for (const s of [-1, 1]) {
    const ex = 0.66 * s, ey = 0.28;
    // cuenca en sombra alrededor del ojo
    R.add(CG.sph, SHADOW, 0.5, 0.34, 0.08, ex, ey + 0.02, surfZ(ex, ey) - 0.03, 0, 0, 0, 0.1);
    // ceja oscura, gruesa y caída hacia fuera (gesto cansado y severo)
    R.push(ex, 0.78, surfZ(ex, 0.78) - 0.02, -0.2, s * 0.3, -s * 0.2);
    R.add(CG.box, BROW, 0.82, 0.2, 0.22, 0, 0, 0, 0, 0, 0, 0.15);
    R.add(CG.box, BROW, 0.5, 0.16, 0.2, -s * 0.15, 0.08, 0, 0, 0, 0, 0.15);
    R.pop();
    // ojeras
    R.add(CG.half, 0x6a1406, 0.46, 0.14, 0.12, ex, ey - 0.27, surfZ(ex, ey - 0.27) - 0.04, Math.PI, 0, 0, 0.2);
  }
  // nariz grande y marcada: puente, punta, aletas y sombra debajo
  R.push(0, 0, surfZ(0, 0) - 0.08);
  R.add(CG.box, NOSE, 0.3, 0.75, 0.32, 0, 0.12, 0.12, -0.28, 0, 0, 0.4);
  R.add(CG.sph, NOSE, 0.3, 0.24, 0.27, 0, -0.27, 0.3, 0, 0, 0, 0.4);
  for (const s of [-1, 1]) { R.add(CG.sph, NOSE, 0.17, 0.15, 0.17, 0.21 * s, -0.31, 0.18, 0, 0, 0, 0.3); R.add(CG.sph, SHADOW, 0.07, 0.05, 0.05, 0.11 * s, -0.42, 0.33, 0, 0, 0, 0); }
  R.add(CG.sph, SHADOW, 0.42, 0.12, 0.1, 0, -0.47, 0.06, 0, 0, 0, 0);
  R.pop();
  // labios amarillo oscuro, gruesos, boca cerrada con las comisuras hacia abajo
  const my = -0.86, mz = surfZ(0, my);
  R.fx(0.1).add(CG.sph, LIP, 0.56, 0.09, 0.15, 0, my + 0.07, mz, 0.2, 0, 0, 0.5).fx(0);
  for (const s of [-1, 1]) { R.add(CG.sph, LIP, 0.2, 0.06, 0.12, 0.42 * s, my + 0.01, surfZ(0.42, my) - 0.02, 0, 0, s * 0.45, 0.4); R.add(CG.sph, SHADOW, 0.09, 0.09, 0.08, 0.68 * s, my - 0.1, surfZ(0.68, my - 0.1) - 0.02, 0, 0, 0, 0); }
  R.add(CG.box, 0x1a0300, 0.86, 0.035, 0.08, 0, my + 0.01, mz + 0.05, 0, 0, 0, 0);
  sway.add(new THREE.Mesh(mergeParts(R.parts), featMat));
  // labio inferior aparte: baja despacio antes de cada ataque y deja ver la boca oscura
  const mouth = new THREE.Group(); mouth.position.set(0, my, mz); sway.add(mouth);
  R = Rig(); R.add(CG.sph, 0x120002, 0.42, 0.14, 0.08, 0, -0.08, -0.06, 0, 0, 0, 0); mouth.add(new THREE.Mesh(mergeParts(R.parts), featMat));
  R = Rig(); R.fx(0.1).add(CG.sph, LIP, 0.48, 0.1, 0.15, 0, -0.08, 0.0, -0.15, 0, 0, 0.5).fx(0); R.add(CG.sph, LIPD, 0.28, 0.04, 0.09, 0, -0.16, 0.03, 0, 0, 0, 0.2);
  const lower = new THREE.Mesh(mergeParts(R.parts), featMat); mouth.add(lower);
  // ojos: blanco apagado, iris brillante de color y párpados pesados que tapan la mitad de arriba
  g.userData.eyes = []; g.userData.lids = [];
  for (const s of [-1, 1]) {
    const eye = new THREE.Group(); eye.position.set(0.66 * s, 0.28, surfZ(0.66 * s, 0.28) - 0.01); sway.add(eye);
    R = Rig(); R.fx(0.12).add(CG.sph, SCL, 0.34, 0.2, 0.12, 0, 0, 0, 0, 0, 0, 0.15); eye.add(new THREE.Mesh(mergeParts(R.parts), featMat));
    const iris = new THREE.Mesh(CG.sph, irisMat); iris.scale.set(0.15, 0.15, 0.05); iris.position.set(0, -0.02, 0.1); eye.add(iris);
    const pupil = new THREE.Mesh(CG.sph, new THREE.MeshBasicMaterial({ color: 0x050008 })); pupil.scale.set(0.065, 0.065, 0.03); pupil.position.set(0, -0.02, 0.14); eye.add(pupil);
    const lid = new THREE.Mesh(CG.half, lidMat); lid.scale.set(0.37, 0.24, 0.16); lid.position.set(0, 0.0, 0.02); eye.add(lid);
    const lidEdge = new THREE.Mesh(CG.cyl, new THREE.MeshBasicMaterial({ color: 0x1c0612 })); lidEdge.scale.set(0.37, 0.03, 0.16); lidEdge.position.set(0, 0.0, 0.02); eye.add(lidEdge);
    g.userData.eyes.push({ iris, pupil }); g.userData.lids.push(lid, lidEdge);
  }
  const rays = new THREE.Mesh(buildFlames(), flameMat); rays.frustumCulled = false; h.add(rays); g.userData.rays = rays;
  Object.assign(g.userData, { yaw: 0, blinkT: rand(3, 6), blink: 0, glowA: 0, lower, mouthOpen: 0 });
  return g;
}
// Movimiento lento: la cara gira despacio hacia el jugador, se balancea, parpadea y abre la boca antes de atacar
function animBoss(g, e, dt) {
  const u = g.userData; flameMat.uniforms.uTime.value = time; uLava.uTime.value = time;
  const want = Math.atan2(P.pos.x - g.position.x, P.pos.z - g.position.z);
  let d = want - u.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); u.yaw += d * Math.min(1, dt * 0.6);
  g.rotation.y = u.yaw;
  // inclina la cara hacia quien mira (la cámara está detrás del jugador y en alto): así siempre se le ve el rostro
  const hd = Math.hypot(camera.position.x - g.position.x, camera.position.z - g.position.z), pitch = -Math.min(0.75, Math.atan2(camera.position.y - 3.4, hd + 0.01));
  u.pitch = (u.pitch || pitch) + (pitch - (u.pitch || pitch)) * Math.min(1, dt * 0.6);
  u.sway.rotation.set(u.pitch + Math.sin(time * 0.37) * 0.05, Math.sin(time * 0.23) * 0.08, Math.sin(time * 0.31) * 0.06);
  u.blinkT -= dt; if (u.blinkT <= 0) { u.blink = 0.6; u.blinkT = rand(4, 7); }
  let close = 0; if (u.blink > 0) { u.blink -= dt; close = Math.sin(Math.max(0, u.blink) / 0.6 * Math.PI); }
  // párpados pesados: tapan casi la mitad del ojo y bajan del todo al parpadear
  for (const l of u.lids) { l.rotation.x = -0.3 + close * 1.6; l.position.y = 0.03 - close * 0.09; }
  u.glowA += ((e.shootT < 1.2 ? 1 - e.shootT / 1.2 : 0) - u.glowA) * Math.min(1, dt * 2.5);
  irisMat.color.setHex(0x1c2f9a).multiplyScalar(0.9 + 0.1 * Math.sin(time * 1.3) + 0.6 * u.glowA);
  // la mirada sigue un poco al jugador
  const lx = Math.max(-0.08, Math.min(0.08, d * 0.3));
  for (const ey of u.eyes) { ey.iris.position.x = lx; ey.pupil.position.x = lx; }
  u.mouthOpen += ((e.shootT < 1.2 ? 1 - e.shootT / 1.2 : 0) - u.mouthOpen) * Math.min(1, dt * 2.5);
  u.lower.position.y = -u.mouthOpen * 0.22;
  uLava.uGlow.value = e.hitT > 0 ? 0.35 : 0;
}

// ---------- Jefes 2 y 3: piezas de Rig fusionadas por grupos (cada grupo es una articulación que se anima) ----------
const bossMat = charMat.clone(); bossMat.onBeforeCompile = sh => charShader(sh, { rimK: 1.35 });
const giantMat = charMat.clone(); giantMat.onBeforeCompile = sh => charShader(sh, { rimK: 1.0, veinScale: 0.42 });   // venas más grandes y espaciadas
const rigMesh = (R, mat = bossMat) => new THREE.Mesh(mergeParts(R.parts), mat);
const joint = (parent, x, y, z) => { const j = new THREE.Group(); j.position.set(x, y, z); parent.add(j); return j; };

// Rey Gnomo: gnomo enorme (≈5 m) de piel lila, barba blanca hasta la tripa, nariz rosa, ojos verde ácido que brillan,
// gorro rojo con corona de oro y gemas, capa roja con cuello de armiño y cetro con orbe verde
function buildGnomeKing() {
  const S = 3.2, g = new THREE.Group(), root = joint(g, 0, 0, 0); root.scale.setScalar(S);
  const SK = 0xa070ff, ROBE = 0x5a12c8, CAPE = PAL.blood, GOLD = PAL.gold, BEARD = 0xeef8ff, BOOT = 0x1a0638, HAT = 0xd0102a;
  const legs = [];
  for (const s of [-1, 1]) {
    const L = joint(root, 0.17 * s, 0.32, 0), R = Rig();
    R.add(CG.cyl, 0x2a1070, 0.11, 0.24, 0.11, 0, -0.12, 0); R.add(CG.box, BOOT, 0.22, 0.13, 0.36, 0, -0.27, 0.06, 0, 0, 0, 0.2);
    R.fx(0.5).add(CG.box, GOLD, 0.23, 0.04, 0.05, 0, -0.2, 0.25, 0, 0, 0, 0).fx(0);
    L.add(rigMesh(R)); legs.push(L);
  }
  const body = joint(root, 0, 0.3, 0); let R = Rig();
  R.add(CG.sph, ROBE, 0.44, 0.4, 0.38, 0, 0.32, 0);                                     // tripa con túnica morada
  R.add(CG.cylT, ROBE, 0.45, 0.22, 0.4, 0, 0.08, 0, 0, 0, 0, 0.3);
  R.fx(0.35).add(CG.cylT, GOLD, 0.45, 0.07, 0.4, 0, 0.18, 0, 0, 0, 0, 0.1);              // cinturón de oro con hebilla
  R.fx(1).add(CG.oct, PAL.acid, 0.08, 0.08, 0.04, 0, 0.18, 0.4, 0, 0, 0, 0).fx(0);
  R.add(CG.box, CAPE, 0.9, 0.85, 0.06, 0, 0.32, -0.36, 0.12, 0, 0, 0.5);                  // capa roja
  R.add(CG.cylT, 0xf4f0ff, 0.5, 0.14, 0.44, 0, 0.66, -0.02, 0, 0, 0, 0.2);               // cuello de armiño
  for (let i = 0; i < 7; i++) { const a = -1.4 + i * 0.47; R.add(CG.sph, 0x12041f, 0.035, 0.05, 0.03, Math.sin(a) * 0.48, 0.66, Math.cos(a) * 0.42 - 0.02); }
  body.add(rigMesh(R));
  const arms = [];
  for (const s of [-1, 1]) {
    const A = joint(body, 0.42 * s, 0.56, 0); R = Rig();
    R.add(CG.cyl, ROBE, 0.12, 0.42, 0.12, 0, -0.2, 0); R.add(CG.cylT, 0xf4f0ff, 0.13, 0.07, 0.13, 0, -0.4, 0, Math.PI, 0, 0, 0.1); R.add(CG.sph, SK, 0.12, 0.12, 0.12, 0, -0.48, 0);
    if (s > 0) {   // cetro de oro con orbe verde ácido
      R.fx(0.3).add(CG.cyl, GOLD, 0.035, 1.1, 0.035, 0, -0.32, 0.12, Math.PI / 2, 0, 0, 0.2);
      R.fx(0.4).add(CG.cylT, GOLD, 0.09, 0.08, 0.09, 0, -0.5, 0.66, Math.PI / 2, 0, 0, 0.1);
      R.fx(1).add(CG.ico, PAL.acid, 0.15, 0.15, 0.15, 0, -0.5, 0.78).fx(0);
    }
    A.add(rigMesh(R)); A.rotation.z = s * 0.35; arms.push(A);
  }
  const head = joint(body, 0, 0.74, 0.04); R = Rig();
  R.add(CG.sph, SK, 0.36, 0.34, 0.34, 0, 0.22, 0);
  R.add(CG.cone, BEARD, 0.36, 0.72, 0.22, 0, -0.12, 0.24, Math.PI - 0.12, 0, 0, 0.35);    // barba larga
  R.add(CG.sph, BEARD, 0.3, 0.16, 0.14, 0, 0.1, 0.28, 0, 0, 0, 0.2);
  for (const s of [-1, 1]) R.add(CG.sph, BEARD, 0.2, 0.07, 0.08, 0.15 * s, 0.1, 0.36, 0, 0, s * 0.5, 0.2);   // bigote
  R.add(CG.sph, 0xff1a7a, 0.15, 0.14, 0.15, 0, 0.2, 0.38, 0, 0, 0, 0.25);                // nariz rosa
  for (const s of [-1, 1]) {
    R.add(CG.sph, 0x12041f, 0.13, 0.12, 0.05, 0.15 * s, 0.32, 0.27);                     // cuenca oscura
    R.fx(1).add(CG.sph, PAL.acid, 0.09, 0.1, 0.05, 0.15 * s, 0.32, 0.3, 0, 0, 0, 0.1);    // ojos verde ácido
    R.fx(0).add(CG.sph, 0x0a0006, 0.035, 0.055, 0.03, 0.15 * s, 0.31, 0.34, 0, 0, 0, 0);
    R.add(CG.box, 0x14030c, 0.2, 0.06, 0.06, 0.15 * s, 0.44, 0.3, 0, 0, -s * 0.4, 0);       // cejas enfadadas
  }
  R.add(CG.cylT, HAT, 0.36, 0.1, 0.36, 0, 0.44, -0.02, -0.1, 0, 0, 0.2);                  // gorro rojo
  R.push(0, 0.46, -0.03, -0.2); R.add(CG.cone, HAT, 0.33, 0.85, 0.33, 0, 0.42, 0); R.add(CG.cone, HAT, 0.16, 0.5, 0.16, 0, 0.92, -0.16, -0.7, 0, 0); R.pop();
  R.fx(0.45).add(CG.cylT, GOLD, 0.4, 0.15, 0.4, 0, 0.53, -0.03, -0.1, 0, 0, 0.15);        // corona de oro
  for (let i = 0; i < 6; i++) {
    const a = i / 6 * TAU, x = Math.sin(a) * 0.37, z = Math.cos(a) * 0.37 - 0.03;
    R.fx(0.45).add(CG.cone, GOLD, 0.07, 0.2, 0.07, x, 0.68, z, 0, 0, 0, 0.1);
    R.fx(1).add(CG.oct, i % 2 ? PAL.acid : 0xff2a4a, 0.05, 0.05, 0.05, x * 1.06, 0.55, z * 1.06).fx(0);
  }
  head.add(rigMesh(R));
  const orb = glowSprite(PAL.acid, 1.6); orb.position.set(0, -0.5, 0.78); arms[1].add(orb); orb.material.opacity = 0.5;
  Object.assign(g.userData, { root, body, head, legs, arms, orb, walk: 0, crouch: 0, raise: 0, point: 0, yaw: 0 });
  return g;
}
function animGnomeKing(g, e, dt) {
  const u = g.userData, mv = e.moving ? 1 : 0;
  u.walk += dt * 7 * mv;
  const sw = Math.sin(u.walk) * mv;
  u.legs[0].rotation.x = sw * 0.6; u.legs[1].rotation.x = -sw * 0.6;
  u.body.rotation.z = sw * 0.08; u.body.position.y = 0.3 + Math.abs(Math.cos(u.walk)) * 0.05 * mv - u.crouch * 0.12;
  u.root.scale.set(3.2 * (1 + u.crouch * 0.12), 3.2 * (1 - u.crouch * 0.18), 3.2 * (1 + u.crouch * 0.12));
  u.head.rotation.x = Math.sin(time * 1.3) * 0.05 + u.raise * -0.25;
  // brazos: el izquierdo (invocar) y el derecho (cetro) se levantan antes de atacar
  u.arms[0].rotation.set(-u.raise * 2.4 + sw * 0.4, 0, -0.35 - u.raise * 0.5);
  u.arms[1].rotation.set(-u.raise * 2.4 - u.point * 1.3 - sw * 0.4, 0, 0.35 + u.raise * 0.5);
  u.orb.material.opacity = 0.45 + 0.5 * Math.max(u.raise, u.point) + 0.1 * Math.sin(time * 6);
}

// Gigante de Piedra: coloso (≈7 m) de piedra morada oscura con venas de rayos azules, ojos y boca cian que brillan,
// núcleo de lava dorada en el pecho y cristales violeta en hombros y espalda
function buildGiant() {
  const S = 2.6, g = new THREE.Group(), root = joint(g, 0, 0, 0); root.scale.setScalar(S);
  const ST = 0x3a2a70, STD = 0x24184c, STL = 0x54409a, CRY = 0xb04aff;
  const legs = [];
  for (const s of [-1, 1]) {
    const L = joint(root, 0.34 * s, 0.92, 0), R = Rig(); R.fx(0, 1);
    R.add(CG.box, ST, 0.42, 0.5, 0.42, 0, -0.24, 0, 0.05, 0, s * 0.05, 0.3);
    R.add(CG.box, STD, 0.38, 0.42, 0.38, 0, -0.62, 0.02, -0.05, 0, 0, 0.3);
    R.add(CG.box, STL, 0.5, 0.18, 0.6, 0, -0.85, 0.08, 0, 0, 0, 0.3);
    L.add(rigMesh(R, giantMat)); legs.push(L);
  }
  const body = joint(root, 0, 0.92, 0); let R = Rig(); R.fx(0, 1);
  R.add(CG.box, STD, 0.8, 0.32, 0.5, 0, 0.1, 0);                                        // cadera
  R.push(0, 0.75, 0.05, 0.18);                                                          // torso echado hacia delante
  R.add(CG.box, ST, 1.35, 0.95, 0.8, 0, 0.1, 0, 0, 0, 0, 0.4);
  R.add(CG.box, STL, 0.9, 0.5, 0.2, 0, 0.25, 0.38, 0.1, 0, 0, 0.3);                     // pectoral
  R.fx(0, 0).add(CG.sph, 0x12041f, 0.26, 0.26, 0.1, 0, 0.05, 0.42);                     // hueco del núcleo
  R.fx(1, 0).add(CG.oct, 0xffa020, 0.17, 0.2, 0.12, 0, 0.05, 0.47).fx(0, 1);              // núcleo de lava dorada
  for (const s of [-1, 1]) R.add(CG.ico, STL, 0.42, 0.36, 0.42, 0.72 * s, 0.5, 0, 0, 0, 0, 0.4);   // hombros de roca
  R.fx(1, 0);                                                                           // cristales violeta y cian
  for (const [x, y, z, rx, rz, h, c] of [[-0.75, 0.82, -0.1, -0.3, 0.5, 0.5, CRY], [-0.6, 0.78, 0.12, 0.1, 0.3, 0.32, PAL.cyan], [0.78, 0.84, -0.05, -0.2, -0.55, 0.55, CRY], [0.55, 0.78, -0.18, -0.4, -0.2, 0.3, PAL.cyan],
    [0, 0.62, -0.4, -0.9, 0, 0.6, CRY], [-0.3, 0.45, -0.4, -1.0, 0.3, 0.45, PAL.cyan], [0.32, 0.5, -0.42, -1.0, -0.3, 0.5, CRY]])
    R.add(CG.oct, c, 0.12, h, 0.12, x, y, z, rx, 0, rz, 0.5);
  R.pop(); body.add(rigMesh(R, giantMat));
  const head = joint(body, 0, 1.5, 0.36); R = Rig(); R.fx(0, 1);
  R.add(CG.box, ST, 0.7, 0.58, 0.6, 0, 0.2, 0, 0, 0, 0, 0.3);
  R.add(CG.box, STD, 0.82, 0.16, 0.26, 0, 0.36, 0.24, 0.15, 0, 0, 0.2);                   // ceja de roca
  R.add(CG.box, STL, 0.64, 0.24, 0.56, 0, -0.08, 0.06, 0, 0, 0, 0.3);                     // mandíbula
  R.fx(0, 0);
  for (const s of [-1, 1]) { R.add(CG.box, 0x0a0418, 0.22, 0.14, 0.06, 0.17 * s, 0.2, 0.31); R.fx(1, 0).add(CG.sph, PAL.cyan, 0.1, 0.08, 0.05, 0.17 * s, 0.2, 0.34).fx(0, 0); }
  R.add(CG.box, 0x0a0418, 0.46, 0.1, 0.06, 0, -0.02, 0.35);
  R.fx(1, 0).add(CG.box, 0x5fe0ff, 0.4, 0.045, 0.05, 0, -0.02, 0.37).fx(0, 0);             // boca que brilla
  head.add(rigMesh(R, giantMat));
  const arms = [];
  for (const s of [-1, 1]) {
    const A = joint(body, 0.88 * s, 1.25, 0.12), R = Rig(); R.fx(0, 1);
    R.add(CG.box, ST, 0.36, 0.6, 0.36, 0, -0.32, 0, 0, 0, s * 0.08, 0.3);
    R.add(CG.box, STD, 0.42, 0.62, 0.42, 0, -0.9, 0.04, 0, 0, 0, 0.3);
    R.add(CG.ico, STL, 0.34, 0.3, 0.34, 0, -1.3, 0.06, 0, 0, 0, 0.4);                    // puño
    R.fx(1, 0).add(CG.oct, s > 0 ? PAL.cyan : CRY, 0.07, 0.24, 0.07, 0.12 * s, -0.75, -0.18, -0.6, 0, s * 0.6, 0.5);
    A.add(rigMesh(R, giantMat)); arms.push(A);
  }
  const core = glowSprite(0xffa020, 2.2); core.position.set(0, 0.85, 0.55); body.add(core); core.material.opacity = 0.55;
  const eyeGlow = glowSprite(PAL.cyan, 1.5); eyeGlow.position.set(0, 0.2, 0.42); head.add(eyeGlow); eyeGlow.material.opacity = 0.5;
  Object.assign(g.userData, { root, body, head, legs, arms, core, eyeGlow, walk: 0, raise: 0, raise1: 0, beam: 0, yaw: 0 });
  return g;
}
function animGiant(g, e, dt) {
  const u = g.userData, mv = e.moving ? 1 : 0;
  u.walk += dt * 3.2 * mv;
  const sw = Math.sin(u.walk) * mv;
  u.legs[0].rotation.x = sw * 0.45; u.legs[1].rotation.x = -sw * 0.45;
  u.body.rotation.z = sw * 0.05; u.body.rotation.x = u.beam * 0.25 - u.raise * 0.15; u.body.position.y = 0.92 + Math.abs(Math.cos(u.walk)) * 0.04 * mv;
  u.head.rotation.x = Math.sin(time * 0.9) * 0.04 + u.beam * 0.2;
  // brazos: los dos arriba para el golpe, el derecho para llamar a los rayos
  u.arms[0].rotation.set(-u.raise * 2.6 - sw * 0.35, 0, -0.12 - u.raise * 0.2);
  u.arms[1].rotation.set(-Math.max(u.raise, u.raise1) * 2.6 + sw * 0.35, 0, 0.12 + u.raise1 * 0.4);
  u.core.material.opacity = 0.5 + 0.15 * Math.sin(time * 3) + 0.4 * u.beam;
  u.eyeGlow.material.opacity = 0.45 + 0.5 * Math.max(u.beam, u.raise1);
}
const B = { helioth: buildBoss, gnomeking: buildGnomeKing, giant: buildGiant };
