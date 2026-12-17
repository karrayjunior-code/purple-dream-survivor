// Purple Dream Survivor — Shader de personajes, rigs por código, paleta PAL y modelos procedurales (PROC).
// Script clásico: comparte el ámbito global con los demás archivos de js/ (orden en index.html).

// ---------- Personajes ----------
// Todos comparten el mismo estilo: color por vértice + sombreado plano (proporciones y colores tipo KayKit, look retro).
// Shader común "old dark fantasy": textura moteada ruidosa, borde de luz morado/azul, ojos emisivos y venas brillantes.
const NOISE_GLSL = `
float h3(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
float n3(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(h3(i), h3(i + vec3(1., 0., 0.)), f.x), mix(h3(i + vec3(0., 1., 0.)), h3(i + vec3(1., 1., 0.)), f.x), f.y),
             mix(mix(h3(i + vec3(0., 0., 1.)), h3(i + vec3(1., 0., 1.)), f.x), mix(h3(i + vec3(0., 1., 1.)), h3(i + vec3(1., 1., 1.)), f.x), f.y), f.z); }`;
function charShader(sh, o = {}) {
  const inst = !o.mage;
  sh.vertexShader = sh.vertexShader
    .replace('#include <common>', '#include <common>\nvarying vec3 vRest; varying vec2 vFx; varying float vFl;' + (inst ? '\nattribute vec3 rest; attribute vec2 fx;' : ''))
    .replace('#include <begin_vertex>', '#include <begin_vertex>\n' + (inst ? 'vRest = rest; vFx = fx;' : 'vRest = position * ' + o.scale.toFixed(4) + '; vFx = vec2(0.0);')
      + '\nvFl = 0.0;\n#ifdef USE_INSTANCING_COLOR\nvFl = step(6.5, instanceColor.r + instanceColor.g + instanceColor.b);\n#endif');   // golpe: color de instancia muy alto = parpadeo blanco
  sh.fragmentShader = sh.fragmentShader
    .replace('#include <common>', '#include <common>\nvarying vec3 vRest; varying vec2 vFx; varying float vFl;' + NOISE_GLSL)
    .replace('#include <color_fragment>', `#include <color_fragment>
      ${o.mage ? STAR_GLSL : ''}
      ${o.grain ? 'diffuseColor.rgb *= 0.78 + 0.22 * n3(vRest * 38.0) + 0.18 * n3(vRest * 9.0);' : ''}
      ${o.decor ? '' : `float mot = n3(vRest * 11.0) * 0.55 + n3(vRest * 29.0) * 0.45;
      diffuseColor.rgb *= mix(1.0, 0.4 + 1.1 * mot, 1.0 - vFx.x);`}
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.0, 0.96, 1.0), vFl * 0.8);
      ${o.hue ? `{ const vec3 hk = vec3(0.57735); float ca = cos(${o.hue.toFixed(3)}), sa = sin(${o.hue.toFixed(3)});
        diffuseColor.rgb = max(diffuseColor.rgb * ca + cross(hk, diffuseColor.rgb) * sa + hk * dot(hk, diffuseColor.rgb) * (1.0 - ca), 0.0); }` : ''}`)   // o.hue: aspecto alternativo (giro de tono)
    .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      float rim = pow(1.0 - abs(dot(normal, normalize(vViewPosition))), 2.4);
      totalEmissiveRadiance += RIM_COLOR * rim;
      totalEmissiveRadiance += diffuseColor.rgb * vFx.x * 1.7 + vec3(0.7) * vFl;
      if (vFx.y > 0.0) {
        float vn = n3(vRest * VEIN_SCALE * 5.0) * 0.65 + n3(vRest * VEIN_SCALE * 12.0) * 0.35;
        float vein = 1.0 - smoothstep(0.0, 0.06, abs(vn - 0.5));
        totalEmissiveRadiance += VEIN_COLOR * vein * vFx.y;
        diffuseColor.rgb *= 1.0 - vein * 0.5;
      }`)
    .replace('RIM_COLOR', o.mage ? 'vec3(0.85, 0.9, 1.25) * 2.0' : 'mix(vec3(0.1, 0.3, 1.0), vec3(0.75, 0.15, 1.0), clamp(normal.y * 0.5 + 0.5, 0.0, 1.0)) * ' + (o.rimK || 1.1).toFixed(2))
    .replace('VEIN_COLOR', o.vein || 'vec3(0.35, 0.55, 1.6)').replace(/VEIN_SCALE/g, (o.veinScale || 1).toFixed(2));
}
const STAR_GLSL = `{ vec3 cc = diffuseColor.rgb; float mx = max(max(cc.r, cc.g), cc.b), mn = min(min(cc.r, cc.g), cc.b);
  if (cc.b >= mx && cc.b > cc.r * 1.2 && mx < 0.65 && mx - mn > 0.1) {
    diffuseColor.rgb = vec3(0.07, 0.06, 0.4) * (0.5 + mx * 1.4);
    vec3 c = floor(vRest * 12.0); float h = fract(sin(dot(c, vec3(12.9898, 78.233, 37.719))) * 43758.5453);
    if (h > 0.95) diffuseColor.rgb = h > 0.982 ? vec3(1.6, 1.35, 0.5) : vec3(1.25, 1.25, 1.6);
  } }`;
const charMat = new THREE.MeshPhongMaterial({ vertexColors: true, flatShading: true, shininess: 22, specular: 0x4a2a88 });
charMat.onBeforeCompile = sh => charShader(sh);
const CG = {
  sph: new THREE.SphereGeometry(1, 8, 5), ico: new THREE.IcosahedronGeometry(1, 2),
  cyl: new THREE.CylinderGeometry(1, 1, 1, 6, 1, true), cylT: new THREE.CylinderGeometry(0.75, 1, 1, 8), cone: new THREE.ConeGeometry(1, 1, 6),
  box: new THREE.BoxGeometry(1, 1, 1), oct: new THREE.OctahedronGeometry(1, 0), half: new THREE.SphereGeometry(1, 8, 3, 0, TAU, 0, Math.PI / 2),
};
for (const k in CG) {
  const g = CG[k];
  if (!g.index) { const n = g.attributes.position.count, ix = new Uint16Array(n); for (let i = 0; i < n; i++) ix[i] = i; g.setIndex(new THREE.BufferAttribute(ix, 1)); }
  g.computeBoundingBox();
}
const _v = new THREE.Vector3(), _c = new THREE.Color(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new THREE.Vector3(), _p = new THREE.Vector3();
const mtx = (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => new THREE.Matrix4().compose(_p.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz)), _s.set(sx, sy, sz));
// Mini-rig: pila de transformaciones para montar personajes por piezas
function Rig(base) {
  const parts = [], st = [base || new THREE.Matrix4()]; let fx = [0, 0];
  return {
    parts,
    fx(glow = 0, vein = 0) { fx = [glow, vein]; return this; },
    push(x, y, z, rx, ry, rz, sx, sy, sz) { st.push(st[st.length - 1].clone().multiply(mtx(x, y, z, rx, ry, rz, sx, sy, sz))); return this; },
    pop() { st.pop(); return this; },
    add(geo, color, sx, sy, sz, x, y, z, rx, ry, rz, grad = 0.45) { parts.push({ geo, color, grad, fx, m: st[st.length - 1].clone().multiply(mtx(x, y, z, rx, ry, rz, sx, sy, sz)) }); return this; },
  };
}
// Une piezas en una sola geometría con color por vértice (degradado vertical, como la textura de KayKit)
function mergeParts(parts) {
  let nv = 0, ni = 0;
  for (const p of parts) { nv += p.geo.attributes.position.count; ni += p.geo.index.count; }
  const pos = new Float32Array(nv * 3), col = new Float32Array(nv * 3), fx = new Float32Array(nv * 2), idx = new (nv > 65535 ? Uint32Array : Uint16Array)(ni);
  let vo = 0, io = 0;
  for (const p of parts) {
    for (let i = 0; i < p.geo.attributes.position.count; i++) { fx[(vo + i) * 2] = p.fx[0]; fx[(vo + i) * 2 + 1] = p.fx[1]; }
    const a = p.geo.attributes.position, ca = p.geo.attributes.color, bb = p.geo.boundingBox, h = bb.max.y - bb.min.y || 1; _c.set(p.color);
    for (let i = 0; i < a.count; i++) {
      _v.fromBufferAttribute(a, i); const k = (1 - p.grad * 0.6 + p.grad * (_v.y - bb.min.y) / h) * (ca ? ca.getX(i) : 1);   // color de la pieza: sombreado propio (p. ej. cavidades)
      _v.applyMatrix4(p.m); const o = (vo + i) * 3;
      pos[o] = _v.x; pos[o + 1] = _v.y; pos[o + 2] = _v.z; col[o] = _c.r * k; col[o + 1] = _c.g * k; col[o + 2] = _c.b * k;
    }
    const ix = p.geo.index.array; for (let i = 0; i < ix.length; i++) idx[io + i] = ix[i] + vo;
    vo += a.count; io += ix.length;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setIndex(new THREE.BufferAttribute(idx, 1));
  g.setAttribute('fx', new THREE.BufferAttribute(fx, 2)); g.setAttribute('rest', g.attributes.position);
  return g;
}
// Parámetros de pose para andar / recibir golpe / morir (t de 0 a 1)
function poseOf(anim, t) {
  const o = { leg: 0, arm: 0, up: 0, bob: 0, lean: 0, fall: 0, sq: 1, head: 0, p: t * TAU };
  if (anim === 'walk') { o.leg = Math.sin(o.p) * 0.75; o.arm = -Math.sin(o.p) * 0.7; o.bob = Math.abs(Math.cos(o.p)) * 0.07; o.lean = 0.12; o.head = Math.sin(o.p * 2) * 0.05; }
  else if (anim === 'hit') { const k = Math.sin(t * Math.PI); o.lean = -0.5 * k; o.sq = 1 - 0.14 * k; o.up = 1.1 * k; o.head = -0.35 * k; }
  else { const k = Math.min(1, t * 1.25); o.fall = 1 - (1 - k) * (1 - k); o.up = 1.5 * o.fall; o.leg = 0.35 * o.fall; o.sq = 1 - 0.12 * o.fall; o.head = -0.45 * o.fall; }
  return o;
}
// Paleta del juego (ver "Guía visual" en CLAUDE.md)
const PAL = { deep: 0x1a0638, purple: 0x7a1cff, violet: 0xb04aff, elec: 0x1e5bff, cyan: 0x3ef0ff, acid: 0x8cff1a, blood: 0xb0001e, fire: 0xff5a00, gold: 0xffb300 };
const PROC = {
  goblin(R, anim, t) {
    const o = poseOf(anim, t), SK = 0x2f9a0c, BELLY = 0x58d012, CL = 0x4a1288, DK = PAL.deep;
    R.push(0, o.bob, 0, o.lean - o.fall * 1.45);
    for (const s of [-1, 1]) { R.push(0.13 * s, 0.36, 0, o.leg * s); R.add(CG.cyl, SK, 0.085, 0.3, 0.085, 0, -0.15, 0); R.add(CG.box, DK, 0.16, 0.1, 0.25, 0, -0.32, 0.04, 0, 0, 0, 0.2); R.pop(); }
    R.push(0, 0.34, 0, 0, 0, 0, 1, o.sq, 1);
    R.add(CG.sph, BELLY, 0.27, 0.26, 0.23, 0, 0.2, 0);
    R.add(CG.cylT, CL, 0.26, 0.14, 0.23, 0, 0.07, 0, 0, 0, 0, 0.25);
    for (const s of [-1, 1]) { R.push(0.26 * s, 0.36, 0, o.arm * s - o.up, 0, s * (0.3 + o.up * 0.5)); R.add(CG.cyl, SK, 0.07, 0.3, 0.07, 0, -0.15, 0); R.add(CG.sph, SK, 0.1, 0.1, 0.1, 0, -0.32, 0); R.pop(); }
    R.push(0, 0.5, 0.03, o.head);
    R.add(CG.sph, SK, 0.37, 0.32, 0.33, 0, 0.22, 0);
    for (const s of [-1, 1]) {
      R.add(CG.cone, SK, 0.1, 0.45, 0.06, 0.42 * s, 0.3, -0.02, 0, 0, -s * 1.2);
      R.fx(1).add(CG.sph, 0xffd000, 0.1, 0.11, 0.06, 0.14 * s, 0.27, 0.28, 0, 0, 0, 0.1);
      R.fx(0).add(CG.sph, 0x0a0006, 0.025, 0.07, 0.03, 0.14 * s, 0.27, 0.33, 0, 0, 0, 0);
      R.add(CG.box, 0x0f3a02, 0.16, 0.05, 0.05, 0.14 * s, 0.38, 0.28, 0, 0, s * 0.45, 0);
    }
    R.add(CG.cone, 0x1f6a06, 0.07, 0.18, 0.07, 0, 0.18, 0.36, Math.PI / 2, 0, 0, 0.2);
    R.add(CG.box, 0x1a0010, 0.22, 0.05, 0.04, 0, 0.07, 0.3, 0, 0, 0, 0);
    R.add(CG.cone, 0xd8e8ff, 0.035, 0.07, 0.035, 0.07, 0.11, 0.32, 0, 0, 0, 0); R.add(CG.cone, 0xd8e8ff, 0.035, 0.07, 0.035, -0.07, 0.11, 0.32, 0, 0, 0, 0);
    R.pop(); R.pop(); R.pop();
  },
  gnome(R, anim, t) {
    const o = poseOf(anim, t), SK = 0x9a5aff, BODY = PAL.elec, BOOT = 0x2a0650, HAT = PAL.blood, BEARD = 0xc8f4ff;
    R.push(0, o.bob, 0, o.lean - o.fall * 1.45);
    for (const s of [-1, 1]) { R.push(0.12 * s, 0.26, 0, o.leg * s); R.add(CG.cyl, 0x10206a, 0.085, 0.2, 0.085, 0, -0.1, 0); R.add(CG.box, BOOT, 0.16, 0.1, 0.26, 0, -0.22, 0.04, 0, 0, 0, 0.2); R.pop(); }
    R.push(0, 0.24, 0, 0, 0, 0, 1, o.sq, 1);
    R.add(CG.sph, BODY, 0.3, 0.29, 0.27, 0, 0.2, 0);
    R.add(CG.cylT, PAL.deep, 0.29, 0.06, 0.27, 0, 0.12, 0, 0, 0, 0, 0.1);
    R.fx(0.6).add(CG.box, PAL.gold, 0.08, 0.06, 0.03, 0, 0.12, 0.27, 0, 0, 0, 0).fx(0);
    for (const s of [-1, 1]) { R.push(0.27 * s, 0.32, 0, o.arm * s - o.up, 0, s * (0.3 + o.up * 0.5)); R.add(CG.cyl, BODY, 0.065, 0.26, 0.065, 0, -0.13, 0); R.add(CG.sph, SK, 0.085, 0.085, 0.085, 0, -0.28, 0); R.pop(); }
    R.push(0, 0.45, 0.02, o.head);
    R.add(CG.sph, SK, 0.3, 0.28, 0.28, 0, 0.2, 0);
    R.add(CG.cone, BEARD, 0.27, 0.42, 0.17, 0, -0.02, 0.17, Math.PI - 0.15, 0, 0, 0.3);
    R.add(CG.sph, BEARD, 0.2, 0.12, 0.1, 0, 0.12, 0.25, 0, 0, 0, 0.2);
    R.add(CG.sph, 0xff1a7a, 0.12, 0.11, 0.12, 0, 0.18, 0.3, 0, 0, 0, 0.25);
    for (const s of [-1, 1]) { R.fx(1).add(CG.sph, PAL.acid, 0.07, 0.08, 0.04, 0.11 * s, 0.28, 0.25, 0, 0, 0, 0.1); R.fx(0).add(CG.sph, 0x0a0006, 0.03, 0.045, 0.03, 0.11 * s, 0.28, 0.28, 0, 0, 0, 0); }
    R.add(CG.cylT, HAT, 0.31, 0.08, 0.31, 0, 0.36, -0.02, -0.12, 0, 0, 0.2);
    R.push(0, 0.38, -0.03, -0.18);
    R.add(CG.cone, HAT, 0.28, 0.6, 0.28, 0, 0.3, 0);
    R.add(CG.cone, HAT, 0.14, 0.4, 0.14, 0, 0.66, -0.12, -0.55, 0, 0);
    R.pop(); R.pop(); R.pop(); R.pop();
  },
  eye(R, anim, t) {
    const o = poseOf(anim, t), FL = 0x8a1ad0, WING = 0x2a0650;
    let y = 1.6, flap = Math.sin(o.p * 2) * 0.6, sway = Math.sin(o.p) * 0.35, lid = 0;
    if (anim === 'walk') y += Math.sin(o.p) * 0.12;
    if (anim === 'hit') { lid = Math.sin(t * Math.PI); flap = 0.9 * lid; }
    if (anim === 'die') { y = 1.6 - 1.2 * o.fall; lid = o.fall; flap = -0.8 * o.fall; sway = 0.6 * o.fall; }
    R.push(0, y, 0, o.lean * 0.6 - o.fall * 1.2, 0, 0, 1, o.sq, 1);
    R.fx(0, 1).add(CG.sph, FL, 0.5, 0.46, 0.48, 0, 0, 0, 0, 0, 0, 0.6);
    R.fx(0.25, 0).add(CG.sph, 0xf0d0ff, 0.37, 0.32, 0.2, 0, 0, 0.35, 0, 0, 0, 0.2);
    R.fx(1).add(CG.sph, PAL.fire, 0.18, 0.18, 0.07, 0, 0, 0.52, 0, 0, 0, 0.3);
    R.fx(0).add(CG.sph, 0x0a0006, 0.08, 0.08, 0.04, 0, 0, 0.58, 0, 0, 0, 0);
    R.fx(0, 1).add(CG.half, FL, 0.4, 0.2 + lid * 0.2, 0.3, 0, 0.12 - lid * 0.1, 0.3, 0.5 - lid * 0.4, 0, 0, 0.3).fx(0);
    for (const s of [-1, 1]) { R.push(0.42 * s, 0.1, -0.05, 0, 0, s * (0.35 + flap)); R.add(CG.box, WING, 0.55, 0.035, 0.3, s * 0.3, 0, 0, 0, 0, 0, 0.2); R.add(CG.cone, WING, 0.08, 0.28, 0.06, s * 0.62, -0.08, 0, 0, 0, Math.PI, 0.2); R.pop(); }
    for (let i = 0; i < 3; i++) {
      const a = (i - 1) * 0.28, sw = Math.sin(o.p + i * 2.1) * 0.35 + sway * 0.4;
      R.push(a * 0.9, -0.38, -0.05 + Math.abs(a) * 0.2, sw, 0, a);
      R.add(CG.cyl, PAL.blood, 0.06, 0.3, 0.06, 0, -0.14, 0); R.push(0, -0.28, 0, sw * 0.8); R.add(CG.cyl, 0x70083a, 0.045, 0.26, 0.045, 0, -0.12, 0); R.pop();
      R.pop();
    }
    R.pop();
  },
};
