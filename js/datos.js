// Purple Dream Survivor — Base de datos del juego (DB) y equilibrio.
// Script clásico: comparte el ámbito global con los demás archivos de js/ (orden en index.html).

// ---------- Base de datos del juego (ver docs/DISENO.md) ----------
// active: false = definido en el diseño pero todavía no implementado (no aparece en partida).
// Las escuelas de magia agrupan los poderes; las reliquias son las pasivas.
const DB = {
  schools: { sueno: 'Sueño', vacio: 'Vacío', pantano: 'Pantano', fuego: 'Fuego' },
  powers: {
    eye:     { active: true,  school: 'sueno',   ic: 'eye',    name: 'Ojo vigilante',       max: 6, desc: 'Un ojo flotante dispara rayos al enemigo más cercano.', up: 'Dispara más rápido, más daño y atraviesa enemigos.', relic: 'twin' },
    moons:   { active: true,  school: 'sueno',   ic: 'moons',  name: 'Lunas orbitales',     max: 5, desc: 'Lunas que giran a tu alrededor y golpean todo lo que tocan.', up: '+1 luna y más daño.', relic: 'candle' },
    chess:   { active: true,  school: 'sueno',   ic: 'chess',  name: 'Suelo de ajedrez',    max: 5, desc: 'Aparece un tablero bajo tus pies que daña y ralentiza.', up: 'Tablero más grande y más frecuente.', relic: 'haste' },
    bell:    { active: false, school: 'sueno',                 name: 'Campana del sueño',   max: 7, desc: 'Onda circular que aturde 1 s.' },
    portal:  { active: true,  school: 'vacio',   ic: 'portal', name: 'Portal galáctico',    max: 5, desc: 'Una espiral de estrellas absorbe y tritura enemigos.', up: 'Portal más grande y más fuerte.', relic: 'magnet' },
    storm:   { active: true,  school: 'vacio',   ic: 'storm',  name: 'Tormenta morada',     max: 5, desc: 'Caen rayos morados sobre enemigos cercanos.', up: 'Más rayos y más daño.', relic: 'power' },
    stars:   { active: false, school: 'vacio',                 name: 'Lluvia de estrellas', max: 7, desc: 'Meteoritos que caen en zonas al azar.', relic: 'lens' },
    mirror:  { active: false, school: 'vacio',                 name: 'Espejo roto',         max: 7, desc: 'Abanico de fragmentos hacia donde caminas.' },
    shroom:  { active: true,  school: 'pantano', ic: 'shroom', name: 'Champiñón de ácido',  max: 5, desc: 'Dejas setas que explotan en ácido verde.', up: 'Explosión más grande y más daño.', relic: 'chalice' },
    ivy:     { active: false, school: 'pantano',               name: 'Hiedra de espinas',   max: 7, desc: 'Deja un rastro de espinas al andar.' },
    moths:   { active: false, school: 'pantano',               name: 'Mariposas nocturnas', max: 7, desc: 'Enjambre que persigue y muerde.' },
    skull:   { active: false, school: 'pantano',               name: 'Calavera aullante',   max: 7, desc: 'Calavera que atraviesa filas y empuja.' },
    lava:    { active: false, school: 'fuego',                 name: 'Bola de lava',        max: 7, desc: 'Bola que rebota entre enemigos y quema.', relic: 'scale' },
    lantern: { active: false, school: 'fuego',                 name: 'Linterna de almas',   max: 7, desc: 'Cono de fuego delante del mago.' },
    whip:    { active: false, school: 'fuego',                 name: 'Látigo de sombra',    max: 7, desc: 'Barrido rápido a ambos lados.' },
    clock:   { active: false, school: 'fuego',                 name: 'Reloj roto',          max: 7, desc: 'Zona que ralentiza el tiempo a los enemigos.' },
  },
  relics: {
    speed:   { active: true,  ic: 'speed',  name: 'Botas de niebla',   max: 5, desc: '+8% velocidad de movimiento.' },
    vit:     { active: true,  ic: 'vit',    name: 'Corazón astral',    max: 5, desc: '+20 vida máxima y te cura entero.' },
    magnet:  { active: true,  ic: 'magnet', name: 'Imán de cristales', max: 5, desc: '+40% radio para recoger cristales.' },
    power:   { active: true,  ic: 'power',  name: 'Orbe arcano',       max: 5, desc: '+12% daño de todos los poderes.' },
    haste:   { active: true,  ic: 'haste',  name: 'Reloj de arena',    max: 5, desc: 'Los hechizos se lanzan un 8% más rápido.' },
    lens:    { active: false, name: 'Lupa de cristal',   max: 5, desc: '+área de los poderes.' },
    twin:    { active: false, name: 'Espejo gemelo',     max: 5, desc: '+1 proyectil.' },
    candle:  { active: false, name: 'Vela negra',        max: 5, desc: '+duración de los poderes.' },
    clover:  { active: false, name: 'Trébol podrido',    max: 5, desc: '+suerte.' },
    scale:   { active: false, name: 'Escama de dragón',  max: 5, desc: '+armadura.' },
    chalice: { active: false, name: 'Cáliz de sangre',   max: 5, desc: 'Regeneración de vida.' },
    feather: { active: false, name: 'Pluma de cuervo',   max: 5, desc: '+velocidad de proyectil.' },
  },
  // Objetos especiales: solo salen de cofres de jefe (Fase 4). Rareza: raro, épico, legendario.
  items: {
    heliothTooth:  { active: false, name: 'Diente de Helioth',          desc: 'Tus proyectiles queman 3 s.', from: 'Helioth', rarity: 'epico' },
    gnomeCrown:    { active: false, name: 'Corona del Rey Gnomo',       desc: 'Cada 10 gnomos muertos, uno lucha a tu lado.', from: 'Rey Gnomo', rarity: 'epico' },
    stoneHeart:    { active: false, name: 'Corazón de Piedra',          desc: '+50% vida máxima, −10% velocidad.', from: 'Gigante de Piedra', rarity: 'epico' },
    queenPiece:    { active: false, name: 'Pieza de la Reina',          desc: 'El Suelo de ajedrez aparece donde mueren élites.', from: 'Reina Blanca', rarity: 'epico' },
    mageMirror:    { active: false, name: 'Espejo del Mago',            desc: 'Copia al azar uno de tus poderes al 50%.', from: 'Mago Espejo', rarity: 'legendario' },
    motherRoot:    { active: false, name: 'Raíz Madre',                 desc: 'Regeneras 1% de vida por segundo sobre hierba.', from: 'Árbol Vivo', rarity: 'epico' },
    dragonScale:   { active: false, name: 'Escama del Dragón Antiguo',  desc: 'Inmune al fuego; tus poderes de Fuego +30%.', from: 'Dragón', rarity: 'legendario' },
    goldHourglass: { active: false, name: 'Reloj de Arena Dorado',      desc: '−15% tiempo de recarga de todo.', from: 'común', rarity: 'raro' },
    bottomlessBag: { active: false, name: 'Bolsa sin Fondo',            desc: '+1 hueco de reliquia (7 en total).', from: 'común', rarity: 'legendario' },
    crystalEye:    { active: false, name: 'Ojo de Cristal',             desc: 'Ves cofres malditos y élites en el borde de la pantalla.', from: 'común', rarity: 'raro' },
    dreamcatcher:  { active: false, name: 'Atrapasueños',               desc: 'Cada 60 s atrae todas las bolitas del mapa.', from: 'común', rarity: 'raro' },
    phoenixFeather:{ active: false, name: 'Pluma de Fénix',             desc: 'Al morir, renaces una vez con toda la vida.', from: 'común', rarity: 'legendario' },
  },
  // Bolitas de experiencia (valor, color, tamaño)
  orbs: [ { v: 1, color: 0x5ff6ff, s: 0.22 }, { v: 5, color: 0xd070ff, s: 0.3 }, { v: 25, color: 0xffc020, s: 0.4, aura: true }, { v: 100, color: 0xff3050, s: 0.56, aura: true } ],
  // Curvas de dificultad (t en minutos). Ver "Equilibrio" en docs/DISENO.md
  curve: {
    hp: t => (1 + 0.12 * Math.min(t, 15) + 0.012 * Math.min(t, 15) ** 2) * Math.pow(1.15, Math.max(0, t - 15)),
    dmg: t => 1 + 0.06 * t,
    speed: t => 1 + Math.min(0.3, 0.02 * t),
    cap: t => t < 5 ? 30 + 24 * t : t < 10 ? 150 + 30 * (t - 5) : Math.min(400, 300 + 20 * (t - 10)),
  },
  slots: { powers: 6, relics: 6 },
  // Números de equilibrio ajustados con el simulador (?sim). En simulación se pueden variar con ?bal={"playerHp":150,...}
  // hoodGap: separación mínima entre disparos de encapuchados de toda la horda (0 = sin límite)
  balance: { playerHp: 100, invuln: 0.85, xpMul: 1, xp: [10, 11, 0.08], bossHp: 930, bossAt: 150, bossDmg: 10, bossBolt: 6,
    hoodBolt: 5, hoodEvery: [4, 6], hoodRange: 12, hoodSpeed: 6, hoodGap: 0, healChance: 0.012, healAmount: 25 },
};
try { const m = location.search.match(/[?&]bal=([^&]+)/); if (m) Object.assign(DB.balance, JSON.parse(decodeURIComponent(m[1]))); } catch (e) { console.warn('bal', e); }
const BAL = DB.balance;
const POWERS = Object.fromEntries(Object.entries(DB.powers).filter(([, d]) => d.active));
const PASSIVES = Object.fromEntries(Object.entries(DB.relics).filter(([, d]) => d.active));
