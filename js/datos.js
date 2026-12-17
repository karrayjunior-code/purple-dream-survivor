// Purple Dream Survivor — Base de datos del juego (DB) y equilibrio.
// Script clásico: comparte el ámbito global con los demás archivos de js/ (orden en index.html).

// ---------- Base de datos del juego (ver docs/DISENO.md) ----------
// active: false = definido en el diseño pero todavía no implementado (no aparece en partida).
// Las escuelas de magia agrupan los poderes; las reliquias son las pasivas.
const DB = {
  schools: { sueno: 'Sueño', vacio: 'Vacío', pantano: 'Pantano', fuego: 'Fuego' },
  // Poderes: 7 niveles. 'st' tiene una columna por estadística con su valor en cada nivel (1..7);
  // lo que gana cada nivel se escribe solo a partir de estas tablas (upText). 'n' = cuántos (ojos, lunas, rayos...).
  powers: {
    eye:     { active: true, school: 'sueno',   ic: 'eye',     name: 'Ojo vigilante',       n: 'ojo', desc: 'Un ojo flotante dispara rayos al enemigo más cercano.',
      st: { cd: [0.9, 0.85, 0.8, 0.75, 0.65, 0.55, 0.45], dmg: [8, 11, 11, 14, 17, 17, 22], pierce: [0, 0, 1, 1, 1, 2, 3], n: [1, 1, 1, 2, 2, 3, 3] } },
    moons:   { active: true, school: 'sueno',   ic: 'moons',   name: 'Lunas orbitales',     n: 'luna', desc: 'Lunas que giran a tu alrededor y golpean todo lo que tocan.',
      st: { n: [2, 2, 3, 3, 5, 6, 7], dmg: [5, 7, 8, 9, 13, 16, 20], r: [2.6, 2.6, 2.85, 2.85, 3.4, 3.8, 4.3], spin: [2.8, 2.8, 3, 3, 3.2, 3.4, 3.6], wave: [0, 0, 0, 0, 0, 0, 1] } },
    chess:   { active: true, school: 'sueno',   ic: 'chess',   name: 'Suelo de ajedrez',    desc: 'Aparece un tablero bajo tus pies que daña y ralentiza.',
      st: { cd: [4.9, 4.6, 4.3, 4, 3.6, 3.3, 2.8], r: [5.5, 6, 6.5, 7, 7.5, 8, 9], dmg: [3.5, 4.3, 5.1, 5.8, 6.6, 7.5, 8.9], dur: [2.6, 2.6, 2.6, 2.8, 2.8, 3, 3.2] } },
    bell:    { active: true, school: 'sueno',   ic: 'bell',    name: 'Campana del sueño',   desc: 'Una campana dorada suena sobre ti: la onda daña y aturde 1 s.',
      st: { cd: [5, 4.7, 4.4, 4.1, 3.8, 3.5, 3], r: [4, 4.4, 4.8, 5.2, 5.6, 6, 6.8], dmg: [18, 24, 29, 35, 40, 47, 58], stun: [1, 1, 1.1, 1.2, 1.3, 1.4, 1.6] } },
    portal:  { active: true, school: 'vacio',   ic: 'portal',  name: 'Portal galáctico',    desc: 'Una espiral de estrellas absorbe y tritura enemigos.',
      st: { cd: [6.7, 6.3, 5.9, 5.5, 5, 4.6, 4], r: [3.1, 3.3, 3.5, 3.8, 4, 4.3, 4.6], dmg: [2.7, 3.1, 3.6, 4, 4.5, 5, 5.9], dur: [3.2, 3.2, 3.4, 3.4, 3.6, 3.6, 4] } },
    storm:   { active: true, school: 'vacio',   ic: 'storm',   name: 'Tormenta morada',     n: 'rayo', desc: 'Caen rayos morados sobre enemigos cercanos.',
      st: { cd: [2.1, 1.95, 1.8, 1.65, 1.5, 1.35, 1.15], n: [1, 2, 2, 3, 3, 4, 5], dmg: [17, 20, 23, 26, 30, 33, 38], r: [1.3, 1.3, 1.4, 1.4, 1.5, 1.5, 1.7] } },
    stars:   { active: true, school: 'vacio',   ic: 'stars',   name: 'Lluvia de estrellas', n: 'meteorito', desc: 'Un meteorito cae sobre el grupo más denso de enemigos, estalla y deja un cráter que quema 3 s.',
      st: { cd: [4.2, 4, 3.8, 3.6, 3.4, 3.2, 3], n: [1, 1, 1, 2, 2, 2, 3], r: [2.6, 2.8, 3, 3.2, 3.4, 3.6, 4], dmg: [34, 41, 48, 54, 61, 70, 81], burn: [7, 8, 9, 10, 12, 14, 17] } },
    mirror:  { active: true, school: 'vacio',   ic: 'mirror',  name: 'Espejo roto',         n: 'fragmento', desc: 'Lanzas un abanico de fragmentos de espejo hacia donde caminas.',
      st: { cd: [1.6, 1.5, 1.4, 1.3, 1.2, 1.1, 1], n: [3, 3, 4, 4, 5, 5, 7], dmg: [16, 22, 22, 27, 30, 35, 42], pierce: [0, 0, 1, 1, 1, 2, 2] } },
    shroom:  { active: true, school: 'pantano', ic: 'shroom',  name: 'Champiñón de ácido',  n: 'seta', desc: 'Dejas setas que explotan en ácido verde.',
      st: { cd: [3.5, 3.2, 2.9, 2.7, 2.4, 2.2, 1.9], n: [1, 1, 1, 1, 2, 2, 2], r: [2.8, 3, 3.2, 3.4, 3.6, 3.8, 4.2], dmg: [25, 31, 37, 43, 50, 57, 66] } },
    ivy:     { active: true, school: 'pantano', ic: 'ivy',     name: 'Hiedra de espinas',   desc: 'Al andar dejas un rastro de espinas que daña y frena.',
      st: { every: [0.32, 0.3, 0.3, 0.28, 0.26, 0.24, 0.22], r: [0.9, 1, 1, 1.1, 1.2, 1.3, 1.45], dmg: [3, 4, 5, 6, 7, 8, 10], dur: [2.5, 2.7, 3, 3.2, 3.5, 3.8, 4.2] } },
    moths:   { active: true, school: 'pantano', ic: 'moths',   name: 'Mariposas nocturnas', n: 'mariposa', desc: 'Un enjambre de polillas moradas persigue y muerde.',
      st: { n: [2, 3, 3, 4, 5, 5, 6], dmg: [10, 10, 14, 14, 16, 20, 23], cd: [0.7, 0.7, 0.65, 0.6, 0.55, 0.5, 0.45] } },
    skull:   { active: true, school: 'pantano', ic: 'howl',    name: 'Calavera aullante',   n: 'calavera', desc: 'Una calavera aúlla, atraviesa filas enteras y las empuja.',
      st: { cd: [2.4, 2.2, 2.2, 2, 1.8, 1.7, 1.5], n: [1, 1, 2, 2, 2, 3, 3], dmg: [10, 13, 14, 16, 19, 21, 24], r: [1, 1, 1.1, 1.2, 1.3, 1.4, 1.6] } },
    lava:    { active: true, school: 'fuego',   ic: 'lava',    name: 'Bola de lava',        n: 'bola', desc: 'Una bola de lava rebota entre enemigos y los deja ardiendo.',
      st: { cd: [2.5, 2.3, 2.2, 2, 1.8, 1.7, 1.5], n: [1, 1, 1, 1, 1, 2, 2], bounce: [3, 4, 4, 5, 6, 6, 8], dmg: [19, 22, 27, 30, 35, 40, 48], burn: [5, 5, 6, 8, 9, 11, 14] } },
    lantern: { active: true, school: 'fuego',   ic: 'lantern', name: 'Linterna de almas',   desc: 'Una linterna flotante escupe un cono de fuego hacia el enemigo más cercano.',
      st: { cd: [2.2, 2.1, 2, 1.9, 1.8, 1.6, 1.4], r: [4, 4.4, 4.8, 5.2, 5.6, 6, 6.6], ang: [0.45, 0.45, 0.5, 0.5, 0.55, 0.55, 0.62], dmg: [16, 21, 23, 29, 34, 39, 47] } },
    whip:    { active: true, school: 'fuego',   ic: 'whip',    name: 'Látigo de sombra',    desc: 'Un barrido de sombra gira a tu alrededor, empuja con fuerza a los enemigos pegados y te cura 1 por enemigo golpeado (hasta 5).',
      st: { cd: [3.2, 3, 2.8, 2.6, 2.4, 2.2, 2], r: [3, 3.2, 3.4, 3.6, 3.8, 4, 4.5], dmg: [10, 13, 16, 19, 22, 26, 32], push: [3, 3, 3.5, 3.5, 4, 4, 5] } },
    clock:   { active: true, school: 'fuego',   ic: 'clock',   name: 'Reloj roto',          desc: 'Una burbuja para el tiempo: los enemigos dentro se congelan, el daño que reciben se acumula y les llega ×1,5 al terminar; las balas enemigas van muy lentas dentro.',
      st: { cd: [7, 6.6, 6.2, 5.8, 5.4, 5, 4.5], r: [3, 3.3, 3.6, 3.9, 4.2, 4.5, 5], dur: [2, 2.2, 2.4, 2.6, 2.8, 3, 3.5], dmg: [3, 4.5, 4.5, 6, 7.5, 9, 10.5] } },
  },
  // Reliquias (pasivas). Su efecto en juego.js (areaMul, durMul, nProj, projSpd, armor, regen, luck...).
  // Reliquias (pasivas), 5 niveles (Espejo gemelo 2). bonus: [tipo, valor por nivel]; se suma con las demás fuentes en bonus() (juego.js).
  relics: {
    speed:   { active: true, ic: 'speed',   name: 'Botas de niebla',   max: 5, bonus: ['speed', 0.06],   desc: '+6% velocidad de movimiento.' },
    vit:     { active: true, ic: 'vit',     name: 'Corazón astral',    max: 5, bonus: ['hp', 0.15],      desc: '+15% vida máxima y te cura entero.' },
    magnet:  { active: true, ic: 'magnet',  name: 'Imán de cristales', max: 5, bonus: ['magnet', 0.2],   desc: '+20% radio para recoger cristales.' },
    power:   { active: true, ic: 'power',   name: 'Orbe arcano',       max: 5, bonus: ['dmg', 0.08],     desc: '+8% daño de todos los poderes.' },
    haste:   { active: true, ic: 'haste',   name: 'Reloj de arena',    max: 5, bonus: ['cd', 0.06],      desc: '−6% tiempo de recarga de los hechizos.' },
    lens:    { active: true, ic: 'lens',    name: 'Lupa de cristal',   max: 5, bonus: ['area', 0.08],    desc: '+8% área de los poderes.' },
    twin:    { active: true, ic: 'twin',    name: 'Espejo gemelo',     max: 2, bonus: ['proj', 1],       desc: '+1 proyectil a los poderes que lanzan cosas.' },
    candle:  { active: true, ic: 'candle',  name: 'Vela negra',        max: 5, bonus: ['dur', 0.08],     desc: '+8% duración de tableros, portales, espinas y relojes.' },
    clover:  { active: true, ic: 'clover',  name: 'Trébol podrido',    max: 5, bonus: ['luck', 0.08],    desc: '+8% suerte: más setas curativas, mejores cofres y bolitas dobles.' },
    scale:   { active: true, ic: 'scale',   name: 'Escama de dragón',  max: 5, bonus: ['armor', 1],      desc: '+1 armadura: cada golpe te quita 1 menos.' },
    chalice: { active: true, ic: 'chalice', name: 'Cáliz de sangre',   max: 5, bonus: ['regen', 0.15],   desc: 'Regeneras 0,15 de vida por segundo.' },
    feather: { active: true, ic: 'feather', name: 'Pluma de cuervo',   max: 5, bonus: ['projSpd', 0.1],  desc: '+10% velocidad de proyectiles y mariposas.' },
  },
  // Topes globales de los bonus sumando todas las fuentes (reliquias, árbol, Dones, objetos, personaje). Ver Equilibrio en DISENO.md.
  caps: { dmg: 1.5, cd: 0.5, area: 1, speed: 0.6, proj: 3, armor: 10, dodge: 0.3 },
  // Evoluciones (Fase 3): poder a nivel 7 + su reliquia + abrir un cofre (élite o jefe). Efectos en poderes.js (P.evo[k]).
  evolutions: {
    eye:     { active: true, relic: 'twin',    name: 'Mil Ojos',          desc: 'Seis ojos en anillo con rayos continuos.' },
    moons:   { active: true, relic: 'candle',  name: 'Eclipse Eterno',    desc: 'Lunas que nunca desaparecen y crecen.' },
    chess:   { active: true, relic: 'haste',   name: 'Jaque Mate',        desc: 'Casillas que explotan en cadena.' },
    portal:  { active: true, relic: 'magnet',  name: 'Agujero Negro',     desc: 'Absorbe también bolitas de exp.' },
    storm:   { active: true, relic: 'power',   name: 'Cólera del Cielo',  desc: 'Rayos que saltan entre enemigos.' },
    shroom:  { active: true, relic: 'chalice', name: 'Bosque Podrido',    desc: 'Setas que curan al explotar.' },
    stars:   { active: true, relic: 'lens',    name: 'Supernova',         desc: 'Un meteorito gigante cada 10 s.' },
    lava:    { active: true, relic: 'scale',   name: 'Corazón de Volcán', desc: 'Charcos de lava permanentes.' },
    bell:    { active: true, relic: 'vit',     name: 'Repique del Alba',  desc: 'Doble onda que aturde 2 s; cada enemigo aturdido te cura 0,5.' },
    mirror:  { active: true, relic: 'feather', name: 'Caleidoscopio',     desc: 'Más fragmentos y más fuertes; al golpear se dividen en tres.' },
    ivy:     { active: true, relic: 'speed',   name: 'Zarza Viva',        desc: 'Las espinas atan a los enemigos 1 s y persiguen a los cercanos.' },
    moths:   { active: true, relic: 'clover',  name: 'Plaga Lunar',       desc: 'Cada enemigo que matan suelta una mariposa nueva (hasta 20).' },
    skull:   { active: true, relic: 'candle',  name: 'Coro de Réquiem',   desc: 'Calaveras que giran a tu alrededor aullando y hacen huir a los enemigos.' },
    lantern: { active: true, relic: 'power',   name: 'Faro de Almas',     desc: 'El cono de fuego gira 360º sin parar.' },
    whip:    { active: true, relic: 'haste',   name: 'Danza de Sombras',  desc: 'Doble barrido que hace sangrar sombra y cura hasta 8 por barrido.' },
    clock:   { active: true, relic: 'lens',    name: 'Reloj sin Horas',   desc: 'Zona enorme que congela a los enemigos 1 s cada 3 s.' },
  },
  // Fusiones (Fase 3): dos poderes a nivel 7 en el altar de fusión (aparece al derrotar a Helioth). Ocupan un solo hueco,
  // los dos poderes hacen +50% de daño (fuseMul en hurt) y ganan un efecto combinado (poderes.js, P.fused[k]).
  fusions: {
    moonStorm:  { active: true, a: 'moons',  b: 'storm',   name: 'Lunas Eléctricas',  desc: 'Cada luna lanza rayos a los enemigos cercanos.' },
    eyeFire:    { active: true, a: 'eye',    b: 'lantern', name: 'Mirada Ardiente',   desc: 'Los rayos de los ojos queman; la linterna dispara más a menudo.' },
    voidSwamp:  { active: true, a: 'portal', b: 'shroom',  name: 'Pantano del Vacío', desc: 'Cada portal brota setas en su borde y estalla en ácido al cerrarse.' },
    queenRealm: { active: true, a: 'chess',  b: 'bell',    name: 'Reino de la Reina', desc: 'Tableros más grandes; cada uno hace sonar la campana y aturde.' },
    ashSwarm:   { active: true, a: 'moths',  b: 'lava',    name: 'Enjambre de Ceniza', desc: 'Las mariposas queman al morder; la lava rebota 2 veces más.' },
    brokenSky:  { active: true, a: 'mirror', b: 'stars',   name: 'Cielo Quebrado',    desc: 'Cada meteorito estalla en un anillo de fragmentos de espejo.' },
  },
  // Objetos especiales (Fase 4): salen de cofres de jefe (elige 1 de 3) y del cofre maldito; como mucho 3 a la vez.
  // pool: jefes que lo ofrecen ('comun' = todos). Los de jefes que aún no existen (Reina Blanca, Mago Espejo, Árbol Vivo,
  // Dragón) los ofrecen de momento los jefes actuales. mods: bonus que se suman en bonus() con los topes de DB.caps.
  // Efectos en js/dones.js (hasItem).
  items: {
    heliothTooth:  { active: true, ic: 'tooth',       name: 'Diente de Helioth',         desc: 'Tus proyectiles queman 3 s.', from: 'Helioth', pool: ['helioth'], rarity: 'epico' },
    gnomeCrown:    { active: true, ic: 'gnomehat',    name: 'Corona del Rey Gnomo',      desc: 'Cada 10 gnomos muertos, uno lucha a tu lado.', from: 'Rey Gnomo', pool: ['gnomeking'], rarity: 'epico' },
    stoneHeart:    { active: true, ic: 'stoneheart',  name: 'Corazón de Piedra',         desc: '+50% vida máxima, −10% velocidad.', from: 'Gigante de Piedra', pool: ['giant'], rarity: 'epico', mods: { hp: 0.5, speed: -0.1 } },
    queenPiece:    { active: true, ic: 'queen',       name: 'Pieza de la Reina',         desc: 'El Suelo de ajedrez aparece donde mueren élites y jefes.', from: 'Reina Blanca', pool: ['gnomeking', 'queen'], rarity: 'epico' },
    mageMirror:    { active: true, ic: 'magemirror',  name: 'Espejo del Mago',           desc: 'Copia al azar uno de tus poderes al 50%.', from: 'Mago Espejo', pool: ['giant', 'mirrormage'], rarity: 'legendario' },
    motherRoot:    { active: true, ic: 'root',        name: 'Raíz Madre',                desc: 'Regeneras 1% de vida por segundo sobre hierba o musgo.', from: 'Árbol Vivo', pool: ['livingtree'], rarity: 'epico' },
    dragonScale:   { active: true, ic: 'dragonscale', name: 'Escama del Dragón Antiguo', desc: 'Inmune al fuego; tus poderes de Fuego +30% de daño.', from: 'Dragón', pool: ['dragon'], rarity: 'legendario' },
    moonTear:      { active: true, ic: 'moontear',    name: 'Lágrima de Luna',           desc: '+15% duración y +25% imán.', from: 'Luna Durmiente', pool: ['sleepmoon'], rarity: 'epico', mods: { dur: 0.15, magnet: 0.25 } },
    dreamerEye:    { active: true, ic: 'dreamereye',  name: 'Ojo del Soñador',           desc: '+15% daño y +10% suerte.', from: 'El Soñador', pool: ['dreamer'], rarity: 'legendario', mods: { dmg: 0.15, luck: 0.1 } },
    facelessTome: { active: true, ic: 'tome',        name: 'Libro sin Rostro',          desc: '+20% exp y −8% recarga.', from: 'Bibliotecario sin Cara', pool: ['librarian'], rarity: 'epico', mods: { xp: 0.2, cd: 0.08 } },
    sporeHeart:    { active: true, ic: 'sporeheart',  name: 'Corazón de Espora',         desc: '+12% área y +0,3 vida por segundo.', from: 'Madre Seta', pool: ['mothershroom'], rarity: 'epico', mods: { area: 0.12, regen: 0.3 } },
    crystalScale:  { active: true, ic: 'snakescale',  name: 'Escama de Cristal',         desc: '+2 armadura y +15% velocidad de proyectil.', from: 'Serpiente de Cristal', pool: ['crystalsnake'], rarity: 'epico', mods: { armor: 2, projSpd: 0.15 } },
    goldHourglass: { active: true, ic: 'hourglass',   name: 'Reloj de Arena Dorado',     desc: '−15% tiempo de recarga de todo.', from: 'común', pool: ['comun'], rarity: 'raro', mods: { cd: 0.15 } },
    bottomlessBag: { active: true, ic: 'bag',         name: 'Bolsa sin Fondo',           desc: '+1 hueco de reliquia (7 en total).', from: 'común', pool: ['comun'], rarity: 'legendario' },
    crystalEye:    { active: true, ic: 'crystaleye',  name: 'Ojo de Cristal',            desc: 'Ves cofres malditos y élites en el borde de la pantalla.', from: 'común', pool: ['comun'], rarity: 'raro' },
    dreamcatcher:  { active: true, ic: 'catcher',     name: 'Atrapasueños',              desc: 'Cada 60 s atrae todas las bolitas del mapa.', from: 'común', pool: ['comun'], rarity: 'raro' },
    phoenixFeather:{ active: true, ic: 'phoenix',     name: 'Pluma de Fénix',            desc: 'Al morir, renaces una vez con toda la vida (la pluma se consume).', from: 'común', pool: ['comun'], rarity: 'legendario' },
  },
  // Maldiciones del cofre maldito: una al azar por cofre, se ve flotando al acercarse. dur = segundos (las demás son al instante)
  curses: {
    guard:   { ic: 'skull',      name: 'Guardián',  desc: 'Aparece un élite junto al cofre.' },
    ambush:  { ic: 'hood',       name: 'Emboscada', desc: 'Una oleada de 40 enemigos te rodea.' },
    dark:    { ic: 'newmoon',    name: 'Oscuridad', desc: 'Durante 60 s solo ves un radio pequeño alrededor del mago.', dur: 60 },
    haste:   { ic: 'speed',      name: 'Prisa',     desc: 'Los enemigos van un 30% más rápido durante 90 s.', dur: 90 },
    bleed:   { ic: 'chalice',    name: 'Sangría',   desc: 'Pierdes el 25% de tu vida al abrirlo.' },
    drought: { ic: 'healshroom', name: 'Sequía',    desc: 'Sin setas ni curación durante 2 minutos.', dur: 120 },
  },
  // Dones del Sueño (Fase 4): en los niveles 10, 20, 30… eliges 1 de 3 cartas doradas; no ocupan hueco ni se repiten.
  // Los legendarios solo salen en los niveles 30 y 50; los que han salido en partidas recientes pesan menos (giftSeen). mods: igual que en los objetos. Efectos en js/dones.js (hasGift).
  gifts: {
    thirdEye:     { ic: 'thirdeye',    name: 'Tercer Ojo',         desc: '+1 opción en cada subida de nivel.', rarity: 'epico' },
    dreamTwin:    { ic: 'twin',        name: 'Gemelo Onírico',     desc: 'Un clon tuyo lanza tus poderes al 40% de daño.', rarity: 'legendario', mods: { dmg: 0.4 } },
    fullMoon:     { ic: 'fullmoon',    name: 'Luna Llena',         desc: '+1 proyectil a todos los poderes.', rarity: 'legendario', mods: { proj: 1 } },
    lucidDream:   { ic: 'lucid',       name: 'Sueño Lúcido',       desc: 'Al subir de nivel, una onda quita media vida a los enemigos cercanos y los empuja.', rarity: 'epico' },
    doubleSoul:   { ic: 'soul',        name: 'Alma Doble',         desc: 'Resucitas una vez con la mitad de la vida.', rarity: 'epico' },
    gluttony:     { ic: 'glutton',     name: 'Gula de Cristal',    desc: 'Las bolitas dan +50% de exp, pero las setas curativas curan la mitad.', rarity: 'raro' },
    mistBody:     { ic: 'mist',        name: 'Cuerpo de Niebla',   desc: '15% de probabilidad de esquivar golpes.', rarity: 'raro', mods: { dodge: 0.15 } },
    stoppedClock: { ic: 'frozenclock', name: 'Reloj Parado',       desc: 'Cada 30 s todo se congela 2 s.', rarity: 'epico' },
    thornCrown:   { ic: 'thorns',      name: 'Corona de Espinas',  desc: 'Devuelves el 100% del daño de contacto a quien te toca.', rarity: 'raro' },
    ambition:     { ic: 'ambition',    name: 'Ambición',           desc: 'Los cofres dan 1 objeto más, pero los enemigos tienen +15% de vida.', rarity: 'raro' },
    stormEye:     { ic: 'stormeye',    name: 'Ojo de la Tormenta', desc: 'Cada 50 bolitas recogidas, cae un rayo en cadena.', rarity: 'raro' },
    lavaPact:     { ic: 'lavapact',    name: 'Pacto de Lava',      desc: '+40% de daño, pero no regeneras vida.', rarity: 'epico', mods: { dmg: 0.4 } },
    // mods puede ser una función (bonus que cambian durante la partida); se sigue sumando con los topes de DB.caps
    tide:         { ic: 'tide',        name: 'Marea Morada',       desc: 'Cada 20 s una ola recorre la pantalla y empuja a todos los enemigos.', rarity: 'raro' },
    shadow:       { ic: 'shadow',      name: 'Segunda Sombra',     desc: 'Tu sombra repite el último poder que lanzaste.', rarity: 'legendario' },
    starHunger:   { ic: 'hunger',      name: 'Hambre Estelar',     desc: '+0,1% de daño por enemigo muerto en la partida (máximo +30%).', rarity: 'epico', mods: () => ({ dmg: Math.min(0.3, P.kills * 0.001) }) },
    glassFeet:    { ic: 'glassfeet',   name: 'Pies de Cristal',    desc: '+25% velocidad, −20% vida.', rarity: 'raro', mods: { speed: 0.25, hp: -0.2 } },
    graveyard:    { ic: 'grave',       name: 'Cementerio Andante', desc: 'Los élites que matas reviven como aliados 20 s.', rarity: 'epico' },
    borrowedEyes: { ic: 'eyeally',     name: 'Ojos Prestados',     desc: 'Los ojos flotantes enemigos se vuelven aliados al tocarlos.', rarity: 'raro' },
    fever:        { ic: 'fever',       name: 'Sueño Febril',       desc: '+30% cadencia, pero pierdes 1 de vida por segundo mientras no matas.', rarity: 'epico', mods: { cd: 0.3 } },
    roulette:     { ic: 'roulette',    name: 'Ruleta del Soñador', desc: 'Cada nivel te da una reliquia al azar en vez de elegir.', rarity: 'epico' },
    newMoon:      { ic: 'newmoon',     name: 'Luna Nueva',         desc: 'Cada 60 s llega una noche de 15 s en la que tus poderes hacen ×2 de daño.', rarity: 'legendario', mods: () => (newMoonT > 0 ? { dmg: 1 } : {}) },
    gnomePact:    { ic: 'gnomepact',   name: 'Pacto con el Gnomo', desc: 'Los gnomos dan el doble de exp, pero salen el triple.', rarity: 'raro' },
    mirage:       { ic: 'mirage',      name: 'Espejismo',          desc: 'Al recibir daño dejas un clon que distrae a los enemigos 3 s.', rarity: 'epico' },
    giantHeart:   { ic: 'giantheart',  name: 'Corazón Gigante',    desc: '+100% vida, pero eres el doble de grande.', rarity: 'epico', mods: { hp: 1 } },
    goldRain:     { ic: 'goldrain',    name: 'Lluvia de Oro',      desc: '+50% de bolitas de 25, pero las de 1 desaparecen.', rarity: 'raro' },
    vertigo:      { ic: 'vertigo',     name: 'Vértigo',            desc: 'Tus proyectiles atraviesan +2 enemigos, pero patinas como sobre hielo.', rarity: 'epico' },
    lastBreath:   { ic: 'lastbreath',  name: 'Último Aliento',     desc: 'Por debajo del 20% de vida, +80% de daño y velocidad.', rarity: 'legendario', mods: () => (P.hp < P.maxHp * 0.2 ? { dmg: 0.8, speed: 0.8 } : {}) },
  },
  // Bolitas de experiencia (valor, color, tamaño)
  orbs: [ { v: 1, color: 0x5ff6ff, s: 0.22 }, { v: 5, color: 0xd070ff, s: 0.3 }, { v: 25, color: 0xffc020, s: 0.4, aura: true }, { v: 100, color: 0xff3050, s: 0.56, aura: true } ],
  // Curvas de dificultad (t en minutos). Ver "Equilibrio" en docs/DISENO.md
  curve: {
    hp: t => (1 + 0.12 * Math.min(t, 15) + 0.012 * Math.min(t, 15) ** 2) * Math.pow(1.15, Math.max(0, t - 15)),
    dmg: t => 1 + 0.12 * t,
    speed: t => 1 + Math.min(0.3, 0.02 * t),
    cap: t => t < 5 ? 45 + 21 * t : t < 10 ? 150 + 30 * (t - 5) : Math.min(400, 300 + 20 * (t - 10)),
  },
  slots: { powers: 6, relics: 6 },
  // Números de equilibrio ajustados con el simulador (?sim). En simulación se pueden variar con ?bal={"playerHp":150,...}
  // hoodGap: separación mínima entre disparos de encapuchados de toda la horda (0 = sin límite)
  balance: { playerHp: 120, invuln: 0.85, xpMul: 0.7, xp: [3, 19.2, 0.56],
    // Jefes del escenario 1 (Fase 4): vida (en Normal; ×bossHp de la dificultad), daño por contacto y daño de sus ataques con aviso. Vida = tiempo
    // objetivo (jefe 1: 45-60 s, jefe 2: 60-90 s, final: 90-120 s) × DPS medido con el simulador en ese minuto
    bosses: [
      { type: 'helioth',   hp: 2000,  dmg: 8,  bolt: 4, rain: 10 },
      { type: 'gnomeking', hp: 10000, dmg: 12, slam: 20, fan: 9 },
      { type: 'giant',     hp: 50000, dmg: 14, slam: 24, bolt: 14, beam: 20 } ],
    // Segunda fase de los jefes (al 50% de vida): avisos ×warn (más cortos) y velocidad ×speed
    bossP2: { warn: 0.7, speed: 1.3 },
    // Invocaciones durante el combate: cada every[0] s (every[1] en la segunda fase) n enemigos (+p2) salen de portales a 7-10 m de ti
    // (qué sale de los portales: DB.stages[i].summon)
    bossSummon: { n: [4, 5, 6], p2: 3, every: [14, 9] },
    // Variante rara de los enemigos normales (dorada): probabilidad al aparecer, vida ×hp y Polvo al morir
    rare: { p: 0.004, hp: 3, dust: 6 },
    // Biblioteca: cada 'every' s las casillas negras avisan 'warn' s (laten en rojo) y luego queman: daño al jugador (× curva de daño)
    // y 'eK' de la vida máxima a los enemigos normales que estén encima
    squares: { every: 20, warn: 2.5, dmg: 8, eK: 0.35, size: 3.2 },
    // Pantano: velocidad del jugador dentro de los charcos de ácido (y de los que dejan babosas, esporas y frutos)
    acid: { slow: 0.55 },
    // Abismo: gravedad hacia el centro del mapa (m/s): k por metro de distancia hasta 'max'; cada 'every' s, 'warn' s de aviso
    // y una marea de 'tide' s con la gravedad ×tideK
    gravity: { k: 0.03, max: 2.2, every: 24, warn: 2, tide: 4, tideK: 1.8 },
    hoodBolt: 5, hoodEvery: [4, 6], hoodRange: 12, hoodSpeed: 6, hoodGap: 0,
    // Setas curativas: cada 30-45 s (÷ (1 + suerte)) crece una cerca del jugador; como mucho 3; curan el 20% de la vida máxima
    heal: { every: [30, 45], max: 3, pct: 0.2, grow: 2 },
    // Élites: minutos del diseño (en s); nunca mientras hay un jefe (los que tocan durante un jefe esperan a que muera).
    // hp ×40 sobre un enemigo normal de ese minuto; golpe en área con aviso cada 'every' s
    elite: { at: [150, 240, 390, 480, 690, 780], hp: 40, sc: 1.8, r: 1.6, dmg: 2, speed: 1, every: 4, warn: 0.9, slam: 12, slamR: 3.6 },
    // Cofre normal: sube 1, 3 o 5 cosas (probabilidad de 5 y de 3, que crece con la suerte)
    chest: { p5: 0.06, p3: 0.3 },
    // Cofre maldito: aparece al azar (cada 'every' s desde el minuto 'from', lejos del jugador) si tienes hueco de objeto;
    // da un objeto especial, pero cae sobre ti su maldición (DB.curses, una al azar por cofre). Dura 'life' s en el mapa.
    curse: { from: 120, every: [100, 160], life: 75 },
    // Rareza en los sorteos: peso de raro / épico / legendario (cofres de jefe: los legendarios pesan más en cada jefe)
    rarityW: { raro: 3, epico: 2, legendario: [0.5, 1, 1.6] } },
};
try { const m = location.search.match(/[?&]bal=([^&]+)/); if (m) Object.assign(DB.balance, JSON.parse(decodeURIComponent(m[1]))); } catch (e) { console.warn('bal', e); }
const BAL = DB.balance;
// Dificultades: duración (min), minuto de cada jefe (s), multiplicadores de enemigos (vida, daño, cantidad), vida de los jefes
// y Polvo de Sueño (para la tienda de fases siguientes). Las curvas de DB.curve están hechas para 15 min: con tEq() se
// estiran o encogen a la duración de la dificultad (élites y oleadas también). Normal se desbloquea al ganar Fácil y
// Pesadilla al ganar Normal (localStorage 'pds_unlock').
DB.modes = [
  { name: 'Fácil',     dur: 10, at: [180, 360, 600],  hp: 1.25, dmg: 1.2, cap: 1.1,  dust: 1,   bossHp: [0.45, 0.7, 1.1] },
  { name: 'Normal',    dur: 15, at: [300, 600, 900],  hp: 1.9,  dmg: 1.7,  cap: 1.4,  dust: 1.5, bossHp: [1.5, 5.5, 2] },
  { name: 'Pesadilla', dur: 20, at: [360, 780, 1200], hp: 2.8,  dmg: 2.7,  cap: 1.8,  dust: 2.5, bossHp: [1.6, 10, 9] } ];
let MODE = DB.modes[0];
// Escenarios (Fase 7): mul = multiplicador de vida y daño de los enemigos (y jefes); bosses = vida base, daño por contacto y de
// cada ataque (como BAL.bosses); summon = qué sale de los portales de cada jefe; elites = tipos que pueden ser élite.
// waves de la Biblioteca y su mundo, enemigos, jefes y regla (casillas negras) en js/biblioteca.js. Se abre al vencer al Gigante.
DB.stages = [
  { k: 'dream', name: 'Sueño Morado', ic: 'giant', mul: 1, intro: 'Sobrevive al sueño morado…', waves: WAVES0, bosses: BAL.bosses, summon: ['eye', 'gnome', 'skeleton'], elites: ['goblin', 'eye', 'gnome', 'skeleton'] },
  { k: 'library', name: 'Biblioteca Infinita', ic: 'book', mul: 1.2, q: 'b_giant', need: 'Vence al Gigante de Piedra', intro: 'Entras en la Biblioteca Infinita…', summon: ['pawn', 'book', 'bishop'], elites: ['pawn', 'book', 'knight', 'candle'],
    bosses: [
      { type: 'queen',      hp: 1600,  dmg: 6,  line: 9,  square: 7  },
      { type: 'mirrormage', hp: 10000, dmg: 12, copy: 9, blink: 18 },
      { type: 'librarian',  hp: 50000, dmg: 14, shelf: 22, page: 10, tome: 24 } ] },
  // Pantano Ácido: oleadas, mundo, enemigos, jefes y regla (charcos de ácido que frenan) en js/pantano.js. Se abre al vencer al Bibliotecario.
  { k: 'swamp', name: 'Pantano Ácido', ic: 'toad', mul: 1.3, q: 'b_librarian', need: 'Vence al Bibliotecario sin Cara', intro: 'Te hundes en el Pantano Ácido…', summon: ['sporeling', 'toad', 'flytrap'], elites: ['toad', 'gmoth', 'sporeling', 'slug'],
    bosses: [
      { type: 'mothershroom', hp: 1000,  dmg: 4,  spore: 6, sprout: 7, puff: 3 },
      { type: 'crystalsnake', hp: 9000,  dmg: 12, dash: 14, shard: 9, spike: 14 },
      { type: 'livingtree',   hp: 45000, dmg: 14, root: 18, grasp: 22, fruit: 12 } ] },
  // Abismo Estelar: oleadas, mundo, enemigos, jefes y regla (gravedad hacia el centro) en js/abismo.js. Se abre al vencer al Árbol Vivo.
  { k: 'abyss', name: 'Abismo Estelar', ic: 'sleepmoon', mul: 1.7, ramp: 5, q: 'b_livingtree', need: 'Vence al Árbol Vivo', intro: 'Caes en el Abismo Estelar…', summon: ['sstar', 'vknight', 'manyeye'], elites: ['vknight', 'jelly', 'asteroid', 'manyeye'],
    bosses: [
      { type: 'sleepmoon', hp: 550,   dmg: 3,  star: 2, dust: 3.5, cres: 4, eclipse: 6 },   // suavizada: -30% de daño
      { type: 'dragon',    hp: 9000,  dmg: 12, breath: 14, dive: 18, meteor: 10 },
      { type: 'dreamer',   hp: 45000, dmg: 14, eye: 14, ray: 16, mem: 16, blink: 18 } ] } ];
let STAGE = DB.stages[0];
// Personajes (Fase 5): poder inicial, bonus fijos (mods, se suman en bonus() con los topes de DB.caps), rasgo por nivel
// lv = [tipo, valor por nivel, cada cuántos niveles (opcional)] y misión para desbloquear (q: contador de 'pds_quest', n: meta).
// Bonus propios: xp (exp), crit (golpe ×2), steal (probabilidad de curar 1 por golpe), fire (daño de los poderes de Fuego).
DB.chars = {
  mage:   { name: 'Mago Estelar',      power: 'eye',    mods: {},                          lv: ['dmg', 0.01],   pro: 'Equilibrado',              con: 'Ninguna',                    trait: '+1% daño por nivel' },
  witch:  { cost: 300, name: 'Bruja del Pantano', power: 'shroom', mods: { area: 0.3, hp: -0.2 },     lv: ['dur', 0.01],   pro: '+30% área',                con: '−20% vida',                  trait: '+1% duración por nivel',        q: 'time',   n: 300,   quest: 'Sobrevive 5 min' },
  gnome:  { cost: 500, name: 'Gnomo Errante',     power: 'chess',  mods: { speed: 0.25, hp: -0.15 },   lv: ['luck', 0.01],  pro: '+25% velocidad y más pequeño', con: '−15% vida',              trait: '+1% suerte por nivel',          q: 'gnomes', n: 500,   quest: 'Mata 500 gnomos', small: true },
  knight: { cost: 500, name: 'Caballero Hueco',   power: 'whip',   mods: { armor: 5, speed: -0.15 },  lv: ['armor', 1, 5], pro: '+5 armadura',              con: '−15% velocidad',             trait: '+1 armadura cada 5 niveles',    q: 'b_helioth', n: 1,    quest: 'Derrota a Helioth' },
  astro:  { cost: 600, name: 'Astrónoma',         power: 'stars',  mods: { proj: 1, dmg: -0.4 },     lv: ['cd', 0.01],    pro: '+1 proyectil',             con: '−40% daño',                  trait: '+1% cadencia por nivel',        q: 'evo',    n: 1,     quest: 'Haz tu primera evolución' },
  sun:    { cost: 900, name: 'Hijo del Sol',      power: 'lava',   mods: { dmg: 0.4, hp: 1 },                lv: ['fire', 0.01],  pro: '+40% daño y el doble de vida',                con: 'Solo le curan cofres y Dones', trait: '+1% daño de fuego por nivel', q: 'time',   n: 600,   quest: 'Sobrevive 10 min', noHeal: true },
  moth:   { cost: 700, name: 'Polilla Nocturna',  power: 'moths',  mods: { magnet: 0.3, xp: 0.15, dmg: -0.25 }, lv: ['xp', 0.01], pro: '+30% imán y +15% exp',       con: '−25% daño',                  trait: '+1% exp por nivel',             q: 'orbs',   n: 10000, quest: 'Recoge 10.000 bolitas' },
  hooded: { cost: 1000, name: 'Encapuchado Rojo',  power: 'skull',  mods: { steal: 0.03, hp: -0.3 },   lv: ['crit', 0.01],  pro: '3% robo de vida',          con: '−30% vida máxima',           trait: '+1% crítico por nivel',         q: 'bossesRun', n: 3, quest: 'Derrota 3 jefes en una partida' },
};
for (const k in DB.chars) DB.chars[k].k = k;
// Aspecto alternativo (Fase 8): se abre con maestría 5 (partidas terminadas con ese personaje, muerte o victoria).
// hue = giro del tono de todo el modelo (radianes) en charShader: misma forma, otra paleta.
DB.masteryN = 5;
DB.skins = { mage: { name: 'Mago Esmeralda', hue: -1.2 }, witch: { name: 'Bruja de Ceniza', hue: -2.2 }, gnome: { name: 'Gnomo Amatista', hue: 2.2 }, knight: { name: 'Caballero del Musgo', hue: 2.6 },
  astro: { name: 'Astrónoma Boreal', hue: -1.6 }, sun: { name: 'Hijo de la Luna', hue: 3.1 }, moth: { name: 'Polilla Lunar', hue: 1.5 }, hooded: { name: 'Encapuchado Abisal', hue: 2.3 } };
// ---------- Fase 6: Polvo de Sueño, Árbol de los Sueños y misiones (lógica en js/progreso.js) ----------
// Polvo: bolsita en 1 de cada 'bagEvery' enemigos (valor 'bag') y en todos los élites ('eliteBag'), 'perMin' por minuto,
// 'boss' por jefe y 'bossChest' en su cofre; todo × Polvo de la dificultad × (1 + árbol Polvo + Maldición) × 2 en el sueño sin fin.
DB.dust = { bagEvery: 400, bag: 3, eliteBag: 10, perMin: 15, boss: 30, bossChest: 30 };
// Árbol: 3 ramas que salen del nodo central; cada nodo pide al menos 1 rango del anterior de su rama. per = bonus por rango
// (se suma en bonus() con los topes de DB.caps). Precio = cost × (1 + 0,1 × rangos ya comprados): cada compra encarece el resto un 10%.
// Maldición (curse): opcional, precio fijo y no encarece nada; +10% enemigos y +10% Polvo por rango.
DB.tree = {
  atk: { name: 'Ataque', col: 'fire', nodes: [
    { k: 'dmg',   name: 'Filo Onírico',     ic: 'power',    max: 5, per: { dmg: 0.02 },   cost: 220, txt: '+2% daño' },
    { k: 'cd',    name: 'Pulso Rápido',     ic: 'haste',    max: 4, per: { cd: 0.02 },    cost: 280, txt: '−2% recarga' },
    { k: 'area',  name: 'Sueño Amplio',     ic: 'lens',     max: 4, per: { area: 0.02 },  cost: 300, txt: '+2% área' },
    { k: 'crit',  name: 'Ojo Certero',      ic: 'star',     max: 3, per: { crit: 0.02 },  cost: 380, txt: '+2% crítico (golpe ×2)' },
    { k: 'proj',  name: 'Luna Gemela',      ic: 'twin',     max: 1, per: { proj: 1 },     cost: 1800, txt: '+1 proyectil a todo' } ] },
  def: { name: 'Defensa', col: 'cyan', nodes: [
    { k: 'hp',    name: 'Piel de Niebla',   ic: 'vit',      max: 5, per: { hpAdd: 6 },    cost: 200, txt: '+6 vida máxima' },
    { k: 'armor', name: 'Coraza de Piedra', ic: 'scale',    max: 2, per: { armor: 1 },    cost: 440, txt: '+1 armadura' },
    { k: 'regen', name: 'Savia Lunar',      ic: 'chalice',  max: 3, per: { regen: 0.1 },  cost: 320, txt: '+0,1 vida por segundo' },
    { k: 'speed', name: 'Pasos Ligeros',    ic: 'speed',    max: 3, per: { speed: 0.02 }, cost: 300, txt: '+2% velocidad' },
    { k: 'rev',   name: 'Segundo Sueño',    ic: 'soul',     max: 1, per: { rev: 1 },      cost: 1800, txt: 'Resucitas una vez por partida con el 30% de la vida' } ] },
  luck: { name: 'Fortuna', col: 'gold', nodes: [
    { k: 'xp',    name: 'Mente Despierta',  ic: 'lucid',    max: 5, per: { xp: 0.03 },    cost: 200, txt: '+3% exp' },
    { k: 'magnet',name: 'Imán Lunar',       ic: 'magnet',   max: 4, per: { magnet: 0.1 }, cost: 180,  txt: '+10% radio de recogida' },
    { k: 'luck',  name: 'Trébol Morado',    ic: 'clover',   max: 4, per: { luck: 0.04 },  cost: 320, txt: '+4% suerte' },
    { k: 'dust',  name: 'Bolsa de Polvo',   ic: 'dust',     max: 5, per: { dust: 0.1 },   cost: 280, txt: '+10% Polvo de Sueño' },
    { k: 'fate',  name: 'Hilo del Destino', ic: 'roulette', max: 1, per: { fate: 2 },     cost: 1600, txt: 'En cada partida: 2 veces volver a tirar, 2 descartar y 2 saltar al subir de nivel' } ] },
};
DB.curseNode = { k: 'curse', name: 'Maldición', ic: 'skull', max: 5, per: { capK: 0.1, dust: 0.1 }, cost: 150, txt: '+10% enemigos y +10% Polvo de Sueño' };
// Misiones: q = contador (progreso.js: STAT_SUM se acumulan entre partidas; el resto es el mejor valor en una partida), n = meta,
// dust = premio, un = desbloqueo ('p:' poder, 'r:' reliquia). Los poderes y reliquias con misión no salen en partida hasta cumplirla.
DB.quests = [
  { id: 'kill1',   q: 'kills',       n: 500,   ic: 'skull',       txt: 'Mata 500 enemigos',                   dust: 50 },
  { id: 'kill2',   q: 'kills',       n: 5000,  ic: 'skull',       txt: 'Mata 5.000 enemigos',                 dust: 150 },
  { id: 'kill3',   q: 'kills',       n: 30000, ic: 'skull',       txt: 'Mata 30.000 enemigos',                dust: 400 },
  { id: 'goblin',  q: 'k_goblin',    n: 1000,  ic: 'skull',       txt: 'Mata 1.000 goblins',                  dust: 100, un: 'p:whip' },
  { id: 'skel',    q: 'k_skeleton',  n: 400,   ic: 'skull',       txt: 'Mata 400 esqueletos',                 dust: 100, un: 'p:skull' },
  { id: 'eyes',    q: 'k_eye',       n: 300,   ic: 'eye',         txt: 'Mata 300 ojos flotantes',             dust: 100, un: 'p:bell' },
  { id: 'hoods',   q: 'k_hooded',    n: 150,   ic: 'hood',        txt: 'Mata 150 encapuchados rojos',         dust: 120, un: 'p:mirror' },
  { id: 'gnomes',  q: 'gnomes',      n: 1500,  ic: 'gnome',       txt: 'Mata 1.500 gnomos',                   dust: 150 },
  { id: 'elite1',  q: 'elites',      n: 10,    ic: 'skull',       txt: 'Derrota 10 élites',                   dust: 100, un: 'r:clover' },
  { id: 'elite2',  q: 'elites',      n: 50,    ic: 'skull',       txt: 'Derrota 50 élites',                   dust: 250 },
  { id: 'surv1',   q: 'time',        n: 180,   ic: 'haste',       txt: 'Sobrevive 3 min',                     dust: 30 },
  { id: 'surv2',   q: 'time',        n: 480,   ic: 'haste',       txt: 'Sobrevive 8 min',                     dust: 100, un: 'p:stars' },
  { id: 'orbs',    q: 'orbs',        n: 2000,  ic: 'magnet',      txt: 'Recoge 2.000 bolitas',                dust: 60,  un: 'r:feather' },
  { id: 'lvl1',    q: 'lvl',         n: 25,    ic: 'power',       txt: 'Llega al nivel 25',                   dust: 80,  un: 'p:moths' },
  { id: 'lvl2',    q: 'lvl',         n: 60,    ic: 'power',       txt: 'Llega al nivel 60',                   dust: 250 },
  { id: 'helio',   q: 'b_helioth',   n: 5,     ic: 'sun',         txt: 'Derrota a Helioth 5 veces',           dust: 150, un: 'r:lens' },
  { id: 'gking',   q: 'b_gnomeking', n: 1,     ic: 'crown',       txt: 'Derrota al Rey Gnomo',                dust: 150, un: 'p:ivy' },
  { id: 'giant',   q: 'b_giant',     n: 1,     ic: 'giant',       txt: 'Derrota al Gigante de Piedra',        dust: 200, un: 'p:clock' },
  { id: 'boss15',  q: 'bosses',      n: 15,    ic: 'crown',       txt: 'Derrota 15 jefes',                    dust: 300 },
  { id: 'evo1',    q: 'evo',         n: 3,     ic: 'star',        txt: 'Evoluciona 3 poderes',                dust: 120 },
  { id: 'evo2',    q: 'evo',         n: 15,    ic: 'star',        txt: 'Evoluciona 15 poderes',               dust: 300 },
  { id: 'evoRun',  q: 'evoRun',      n: 2,     ic: 'star',        txt: 'Haz 2 evoluciones en una partida',    dust: 150 },
  { id: 'fuse',    q: 'fuse',        n: 1,     ic: 'altar',       txt: 'Funde dos poderes en el altar',       dust: 200 },
  { id: 'win0',    q: 'win0',        n: 1,     ic: 'star',        txt: 'Gana en Fácil',                       dust: 200 },
  { id: 'win1',    q: 'win1',        n: 1,     ic: 'star',        txt: 'Gana en Normal',                      dust: 500 },
  { id: 'win2',    q: 'win2',        n: 1,     ic: 'star',        txt: 'Gana en Pesadilla',                   dust: 1000 },
  { id: 'chars',   q: 'winChars',    n: 3,     ic: 'star',        txt: 'Gana con 3 personajes distintos',     dust: 400 },
  { id: 'chests',  q: 'chests',      n: 30,    ic: 'chest',       txt: 'Abre 30 cofres',                      dust: 100 },
  { id: 'cursed',  q: 'cursed',      n: 3,     ic: 'cursedchest', txt: 'Coge 3 objetos de cofres malditos',   dust: 100 },
  { id: 'items',   q: 'itemsRun',    n: 3,     ic: 'bag',         txt: 'Consigue 3 objetos especiales en una partida', dust: 150 },
  { id: 'gifts',   q: 'giftsRun',    n: 5,     ic: 'thirdeye',    txt: 'Consigue 5 Dones en una partida',     dust: 150 },
  { id: 'streak',  q: 'streak',      n: 300,   ic: 'star',        txt: 'Haz una racha de 300',                dust: 120 },
  { id: 'endless', q: 'endless',     n: 300,   ic: 'newmoon',     txt: 'Aguanta 5 min en el sueño sin fin',   dust: 400 },
];
let CHAR = DB.chars.mage;
const tEq = () => time / 60 * 15 / MODE.dur;   // minuto equivalente de la partida de 15 min (curvas, élites, oleadas)
// Exp para pasar del nivel l al l+1: 3 + 19,2·l + 0,56·l², con los 4 primeros niveles más baratos (52%, 64%, 76%, 88%)
const xpNeed = l => Math.floor((BAL.xp[0] + l * BAL.xp[1] + l * l * BAL.xp[2]) * Math.min(1, 0.4 + 0.12 * l) * BAL.xpMul);
for (const k in DB.powers) { const d = DB.powers[k]; d.max = Object.values(d.st)[0].length; d.relic = DB.evolutions[k].relic; }
// Qué gana un poder al pasar al nivel 'lv' (se escribe solo a partir de las tablas 'st')
function upText(k, lv) {
  const d = DB.powers[k], a = {}, b = {}, out = [], pct = (x, y) => Math.round((y / x - 1) * 100);
  for (const s in d.st) { a[s] = d.st[s][lv - 2]; b[s] = d.st[s][lv - 1]; }
  if (b.n > a.n) out.push(`+${b.n - a.n} ${d.n}${b.n - a.n > 1 ? 's' : ''}`);
  if (b.dmg > a.dmg) out.push(`+${pct(a.dmg, b.dmg)}% daño`);
  if (b.cd < a.cd) out.push(`−${-pct(a.cd, b.cd)}% recarga`);
  if (b.every < a.every) out.push('más espinas');
  if (b.r > a.r) out.push(`+${pct(a.r, b.r)}% ${k === 'lantern' ? 'alcance' : k === 'skull' ? 'tamaño' : k === 'moons' ? 'órbita' : 'área'}`);
  if (b.ang > a.ang) out.push('cono más ancho');
  if (b.dur > a.dur) out.push(`+${pct(a.dur, b.dur)}% duración`);
  if (b.pierce > a.pierce) out.push(`atraviesa ${b.pierce}`);
  if (b.stun > a.stun) out.push(`aturde ${String(b.stun).replace('.', ',')} s`);
  if (b.bounce > a.bounce) out.push(`${b.bounce} rebotes`);
  if (b.burn > a.burn) out.push(`quema ${b.burn}/s`);
  if (b.push > a.push) out.push('empuja más');
  if (b.wave > a.wave) out.push('onda al golpear');
  if (b.spin > a.spin) out.push('giran más rápido');
  return out.join(' · ');
}
const POWERS = Object.fromEntries(Object.entries(DB.powers).filter(([, d]) => d.active));
const PASSIVES = Object.fromEntries(Object.entries(DB.relics).filter(([, d]) => d.active));
