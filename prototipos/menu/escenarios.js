// Común a los 3 prototipos: fondo, iconos del juego, selector de escenario, sonido de entrada.
PROTO.mundo().then(w => document.querySelectorAll('[data-ico]').forEach(el => el.outerHTML = w.icon(el.dataset.ico)));
PROTO.wire(document);
const ESC = ['Sueño Morado', 'Biblioteca Infinita', 'Pantano Ácido', 'Abismo Estelar'];
let esc = 0;
const setEsc = d => { esc = (esc + d + ESC.length) % ESC.length; const e = document.getElementById('escen'); if (e) e.textContent = ESC[esc]; document.body.dataset.esc = esc; };
document.getElementById('prev')?.addEventListener('click', e => { e.stopPropagation(); setEsc(-1); });
document.getElementById('next')?.addEventListener('click', e => { e.stopPropagation(); setEsc(1); });
document.getElementById('mute')?.addEventListener('click', e => { const m = PROTO.sfx.toggle(); const w = document.getElementById('mundo').contentWindow; e.currentTarget.querySelector('svg.ico').outerHTML = w.icon(m ? 'mute' : 'sound'); });
addEventListener('pointerdown', () => PROTO.sfx.open(), { once: true });
