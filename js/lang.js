// Purple Dream Survivor — Idiomas (Fase 9): español (base) e inglés.
// Va antes que todo (index.html). El juego escribe siempre en español; con LANG = 'en' un MutationObserver traduce cada texto
// que entra en la página (y los atributos title / aria-label) con el diccionario EN. Texto nuevo: añade aquí su traducción.
// Claves con * = patrón: cada * captura un trozo, que se traduce a su vez (números, nombres…). Si no hay nada, se prueba
// por partes separadas por ', ' (textos de nivel, misiones…); lo que no esté en el diccionario se queda en español.
let LANG = 'es';
try { LANG = localStorage.getItem('pds_lang') || ''; } catch (e) {}
if (LANG !== 'es' && LANG !== 'en') LANG = /^es\b/i.test(navigator.language || '') ? 'es' : 'en';
function setLang(l) { try { localStorage.setItem('pds_lang', l); } catch (e) {} location.reload(); }
document.documentElement.lang = LANG;

const EN = {
  // ---------- Menús e interfaz ----------
  'un sueño del que': 'a dream you', 'no se despierta': 'never wake from', 'Muévete con WASD, flechas o arrastrando el dedo': 'Move with WASD, arrows or by dragging your finger',
  'Jugar': 'Play', 'Árbol de los Sueños': 'Tree of Dreams', 'Misiones': 'Quests', 'Duelo (prueba)': 'Duel (test)', 'Créditos': 'Credits', 'Volver': 'Back',
  'Elegir': 'Choose', 'Comprar': 'Buy', '¡Subes de nivel!': 'Level up!', 'Elige una mejora': 'Choose an upgrade', 'Pausa': 'Pause', 'Seguir': 'Continue', 'Grimorio': 'Grimoire',
  'Inicio': 'Home', 'Cofre': 'Chest', 'Toca para saltar': 'Tap to skip', 'Don del Sueño': 'Dream Gift', 'Elige un don': 'Choose a gift', 'Altar de fusión': 'Fusion altar',
  'Funde dos poderes a nivel 7: ocupan un hueco y hacen +50% de daño': 'Fuse two level 7 powers: they take one slot and deal +50% damage', 'Salir': 'Exit',
  'Cargando…': 'Loading…', 'Error al cargar': 'Loading error', 'Reiniciar': 'Reset', '¡Has vencido al sueño!': 'You conquered the dream!', 'Seguir sin fin': 'Endless dream',
  'Volver a empezar': 'Start over', 'Menú': 'Menu', 'Has despertado…': 'You woke up…', 'Otra vez': 'Again', 'Silenciar': 'Mute', 'Activar sonido': 'Sound on',
  'Revivir (anuncio)': 'Revive (ad)', 'Duplicar Polvo (anuncio)': 'Double Dust (ad)', 'Idioma: Español': 'Language: English', 'Segunda oportunidad': 'Second chance',
  'Volver a tirar': 'Reroll', 'Descartar': 'Banish', 'Saltar': 'Skip', 'Toca la carta que quieres descartar': 'Tap the card you want to banish', 'NUEVO': 'NEW',
  'Seta de sueño': 'Dream mushroom', 'Curación': 'Healing', 'Recupera el 30% de la vida.': 'Restores 30% of your health.', 'Recuperas el 30% de la vida.': 'You restore 30% of your health.',
  'Poderes': 'Powers', 'Reliquias': 'Relics', 'Objetos especiales': 'Special items', 'Dones del Sueño': 'Dream Gifts', 'Tu build': 'Your build',
  'Tiempo': 'Time', 'Nivel': 'Level', 'Enemigos': 'Enemies', 'Vida': 'Health', 'Jefes': 'Bosses', 'Cofres': 'Chests', 'Evoluciones': 'Evolutions', 'Fusiones': 'Fusions',
  'Mejor sueño': 'Best dream', 'Polvo de Sueño': 'Dream Dust', 'Polvo': 'Dust', '¡Nuevo récord!': 'New record!', 'Elige tu pesadilla': 'Choose your nightmare',
  'No se pudieron cargar los créditos.': 'Could not load the credits.', 'Auto': 'Auto', 'Alta': 'High', 'Media': 'Medium', 'Baja': 'Low', 'Sí': 'Yes',
  'Poder inicial': 'Starting power', 'Ventaja': 'Advantage', 'Desventaja': 'Drawback', 'Rasgo': 'Trait', 'Bloqueado': 'Locked', 'Normal': 'Normal',
  'Completo': 'Complete', 'Opcional': 'Optional', '¿Seguro? Toca otra vez': 'Sure? Tap again', 'Cumplida': 'Done', 'Rangos comprados': 'Ranks bought', 'gastado': 'spent', 'de Polvo.': 'Dust.',
  'Cada compra encarece el resto un 10%. Toca un nodo para verlo; los de fuera piden el de dentro.': 'Each purchase makes the rest 10% more expensive. Tap a node to see it; outer nodes need the inner one.',
  'Ahora': 'Now', 'Ya fundida': 'Already fused', 'Lista para fundir': 'Ready to fuse', 'Fusión': 'Fusion', 'Renunciar': 'Give up', 'Cofre del sueño': 'Dream chest',
  'Receta por descubrir': 'Recipe to discover', 'Elige un objeto especial': 'Choose a special item', 'Cofre maldito': 'Cursed chest', 'Raro': 'Rare', 'Épico': 'Epic', 'Legendario': 'Legendary', 'Común': 'Common',
  'Evolución: poder a nivel 7 + su reliquia + abrir un cofre. Fusión: dos poderes a nivel 7 en el altar que aparece al derrotar a Helioth.': 'Evolution: power at level 7 + its relic + opening a chest. Fusion: two level 7 powers at the altar that appears after defeating Helioth.',
  'Racha': 'Streak', 'Total': 'Total', 'Ocupa un solo hueco y ambos hacen +50% de daño.': 'Takes a single slot and both deal +50% damage.',
  // ---------- Avisos ----------
  '¡Un élite despierta!': 'An elite awakens!', 'Ha surgido un altar de fusión…': 'A fusion altar has appeared…', 'Atrapasueños': 'Dreamcatcher', 'Luna Nueva: daño ×2': 'New Moon: damage ×2',
  'Sueño sin fin: cada minuto, más fuertes': 'Endless dream: stronger every minute', '¡Marea gravitatoria! El centro del Abismo te arrastra': 'Gravity tide! The heart of the Abyss pulls you in',
  'El Soñador abre el tercer ojo': 'The Dreamer opens the third eye', '¡Las casillas negras van a arder! Pisa las blancas': 'The black squares will burn! Stand on the white ones',
  'El ácido te frena: rodea los charcos': 'Acid slows you down: go around the puddles', 'El sueño ha terminado': 'The dream is over',
  'El Soñador abre por fin los ojos… y todo lo que has recorrido —el prado morado, la biblioteca infinita, el pantano ácido y este abismo— se deshace en estrellas.': 'The Dreamer finally opens its eyes… and everything you have crossed —the purple meadow, the infinite library, the acid swamp and this abyss— dissolves into stars.',
  'Ya no eres parte de su sueño': 'You are no longer part of its dream', 'ahora el sueño es tuyo': 'now the dream is yours',
  'El Gigante de Piedra ha caído. ¿Te atreves a seguir soñando?': 'The Stone Giant has fallen. Dare to keep dreaming?',
  // ---------- Escuelas, poderes y reliquias ----------
  'Sueño': 'Dream', 'Vacío': 'Void', 'Pantano': 'Swamp', 'Fuego': 'Fire',
  'Ojo vigilante': 'Watchful Eye', 'Un ojo flotante dispara rayos al enemigo más cercano.': 'A floating eye shoots beams at the nearest enemy.',
  'Lunas orbitales': 'Orbiting Moons', 'Lunas que giran a tu alrededor y golpean todo lo que tocan.': 'Moons circle around you and hit everything they touch.',
  'Suelo de ajedrez': 'Chessboard Floor', 'Aparece un tablero bajo tus pies que daña y ralentiza.': 'A board appears under your feet that damages and slows.',
  'Campana del sueño': 'Dream Bell', 'Una campana dorada suena sobre ti: la onda daña y aturde 1 s.': 'A golden bell rings above you: the wave damages and stuns for 1 s.',
  'Portal galáctico': 'Galactic Portal', 'Una espiral de estrellas absorbe y tritura enemigos.': 'A spiral of stars sucks in and grinds enemies.',
  'Tormenta morada': 'Purple Storm', 'Caen rayos morados sobre enemigos cercanos.': 'Purple lightning strikes nearby enemies.',
  'Lluvia de estrellas': 'Star Shower', 'Un meteorito cae sobre el grupo más denso de enemigos, estalla y deja un cráter que quema 3 s.': 'A meteor falls on the densest group of enemies, explodes and leaves a crater that burns for 3 s.',
  'Espejo roto': 'Broken Mirror', 'Lanzas un abanico de fragmentos de espejo hacia donde caminas.': 'You throw a fan of mirror shards where you walk.',
  'Champiñón de ácido': 'Acid Mushroom', 'Dejas setas que explotan en ácido verde.': 'You leave mushrooms that burst into green acid.',
  'Hiedra de espinas': 'Thorn Ivy', 'Al andar dejas un rastro de espinas que daña y frena.': 'As you walk you leave a trail of thorns that damages and slows.',
  'Mariposas nocturnas': 'Night Moths', 'Un enjambre de polillas moradas persigue y muerde.': 'A swarm of purple moths chases and bites.',
  'Calavera aullante': 'Howling Skull', 'Una calavera aúlla, atraviesa filas enteras y las empuja.': 'A howling skull goes through whole rows and pushes them back.',
  'Bola de lava': 'Lava Ball', 'Una bola de lava rebota entre enemigos y los deja ardiendo.': 'A lava ball bounces between enemies and sets them on fire.',
  'Linterna de almas': 'Soul Lantern', 'Una linterna flotante escupe un cono de fuego hacia el enemigo más cercano.': 'A floating lantern spits a cone of fire at the nearest enemy.',
  'Látigo de sombra': 'Shadow Whip', 'Un barrido de sombra gira a tu alrededor, empuja con fuerza a los enemigos pegados y te cura 1 por enemigo golpeado (hasta 5).': 'A shadow sweep spins around you, knocks back close enemies and heals you 1 per enemy hit (up to 5).',
  'Reloj roto': 'Broken Clock', 'Una burbuja para el tiempo: los enemigos dentro se congelan, el daño que reciben se acumula y les llega ×1,5 al terminar; las balas enemigas van muy lentas dentro.': 'A bubble stops time: enemies inside freeze, the damage they take builds up and hits them ×1.5 at the end; enemy bullets move very slowly inside.',
  'Botas de niebla': 'Mist Boots', '+6% velocidad de movimiento.': '+6% movement speed.', 'Corazón astral': 'Astral Heart', '+15% vida máxima y te cura entero.': '+15% max health and fully heals you.',
  'Imán de cristales': 'Crystal Magnet', '+20% radio para recoger cristales.': '+20% crystal pickup radius.', 'Orbe arcano': 'Arcane Orb', '+8% daño de todos los poderes.': '+8% damage for all powers.',
  'Reloj de arena': 'Hourglass', '−6% tiempo de recarga de los hechizos.': '−6% spell cooldown.', 'Lupa de cristal': 'Crystal Lens', '+8% área de los poderes.': '+8% power area.',
  'Espejo gemelo': 'Twin Mirror', '+1 proyectil a los poderes que lanzan cosas.': '+1 projectile for powers that throw things.', 'Vela negra': 'Black Candle',
  '+8% duración de tableros, portales, espinas y relojes.': '+8% duration of boards, portals, thorns and clocks.', 'Trébol podrido': 'Rotten Clover',
  '+8% suerte: más setas curativas, mejores cofres y bolitas dobles.': '+8% luck: more healing mushrooms, better chests and double orbs.', 'Escama de dragón': 'Dragon Scale',
  '+1 armadura: cada golpe te quita 1 menos.': '+1 armor: each hit deals 1 less.', 'Cáliz de sangre': 'Blood Chalice', 'Regeneras 0,15 de vida por segundo.': 'Regenerate 0.15 health per second.',
  'Pluma de cuervo': 'Raven Feather', '+10% velocidad de proyectiles y mariposas.': '+10% projectile and moth speed.',
  // ---------- Evoluciones y fusiones ----------
  'Mil Ojos': 'Thousand Eyes', 'Seis ojos en anillo con rayos continuos.': 'Six eyes in a ring with continuous beams.', 'Eclipse Eterno': 'Eternal Eclipse', 'Lunas que nunca desaparecen y crecen.': 'Moons that never vanish and keep growing.',
  'Jaque Mate': 'Checkmate', 'Casillas que explotan en cadena.': 'Squares that explode in a chain.', 'Agujero Negro': 'Black Hole', 'Absorbe también bolitas de exp.': 'Also pulls in exp orbs.',
  'Cólera del Cielo': 'Wrath of the Sky', 'Rayos que saltan entre enemigos.': 'Lightning that jumps between enemies.', 'Bosque Podrido': 'Rotten Forest', 'Setas que curan al explotar.': 'Mushrooms that heal when they burst.',
  'Supernova': 'Supernova', 'Un meteorito gigante cada 10 s.': 'A giant meteor every 10 s.', 'Corazón de Volcán': 'Volcano Heart', 'Charcos de lava permanentes.': 'Permanent lava puddles.',
  'Repique del Alba': 'Dawn Chime', 'Doble onda que aturde 2 s; cada enemigo aturdido te cura 0,5.': 'Double wave that stuns for 2 s; each stunned enemy heals you 0.5.',
  'Caleidoscopio': 'Kaleidoscope', 'Más fragmentos y más fuertes; al golpear se dividen en tres.': 'More and stronger shards; they split in three on hit.',
  'Zarza Viva': 'Living Bramble', 'Las espinas atan a los enemigos 1 s y persiguen a los cercanos.': 'Thorns bind enemies for 1 s and chase nearby ones.',
  'Plaga Lunar': 'Lunar Plague', 'Cada enemigo que matan suelta una mariposa nueva (hasta 20).': 'Each enemy they kill releases a new moth (up to 20).',
  'Coro de Réquiem': 'Requiem Choir', 'Calaveras que giran a tu alrededor aullando y hacen huir a los enemigos.': 'Skulls circle you howling and make enemies flee.',
  'Faro de Almas': 'Soul Lighthouse', 'El cono de fuego gira 360º sin parar.': 'The fire cone spins 360º nonstop.', 'Danza de Sombras': 'Shadow Dance',
  'Doble barrido que hace sangrar sombra y cura hasta 8 por barrido.': 'Double sweep that makes enemies bleed shadow and heals up to 8 per sweep.',
  'Reloj sin Horas': 'Clock Without Hours', 'Zona enorme que congela a los enemigos 1 s cada 3 s.': 'Huge zone that freezes enemies for 1 s every 3 s.',
  'Lunas Eléctricas': 'Electric Moons', 'Cada luna lanza rayos a los enemigos cercanos.': 'Each moon shoots lightning at nearby enemies.',
  'Mirada Ardiente': 'Burning Gaze', 'Los rayos de los ojos queman; la linterna dispara más a menudo.': 'Eye beams burn; the lantern fires more often.',
  'Pantano del Vacío': 'Void Swamp', 'Cada portal brota setas en su borde y estalla en ácido al cerrarse.': 'Each portal sprouts mushrooms on its edge and bursts into acid when it closes.',
  'Reino de la Reina': "Queen's Realm", 'Tableros más grandes; cada uno hace sonar la campana y aturde.': 'Bigger boards; each one rings the bell and stuns.',
  'Enjambre de Ceniza': 'Ash Swarm', 'Las mariposas queman al morder; la lava rebota 2 veces más.': 'Moths burn when they bite; lava bounces 2 more times.',
  'Cielo Quebrado': 'Shattered Sky', 'Cada meteorito estalla en un anillo de fragmentos de espejo.': 'Each meteor bursts into a ring of mirror shards.',
  // ---------- Objetos especiales y maldiciones ----------
  'Diente de Helioth': 'Helioth Fang', 'Tus proyectiles queman 3 s.': 'Your projectiles burn for 3 s.', 'Corona del Rey Gnomo': "Gnome King's Crown", 'Cada 10 gnomos muertos, uno lucha a tu lado.': 'Every 10 gnomes killed, one fights by your side.',
  'Corazón de Piedra': 'Stone Heart', '+50% vida máxima, −10% velocidad.': '+50% max health, −10% speed.', 'Pieza de la Reina': "Queen's Piece", 'El Suelo de ajedrez aparece donde mueren élites y jefes.': 'The Chessboard Floor appears where elites and bosses die.',
  'Espejo del Mago': "Mage's Mirror", 'Copia al azar uno de tus poderes al 50%.': 'Copies one of your powers at random at 50%.', 'Raíz Madre': 'Mother Root', 'Regeneras 1% de vida por segundo sobre hierba o musgo.': 'Regenerate 1% health per second on grass or moss.',
  'Escama del Dragón Antiguo': 'Ancient Dragon Scale', 'Inmune al fuego; tus poderes de Fuego +30% de daño.': 'Immune to fire; your Fire powers deal +30% damage.', 'Lágrima de Luna': 'Moon Tear', '+15% duración y +25% imán.': '+15% duration and +25% magnet.',
  'Ojo del Soñador': "Dreamer's Eye", '+15% daño y +10% suerte.': '+15% damage and +10% luck.', 'Libro sin Rostro': 'Faceless Tome', '+20% exp y −8% recarga.': '+20% exp and −8% cooldown.',
  'Corazón de Espora': 'Spore Heart', '+12% área y +0,3 vida por segundo.': '+12% area and +0.3 health per second.', 'Escama de Cristal': 'Crystal Scale', '+2 armadura y +15% velocidad de proyectil.': '+2 armor and +15% projectile speed.',
  'Reloj de Arena Dorado': 'Golden Hourglass', '−15% tiempo de recarga de todo.': '−15% cooldown on everything.', 'Bolsa sin Fondo': 'Bottomless Bag', '+1 hueco de reliquia (7 en total).': '+1 relic slot (7 in total).',
  'Ojo de Cristal': 'Crystal Eye', 'Ves cofres malditos y élites en el borde de la pantalla.': 'You see cursed chests and elites on the edge of the screen.', 'Atrapasueños.': 'Dreamcatcher.',
  'Cada 60 s atrae todas las bolitas del mapa.': 'Every 60 s it pulls in every orb on the map.', 'Pluma de Fénix': 'Phoenix Feather', 'Al morir, renaces una vez con toda la vida (la pluma se consume).': 'When you die, you are reborn once with full health (the feather is used up).',
  'Guardián': 'Guardian', 'Aparece un élite junto al cofre.': 'An elite appears next to the chest.', 'Emboscada': 'Ambush', 'Una oleada de 40 enemigos te rodea.': 'A wave of 40 enemies surrounds you.',
  'Oscuridad': 'Darkness', 'Durante 60 s solo ves un radio pequeño alrededor del mago.': 'For 60 s you only see a small radius around the mage.', 'Prisa': 'Haste', 'Los enemigos van un 30% más rápido durante 90 s.': 'Enemies move 30% faster for 90 s.',
  'Sangría': 'Bloodletting', 'Pierdes el 25% de tu vida al abrirlo.': 'You lose 25% of your health when you open it.', 'Sequía': 'Drought', 'Sin setas ni curación durante 2 minutos.': 'No mushrooms or healing for 2 minutes.',
  // ---------- Dones del Sueño ----------
  'Tercer Ojo': 'Third Eye', '+1 opción en cada subida de nivel.': '+1 option on every level up.', 'Gemelo Onírico': 'Dream Twin', 'Un clon tuyo lanza tus poderes al 40% de daño.': 'A clone of you casts your powers at 40% damage.',
  'Luna Llena': 'Full Moon', '+1 proyectil a todos los poderes.': '+1 projectile for all powers.', 'Sueño Lúcido': 'Lucid Dream', 'Al subir de nivel, una onda quita media vida a los enemigos cercanos y los empuja.': 'When you level up, a wave takes half the health of nearby enemies and pushes them back.',
  'Alma Doble': 'Double Soul', 'Resucitas una vez con la mitad de la vida.': 'You revive once with half your health.', 'Gula de Cristal': 'Crystal Gluttony', 'Las bolitas dan +50% de exp, pero las setas curativas curan la mitad.': 'Orbs give +50% exp, but healing mushrooms heal half as much.',
  'Cuerpo de Niebla': 'Mist Body', '15% de probabilidad de esquivar golpes.': '15% chance to dodge hits.', 'Reloj Parado': 'Stopped Clock', 'Cada 30 s todo se congela 2 s.': 'Every 30 s everything freezes for 2 s.',
  'Corona de Espinas': 'Crown of Thorns', 'Devuelves el 100% del daño de contacto a quien te toca.': 'You return 100% of contact damage to whoever touches you.', 'Ambición': 'Ambition', 'Los cofres dan 1 objeto más, pero los enemigos tienen +15% de vida.': 'Chests give 1 more item, but enemies have +15% health.',
  'Ojo de la Tormenta': 'Eye of the Storm', 'Cada 50 bolitas recogidas, cae un rayo en cadena.': 'Every 50 orbs collected, a chain lightning strikes.', 'Pacto de Lava': 'Lava Pact', '+40% de daño, pero no regeneras vida.': '+40% damage, but you do not regenerate health.',
  'Marea Morada': 'Purple Tide', 'Cada 20 s una ola recorre la pantalla y empuja a todos los enemigos.': 'Every 20 s a wave sweeps the screen and pushes all enemies.', 'Segunda Sombra': 'Second Shadow', 'Tu sombra repite el último poder que lanzaste.': 'Your shadow repeats the last power you cast.',
  'Hambre Estelar': 'Stellar Hunger', '+0,1% de daño por enemigo muerto en la partida (máximo +30%).': '+0.1% damage per enemy killed this run (up to +30%).', 'Pies de Cristal': 'Crystal Feet', '+25% velocidad, −20% vida.': '+25% speed, −20% health.',
  'Cementerio Andante': 'Walking Graveyard', 'Los élites que matas reviven como aliados 20 s.': 'Elites you kill rise as allies for 20 s.', 'Ojos Prestados': 'Borrowed Eyes', 'Los ojos flotantes enemigos se vuelven aliados al tocarlos.': 'Enemy floating eyes become allies when you touch them.',
  'Sueño Febril': 'Fever Dream', '+30% cadencia, pero pierdes 1 de vida por segundo mientras no matas.': '+30% fire rate, but you lose 1 health per second while not killing.', 'Ruleta del Soñador': "Dreamer's Roulette", 'Cada nivel te da una reliquia al azar en vez de elegir.': 'Each level gives you a random relic instead of choosing.',
  'Luna Nueva': 'New Moon', 'Cada 60 s llega una noche de 15 s en la que tus poderes hacen ×2 de daño.': 'Every 60 s a 15 s night falls in which your powers deal ×2 damage.', 'Pacto con el Gnomo': 'Gnome Pact', 'Los gnomos dan el doble de exp, pero salen el triple.': 'Gnomes give double exp, but three times as many appear.',
  'Espejismo': 'Mirage', 'Al recibir daño dejas un clon que distrae a los enemigos 3 s.': 'When you take damage you leave a clone that distracts enemies for 3 s.', 'Corazón Gigante': 'Giant Heart', '+100% vida, pero eres el doble de grande.': '+100% health, but you are twice as big.',
  'Lluvia de Oro': 'Golden Rain', '+50% de bolitas de 25, pero las de 1 desaparecen.': '+50% orbs worth 25, but orbs worth 1 vanish.', 'Vértigo': 'Vertigo', 'Tus proyectiles atraviesan +2 enemigos, pero patinas como sobre hielo.': 'Your projectiles pierce +2 enemies, but you slide as if on ice.',
  'Último Aliento': 'Last Breath', 'Por debajo del 20% de vida, +80% de daño y velocidad.': 'Below 20% health, +80% damage and speed.',
  // ---------- Dificultades, escenarios y oleadas ----------
  'Fácil': 'Easy', 'Pesadilla': 'Nightmare', 'Sueño Morado': 'Purple Dream', 'Sobrevive al sueño morado…': 'Survive the purple dream…', 'Los ojos te observan…': 'The eyes are watching you…',
  'Llegan los gnomos raros…': 'The weird gnomes are coming…', 'Los esqueletos despiertan…': 'The skeletons awaken…', 'Los encapuchados rojos se acercan…': 'The red hoods draw near…',
  'Biblioteca Infinita': 'Infinite Library', 'Vence al Gigante de Piedra': 'Defeat the Stone Giant', 'Entras en la Biblioteca Infinita…': 'You enter the Infinite Library…', 'Los libros echan a volar…': 'The books take flight…',
  'Los caballos saltan en L…': 'The knights leap in L shapes…', 'Las velas se levantan…': 'The candles rise…', 'Los alfiles disparan tinta…': 'The bishops shoot ink…',
  'Pantano Ácido': 'Acid Swamp', 'Vence al Bibliotecario sin Cara': 'Defeat the Faceless Librarian', 'Te hundes en el Pantano Ácido…': 'You sink into the Acid Swamp…', 'Las polillas gigantes despiertan…': 'The giant moths awaken…',
  'Las setas echan a andar…': 'The mushrooms start walking…', 'Las babosas dejan su rastro de ácido…': 'The slugs leave their acid trail…', 'Las plantas carnívoras escupen ácido…': 'The carnivorous plants spit acid…',
  'Abismo Estelar': 'Stellar Abyss', 'Vence al Árbol Vivo': 'Defeat the Living Tree', 'Caes en el Abismo Estelar…': 'You fall into the Stellar Abyss…', 'Las estrellas errantes bajan del cielo…': 'The wandering stars come down from the sky…',
  'Las medusas estelares flotan hacia ti…': 'The star jellyfish float toward you…', 'Los asteroides empiezan a rodar…': 'The asteroids start rolling…', 'Los ojos múltiples te vigilan…': 'The many-eyes watch you…',
  // ---------- Personajes y aspectos ----------
  'Mago Estelar': 'Star Mage', 'Equilibrado': 'Balanced', 'Ninguna': 'None', '+1% daño por nivel': '+1% damage per level', 'Bruja del Pantano': 'Swamp Witch', '+30% área': '+30% area', '−20% vida': '−20% health',
  '+1% duración por nivel': '+1% duration per level', 'Sobrevive 5 min': 'Survive 5 min', 'Gnomo Errante': 'Wandering Gnome', '+25% velocidad y más pequeño': '+25% speed and smaller', '−15% vida': '−15% health',
  '+1% suerte por nivel': '+1% luck per level', 'Mata 500 gnomos': 'Kill 500 gnomes', 'Caballero Hueco': 'Hollow Knight', '+5 armadura': '+5 armor', '−15% velocidad': '−15% speed', '+1 armadura cada 5 niveles': '+1 armor every 5 levels',
  'Derrota a Helioth': 'Defeat Helioth', 'Astrónoma': 'Astronomer', '+1 proyectil': '+1 projectile', '−40% daño': '−40% damage', '+1% cadencia por nivel': '+1% fire rate per level', 'Haz tu primera evolución': 'Make your first evolution',
  'Hijo del Sol': 'Child of the Sun', '+40% daño y el doble de vida': '+40% damage and double health', 'Solo le curan cofres y Dones': 'Only chests and Gifts heal him', '+1% daño de fuego por nivel': '+1% fire damage per level',
  'Sobrevive 10 min': 'Survive 10 min', 'Polilla Nocturna': 'Night Moth', '+30% imán y +15% exp': '+30% magnet and +15% exp', '−25% daño': '−25% damage', '+1% exp por nivel': '+1% exp per level',
  'Recoge 10.000 bolitas': 'Collect 10,000 orbs', 'Encapuchado Rojo': 'Red Hood', '3% robo de vida': '3% life steal', '−30% vida máxima': '−30% max health', '+1% crítico por nivel': '+1% crit per level',
  'Derrota 3 jefes en una partida': 'Defeat 3 bosses in one run', 'Mago Esmeralda': 'Emerald Mage', 'Bruja de Ceniza': 'Ash Witch', 'Gnomo Amatista': 'Amethyst Gnome', 'Caballero del Musgo': 'Moss Knight',
  'Astrónoma Boreal': 'Boreal Astronomer', 'Hijo de la Luna': 'Child of the Moon', 'Polilla Lunar': 'Lunar Moth', 'Encapuchado Abisal': 'Abyssal Hood',
  // ---------- Árbol de los Sueños ----------
  'Ataque': 'Attack', 'Filo Onírico': 'Dream Edge', '+2% daño': '+2% damage', 'Pulso Rápido': 'Quick Pulse', '−2% recarga': '−2% cooldown', 'Sueño Amplio': 'Wide Dream', '+2% área': '+2% area',
  'Ojo Certero': 'Keen Eye', '+2% crítico (golpe ×2)': '+2% crit (×2 hit)', 'Luna Gemela': 'Twin Moon', '+1 proyectil a todo': '+1 projectile to everything', 'Defensa': 'Defense', 'Piel de Niebla': 'Mist Skin',
  '+6 vida máxima': '+6 max health', 'Coraza de Piedra': 'Stone Shell', '+1 armadura': '+1 armor', 'Savia Lunar': 'Lunar Sap', '+0,1 vida por segundo': '+0.1 health per second', 'Pasos Ligeros': 'Light Steps',
  '+2% velocidad': '+2% speed', 'Segundo Sueño': 'Second Dream', 'Resucitas una vez por partida con el 30% de la vida': 'Revive once per run with 30% health', 'Fortuna': 'Fortune', 'Mente Despierta': 'Awake Mind',
  '+3% exp': '+3% exp', 'Imán Lunar': 'Lunar Magnet', '+10% radio de recogida': '+10% pickup radius', 'Trébol Morado': 'Purple Clover', '+4% suerte': '+4% luck', 'Bolsa de Polvo': 'Dust Pouch', '+10% Polvo de Sueño': '+10% Dream Dust',
  'Hilo del Destino': 'Thread of Fate', 'En cada partida: 2 veces volver a tirar, 2 descartar y 2 saltar al subir de nivel': 'Each run: 2 rerolls, 2 banishes and 2 skips on level up', 'Maldición': 'Curse',
  '+10% enemigos y +10% Polvo de Sueño': '+10% enemies and +10% Dream Dust', 'El Soñador': 'The Dreamer', 'resurrección': 'revive', 'de cada': 'of each', 'daño': 'damage', 'cadencia': 'fire rate', 'área': 'area',
  'crítico': 'crit', 'velocidad': 'speed', 'imán': 'magnet', 'suerte': 'luck', 'exp': 'exp', 'vida': 'health', 'armadura': 'armor', 'proyectil': 'projectile', 'recarga': 'cooldown', 'duración': 'duration',
  // ---------- Misiones ----------
  'Mata 500 enemigos': 'Kill 500 enemies', 'Mata 5.000 enemigos': 'Kill 5,000 enemies', 'Mata 30.000 enemigos': 'Kill 30,000 enemies', 'Mata 1.000 goblins': 'Kill 1,000 goblins', 'Mata 400 esqueletos': 'Kill 400 skeletons',
  'Mata 300 ojos flotantes': 'Kill 300 floating eyes', 'Mata 150 encapuchados rojos': 'Kill 150 red hoods', 'Mata 1.500 gnomos': 'Kill 1,500 gnomes', 'Derrota 10 élites': 'Defeat 10 elites', 'Derrota 50 élites': 'Defeat 50 elites',
  'Sobrevive 3 min': 'Survive 3 min', 'Sobrevive 8 min': 'Survive 8 min', 'Recoge 2.000 bolitas': 'Collect 2,000 orbs', 'Llega al nivel 25': 'Reach level 25', 'Llega al nivel 60': 'Reach level 60',
  'Derrota a Helioth 5 veces': 'Defeat Helioth 5 times', 'Derrota al Rey Gnomo': 'Defeat the Gnome King', 'Derrota al Gigante de Piedra': 'Defeat the Stone Giant', 'Derrota 15 jefes': 'Defeat 15 bosses',
  'Evoluciona 3 poderes': 'Evolve 3 powers', 'Evoluciona 15 poderes': 'Evolve 15 powers', 'Haz 2 evoluciones en una partida': 'Make 2 evolutions in one run', 'Funde dos poderes en el altar': 'Fuse two powers at the altar',
  'Gana en Fácil': 'Win on Easy', 'Gana en Normal': 'Win on Normal', 'Gana en Pesadilla': 'Win on Nightmare', 'Gana con 3 personajes distintos': 'Win with 3 different characters', 'Abre 30 cofres': 'Open 30 chests',
  'Coge 3 objetos de cofres malditos': 'Take 3 items from cursed chests', 'Consigue 3 objetos especiales en una partida': 'Get 3 special items in one run', 'Consigue 5 Dones en una partida': 'Get 5 Gifts in one run',
  'Haz una racha de 300': 'Get a 300 streak', 'Aguanta 5 min en el sueño sin fin': 'Last 5 min in the endless dream',
  // ---------- Jefes y enemigos ----------
  'el Sol que Sueña': 'the Dreaming Sun', 'Rey Gnomo': 'Gnome King', 'El Rey Gnomo': 'The Gnome King', 'Señor de los Sombreros': 'Lord of the Hats', 'Gigante de Piedra': 'Stone Giant', 'El Gigante de Piedra': 'The Stone Giant',
  'el Trueno Dormido': 'the Sleeping Thunder', 'Reina Blanca': 'White Queen', 'La Reina Blanca': 'The White Queen', 'Dama del Tablero Eterno': 'Lady of the Eternal Board', 'Mago Espejo': 'Mirror Mage',
  'El Mago Espejo': 'The Mirror Mage', 'Ladrón de Hechizos': 'Spell Thief', 'Bibliotecario': 'Librarian', 'Bibliotecario sin Cara': 'Faceless Librarian', 'El Bibliotecario sin Cara': 'The Faceless Librarian',
  'Guardián del Último Libro': 'Keeper of the Last Book', 'Madre Seta': 'Mother Shroom', 'La Madre Seta': 'The Mother Shroom', 'Reina de las Esporas': 'Queen of Spores', 'Serpiente de Cristal': 'Crystal Serpent',
  'La Serpiente de Cristal': 'The Crystal Serpent', 'Escamas del Fondo del Pantano': 'Scales of the Swamp Depths', 'Árbol Vivo': 'Living Tree', 'El Árbol Vivo': 'The Living Tree', 'Raíz de Todos los Sueños': 'Root of All Dreams',
  'Luna Durmiente': 'Sleeping Moon', 'La Luna Durmiente': 'The Sleeping Moon', 'Nana del Último Cielo': 'Lullaby of the Last Sky', 'Dragón': 'Dragon', 'El Dragón Low-poly': 'The Low-poly Dragon',
  'Escamas de los Sueños Viejos': 'Scales of Old Dreams', 'Quien Sueña Todo Esto': 'Who Dreams All This', 'Goblin': 'Goblin', 'Ojo flotante': 'Floating eye', 'Gnomo raro': 'Weird gnome', 'Esqueleto': 'Skeleton',
  'Encapuchado': 'Red hood', 'Peón': 'Pawn', 'Libro volador': 'Flying book', 'Caballo': 'Knight', 'Vela andante': 'Walking candle', 'Alfil': 'Bishop', 'Sapo': 'Toad', 'Polilla gigante': 'Giant moth',
  'Seta andante': 'Walking mushroom', 'Babosa': 'Slug', 'Planta carnívora': 'Carnivorous plant', 'Estrella errante': 'Wandering star', 'Caballero del vacío': 'Void knight', 'Medusa estelar': 'Star jellyfish',
  'Asteroide': 'Asteroid', 'Ojos múltiples': 'Many-eyes',
  // ---------- Patrones (texto con números o nombres) ----------
  'Polvo de Sueño: *': 'Dream Dust: *', 'Mejor sueño: *': 'Best dream: *', 'Calidad: *': 'Quality: *', 'Temblor: *': 'Shake: *', 'Aspecto: *': 'Skin: *', 'Maestría *': 'Mastery *',
  'Nivel *: ¡Dones legendarios!': 'Level *: Legendary Gifts!', 'Nivel *: elige un don, cambia tu forma de jugar': 'Level *: choose a gift, change how you play', 'Nivel *: *': 'Level *: *', 'Nivel * / *': 'Level * / *',
  'Racha *': 'Streak *', '¡Racha de *!': '* streak!', 'Ruleta: *': 'Roulette: *', 'Misión: *': 'Quest: *', '*: ya se puede comprar': '*: can now be bought', 'Aspecto alternativo: *': 'Alternate skin: *',
  '¡Desbloqueado: *!': 'Unlocked: *!', '¡Has derrotado a la *! Sigue sobreviviendo…': 'You defeated the *! Keep surviving…', '¡Has derrotado al *! Sigue sobreviviendo…': 'You defeated the *! Keep surviving…',
  '¡Has derrotado a *! Sigue sobreviviendo…': 'You defeated *! Keep surviving…', '¡Has derrotado a la *!': 'You defeated the *!', '¡Has derrotado al *!': 'You defeated the *!', '¡Has derrotado a *!': 'You defeated *!',
  '* ha caído. ¿Te atreves a seguir soñando?': '* has fallen. Dare to keep dreaming?', '* se enfurece': '* is enraged', 'El Soñador sueña con el *': 'The Dreamer dreams of the *', 'El Soñador sueña con la *': 'The Dreamer dreams of the *',
  'El Soñador sueña con *': 'The Dreamer dreams of *', 'El Mago Espejo copia * y *': 'The Mirror Mage copies * and *', 'El Mago Espejo copia *': 'The Mirror Mage copies *', '*: copia *': '*: copies *',
  'Maldición: *': 'Curse: *', '*: ¡renaces!': '*: you are reborn!', 'Duelo: * (pausa → Menú para salir)': 'Duel: * (pause → Menu to exit)', 'Cofre de *': '* chest', '¡Evolución! *': 'Evolution! *',
  '* Si coges el objeto, cae sobre ti.': '* If you take the item, it falls on you.', '* Ocupa un solo hueco y ambos hacen +50% de daño.': '* Takes a single slot and both deal +50% damage.',
  '+* para el Árbol de los Sueños': '+* for the Tree of Dreams', 'Solo puedes llevar *: suelta uno para quedarte con *': 'You can only carry *: drop one to keep *', 'soltar': 'drop',
  'Necesitas: * + *': 'Requires: * + *', '* (no lo tienes)': '* (not owned)', '* 7 + * + cofre. *': '* 7 + * + chest. *', '* 7 + * 7 en el altar. *': '* 7 + * 7 at the altar. *',
  'gana en * para abrirlo': 'win on * to unlock it', '* minutos': '* minutes', '* jefes': '* bosses', 'enemigos x*': 'enemies x*', 'Necesita *': 'Requires *', 'rango *': 'rank *', '* por rango.': '* per rank.',
  'Cuesta': 'Costs', 'de Polvo, tienes': 'Dust, you have', '* de * misiones cumplidas': '* of * quests done', 'Reiniciar (+*)': 'Reset (+*)', '* vida': '* health', '* vida/s': '* health/s', '* resurrección': '* revive',
  '* de cada': '* of each', '* enemigos': '* enemies',
  // textos de cada nivel de los poderes (upText)
  '+* ojo': '+* eye', '+* ojos': '+* eyes', '+* luna': '+* moon', '+* lunas': '+* moons', '+* rayo': '+* bolt', '+* rayos': '+* bolts', '+* meteorito': '+* meteor', '+* meteoritos': '+* meteors',
  '+* fragmento': '+* shard', '+* fragmentos': '+* shards', '+* seta': '+* mushroom', '+* setas': '+* mushrooms', '+* mariposa': '+* moth', '+* mariposas': '+* moths', '+* calavera': '+* skull', '+* calaveras': '+* skulls',
  '+* bola': '+* ball', '+* bolas': '+* balls', '+*% daño': '+*% damage', '−*% recarga': '−*% cooldown', 'más espinas': 'more thorns', '+*% alcance': '+*% range', '+*% tamaño': '+*% size', '+*% órbita': '+*% orbit',
  '+*% área': '+*% area', 'cono más ancho': 'wider cone', '+*% duración': '+*% duration', 'atraviesa *': 'pierces *', 'aturde * s': 'stuns * s', '* rebotes': '* bounces', 'quema */s': 'burns */s', 'empuja más': 'pushes harder',
  'onda al golpear': 'wave on hit', 'giran más rápido': 'spin faster', '+*% cadencia': '+*% fire rate', '+*% crítico': '+*% crit', '+*% velocidad': '+*% speed', '+*% exp': '+*% exp', '+*% imán': '+*% magnet',
  '+*% suerte': '+*% luck', '+*% Polvo': '+*% Dust', '+* armadura': '+* armor', '+* proyectil': '+* projectile', '+*% enemigos': '+*% enemies',
  '*: *': '*: *',   // el patrón más general va el último («nombre: descripción» de los title)
};

// ---------- Traductor ----------
const EN_RULES = [], EN_MEMO = new Map();
for (const k in EN) if (k.includes('*')) EN_RULES.push([new RegExp('^' + k.replace(/[.?+^$()[\]{}|\\]/g, '\\$&').replace(/\*/g, '(.+?)') + '$'), EN[k]]);
function trCore(t) {
  let r = EN[t]; if (r !== undefined && !t.includes('*')) return r;
  for (const [re, out] of EN_RULES) { const m = t.match(re); if (m) { let i = 1; return out.replace(/\*/g, () => tr(m[i++]).replace(/(\d),(\d{1,2})(?!\d)/g, '$1.$2')); } }
  const parts = t.split(', '); if (parts.length > 1) { const o = parts.map(p => tr(p)); if (o.some((p, i) => p !== parts[i])) return o.join(', '); }
  const n = t.match(/^(.*[^\d\s/.,%+×−-])(\s[\d\s/.,%+×−-]+)$/);   // nombre seguido de números («Ojo vigilante 7/7»)
  if (n) { const o = tr(n[1]); if (o !== n[1]) return o + n[2]; }
  return null;
}
// Traduce un texto (con sus espacios y signos alrededor); lo que no conoce lo deja igual
function tr(s) {
  if (LANG !== 'en' || !/[a-zA-ZáéíóúñÁÉÍÓÚÑ]{2}/.test(s)) return s;
  let r = EN_MEMO.get(s); if (r !== undefined) return r;
  const w = s.trim(), m = s.match(/^([\s,;:(]*)([\s\S]*?)([\s,;:)]*)$/), c = m[2];
  let t = trCore(w); if (t !== null) { r = s.replace(w, () => t); EN_MEMO.set(s, r); return r; }
  t = trCore(c); if (t === null && /[.]$/.test(c)) { t = trCore(c.slice(0, -1)); if (t !== null) t += '.'; }
  r = t === null ? s : m[1] + t + m[3];
  if (EN_MEMO.size > 5000) EN_MEMO.clear(); EN_MEMO.set(s, r); return r;
}
if (LANG === 'en') {
  const ATTR = ['title', 'aria-label'];
  const node = n => {
    if (n.nodeType === 3) { if (/^(SCRIPT|STYLE)$/.test(n.parentNode && n.parentNode.nodeName)) return; const v = tr(n.data); if (v !== n.data) n.data = v; return; }
    if (n.nodeType !== 1 || n.nodeName === 'SCRIPT' || n.nodeName === 'STYLE') return;
    for (const a of ATTR) { const v = n.getAttribute(a); if (v) { const w = tr(v); if (w !== v) n.setAttribute(a, w); } }
    for (let c = n.firstChild; c; c = c.nextSibling) node(c);
  };
  node(document.body);
  new MutationObserver(list => {
    for (const m of list) {
      if (m.type === 'childList') m.addedNodes.forEach(node);
      else if (m.type === 'characterData') node(m.target);
      else { const v = m.target.getAttribute(m.attributeName); if (v) { const w = tr(v); if (w !== v) m.target.setAttribute(m.attributeName, w); } }
    }
  }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTR });
}
