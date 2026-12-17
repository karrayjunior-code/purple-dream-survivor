// Estela v2: piedra morada con relieve, bordes rotos y venas eléctricas (SVG generado). Prototipo.
function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
let _pid = 0;
// el: caja con position relative/absolute. o.seed, o.rotas: [arriba, derecha, abajo, izquierda] = cuánto se rompe cada borde (0-1)
function piedra(el, o = {}) {
  const build = () => {
    el.querySelectorAll(':scope>.roca,:scope>.venas').forEach(n => n.remove());
    const W = el.offsetWidth, H = el.offsetHeight; if (!W || !H) return;
    const R = rng(o.seed || 1), id = 'p' + (++_pid), rot = o.rotas || [1, .3, .3, .3], m = 10;
    // contorno: puntos por los 4 bordes con mordiscos
    const pts = [], edge = (x0, y0, x1, y1, nx, ny, k) => {
      const L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(3, Math.round(L / 16));
      for (let i = 0; i < n; i++) {
        const t = i / n; let d = R() * 4;
        if (R() < .12 * k) d += 8 + R() * 18 * k; // muesca grande
        pts.push([x0 + (x1 - x0) * t + nx * d, y0 + (y1 - y0) * t + ny * d]);
      }
    };
    edge(m, m + 10 * rot[0], W - m, m, 0, 1, rot[0] * 1.6); edge(W - m, m, W - m, H - m, -1, 0, rot[1]);
    edge(W - m, H - m, m, H - m, 0, -1, rot[2]); edge(m, H - m, m, m + 10 * rot[0], 1, 0, rot[3]);
    const d = 'M' + pts.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L') + 'Z';
    // grietas
    let grietas = '';
    for (let g = 0; g < 3 + R() * 3; g++) {
      let x = m + R() * (W - 2 * m), y = m + R() * (H - 2 * m), s = 'M' + x.toFixed(0) + ' ' + y.toFixed(0), a = R() * 6.28;
      for (let k = 0; k < 4 + R() * 5; k++) { a += (R() - .5) * 1.4; x += Math.cos(a) * 12; y += Math.sin(a) * 12; s += 'L' + x.toFixed(0) + ' ' + y.toFixed(0); }
      grietas += `<path d="${s}"/>`;
    }
    el.insertAdjacentHTML('afterbegin', `<svg class="roca" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" aria-hidden="true"><defs>
      <filter id="${id}f" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency="${o.freq || .03}" numOctaves="5" seed="${o.seed || 1}" result="t"/>
        <feDiffuseLighting in="t" surfaceScale="9" diffuseConstant="1.3" lighting-color="#f0e0ff" result="l"><feDistantLight azimuth="235" elevation="40"/></feDiffuseLighting>
        <feComposite in="l" in2="SourceGraphic" operator="arithmetic" k1="1.7" result="m"/><feComposite in="m" in2="SourceAlpha" operator="in"/></filter>
      <linearGradient id="${id}g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6a2cc8"/><stop offset=".5" stop-color="#34107a"/><stop offset="1" stop-color="#170436"/></linearGradient>
      <clipPath id="${id}c"><path d="${d}"/></clipPath></defs>
      <path d="${d}" transform="translate(6 9)" fill="#0a0118"/>
      <path d="${d}" transform="translate(3 4)" fill="#24083e"/>
      <path d="${d}" fill="url(#${id}g)" filter="url(#${id}f)"/>
      <g clip-path="url(#${id}c)" fill="none">
        <path d="${d}" stroke="#000" stroke-opacity=".55" stroke-width="10" transform="translate(4 6)"/>
        <path d="${d}" stroke="#c48cff" stroke-opacity=".7" stroke-width="2.5"/>
        <g stroke="#0a0118" stroke-width="1.8" stroke-linecap="round">${grietas}</g>
        <g stroke="#b48cff" stroke-opacity=".35" stroke-width="1" transform="translate(1 1)">${grietas}</g>
        <rect width="${W}" height="${H}" fill="url(#${id}s)"/>
      </g>
      <radialGradient id="${id}s" cx=".3" cy=".15" r="1"><stop offset="0" stop-color="#b04aff" stop-opacity=".18"/><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".45"/></radialGradient>
    </svg>`);
    // venas: tronco con ramas, como el Gigante de Piedra
    let ven = '';
    const vena = (x, y, a, len, w) => {
      let s = `M${x.toFixed(0)} ${y.toFixed(0)}`;
      for (let k = 0; k < len; k++) {
        a += (R() - .5) * .9; x += Math.cos(a) * 14; y += Math.sin(a) * 14;
        x = Math.max(m + 6, Math.min(W - m - 6, x)); y = Math.max(m + 6, Math.min(H - m - 6, y));
        s += `L${x.toFixed(0)} ${y.toFixed(0)}`;
        if (w > 1 && R() < .22) vena(x, y, a + (R() < .5 ? -1 : 1) * (.8 + R() * .6), 3 + R() * 4 | 0, w - 1);
      }
      ven += `<path d="${s}" stroke-width="${w}"/>`;
    };
    const nv = o.venas ?? 1;
    for (let i = 0; i < nv; i++) vena(W * (.2 + .6 * R()), m + 12, 1.57 + (R() - .5) * .6, Math.ceil(H / 13), 3);
    if (nv) vena(m + 6, H * (.55 + .3 * R()), (R() - .5) * .5, Math.ceil(W / 22), 2);
    el.insertAdjacentHTML('afterbegin', `<svg class="venas" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" aria-hidden="true"><defs>
      <filter id="${id}b" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="3"/></filter><clipPath id="${id}k"><path d="${d}"/></clipPath></defs>
      <g clip-path="url(#${id}k)" fill="none" stroke-linecap="round" stroke-linejoin="round">
        <g stroke="#1e5bff" filter="url(#${id}b)" transform="scale(1)" style="stroke-width:6">${ven.replace(/stroke-width="\d"/g, '')}</g>
        <g stroke="#3ef0ff">${ven}</g><g stroke="#e8fdff" stroke-width=".8" opacity=".8">${ven.replace(/stroke-width="\d"/g, '')}</g></g></svg>`);
    el.prepend(el.querySelector(':scope>.roca'));
  };
  build(); document.fonts.ready.then(build); setTimeout(build, 1500);
  let t; addEventListener('resize', () => { clearTimeout(t); t = setTimeout(build, 150); });
  return build;
}
