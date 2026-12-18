# Purple Dream Survivor — Documento de diseño

Copia del documento de diseño (noviembre 2026). Es la referencia para todas las fases del plan del final. Si algo cambia, actualiza este archivo.

## Resumen y visión

Purple Dream Survivor necesita tres capas para pasar de demo a juego completo: decisiones en cada subida de nivel, combinaciones que transforman los poderes y progresión permanente entre partidas. Los grandes del género usan las tres; este documento las adapta a nuestro mundo de sueño morado.

| Juego | Qué hace bien | Qué copiamos |
| --- | --- | --- |
| Vampire Survivors | Evoluciones: arma a nivel máximo + pasiva concreta + cofre de un élite. Tienda de mejoras permanentes con oro que se encarece un 10% con cada compra. Límite de 6 armas y 6 pasivas. | Evoluciones, tienda permanente, inventario 6 + 6 |
| Megabonk | Cada personaje = arma inicial + pasiva que crece con cada nivel. Partidas de unos 10 minutos. Progresión por desbloqueos pagados con plata tras cumplir misiones. | Personajes con rasgo por nivel, misiones que desbloquean |
| Brotato | Más de 60 personajes con ventajas y desventajas muy marcadas. | Personajes con desventaja real |
| Halls of Torment | Estética de RPG de finales de los 90. Bendiciones permanentes compradas con oro aunque mueras. Más de 500 misiones. | Bendiciones = rama del árbol, misiones |
| HoloCure | Colabs: dos armas al máximo se funden en una. Super colabs: colab + objeto. | Fusiones de poderes |
| Soulstone Survivors | Árbol de habilidades permanente y runas equipables con coste. | Árbol de mejoras con ramas |

**Visión:** partidas de 15 minutos con tres jefes, cada uno con su cofre de objetos especiales, y un modo Pesadilla infinito después. Entre partidas, el Polvo de Sueño se gasta en un árbol de mejoras, y las misiones desbloquean personajes, poderes y escenarios.

## Bucle de partida

Una partida dura 15 minutos y tiene tres picos marcados por jefes; quien llega al final puede seguir en el modo sin fin para ganar más Polvo de Sueño.

**Dificultades** (`DB.modes`): Fácil 10 min (jefes 3/6/10, vida ×1,25 y daño ×1,2), Normal 15 min (jefes 5/10/15, vida ×1,9 y daño ×1,7, cantidad ×1,4, Polvo ×1,5) y Pesadilla 20 min (jefes 6/13/20, vida ×2,8, daño ×2,7, cantidad ×1,8, Polvo ×2,5). Objetivo con el bot del simulador (juega peor que una persona): gana Fácil el 60%, Normal el 25% y Pesadilla el 5% como mucho. Normal se abre al ganar Fácil y Pesadilla al ganar Normal. Las curvas, élites y oleadas de esta tabla están en minutos de la partida de 15 min y se estiran o encogen a la duración (`tEq()`); la vida de los jefes se ajusta por dificultad (`bossHp`).

| Minuto | Qué pasa | Recompensa |
| --- | --- | --- |
| 0–2 | Calma: pocos enemigos lentos para elegir los primeros poderes | Subidas de nivel rápidas |
| 2:30, 4, 6:30, 8, 11:30, 13 | Aparece un élite (enemigo grande con aura) | Cofre normal: sube 1–3 poderes o hace una evolución |
| 5 | Jefe 1 del escenario | Lluvia de bolitas de exp + cofre de jefe (elige 1 de 3 objetos especiales) |
| 10 | Jefe 2 | Igual, con objetos de mayor rareza |
| 15 | Jefe final del escenario | Cofre final + desbloquea el siguiente escenario |
| 15+ | Modo sin fin: enemigos cada vez más fuertes, sin límite | Polvo de Sueño ×2 |

**Reglas de la partida**

- Inventario: 6 poderes y 6 reliquias (pasivas). Cuando está lleno, solo salen mejoras de lo que ya tienes.
- Cada nivel: elige 1 de 3 opciones (4 con el árbol de Fortuna). Desbloqueables: volver a tirar, descartar y saltar.
- Cada 10 niveles: un Don del Sueño.
- La dificultad sube por tiempo (vida, velocidad y cantidad de enemigos) y no por nivel del jugador.
- Al morir o terminar: pantalla de resumen con tiempo, nivel, enemigos, jefes, daño por poder y Polvo ganado.

## Poderes, reliquias y combinaciones

16 poderes en 4 escuelas de magia y 12 reliquias pasivas. Cada poder tiene 7 niveles; al máximo puede evolucionar con su reliquia o fundirse con otro poder.

| Poder | Escuela | Qué hace |
| --- | --- | --- |
| Ojo vigilante | Sueño | Ojo flotante que dispara al enemigo más cercano (ya existe) |
| Lunas orbitales | Sueño | Lunas que giran y golpean (ya existe) |
| Suelo de ajedrez | Sueño | Tablero que daña y ralentiza (ya existe) |
| Campana del sueño | Sueño | Onda circular que aturde 1 s |
| Portal galáctico | Vacío | Espiral que absorbe enemigos (ya existe) |
| Tormenta morada | Vacío | Rayos sobre enemigos cercanos (ya existe) |
| Lluvia de estrellas | Vacío | Meteoritos sobre el grupo más denso, con cráter que quema (para multitudes; la Tormenta es para enemigos sueltos) |
| Espejo roto | Vacío | Abanico de fragmentos hacia donde caminas |
| Champiñón de ácido | Pantano | Setas que explotan en ácido (ya existe) |
| Hiedra de espinas | Pantano | Deja un rastro de espinas al andar |
| Mariposas nocturnas | Pantano | Enjambre que persigue y muerde |
| Calavera aullante | Pantano | Calavera que atraviesa filas y empuja |
| Bola de lava | Fuego | Bola que rebota entre enemigos y quema |
| Linterna de almas | Fuego | Cono de fuego delante del mago |
| Látigo de sombra | Fuego | Barrido circular de defensa: empuja y cura al golpear |
| Reloj roto | Fuego | Burbuja que para el tiempo: acumula el daño y lo suelta ×1,5; frena las balas |

**Reliquias (12):** Botas de niebla (velocidad), Corazón astral (vida), Imán de cristales (recogida), Orbe arcano (daño), Reloj de arena (cadencia), Lupa de cristal (área), Espejo gemelo (+1 proyectil), Vela negra (duración), Trébol podrido (suerte), Escama de dragón (armadura), Cáliz de sangre (regeneración), Pluma de cuervo (velocidad de proyectil).

**Evoluciones:** poder a nivel 7 + su reliquia + abrir un cofre de élite o de jefe.

| Poder | Reliquia | Evolución |
| --- | --- | --- |
| Ojo vigilante | Espejo gemelo | Mil Ojos: anillo de ojos con rayos continuos |
| Lunas orbitales | Vela negra | Eclipse Eterno: lunas que nunca desaparecen y crecen |
| Suelo de ajedrez | Reloj de arena | Jaque Mate: casillas que explotan en cadena |
| Portal galáctico | Imán de cristales | Agujero Negro: absorbe también bolitas de exp |
| Tormenta morada | Orbe arcano | Cólera del Cielo: rayos que saltan entre enemigos |
| Champiñón de ácido | Cáliz de sangre | Bosque Podrido: setas que curan al explotar |
| Lluvia de estrellas | Lupa de cristal | Supernova: un meteorito gigante cada 10 s |
| Bola de lava | Escama de dragón | Corazón de Volcán: charcos de lava permanentes |

| Campana del sueño | Corazón astral | Repique del Alba: doble onda que aturde 2 s; cada enemigo aturdido te cura 0,5 |
| Espejo roto | Pluma de cuervo | Caleidoscopio: los fragmentos se dividen en tres al golpear |
| Hiedra de espinas | Botas de niebla | Zarza Viva: las espinas atan a los enemigos 1 s y persiguen a los cercanos |
| Mariposas nocturnas | Trébol podrido | Plaga Lunar: cada enemigo que matan suelta una mariposa nueva (hasta 20) |
| Calavera aullante | Vela negra | Coro de Réquiem: calaveras que giran a tu alrededor aullando y hacen huir a los enemigos |
| Linterna de almas | Orbe arcano | Faro de Almas: el cono de fuego gira 360º sin parar |
| Látigo de sombra | Reloj de arena | Danza de Sombras: doble barrido que hace sangrar sombra y cura hasta 8 |
| Reloj roto | Lupa de cristal | Reloj sin Horas: zona enorme que congela a los enemigos 1 s cada 3 s |

Hay 12 reliquias para 16 evoluciones, así que 4 reliquias sirven para dos (Vela negra, Orbe arcano, Reloj de arena y Lupa de cristal). Las 16 están activas desde la Fase 3 (`DB.evolutions`; efectos en `js/poderes.js` con `P.evo[k]`).

**Cómo funciona cada evolución (Fase 3):**

| Evolución | Efecto en el juego |
| --- | --- |
| Mil Ojos | +3 ojos en un anillo más amplio; cada ojo mantiene un rayo continuo sobre el enemigo más cercano (40% del daño cada 0,15 s) |
| Eclipse Eterno | +2 lunas negras con corona de oro que crecen hasta el doble en 20 s y laten; +20% órbita y +70% daño |
| Jaque Mate | −15% recarga; 16 casillas del tablero estallan en cadena (×5 daño) desde una al azar |
| Agujero Negro | +35% área, +80% daño, absorbe más fuerte y manda hacia ti las bolitas que tiene cerca (4 veces su radio) |
| Cólera del Cielo | Cada rayo salta a 4 enemigos más (70% del daño) |
| Bosque Podrido | +1 seta, +50% daño, +20% área; cada explosión cura 1,5 (+0,3 por enemigo, como mucho 4) |
| Supernova | Además de la lluvia normal, un meteorito gigante cada 10 s (área 7, ×8 daño) |
| Corazón de Volcán | Cada golpe de lava deja un charco que quema mientras sigas cerca (como mucho 8) |
| Repique del Alba | Segunda onda 0,4 s después y un 30% más grande; aturde 2 s; cada aturdido cura 0,5 (como mucho 10 por onda) |
| Caleidoscopio | +2 fragmentos, +60% daño, atraviesan 1 más, −20% recarga y al primer golpe cada fragmento se divide en tres (60% del daño). Compensa que el Espejo roto es el poder más flojo |
| Zarza Viva | +60% daño; las matas reptan hacia el enemigo más cercano y atan 1 s (cada enemigo, como mucho cada 2,5 s) |
| Plaga Lunar | +30% daño; cada enemigo que matan suelta una mariposa nueva que dura 12 s (hasta 20 extra) |
| Coro de Réquiem | 3 + n calaveras giran a tu alrededor y muerden; cada 2,5 s aúllan y los enemigos de alrededor huyen 1,5 s (las calaveras normales siguen) |
| Faro de Almas | Dos haces de fuego opuestos giran sin parar alrededor del mago (además del cono normal) |
| Danza de Sombras | Dos barridos seguidos (0,3 s), +20% daño; los golpeados sangran sombra 3 s; cura hasta 8 por barrido |
| Reloj sin Horas | Una esfera enorme (doble de radio) te sigue, frena siempre y cada 3 s congela 1 s y golpea (×4 daño) |

Élites y jefes no se aturden, no huyen ni son absorbidos por los portales.

**Efecto de las reliquias (Fase 2):** Botas +8% velocidad · Corazón +20 vida · Imán +40% recogida · Orbe +12% daño · Reloj de arena −8% recarga · Lupa +10% área · Espejo gemelo +1 proyectil (máx. 2 niveles; ojos, lunas, rayos, meteoritos, fragmentos, setas, mariposas, calaveras y bolas de lava) · Vela negra +12% duración (ajedrez, portal, espinas, reloj) · Trébol +30% pociones (ahora setas curativas) y 5% de bolitas dobles por nivel · Escama −1 de daño por golpe por nivel (como mucho −60%) · Cáliz 0,3 de vida por segundo por nivel · Pluma +15% velocidad de proyectiles y mariposas.

**Niveles de los poderes.** Cada poder tiene 7 niveles; los números están en `DB.powers[k].st` (`js/datos.js`) y el texto de cada nivel se genera de esas tablas. Qué da cada nivel (del 2 al 7):

| Poder | Nivel 1 | Niveles 2 / 3 / 4 / 5 / 6 / 7 |
| --- | --- | --- |
| Ojo vigilante | Un ojo flotante dispara rayos al enemigo más cercano. | +38% daño · −6% recarga / −6% recarga · atraviesa 1 / +1 ojo · +27% daño · −6% recarga / +21% daño · −13% recarga / +1 ojo · −15% recarga · atraviesa 2 / +29% daño · −18% recarga · atraviesa 3 |
| Lunas orbitales | Lunas que giran a tu alrededor y golpean todo lo que tocan. | +40% daño / +1 luna · +14% daño · +10% órbita · giran más rápido / +13% daño / +2 lunas · +44% daño · +19% órbita · giran más rápido / +1 luna · +23% daño · +12% órbita · giran más rápido / +1 luna · +25% daño · +13% órbita · onda al golpear · giran más rápido |
| Suelo de ajedrez | Aparece un tablero bajo tus pies que daña y ralentiza. | +23% daño · −6% recarga · +9% área / +19% daño · −7% recarga · +8% área / +14% daño · −7% recarga · +8% área · +8% duración / +14% daño · −10% recarga · +7% área / +14% daño · −8% recarga · +7% área · +7% duración / +19% daño · −15% recarga · +13% área · +7% duración |
| Campana del sueño | Una campana dorada suena sobre ti: la onda daña y aturde 1 s. | +33% daño · −6% recarga · +10% área / +21% daño · −6% recarga · +9% área · aturde 1,1 s / +21% daño · −7% recarga · +8% área · aturde 1,2 s / +14% daño · −7% recarga · +8% área · aturde 1,3 s / +18% daño · −8% recarga · +7% área · aturde 1,4 s / +23% daño · −14% recarga · +13% área · aturde 1,6 s |
| Portal galáctico | Una espiral de estrellas absorbe y tritura enemigos. | +15% daño · −6% recarga · +6% área / +16% daño · −6% recarga · +6% área · +6% duración / +11% daño · −7% recarga · +9% área / +13% daño · −9% recarga · +5% área · +6% duración / +11% daño · −8% recarga · +7% área / +18% daño · −13% recarga · +7% área · +11% duración |
| Tormenta morada | Caen rayos morados sobre enemigos cercanos. | +1 rayo · +18% daño · −7% recarga / +15% daño · −8% recarga · +8% área / +1 rayo · +13% daño · −8% recarga / +15% daño · −9% recarga · +7% área / +1 rayo · +10% daño · −10% recarga / +1 rayo · +15% daño · −15% recarga · +13% área |
| Lluvia de estrellas | Un meteorito cae sobre el grupo más denso de enemigos, estalla y deja un cráter que quema 3 s. | +21% daño · −5% recarga · +8% área · quema 8/s / +17% daño · −5% recarga · +7% área · quema 9/s / +1 meteorito · +13% daño · −5% recarga · +7% área · quema 10/s / +13% daño · −6% recarga · +6% área · quema 12/s / +15% daño · −6% recarga · +6% área · quema 14/s / +1 meteorito · +16% daño · −6% recarga · +11% área · quema 17/s |
| Espejo roto | Lanzas un abanico de fragmentos de espejo hacia donde caminas. | +38% daño · −6% recarga / +1 fragmento · −7% recarga · atraviesa 1 / +23% daño · −7% recarga / +1 fragmento · +11% daño · −8% recarga / +17% daño · −8% recarga · atraviesa 2 / +2 fragmentos · +20% daño · −9% recarga |
| Champiñón de ácido | Dejas setas que explotan en ácido verde. | +24% daño · −9% recarga · +7% área / +19% daño · −9% recarga · +7% área / +16% daño · −7% recarga · +6% área / +1 seta · +16% daño · −11% recarga · +6% área / +14% daño · −8% recarga · +6% área / +16% daño · −14% recarga · +11% área |
| Hiedra de espinas | Al andar dejas un rastro de espinas que daña y frena. | +33% daño · más espinas · +11% área · +8% duración / +25% daño · +11% duración / +20% daño · más espinas · +10% área · +7% duración / +17% daño · más espinas · +9% área · +9% duración / +14% daño · más espinas · +8% área · +9% duración / +25% daño · más espinas · +12% área · +11% duración |
| Mariposas nocturnas | Un enjambre de polillas moradas persigue y muerde. | +1 mariposa / +40% daño · −7% recarga / +1 mariposa · −8% recarga / +1 mariposa · +14% daño · −8% recarga / +25% daño · −9% recarga / +1 mariposa · +15% daño · −10% recarga |
| Calavera aullante | Una calavera aúlla, atraviesa filas enteras y las empuja. | +30% daño · −8% recarga / +1 calavera · +8% daño · +10% tamaño / +14% daño · −9% recarga · +9% tamaño / +19% daño · −10% recarga · +8% tamaño / +1 calavera · +11% daño · −6% recarga · +8% tamaño / +14% daño · −12% recarga · +14% tamaño |
| Bola de lava | Una bola de lava rebota entre enemigos y los deja ardiendo. | +16% daño · −8% recarga · 4 rebotes / +23% daño · −4% recarga · quema 6/s / +11% daño · −9% recarga · 5 rebotes · quema 8/s / +17% daño · −10% recarga · 6 rebotes · quema 9/s / +1 bola · +14% daño · −6% recarga · quema 11/s / +20% daño · −12% recarga · 8 rebotes · quema 14/s |
| Linterna de almas | Una linterna flotante escupe un cono de fuego hacia el enemigo más cercano. | +31% daño · −5% recarga · +10% alcance / +10% daño · −5% recarga · +9% alcance · cono más ancho / +26% daño · −5% recarga · +8% alcance / +17% daño · −5% recarga · +8% alcance · cono más ancho / +15% daño · −11% recarga · +7% alcance / +21% daño · −13% recarga · +10% alcance · cono más ancho |
| Látigo de sombra | Un barrido de sombra gira a tu alrededor, empuja con fuerza a los enemigos pegados y te cura 1 por enemigo golpeado (hasta 5). | +30% daño · −6% recarga · +7% área / +23% daño · −7% recarga · +6% área · empuja más / +19% daño · −7% recarga · +6% área / +16% daño · −8% recarga · +6% área · empuja más / +18% daño · −8% recarga · +5% área / +23% daño · −9% recarga · +13% área · empuja más |
| Reloj roto | Una burbuja para el tiempo: los enemigos dentro se congelan, el daño que reciben se acumula y les llega ×1,5 al terminar; las balas enemigas van muy lentas dentro. | +50% daño · −6% recarga · +10% área · +10% duración / −6% recarga · +9% área · +9% duración / +33% daño · −6% recarga · +8% área · +8% duración / +25% daño · −7% recarga · +8% área · +8% duración / +20% daño · −7% recarga · +7% área · +7% duración / +17% daño · −10% recarga · +11% área · +17% duración |

**Fusiones:** dos poderes a nivel 7 en un altar de fusión (aparece tras el jefe 1) se convierten en uno más fuerte y liberan un hueco. En el juego (Fase 3): los dos poderes siguen funcionando, ocupan un solo hueco, hacen +50% de daño y ganan el efecto combinado de la tabla (`DB.fusions`).

| Poder A | Poder B | Fusión |
| --- | --- | --- |
| Lunas orbitales | Tormenta morada | Lunas Eléctricas |
| Ojo vigilante | Linterna de almas | Mirada Ardiente |
| Portal galáctico | Champiñón de ácido | Pantano del Vacío |
| Suelo de ajedrez | Campana del sueño | Reino de la Reina |
| Mariposas nocturnas | Bola de lava | Enjambre de Ceniza |
| Espejo roto | Lluvia de estrellas | Cielo Quebrado |

Efecto combinado: Lunas Eléctricas (cada luna lanza un rayo al enemigo cercano cada 1,2 s), Mirada Ardiente (los rayos de los ojos queman; linterna −30% recarga), Pantano del Vacío (cada portal brota 3 setas en su borde y estalla en ácido al cerrarse), Reino de la Reina (tableros +25% y cada uno hace sonar la campana y aturde 1,2 s), Enjambre de Ceniza (las mariposas queman; la lava rebota 2 veces más), Cielo Quebrado (cada meteorito estalla en 6 fragmentos de espejo).

En la pausa hay un Grimorio con las recetas descubiertas (se guardan entre partidas); las nuevas aparecen como "???" (solo se ve el poder de partida) hasta conseguirlas.

## Dones del Sueño (cada 10 niveles)

En los niveles 10, 20, 30… sale una elección de 3 cartas doradas: un Don. Cambia la forma de jugar, no ocupa hueco del inventario y no se repite. Los niveles 30 y 50 ofrecen Dones legendarios (borde rojo). Para que no salgan siempre los mismos, los Dones que han salido en las últimas 30 cartas (de esta y de partidas anteriores, `localStorage` `pds_giftSeen`) pesan menos: peso de su rareza ÷ (1 + veces que han salido).

| Don | Efecto | Rareza |
| --- | --- | --- |
| Tercer Ojo | +1 opción en cada subida de nivel | Épico |
| Gemelo Onírico | Un clon tuyo lanza tus poderes al 40% de daño | Legendario |
| Luna Llena | +1 proyectil a todos los poderes | Legendario |
| Sueño Lúcido | Al subir de nivel, una onda limpia la pantalla | Épico |
| Alma Doble | Resucitas una vez con la mitad de la vida | Épico |
| Gula de Cristal | Las bolitas dan +50% de exp, pero las setas curativas curan la mitad | Raro |
| Cuerpo de Niebla | 15% de probabilidad de esquivar golpes | Raro |
| Reloj Parado | Cada 30 s todo se congela 2 s | Épico |
| Corona de Espinas | Devuelves el 100% del daño de contacto | Raro |
| Ambición | Los cofres dan 1 objeto más, pero los enemigos tienen +15% de vida | Raro |
| Ojo de la Tormenta | Cada 50 bolitas recogidas, cae un rayo en cadena | Raro |
| Pacto de Lava | +40% de daño, pero no regeneras vida | Épico |
| Marea Morada | Cada 20 s una ola recorre la pantalla y empuja a todos los enemigos (no a élites ni jefes) | Raro |
| Segunda Sombra | Tu sombra repite el último poder que lanzaste (cada 2,5 s) | Legendario |
| Hambre Estelar | +0,1% de daño por enemigo muerto en la partida (máximo +30%) | Épico |
| Pies de Cristal | +25% velocidad, −20% vida | Raro |
| Cementerio Andante | Los élites que matas reviven como aliados 20 s (golpean ×3 que un gnomo aliado) | Épico |
| Ojos Prestados | Los ojos flotantes enemigos se vuelven aliados (20 s) al tocarlos | Raro |
| Sueño Febril | +30% cadencia, pero pierdes 1 de vida por segundo mientras no matas (3 s sin matar; nunca baja de 1) | Épico |
| Ruleta del Soñador | Cada nivel te da una reliquia al azar en vez de elegir (si no queda ninguna, eliges normal) | Épico |
| Luna Nueva | Cada 60 s llega una noche de 15 s en la que tus poderes hacen ×2 de daño (+100%, dentro del tope de daño) | Legendario |
| Pacto con el Gnomo | Los gnomos dan el doble de exp, pero salen el triple | Raro |
| Espejismo | Al recibir daño dejas un clon que distrae a los enemigos 3 s | Épico |
| Corazón Gigante | +100% vida, pero eres el doble de grande (y los golpes te alcanzan antes) | Épico |
| Lluvia de Oro | +50% de bolitas de 25, pero las de 1 desaparecen (su valor ×1,5 sale en bolitas de 25) | Raro |
| Vértigo | Tus proyectiles atraviesan +2 enemigos, pero patinas como sobre hielo (aceleras y frenas con retraso) | Épico |
| Último Aliento | Por debajo del 20% de vida, +80% de daño y velocidad (dentro de los topes) | Legendario |

## Jefes, cofres y objetos especiales

Cada jefe suelta una explosión de bolitas de exp (unos 3 niveles de golpe) y un cofre de jefe con 3 objetos especiales para elegir 1. Estos objetos solo salen de jefes.

| Cofre | Quién lo suelta | Contenido |
| --- | --- | --- |
| Normal (madera morada) | Élites | Sube 1, 3 o 5 poderes; hace evoluciones si cumples la receta |
| De jefe (oro) | Jefes | Elige 1 de 3 objetos especiales + 50 de Polvo de Sueño |
| Maldito (rojo) | Aparece al azar en el mapa | Objeto especial, pero con una maldición al azar (Guardián, Emboscada, Oscuridad, Prisa, Sangría o Sequía) |

Abrir un cofre tiene animación propia (se para el tiempo, brilla, giran los objetos), dura 2–3 s y se puede saltar.

| Objeto | Efecto | Lo suelta |
| --- | --- | --- |
| Diente de Helioth | Tus proyectiles queman 3 s | Helioth |
| Corona del Rey Gnomo | Cada 10 gnomos muertos, uno lucha a tu lado | Rey Gnomo |
| Corazón de Piedra | +50% vida máxima, −10% velocidad | Gigante de Piedra |
| Pieza de la Reina | El Suelo de ajedrez aparece donde mueren élites | Reina Blanca (y Rey Gnomo) |
| Espejo del Mago | Copia al azar uno de tus poderes al 50% | Mago Espejo (y Gigante) |
| Raíz Madre | Regeneras 1% de vida por segundo sobre hierba (o musgo en el Pantano) | Árbol Vivo |
| Corazón de Espora | +12% área y +0,3 vida por segundo | Madre Seta |
| Escama de Cristal | +2 armadura y +15% velocidad de proyectil | Serpiente de Cristal |
| Escama del Dragón Antiguo | Inmune al fuego (Helioth y Dragón); tus poderes de Fuego +30% | Dragón |
| Lágrima de Luna | +15% duración y +25% imán | Luna Durmiente |
| Ojo del Soñador | +15% daño y +10% suerte | El Soñador (legendario) |
| Reloj de Arena Dorado | −15% tiempo de recarga de todo | Común |
| Bolsa sin Fondo | +1 hueco de reliquia (7 en total) | Común, legendario |
| Ojo de Cristal | Ves cofres malditos y élites en el borde de la pantalla | Común |
| Atrapasueños | Cada 60 s atrae todas las bolitas del mapa | Común |
| Pluma de Fénix | Al morir, renaces una vez con toda la vida | Común, legendario |
| Libro sin Rostro | +20% exp y −8% recarga | Bibliotecario sin Cara |

Rareza por color: raro morado, épico oro, legendario rojo. Máximo 3 objetos especiales a la vez. Objetivo final: unos 40 objetos.

## Personajes

8 personajes, cada uno con poder inicial, ventaja, desventaja real y un rasgo que crece con cada nivel. Solo el Mago Estelar está disponible al principio; el resto se desbloquea con una misión y luego se compra con Polvo de Sueño.

| Personaje | Poder inicial | Ventaja | Desventaja | Rasgo por nivel | Misión para desbloquear |
| --- | --- | --- | --- | --- | --- |
| Mago Estelar | Ojo vigilante | Equilibrado | Ninguna | +1% daño | Disponible al inicio |
| Caballero Hueco | Látigo de sombra | +5 armadura | −15% velocidad | +1 armadura cada 5 niveles | Derrotar a Helioth |
| Encapuchado Rojo | Calavera aullante | 3% robo de vida | −30% vida máxima | +1% crítico | Derrotar 3 jefes en una partida |

Cada personaje tiene su modelo y color dentro de la paleta. Con maestría 5 (partidas terminadas) desbloquea un aspecto alternativo. (Fase 8: maestría = partidas terminadas con ese personaje, muerte o victoria; el aspecto gira el tono de todo el modelo y se elige en la pantalla de selección: Mago Esmeralda, Bruja de Ceniza, Gnomo Amatista, Caballero del Musgo, Astrónoma Boreal, Hijo de la Luna, Polilla Lunar y Encapuchado Abisal.)

**Cómo funciona en el juego (Fase 5):**
- Datos en `DB.chars` (`js/datos.js`). La ventaja, la desventaja y el rasgo se suman en `bonus()` con las reliquias, los objetos y los Dones, y se recortan con los topes globales (por ejemplo, la armadura del Caballero Hueco nunca pasa de 10).
- El rasgo empieza a contar desde el nivel 2 (+1% por cada nivel subido); el del Caballero Hueco da +1 de armadura en los niveles 5, 10, 15…
- **Robo de vida** (Encapuchado Rojo): cada golpe tiene un 3% de probabilidad de curar 1 de vida, como en Megabonk. Si curase el 3% del daño hecho, con miles de daño por segundo al final de la partida sería inmortal. **Crítico:** el golpe hace el doble de daño.
- **Hijo del Sol:** las setas curativas, el Látigo de sombra, el Champiñón evolucionado, la carta de curación y la regeneración (Cáliz de sangre) no le curan. Sí le curan los cofres (seta de sueño de un cofre) y los Dones.
- **Gnomo Errante:** el modelo mide 1,75 m (el resto, unos 2,5-2,7 m) y su radio de golpe es un 25% más pequeño.
- **Pantalla de selección:** sale al pulsar Jugar, antes de la dificultad. El modelo gira en el mundo del menú y debajo salen el nombre, el poder inicial, la ventaja, la desventaja y el rasgo. Los bloqueados salen en silueta oscura, con su misión y el progreso. Se recuerda el último personaje elegido.
- **Misiones:** al cumplir la misión el personaje se puede comprar con Polvo de Sueño (Fase 6): Bruja 300, Gnomo 500, Caballero 500, Astrónoma 600, Polilla 700, Hijo del Sol 900, Encapuchado 1.000 (`cost` en `DB.chars`). Quien ya los tenía desbloqueados antes de la Fase 6 los conserva gratis. Los contadores se guardan en `localStorage` (`pds_quest`) y los de gnomos y bolitas se acumulan entre partidas. "Sobrevivir 5 / 10 min" también cuenta el mejor tiempo guardado de antes.

## Progresión entre partidas

Moneda: **Polvo de Sueño**. Una partida normal de Fácil da 300–500; completar el árbol, unas 80–100 partidas.

**Cómo se gana** (`DB.dust`): bolsitas que sueltan 1 de cada 400 enemigos (3) y todos los élites (10); 15 por minuto sobrevivido; 30 por jefe y 30 más en su cofre. Todo × Polvo de la dificultad (Fácil ×1, Normal ×1,5, Pesadilla ×2,5) × (1 + nodo Polvo + Maldición) y ×2 en el sueño sin fin. Se conserva aunque mueras. Se ve en el HUD, en la pantalla de muerte o victoria (ganado y total) y en el menú. Las bolsitas (saco morado con lazo de oro) se recogen al entrar en el imán.

**Árbol de los Sueños** (`DB.tree`, pantalla desde el menú): tronco con el nodo central (El Soñador) y tres ramas que se abren hacia arriba; cada nodo pide al menos 1 rango del anterior de su rama y los enlaces se encienden con el color de la rama (Ataque fuego, Defensa cian, Fortuna oro). Precio = coste del nodo × (1 + 0,1 × rangos ya comprados): **cada compra encarece el resto un 10%** del precio base (como en Vampire Survivors; compuesto saldría ×100 al final). Se puede reiniciar gratis (devuelve todo el Polvo gastado, con confirmación). 50 rangos; completarlo cuesta unos 76.000 comprando lo más barato primero (≈90 partidas; medio árbol ≈27).

| Rama | Nodos (de dentro hacia fuera; rangos × bonus) | Nodo final |
| --- | --- | --- |
| Ataque | Filo Onírico 5 × +2% daño · Pulso Rápido 4 × −2% recarga · Sueño Amplio 4 × +2% área · Ojo Certero 3 × +2% crítico | Luna Gemela: +1 proyectil a todo |
| Defensa | Piel de Niebla 5 × +6 vida · Coraza de Piedra 2 × +1 armadura · Savia Lunar 3 × +0,1 vida/s · Pasos Ligeros 3 × +2% velocidad | Segundo Sueño: 1 resurrección por partida (30% de la vida) |
| Fortuna | Mente Despierta 5 × +3% exp · Imán Lunar 4 × +10% imán · Trébol Morado 4 × +4% suerte · Bolsa de Polvo 5 × +10% Polvo | Hilo del Destino: 2 veces volver a tirar, 2 descartar y 2 saltar por partida |
| Maldición (opcional, al lado del tronco) | 5 × +10% enemigos y +10% Polvo; precio fijo de 150 y no encarece los demás | — |

Los bonus del árbol entran en `bonus()` como un objeto más de `P.mods`, así que se suman con reliquias, Dones, objetos y personaje y se **recortan con los topes globales** (`DB.caps`). El crítico (antes solo del Encapuchado) vale para todos si compras Ojo Certero. Descartar: la carta tocada no vuelve a salir en esa partida.

**Misiones** (`DB.quests`, pantalla desde el menú, 33): matar enemigos (500 / 5.000 / 30.000; goblins, esqueletos, ojos, encapuchados, gnomos, élites), sobrevivir 3 y 8 min, bolitas, niveles 25 y 60, jefes (Helioth ×5, Rey Gnomo, Gigante, 15 jefes), evoluciones (3, 15, 2 en una partida), fusión, ganar cada dificultad y con 3 personajes, cofres, cofres malditos, 3 objetos y 5 Dones en una partida, racha de 300 y 5 min en el sueño sin fin. Dan entre 30 y 1.000 de Polvo (6.700 en total) y 11 desbloquean contenido: **8 poderes** (Látigo de sombra, Calavera aullante, Campana del sueño, Espejo roto, Lluvia de estrellas, Mariposas nocturnas, Hiedra de espinas, Reloj roto) y **3 reliquias** (Trébol podrido, Pluma de cuervo, Lupa de cristal). Lo bloqueado no sale en la subida de nivel ni en la Ruleta; el poder inicial de un personaje sí se tiene aunque esté bloqueado (y se puede subir). Los contadores se acumulan entre partidas o guardan el mejor valor en una partida; se comprueban cada 2 s y avisan con un mensaje al cumplirse.

**Guardado** (`js/progreso.js`): un solo JSON con versión (`pds_save`, `v: 1`) en `SDK.data` de CrazyGames o, fuera de CrazyGames, en `localStorage`, con Polvo, mejor tiempo, dificultades abiertas, contadores, misiones, personajes comprados y árbol. `STORE` elige uno u otro (Fase 9); si el SDK aún no tiene guardado se usa el de `localStorage`. Al cargar sin `pds_save` se migran las claves de antes (`pds_quest`, `pds_best`, `pds_unlock`). Preferencias (sonido, calidad, último personaje) y Grimorio siguen en sus claves locales.

## Escenarios

4 escenarios con sus enemigos, 3 jefes (minutos 5, 10 y 15) y una regla especial. Se desbloquean en orden.

| Escenario | Ambiente | Enemigos | Jefes (5 / 10 / 15 min) | Regla especial |
| --- | --- | --- | --- | --- |
| 1. Prado Morado | El mapa actual | Goblins, esqueletos, ojos flotantes, encapuchados rojos, gnomos raros | Helioth · Rey Gnomo · Gigante de Piedra con rayos | Ninguna (tutorial) |
| 2. Biblioteca Infinita | Suelo de ajedrez enorme, estanterías flotantes, velas | Piezas de ajedrez vivas, libros voladores, velas andantes | Reina Blanca · Mago Espejo (copia tus hechizos) · Bibliotecario sin Cara | Casillas negras que dañan cada 20 s |
| 3. Pantano Ácido | Agua verde brillante, árboles retorcidos, niebla | Sapos, setas andantes, polillas gigantes, babosas | Madre Seta · Serpiente de Cristal · Árbol Vivo | Charcos de ácido que ralentizan |
| 4. Abismo Estelar | Plataformas sobre una galaxia, ojos en el cielo | Caballeros del vacío, estrellas errantes, ojos múltiples | Luna Durmiente · Dragón Low-poly · El Soñador (jefe final) | Gravedad que empuja hacia el centro |

Cada escenario: música propia, paleta dentro de la Guía visual y unos 5 tipos de enemigo con variantes (normal, élite y rara con polvo extra).

**Biblioteca Infinita (hecha, Fase 7).** Se abre al vencer al Gigante de Piedra (botón de escenario bajo Jugar, se recuerda). Vida y daño de enemigos y jefes ×1,2 (×1,4 hasta la Fase 8).
- Ambiente: tablero de mármol lila y obsidiana con venas azules y juntas doradas (casillas de 3,2 m), estanterías sólidas con libros de colores, estanterías flotantes, velas, montones de libros, libros abiertos con brillo y estatuas; cielo morado con galaxia dorada en lugar de luna y polvo dorado en el aire. Música propia: clavecín en re menor a 84 bpm con tic-tac de reloj y órgano; jefe con tocata a 138 bpm.
- Enemigos: peón (avanza a saltos), libro volador (vuela en zigzag), caballo (se para y salta en L muy rápido), vela andante (lenta y dura; cada pocos segundos marca un círculo y estalla en llamas) y alfil (anda en diagonal y dispara). Oleadas: peones 0:00, libros 0:30, caballos 1:00, velas 2:00, alfiles 4:00.
- Variante rara (en los dos escenarios): 1 de cada 250 enemigos normales sale dorado y brillante, con ×3 de vida; suelta 6 de Polvo y una bolita de 25.
- Jefes: **Reina Blanca** (carga en línea recta con aviso; tablero de casillas que se iluminan a tu alrededor; cruz de 8 rayos blancos. Segunda fase: anillo de balas al final de la carga y segunda oleada de casillas del otro color). **Mago Espejo** (copia tus hechizos: según la escuela de uno de tus poderes lanza anillos, círculos de vacío, abanico de ácido o espiral de fuego, y avisa con el nombre; se teletransporta sobre ti con aviso. Segunda fase: copia 2 poderes a la vez y suelta un anillo al aparecer). **Bibliotecario sin Cara** (estanterías que caen en franjas paralelas; espiral de páginas; tomo gigante que cae en un círculo grande. Segunda fase: dos tomos). Invocaciones: peones, libros y alfiles. Cofres de jefe: Pieza de la Reina, Espejo del Mago y Libro sin Rostro.
- Regla: cada 20 s las casillas negras laten en rojo 2,5 s y luego arden (8 de daño × curva; a los enemigos normales que pisan negras, 35% de su vida). Basta con estar en una blanca.

## Setas curativas (sustituyen a las pociones)

No hay pociones: ni los enemigos ni los jefes sueltan curación.

- Cada 30-45 s (dividido entre 1 + suerte) crece una seta del suelo cerca del jugador, fuera de la pantalla o en el borde. Como mucho 3 a la vez. Además, cada élite y cada Helioth dejan una al morir.
- Crece en unos 2 s con un pequeño rebote, tierra y esporas, y tiene un brillo verde ácido y un haz de luz que se ven de lejos. Si queda fuera de la pantalla, un indicador en el borde la señala.
- Al pasar por encima te la comes: cura el 20% de la vida máxima, con partículas y sonido.
- El Don **Gula de Cristal** las deja en la mitad y al **Hijo del Sol** no le curan (en el código, `healK()` en `js/dones.js`; Gula de Cristal activa desde la Fase 4, Hijo del Sol en la Fase 5).
- Valores en `DB.balance.heal`.

## Experiencia en bolitas y sensación de juego

| Bolita | Valor | Color |
| --- | --- | --- |
| Pequeña | 1 | Cian |
| Mediana | 5 | Morado |
| Grande | 25 | Oro |
| De jefe | 100 | Rojo con aura |

- Vuelan hacia ti con estela y "pop" que sube de tono en racha. Con más de 300 en el suelo, la nueva se suma a una cercana al sitio donde muere el enemigo (o la más lejana del jugador se mueve allí): la exp nunca se pierde lejos.
- Golpe: parpadeo blanco, pequeño retroceso y número de daño (críticos en oro).
- Muerte: se disuelve en partículas de su color, sin gore.
- Jefe: 2 s de presentación con su nombre, pausa de impacto y cámara lenta al morir.
- Subir de nivel: anillo de luz que empuja enemigos cercanos.
- Temblor de pantalla leve solo en golpes grandes, con opción para quitarlo.
- Animaciones: mago (reposo, correr inclinado, hechizo, golpe, morir); enemigos (aparecer del suelo, andar con balanceo propio, atacar, morir); élites y jefes con aviso antes de atacar.
- Límites: 400 enemigos, 300 bolitas, un solo sistema de partículas, fluido en móvil.

## Equilibrio: enemigos frente al poder del jugador

Regla principal: el daño del jugador crece más rápido que la vida de los enemigos normales, así que te sientes cada vez más fuerte. El peligro viene de la cantidad de enemigos, de los élites y de los jefes.

**Curvas de referencia** (t = minuto, escenario 1, árbol a medias)

| Minuto | Vida de enemigos | Daño de enemigos | Enemigos a la vez | Nivel esperado | Daño esperado del jugador |
| --- | --- | --- | --- | --- | --- |
| 0 | ×1 | ×1 | 30 | 1 | ×1 |
| 5 | ×1,9 | ×1,3 | 150 | 15 | ×4 |
| 10 | ×3,4 | ×1,6 | 300 | 30 | ×12 (1 evolución) |
| 15 | ×5,5 | ×1,9 | 400 | 45 | ×30 (2–3 evoluciones) |
| 15+ | ×1,15 por minuto extra | +6% por minuto | 400 | — | Pesadilla acaba contigo |

Fórmulas: vida = 1 + 0,12·t + 0,012·t²; daño = 1 + 0,06·t; velocidad +2% por minuto (tope +30%).

**Élites y jefes**
- Élite: 40 veces la vida de un enemigo normal de ese minuto; ataque con aviso.
- Jefes ajustados por tiempo para matarlos con la build esperada: jefe 1 en 45–60 s, jefe 2 en 60–90 s, jefe final en 90–120 s. Vida = ese tiempo × DPS esperado en ese minuto (medido con simulaciones).
- 2–3 ataques con aviso por jefe; objetivo: un buen jugador pierde entre el 40% y el 60% de su vida en cada jefe (el bot, que juega peor, pierde más).
- **Segunda fase al 50% de vida:** se enfurece (aviso en pantalla), se mueve un 30% más rápido, los avisos duran un 30% menos y gana ataques nuevos o combinados: Helioth = doble anillo de fuego, espiral de fuego y anillo + lluvia de fuego a la vez; Rey Gnomo = anillo de 10 bolas de ácido al caer de cada salto y abanico + salto a la vez; Gigante de Piedra = el puñetazo suelta un anillo de 12 chispas y tormenta de rayos + rayo recto a la vez.
- **Invocaciones:** durante el combate, cada 14 s (9 s en la segunda fase) se abren portales violetas a 7-10 m del jugador de los que salen enemigos: Helioth 4 ojos, Rey Gnomo 5 gnomos, Gigante 6 esqueletos (+3 en la segunda fase). Helioth tiene además lluvia de fuego (círculos naranjas sobre ti y alrededor).

**Fuentes de poder**

| Fuente | Peso máximo | Regla |
| --- | --- | --- |
| Niveles y poderes | Base del cálculo | Incluidos en la tabla de arriba |
| Evoluciones | ×2–×3 el poder evolucionado | La primera hacia el minuto 6–8; el jefe 2 la da por hecha |
| Fusiones | ×1,5 sobre los dos poderes | Valen sobre todo por liberar hueco |
| Dones | ×1,1–×1,3 cada uno | Legendarios solo en niveles 30 y 50 |
| Objetos de jefe | ×1,1–×1,25 cada uno | Máximo 3 |
| Árbol completo | ×1,6 en total | Se ajusta con árbol a medias |
| Personajes | Ventaja ≈ desventaja | Todos llegan al min 15 con una partida media |

**Reliquias y topes globales** (desde la Fase 2; en `DB.relics[k].bonus` y `DB.caps`)

| Reliquia | Por nivel (5 niveles) | Máximo con la reliquia |
| --- | --- | --- |
| Orbe arcano | +8% daño | +40% |
| Reloj de arena | −6% recarga | −30% |
| Lupa de cristal | +8% área | +40% |
| Corazón astral | +15% vida máxima (y cura entero) | +75% |
| Cáliz de sangre | +0,15 vida/s | 0,75/s |
| Escama de dragón | +1 armadura (resta 1 a cada golpe) | 5 |
| Botas de niebla | +6% velocidad | +30% |
| Imán de cristales | +20% radio de recogida | +100% |
| Vela negra | +8% duración | +40% |
| Trébol podrido | +8% suerte (setas curativas cada (30-45 s) / (1 + suerte); más cofres de 3 y 5; bolitas dobles con probabilidad suerte / 2) | 40% |
| Pluma de cuervo | +10% velocidad de proyectil | +50% |
| Espejo gemelo | +1 proyectil (solo 2 niveles) | +2 |

Topes sumando **todas** las fuentes (reliquias, árbol, Dones, objetos y personaje). Los bonus del mismo tipo se **suman**, no se multiplican, y luego se recortan al tope:

| Bonus | Tope |
| --- | --- |
| Daño | +150% |
| Recarga | −50% |
| Área | +100% |
| Velocidad de movimiento | +60% |
| Proyectiles | +3 |
| Armadura | 10 (cada golpe hace como mínimo 1 de daño) |
| Esquiva | 30% |
**Pantano Ácido (hecho, Fase 7).** Se abre al vencer al Bibliotecario sin Cara. Vida y daño de enemigos y jefes ×1,3 (×1,9 hasta la Fase 8).
- Ambiente: barro morado con vetas violetas, manchas de musgo verde oscuro, charcos y lagunas de ácido verde que brillan con reflejos que se mueven, árboles retorcidos con raíces, ramas caídas, musgo colgando que brilla y hongos de repisa, setas gigantes (rojas, moradas, naranjas o azules) con puntos de luz y láminas verdes, raíces en arco, juncos, tocones con hongos; niebla baja en dos capas a ras de suelo, cielo morado con neblina tóxica en el horizonte, luna verde y esporas verdes en el aire. Música propia: bordón en mi frigio a 66 bpm con gotas con eco, croar de sapos y burbujeo; jefe con tambores tribales, maracas, bajo y línea ácida a 132 bpm.
- Enemigos: sapo (se agacha y da saltos largos), polilla gigante (vuela, da vueltas a tu alrededor y se lanza en picado), seta andante (de cerca se para y suelta una nube de esporas con aviso que deja un charco), babosa (lenta y dura, deja un rastro de ácido que frena) y planta carnívora (se planta a 9 m y escupe ácido). Oleadas: sapos 0:00, polillas 0:30, setas 1:00, babosas 2:00, plantas 4:00. Élites: sapo, polilla, seta y babosa.
- Jefes: **Madre Seta** (nube de esporas sobre ti que deja charcos; setas que brotan en fila desde ella; anillo de esporas. Segunda fase: más esporas, tres filas en abanico y doble anillo). **Serpiente de Cristal** (cuerpo de 14 segmentos que sigue el rastro de la cabeza; embestida en línea recta; cristales que brotan en anillo a tu alrededor y luego bajo ti; anillo de esquirlas. Segunda fase: embiste dos veces y suelta esquirlas al acabar, doble anillo). **Árbol Vivo** (raíces en abanico hacia ti; zarpazo de raíces bajo tus pies; lluvia de frutos ácidos que dejan charcos. Segunda fase: cinco raíces, anillo de raíces tras el zarpazo y más frutos). Invocaciones: setas, sapos y plantas carnívoras. Cofres de jefe: Corazón de Espora, Escama de Cristal y Raíz Madre.
- Regla: dentro de los charcos de ácido (fijos del mapa y los que dejan babosas, esporas y frutos) el jugador va al 55% de velocidad (`BAL.acid.slow`).

**Abismo Estelar (hecho, Fase 7).** Se abre al vencer al Árbol Vivo. Vida y daño de enemigos y jefes ×1,7 (×2,5 hasta la Fase 8). Es el último escenario: al vencer a El Soñador sale la pantalla final del juego.
- Ambiente: plataformas de piedra morada oscura con venas de rayos y canto que brilla (celdas de un diagrama de Voronoi de 11 m, con grosor dibujado en el suelo); entre ellas, cristal invisible sobre una galaxia en espiral que se ve 90 m más abajo y se mueve con la cámara (paralaje), con estrellas. Cristales flotantes, trozos de asteroide, faroles de estrella, columnas rotas de mármol lila, ojos enormes sobre tallos y obeliscos con un ojo arriba. Cielo con nebulosas, mil estrellas y cinco ojos gigantes; en lugar de luna, un ojo violeta; horizonte de islas flotantes con torres de ventanas doradas y planetas con anillo; polvo cósmico blanco azulado. Música propia: bordón en do sostenido menor a 60 bpm con campanas de cristal con mucho eco, barridos cósmicos y estrellas que caen; jefe con bombo, bajo, arpegio de estrellas y coro a 140 bpm.
- Enemigos: estrella errante (enemigo normal y débil desde el minuto 0:30: flota recta hacia ti, sin embestidas ni disparos; la versión «fugaz» que salía disparada se quitó porque parecía un fallo), caballero del vacío (se agacha y embiste muy rápido cuando te tiene a menos de 8 m), medusa estelar (avanza a impulsos; de cerca se para y suelta una descarga con aviso), asteroide (lento y duro; rueda cada vez más rápido hasta alcanzarte) y ojos múltiples (se queda a 7-10 m dando vueltas y dispara). Oleadas: estrellas 0:00, caballeros 0:30, medusas 1:00, asteroides 2:00, ojos 4:00. Élites: caballero, medusa, asteroide y ojos múltiples.
- Jefes: **Luna Durmiente** (media luna en U dormida con gorro de dormir; nana de dos anillos de estrellas desfasados, polvo lunar sobre ti y medias lunas en abanico. Segunda fase: abre los ojos de oro, más polvo, cinco medias lunas y eclipse, un círculo enorme a su alrededor que suelta estrellas). **Dragón Low-poly** (cuerpo de facetas, alas de membrana, cola y cuatro patas; aliento de fuego en abanico, vuelo en picado sobre tu posición y lluvia de meteoritos. Segunda fase: cinco llamaradas, anillo de fuego al aterrizar y aliento + meteoritos a la vez). **El Soñador** (jefe final: figura colosal sobre un remolino de galaxia, cuatro brazos, cara de porcelana dormida con tercer ojo, corona de rayos, anillo de órbita y halo de ocho ojos; mirada de los ojos del halo con rayos sobre ti, rayos del sueño que salen girando a su alrededor, salto sobre ti y **recuerdos**: repite un ataque de Helioth, del Gigante, de la Reina Blanca o de la Serpiente de Cristal. Segunda fase: despierta (ojos de oro, halo rojo), más rápido y a veces combina dos ataques; al 25% abre el tercer ojo y cada ataque suelta además un anillo de estrellas). Invocaciones: estrellas errantes, caballeros y ojos múltiples. Cofres de jefe: Lágrima de Luna, Escama del Dragón Antiguo (deja de salir en Helioth) y Ojo del Soñador.
- Dificultad al empezar: el ×1,7 del escenario sube poco a poco desde ×1 en los 5 primeros minutos equivalentes (`ramp`), porque con nivel 1 casi no se podía matar ni subir de nivel. Con el bot (Fácil, medio árbol, 20 partidas): nivel 6 en el minuto 1 y 15 en el 3; todos llegan vivos al minuto 3.
- Luna Durmiente suavizada: 30% menos de daño en todos sus ataques (contacto 3, nana 2, polvo 3,5, medias lunas 4, eclipse 6) y ataques cada 3,8 s (2,8 s en la segunda fase). Bot en Fácil con medio árbol: la vencen 12 de 17 (antes 8 de 19) y mueren contra ella 5 (antes 11).
- Regla: la gravedad te arrastra hacia el centro del mapa (0,03 m/s por metro de distancia, como mucho 2,2 m/s; un agujero negro morado marca el centro). Cada 24 s hay una marea gravitatoria: 2 s de aviso (el suelo y la espiral laten) y 4 s con la gravedad ×1,8 (`BAL.gravity`).. No afecta al duelo de prueba.
- Equilibrio (Fácil, 3 rondas de 20 partidas, medio árbol / árbol completo). Ronda 1: 0/20 / 1/20, muerte mediana 3,4 / 4,3 min; la Luna mataba a casi todos → enemigos con ≈30% menos vida y algo menos de daño, embestida del caballero ×3 en vez de ×4, Luna 1000 → 700 de vida. Ronda 2: 0/20 / 2/20 (la Luna cae en 16 de 19 con el árbol completo; los élites hacen el 36-40% del daño recibido) → la estrella fugaz deja de ser élite, Luna 550. Ronda 3: 0/20 / 0/20, muerte mediana 4 / 5,9 min; con el árbol completo la Luna cae en 16 de 20 (84% de vida perdida) pero el Dragón mata a 8 de 9. **Pendiente:** los élites siguen haciendo el 40-49% del daño recibido (su golpe en área × 2,5 del escenario) y el Dragón es demasiado duro; bajar el daño de los élites en este escenario y la vida o el aliento del Dragón, y volver a medir.
- Pantalla final: al caer El Soñador, la victoria cambia a «El sueño ha terminado» con fondo de galaxia, un epílogo y botón de Créditos (además de seguir sin fin, volver a empezar o menú).

En el código: `bonus(tipo)` en `js/juego.js` suma las reliquias y la lista `P.mods` (ahí entrarán árbol, Dones, objetos y personaje como objetos `{ dmg: 0.1, ... }`) y aplica `DB.caps`.

**Escenarios y dificultad opcional**
- Multiplicador de vida y daño por escenario: ×1; ×1,2; ×1,3; ×1,7 (Fase 8; antes ×1,4; ×1,9; ×2,5).
- Nodo "Maldición" en el árbol (opcional): +10% enemigos y +10% Polvo por rango.

**Objetivos**
- Jugador nuevo: muere entre el minuto 6 y 9.
- Árbol a medias: llega al minuto 15 la mitad de las veces.
- Nivel 15 en el min 5, 30 en el 10, 45 en el 15.
- Ningún poder hace más del 40% del daño total en una build normal.

**Partidas simuladas:** modo `?sim` con un bot que se mueve en círculos, elige mejoras al azar y juega a ×10 sin dibujar. Registra minuto de muerte, nivel por minuto, DPS, reparto de daño por poder y tiempo para matar cada jefe. Se crea en la Fase 1; después de cada fase se lanzan 50 partidas y se ajustan los números.

## Pendiente: mejoras visuales de jefes

Revisado por el dueño con el modo de prueba (diciembre 2026). Problema común: parecen muñecos de bloques con caras planas o tapadas; les falta silueta propia, detalle y la textura de la Guía visual. Objetivo: que cada uno se reconozca solo por la silueta y encaje con el estilo CGI de los 90. Los 5 personajes por código ya están rehechos (diciembre 2026), y también la Reina Blanca (reina de ajedrez de porcelana agrietada de ≈9 m: base de pieza, vestido que sube estrechándose, gorguera en abanico, corona de puntas con perlas y cetro) y el Mago Espejo (máscara de espejo que refleja el cielo, capa abierta con fragmentos incrustados, hombreras de esquirlas y manos a la vista que brillan con el color de la escuela que copia). Quedan por revisar los demás jefes.

Hacerlo con capturas del modo de prueba (Duelo 1 vs 1) a distancia de juego y de cerca, antes y después.

## Plan por fases

1. **Base de datos, bolitas y simulador:** poderes, reliquias y objetos en tablas de datos; inventario 6 + 6; pausa con tu build; exp en bolitas; curvas de dificultad de la sección Equilibrio y modo `?sim`.
2. **Poderes y reliquias nuevos:** los 10 poderes y 7 reliquias que faltan, con 7 niveles.
3. **Evoluciones, fusiones y cofres de élite:** élites, cofre normal, recetas y Grimorio.
4. **Jefes, cofres de jefe y Dones:** estructura de 15 min con 3 jefes, objetos especiales, Dones y modo Pesadilla.
5. **Personajes:** los 8 personajes y pantalla de selección.
6. **Polvo de Sueño, Árbol y misiones:** moneda, árbol, misiones, desbloqueos y guardado.
7. **Escenarios 2, 3 y 4:** uno por prompt.
8. **Pulido:** animaciones, sensación de golpe, números de daño y ajuste final del equilibrio. Cada fase anterior ya revisa sus números con el simulador.
9. **CrazyGames:** SDK, anuncios con recompensa (revivir), guardado en la nube y envío.

## Estado

- **Fase 1 (hecha):** tablas de datos (`DB`), inventario 6 + 6, pausa con la build, bolitas de 1/5/25/100, curvas de dificultad y modo `?sim`. Diferencias provisionales con este documento: Helioth sigue a las 2:30 hasta la Fase 4 (vida ajustada para matarlo en ~45-60 s con la build de ese minuto); los poderes mantienen sus niveles actuales (5-6) hasta la Fase 2; las oleadas se retrasan para que los 2 primeros minutos sean tranquilos (esqueletos 2:00, encapuchados 4:00). Con solo un jefe, el bot que sobrevive a Helioth suele llegar al minuto 15: la presión del final llegará con élites y jefes (Fases 3 y 4).
- **Fase 2 (hecha):** 16 poderes y 12 reliquias activos, con 7 niveles por poder; las 8 evoluciones nuevas definidas (sin activar). Cada poder nuevo tiene efecto visual, sonido e icono propio. Cambios de diseño: en la subida de nivel, lo que ya tienes sale el doble de a menudo (para que las builds se completen); la Linterna apunta al enemigo más cercano en vez de hacia donde caminas (si no, con el jugador huyendo casi no hacía daño). Equilibrio tras 3 rondas de 20 partidas: en las partidas que llegan al minuto 10, 5 de 11 tienen un poder por encima del 40% (casi siempre builds con solo 2-3 poderes); después se bajó la Lluvia de estrellas un 20% y se subió el Espejo roto un 30% sin volver a simular. Con 28 mejoras posibles la build se reparte más y el bot es más débil que en la Fase 1: sobrevive 9 de 20 y tarda ~2 min en matar a Helioth (objetivo 45-60 s); se reajustará con élites, cofres y evoluciones (Fases 3-4).
- **Fase 3 (hecha):** élites, cofre normal, 16 evoluciones, altar de fusión con 6 fusiones, Grimorio y setas curativas.
  - Élites a las 2:30, 4, 6:30, 8, 11:30 y 13, pero nunca mientras hay un jefe: el de las 2:30 sale al morir Helioth (y los que tocan durante un jefe esperan a que muera, separados 8 s). Son un enemigo de la oleada (×1,8 de tamaño) con aura roja y dorada, 40 veces la vida de uno normal y el doble de daño por contacto; cada 4 s se paran, marcan un círculo rojo durante 0,9 s y golpean en área. Sueltan un cofre normal y 2 bolitas de 25.
  - Helioth suelta también un cofre normal (el cofre de jefe llega en la Fase 4) y, la primera vez, hace aparecer el altar de fusión a unos 16 m.
  - Cofre normal: madera morada con oro y haz de luz. Al tocarlo se para el tiempo: tiembla, se abre con rayos de luz, giran los premios y aparece la lista (2,5 s; se salta tocando). Sube 1, 3 o 5 cosas (6% y 30%, más con suerte); si cumples una receta, la primera es la evolución.
  - Para que las evoluciones lleguen, la reliquia que falta para evolucionar un poder que ya está a nivel 4 o más sale el triple de a menudo en la subida de nivel.
  - Indicadores en el borde de la pantalla para cofres, setas curativas y el altar (cuando hay una fusión lista).
  - Equilibrio: quitar las pociones (curaban ~0,8 de vida/s de media) hizo el juego mucho más difícil (ronda 1: sobrevive 1 de 20, muerte mediana 4,6 min, casi siempre contra Helioth). Se compensó con vida del jugador 115 y Helioth más suave (contacto 8, disparos 4). Ronda 2 (20 partidas): muerte mediana 7,3 min (objetivo del jugador nuevo: 6-9), Helioth muere en 10 de 20 (102 s de media), 0,6 élites y 1,1 cofres por partida, 172 de vida curada con setas por partida. El bot (mejoras al azar) casi nunca llega a nivel 7 + reliquia, así que en la simulación apenas hay evoluciones (4 en 20 partidas en la ronda 1, la primera hacia el min 7); un jugador que elige bien sí las alcanza.
- **Ajuste tras la Fase 3:** con 300 bolitas en el suelo la exp nueva se iba a la bolita más lejana (fuera de pantalla) y parecía que no salían bolitas; ahora se suma a una cercana al sitio. Exp por nivel `5 + 9·nivel + 0,09·nivel²` (más rápida al principio), setas curativas cada 30-45 s y una más al morir cada élite y Helioth. Simulación (20 partidas): nivel 15,7 en el min 5 y 37 en el min 10, sobreviven 12/20, 3,3 élites y 5,3 cofres por partida, 32 evoluciones en 11 partidas (la primera hacia el min 10), 5 fusiones.
- **Más ajustes tras la Fase 3:** indicador de Helioth en el borde de la pantalla (color fuego); las bolitas a menos de 3 veces el radio del imán se acercan despacio y aceleran al entrar en el imán; el altar abre un menú con las 6 fusiones (eliges cuál hacer o sales; las que faltan salen en gris con lo que necesitas). La atracción sube mucho la exp recogida: con la fórmula anterior el bot llegaba al nivel 20 en el min 5 y 36 en el 10 (20 partidas; sobreviven 15/20, Helioth en 41 s de media, 7,9 cofres y 33 evoluciones). Con la exp que recogió cada minuto se recalculó la curva para 15 en el min 5 y 30 en el 10: `3 + 19,2·nivel + 0,56·nivel²`, con los 4 primeros niveles más baratos para que el principio no sea lento (sin volver a simular).
- **Fase 4, primera mitad (hecha): estructura de 15 minutos y jefes.** Helioth al minuto 5, Rey Gnomo al 10 y Gigante de Piedra al 15, cada uno con 2 s de presentación (sale del suelo delante del jugador, mundo a cámara lenta, nombre y título) y 3 ataques con aviso en el suelo; marcados en el borde de la pantalla. Rey Gnomo: salto aplastante sobre tu posición (círculo r 3,4, 14 de daño), abanico de bolas de ácido (5, o 7 bajo el 50% de vida; 6 de daño) y llamada de 6-8 gnomos. Gigante de Piedra: puñetazo al suelo delante de él (r 4,4, 20), tormenta de 6-9 rayos (uno sobre ti, 12) y rayo recto de 20 m (16). Al vencer al Gigante: pantalla de victoria y opción de seguir en modo Pesadilla (×1,15 de vida por minuto pasado el 15, ya en `DB.curve`). Sin el jefe de las 2:30, los élites ya no esperan; los jefes siguen soltando cofre normal (el cofre de jefe, los objetos especiales y los Dones quedan para la segunda mitad) y una lluvia de bolitas que crece con cada jefe.
  - Equilibrio (3 rondas de 20 partidas, el bot juega hasta vencer al Gigante o el minuto 20 y sale de los avisos). Ronda 1 (exp como antes, Helioth 3200): sin las recompensas de las 2:30 el bot llegaba al nivel 11,7 en el minuto 5 y moría en el 5,8 de mediana. Exp ×0,7 (`xpMul`) y vida del jugador 130. Ronda 3: nivel 16 / 33 / 47 en los minutos 5 / 10 / 15 (objetivo 15 / 30 / 45); Helioth (2000 de vida) muere en 48 s de media (objetivo 45-60), Rey Gnomo (10000) en 88 s (60-90), Gigante (58000) en 188 s (90-120): se bajó a 32000 sin volver a simular. Vencen al Gigante 6 de 20 (minuto 18 de media). Pendiente: 10 de 19 bots mueren contra Helioth (muerte mediana 5,5 min; objetivo del jugador nuevo 6-9): el daño viene sobre todo de élites (19%), esqueletos (18%) y disparos (11%), no del jefe; se revisará con el cofre de jefe y los Dones.
- **Ajuste tras la Fase 4 (primera mitad):** el altar de fusión era difícil de encontrar (solo se marcaba con una fusión lista y se quedaba atrás en el mapa). Ahora sale al morir Helioth o en el minuto 6, siempre está marcado en el borde (apagado si aún no puedes fundir) y, si te alejas más de 40, reaparece a 16 m de ti.
- **Fase 4, segunda mitad (hecha): objetos especiales, cofres de jefe y malditos, y Dones del Sueño.**
  - Cofre de jefe (oro, más grande, haz de luz alto): cada jefe lo suelta en vez del cofre normal. Misma animación (tiembla, se abre, giran los objetos; se salta tocando) y luego 3 cartas de objeto para elegir 1 (4 con Ambición) o renunciar; si cumples una receta, también hace la evolución. Siempre sale al menos un objeto del propio jefe; el resto, de su lista y de los comunes, por rareza (raro 3, épico 2, legendario 0,5 / 1 / 1,6 según el jefe). Como mucho 3 objetos: con 3, al elegir uno eliges cuál soltar. Mientras no existan la Reina Blanca, el Mago Espejo, el Árbol Vivo y el Dragón, sus objetos salen en los jefes actuales: Helioth (Diente de Helioth; la Escama del Dragón ya sale en el Dragón), Rey Gnomo (Corona, Pieza de la Reina; la Raíz Madre ya sale en el Árbol Vivo) y Gigante (Corazón de Piedra, Espejo del Mago). El Polvo de Sueño del cofre llega con la tienda/árbol.
  - Cofre maldito (rojo sangre con gema verde): desde el minuto 2, cada 100-160 s, aparece a 20-32 m si tienes hueco de objeto y no hay jefe; dura 75 s y solo se marca en el borde con el Ojo de Cristal. Ofrece 1 objeto de cualquier lista; si lo coges, los enemigos que aparecen en los 2 min siguientes tienen +20% de vida (el reloj se pone rosa).
  - Detalles de los objetos: el Diente quema 3 s (15% del daño del proyectil por segundo); la Corona trae un gnomo aliado cada 10 gnomos muertos (como mucho 3: el siguiente sustituye al más viejo; 30 s o hasta que muere, con barrita de vida; dorado y cian con corona pequeña y brillo; va solo al enemigo más cercano, lo embiste cuerpo a cuerpo, vuelve contigo si se aleja más de 12 m y se marca en el borde si no se ve); la Pieza de la Reina deja un tablero también donde mueren los jefes; el Espejo del Mago elige al cogerlo un poder que hace +50%; la Escama del Dragón hace inmune al fuego de Helioth y suma +30% al daño de los poderes de Fuego dentro del tope de daño; la Pluma de Fénix se consume al usarla.
  - Dones del Sueño: en los niveles 5, 10, 15… (después de la subida de nivel) 3 cartas doradas que entran girando, con brillo; los legendarios (borde rojo) solo en los niveles 25 y 50 (ese nivel los ofrece primero). Ajustes: el Sueño Lúcido quita la mitad de la vida máxima a los enemigos normales a 15 m y los empuja (limpiar la pantalla entera hacía al bot casi inmortal); la Corona de Espinas devuelve el daño de contacto (con tu bonus de daño) cada 0,5 s a quien te toca; el Reloj Parado congela 2 s a los enemigos normales; el Ojo de la Tormenta lanza un rayo que salta entre 8 enemigos.
  - Topes: objetos y Dones con bonus (`mods`) se suman en `bonus()` con las reliquias y se recortan con `DB.caps`.
  - Equilibrio (3 rondas de 20 partidas). Ronda 1: demasiado fácil (vencen al Gigante 16/20, Gigante en 69 s, nivel 38 en el minuto 10). Se rebajó el Sueño Lúcido, daño enemigo 1 + 0,1·t y Gigante 46000. Ronda 2: Gigante 95 s, vencen 11/20, muerte mediana 6,5 min. Ronda 3 (vida del jugador 120, daño enemigo 1 + 0,12·t): Helioth 45 s, Rey Gnomo 61 s, Gigante 89 s, muerte mediana 8,0 min (de los 7 bots que mueren; vencen 13/20), nivel 17 / 39 / 60 en los minutos 5 / 10 / 15, 2,8 objetos y 9 Dones por partida. Después se subió el Gigante a 50000 (≈97 s esperados) sin volver a simular. Pendiente: el bot que sobrevive a Helioth suele llegar al final; con el árbol de mejoras (Fase 5) habrá que endurecer la segunda mitad.
- **Colisiones y reliquias (después de la Fase 2):** torres, árboles grandes y caras de piedra bloquean al mago y a los enemigos (círculos; los enemigos rodean el obstáculo por un lado fijo). Setas, matas, cristales y rocas pequeñas no chocan. Ni enemigos ni bolitas aparecen dentro de un obstáculo. Reliquias rebajadas a los valores de la tabla de Equilibrio y topes globales en `DB.caps`. Simulación de 20 partidas sin errores: sobreviven 8/20, Helioth muere en 9 de 20 (79 s de media).
- **Dificultades y ritmo (antes de la Fase 5):**
  - Fallos: el Reloj Parado ahora congela 2 s a todos los enemigos normales, también a los que aparecen, con la animación parada, sin disparar y la pantalla teñida de azul. El Atrapasueños salta a los 3 s de cogerlo y luego cada 60 s, y trae todas las bolitas del mapa a gran velocidad (más rápido cuanto más lejos).
  - Dificultades Fácil / Normal / Pesadilla (ver Bucle de partida) con desbloqueo en `localStorage`. El "Seguir en Pesadilla" de la victoria pasa a llamarse "Seguir sin fin".
  - Ritmo: mago +10% (6,6); 45 enemigos a la vez desde el inicio y grupos más grandes; oleada de relleno si hay pocos enemigos a menos de 20 m; nivel ≈5 en el minuto 1; racha de muertes en el HUD (premio de 12 bolitas cada 100); explosión de partículas con 8 muertes en 0,4 s; destello dorado y sonido más fuerte al subir de nivel.
  - Equilibrio (3 rondas de 20 partidas por dificultad). Ronda 1 (todos los jefes ×1): Fácil 15/20, Normal 15/20, Pesadilla 7/20; nivel 86 en el minuto 10 de Normal por la exp extra. Ronda 2 (exp más cara y menos relleno): Fácil 6/20, Normal 8/20, Pesadilla 7/20; Helioth mata a casi todos los que mueren. Ronda 3 (exp de la ronda 1, relleno suave, `bossHp` Fácil 0,45/0,7/1, Normal 1,4/4/1,2, Pesadilla 1,6/5/1,5): Fácil 9/20, Normal 14/20, Pesadilla 10/20. **No se cumplen los objetivos** (Fácil casi siempre, Normal 50%, Pesadilla <20%): al encoger las curvas a 10 min, Fácil sube de dificultad más deprisa al principio y es más difícil que Normal en los minutos 2-5; y quien pasa el primer jefe se dispara (nivel 100+) y casi siempre gana. Pendiente: no encoger el principio de Fácil y subir más la vida y el daño de Pesadilla.
- **Más difícil, jefes con segunda fase y 15 Dones nuevos (antes de la Fase 5):**
  - Jefes: segunda fase al 50% (más rápidos, avisos ×0,7, ataques nuevos y combinados), invocaciones cada 14 s / 9 s y lluvia de fuego de Helioth (ver Jefes). Rey Gnomo: contacto 12, salto 20, ácido 9; Gigante: contacto 14, puñetazo 24, rayos 14, rayo recto 20; Helioth: lluvia 10 (`DB.balance.bosses`, `bossP2`, `bossSummon`).
  - Dones cada 10 niveles (legendarios en el 30 y el 50), 15 Dones nuevos (27 en total) y menos peso para los que han salido hace poco. `mods` de un Don puede ser una función (Hambre Estelar, Luna Nueva, Último Aliento): se suma en `bonus()` con los topes.
  - Equilibrio (3 rondas de 20 partidas por dificultad; el simulador muestra ahora la vida perdida contra cada jefe). Ronda 1 (enemigos Fácil ×1,15, Normal ×1,5, Pesadilla ×2): vencen Fácil 13/20, Normal 6/20, Pesadilla 5/20; quien pasa a Helioth casi siempre gana. Ronda 2 (más vida y daño de enemigos y más vida del Rey Gnomo y el Gigante): Fácil 4/20, Normal 2/20, Pesadilla 0/20. Ronda 3 (Fácil ×1,15 y jefes 0,45/0,8/1,2; Normal ×1,5 y 1,4/4,5/1,4; Pesadilla vida ×2,3, daño ×2,1, cantidad ×1,8 y 1,6/7/2,5): Fácil 9/20, Normal 1/20, Pesadilla 0/20. El bot pierde de media un 89-113% de su vida contra Helioth (muere muchas veces contra él), 74-86% contra el Rey Gnomo y 57-64% contra el Gigante; un buen jugador, que esquiva mejor, debería quedarse en el 40-60%. Con 20 partidas el ruido es de ±10 puntos (Normal dio 6/20 y 1/20 con casi los mismos enemigos). Después se bajó la vida de los jefes de Fácil (0,45/0,7/1,1) y Normal (1,3/4/1,2) sin volver a simular, buscando 60% y 25%. Pendiente: medir con 50 partidas por dificultad.
- **Rework de poderes y aliados (antes de la Fase 5):**
  - Lunas orbitales: niveles 5-7 con 5/6/7 lunas, órbita 3,4/3,8/4,3 y daño 13/16/20 (siguen sumando Espejo gemelo y Lupa); a nivel 7 cada golpe suelta una onda (50% del daño, radio 1,6 × área).
  - Lluvia de estrellas: cae sobre el grupo más denso de enemigos a menos de 14 m (cada meteorito busca otro grupo), 1-3 meteoritos, recarga 4,2 → 3 s, daño 34 → 81 en radio 2,6 → 4 y un cráter de lava que quema 3 s (7 → 17/s; reutiliza los charcos del Corazón de Volcán).
  - Látigo de sombra: barrido circular cada 3,2 → 2 s (radio 3 → 4,5) que daña, empuja 3 → 5 m y aturde 0,3 s a los enemigos normales y cura 1 por enemigo golpeado (hasta 5; no con el Pacto de Lava).
  - Reloj roto: burbuja de 2 → 3,5 s; los enemigos normales dentro se congelan y el daño que reciben (de cualquier poder) se acumula y les llega ×1,5 al romperse (el 50% extra cuenta como daño del Reloj); los jefes solo van más lentos; las balas enemigas dentro van al 15%.
  - Suelo de ajedrez: no había fallo (sale igual que los demás, pero los 6 huecos se llenan en 5-6 subidas y cada poder no inicial faltaba en ~30% de las partidas, con rachas de hasta 6 partidas seguidas). Ahora, mientras quedan huecos, siempre sale al menos un poder nuevo, y los poderes nuevos ofrecidos en las últimas 40 cartas pesan menos (`localStorage` `pds_powSeen`): racha máxima de 3-4 partidas.
  - Gnomos aliados (Corona del Rey Gnomo): ver objetos especiales.
  - Equilibrio (2 rondas de 20 partidas en Fácil y Normal). Ronda 1: ningún poder pasa del 40% del daño total (máximo Tormenta 25%); Lunas 1%. Ronda 2 (Lunas más fuertes): Lluvia de estrellas 29% del daño total en Normal y domina (>40%) 6 de 20 partidas; se le bajó un 15% el daño sin volver a simular. El Látigo hace ~0% del daño (es de defensa: el bot se aparta de los enemigos) y el Reloj ~1% (el daño congelado cuenta para el poder que lo hizo).
- **Vértigo y maldiciones (antes de la Fase 5):**
  - Vértigo: el giro del mapa mareaba; ahora la desventaja es inercia (la velocidad se acerca a la del joystick con un retraso de ~0,3 s: aceleras y frenas patinando). Los proyectiles siguen atravesando +2.
  - Cofre maldito: cada uno lleva una maldición al azar (`DB.curses`) cuyo icono y nombre flotan sobre él a menos de 12 m. Al tocarlo se ve la maldición y el objeto: coger el objeto la activa; Renunciar no. Guardián = un élite junto al cofre; Emboscada = 40 enemigos en un anillo de 11 m a tu alrededor; Oscuridad = 60 s en los que solo ves un círculo alrededor del mago (el HUD sigue visible); Prisa = enemigos +30% de velocidad 90 s; Sangría = pierdes el 25% de tu vida máxima (nunca baja de 1); Sequía = 2 min sin setas curativas (no salen ni se pueden comer) ni ninguna otra curación ni regeneración. Cada una avisa con un mensaje y un efecto; las que duran muestran su icono, nombre y segundos restantes bajo el reloj (que se pone rosa). Sustituye a la maldición anterior (+20% de vida a los enemigos).
- **Fase 5 (hecha): personajes.** Los 8 de la tabla de Personajes, con su modelo, pantalla de selección y misiones de desbloqueo (ver "Cómo funciona en el juego").
  - Modelos: Caballero Hueco y Encapuchado Rojo reutilizan el esqueleto y el encapuchado de KayKit, recoloreados (huesos de marfil dorado y capa azul; capucha carmesí viva) y con piezas añadidas (yelmo con cresta de fuego; cuernos y ojos dorados) para no confundirse con los enemigos. Bruja, Gnomo Errante, Astrónoma, Hijo del Sol y Polilla están hechos por código, cada uno con una silueta propia (sombrero de ala ancha, gorro alto con mochila, anillo de planeta, corona de rayos, alas).
  - Equilibrio (3 rondas de 20 partidas en Fácil; objetivo: todos cerca del Mago Estelar). Ronda 1 con los valores del diseño: Mago 13/20, Bruja 11, Gnomo 4, Caballero 15, Astrónoma 19, Hijo del Sol 3, Polilla 16 (nivel medio 222: la exp extra se acumula con el rasgo), Encapuchado 10. Cambios: Gnomo −15% vida (era −30%), Astrónoma −40% daño (era −25%), Hijo del Sol +50% vida, Polilla +15% exp y −25% daño (era +30% y −20%), Encapuchado −30% vida (era −40%). Ronda 2: Gnomo 10, Caballero 12, Astrónoma 13, Polilla 11, Encapuchado 11, Hijo del Sol 5 (muere antes de Helioth porque no se cura con setas). Ronda 3: Hijo del Sol con el doble de vida 11/20; Mago 14/20 (control). Resultado: todos entre 10 y 14 de 20; con 20 partidas el ruido es de ±2-3.
  - Pendiente: el coste en Polvo de Sueño (Fase 6) y el aspecto alternativo con maestría 5.
- **Fase 6 (hecha): Polvo de Sueño, Árbol de los Sueños, misiones, compra de personajes y guardado con versión** (ver «Progresión entre partidas»). Menú con Árbol de los Sueños y Misiones; muerte y victoria con botón Menú y el Polvo ganado y total; Polvo en el HUD.
  - Equilibrio (3 rondas de 20 partidas con el Mago; en el simulador todo está desbloqueado). Ronda 1 (Polvo de 1/150 bolsitas de 5, 10/min, 50 por jefe y cofre; árbol con +4% daño, +8 vida, +5% exp…): Fácil sin árbol 15/20 con 809 de Polvo por partida (las bolsitas eran 545: el bot mata ~16.000 enemigos), medio árbol 16/20, árbol completo 20/20; Normal medio árbol 18/20. Cambios: bolsitas 1/400 de 3, jefe y cofre 30, árbol rebajado a la mitad. Ronda 2 (Normal): sin árbol 10/20 (468 de Polvo), medio árbol 12/20 (687), completo 20/20; Pesadilla completo 20/20 (Helioth en 8 s, nivel 409). Ronda 3: Fácil sin árbol 11/20 con 274 de Polvo de media (434 las que ganan, 78 las que mueren pronto contra Helioth), Pesadilla sin árbol 4/20, Pesadilla con el árbol completo sin los 3 nodos finales 15/20 y sin la rama Fortuna 20/20: lo que rompe el reto son los finales (+1 proyectil y resurrección).
  - Después, **sin volver a simular**: +2% daño y +2% área por rango (era +3%), resurrección con el 30% de la vida, Pesadilla vida ×2,6 (era 2,3), 15 de Polvo por minuto (media de Fácil ≈ 300) y precios del árbol ×2 para que completarlo lleve ≈90 partidas (modelo: 15 en Fácil y luego Normal con el Polvo medido, misiones y personajes incluidos). Conclusión: con el árbol a medias la tasa de victoria apenas sube (Fácil 15→16, Normal 10→12 de 20; ruido ±2-3). Pendiente: medir Pesadilla con el árbol completo tras el último ajuste (objetivo ≈50%).
- **Fase 7, escenario 2 (hecha): Biblioteca Infinita** (ver «Escenarios»). Escenarios en `DB.stages` (`STAGE`), selector bajo Jugar, ×1,4 a vida y daño, 5 enemigos con variante élite y rara, 3 jefes con segunda fase, regla de las casillas negras y música propia. Objeto nuevo: Libro sin Rostro. La Pieza de la Reina y el Espejo del Mago siguen saliendo también en el Rey Gnomo y el Gigante.
  - Equilibrio (3 rondas de 20 partidas). Pesadilla del escenario 1 con el árbol completo: ronda 1 18/20 (Gigante en 72 s); Pesadilla daño ×2,4 y `bossHp` 1,6/10/5 → ronda 2 16/20; daño ×2,6 y Gigante ×9 → ronda 3 13/20 sin ninguna muerte (los otros 7 no matan al Gigante en los 5 min de margen: 189 s de combate de media y 173% de vida perdida). Queda en 65%, algo por encima del 50%.
  - Biblioteca en Fácil: ronda 1 (sin árbol) 0/20, muerte a los 2,8 min; se rebajaron peones, libros, caballos, velas y alfiles y el daño de las casillas (8). Ronda 3: sin árbol 0/20 (muerte mediana 3,5 min), con medio árbol 4/20 (mediana 3,7); la Reina Blanca (minuto 3) mata a la mayoría (≈110% de vida perdida); el Mago Espejo y el Bibliotecario sí caen. Después se bajó la Reina (vida 1600, contacto 6, carga 9, casillas 7) sin volver a simular. Es un escenario para quien ya ha vencido al Gigante (lo normal es jugarlo en Normal con el árbol avanzado).
  - Pendiente: medir otra vez la Biblioteca y bajar la Pesadilla del escenario 1 hacia el 50%.
- **Fase 7, escenario 3 (hecha): Pantano Ácido** (ver «Escenarios»). ×1,9, 5 enemigos con variante élite y rara, 3 jefes con segunda fase e invocaciones, regla de los charcos de ácido y música propia. Objetos nuevos: Corazón de Espora y Escama de Cristal; la Raíz Madre pasa al Árbol Vivo.
  - Pantano en Fácil (3 rondas de 20 partidas, medio árbol / árbol completo): ronda 1: 0/20 / 14/20, muerte mediana 3,4 min (los sapos hacían el 46% del daño; la Madre Seta quitaba el 117% de vida) → sapos con menos daño (1,5) y saltos más cortos, Madre Seta 1500 → 1200 de vida. Ronda 2: 3/20 / 15/20. Ronda 3 (Madre Seta 1000 de vida, contacto 4, soplido 3): 0/20 / 14/20; con el árbol completo la Madre Seta quita un 91% de vida, la Serpiente un 129% y el Árbol Vivo un 78%. Es el escenario para quien ya ha vencido a la Biblioteca (con el árbol casi completo).
- **Fase 8, primera mitad (hecha): sensación de juego** (`js/efectos.js`).
  - Números de daño: etiquetas reutilizadas (24 en PC, 14 en móvil, nunca más a la vez), uno por enemigo cada 0,3 s; críticos en oro y más grandes (siempre salen), en jefes y élites algo más grandes y anaranjados. Suben y se desvanecen en 0,7 s.
  - Golpe: parpadeo blanco (el color de instancia alto lo detecta `charShader`) y retroceso de 0,12 m (no a élites ni jefes). Muerte: partículas de su color al caer y, al acabar la animación, el cuerpo encoge y se deshace en otra nube de su color.
  - Jefes: pausa de impacto de 0,06 s en golpes de más del 1,2% de su vida (como mucho una cada 0,7 s) y cámara lenta de 1,2 s al morir.
  - Subir de nivel: anillo de luz de 7 m que empuja a los enemigos cercanos (no a élites ni jefes).
  - Temblor leve: golpes al jugador de más del 12% de su vida, golpes al suelo de jefes y élites y muerte de un jefe. Se quita en la pausa (botón Temblor, `pds_shake`).
  - Animaciones: los enemigos salen del suelo (los voladores crecen desde una nube) en 0,45 s; cada tipo tiene su balanceo al andar (giro de lado, bote y ritmo, `SWAY`); el élite late en rojo mientras carga su golpe y los jefes tienen un brillo rojo encima mientras preparan un ataque (avisos en el suelo o lanzando).
  - Rendimiento: lo que cuesta (números y partículas de aparición y disolución) se apaga con la calidad Baja (`Q.jc`); balanceo, parpadeo y temblor no añaden draw calls.
- **Fase 8, segunda mitad (hecha): equilibrio final y repaso.**
  - Simulador: 4 escenarios × 3 dificultades, sin árbol y con medio árbol (`&tree=0.5`), 20 partidas por caso y 3 rondas. Ronda 1: el escenario 1 era fácil en Normal (65-75%) y Normal ganaba más que Fácil (en Fácil el jefe del minuto 3 llega antes de tener build); Pantano y Abismo casi imposibles (0-5% incluso en Fácil con medio árbol). El élite es la fuente de daño nº 1 en todos los escenarios.
  - Cambios: Fácil vida ×1,25 y daño ×1,2 (antes 1,15); Normal vida ×1,9, daño ×1,7, `bossHp` 1,5/5,5/2 (antes 1,5/1,5 y 1,3/4/1,2); Pesadilla vida ×2,8, daño ×2,7 (antes 2,6); escenarios `mul` Biblioteca 1,2 (1,4), Pantano 1,3 (1,9), Abismo 1,7 (2,5).
  - Resultado final (victorias sin árbol / medio árbol): Sueño Morado Fácil 55/65, Normal 20/35, Pesadilla 5/5; Biblioteca 15/65, 0/20, 0/0; Pantano 15/60, 0/20, 0/0; Abismo 0/35, 0/25, 0/0. Medias: escenario 1 ≈ 60 / 27 / 5 (objetivo 60 / 25 / ≤5); en Fácil cada escenario es más difícil que el anterior (60 → 40 → 37 → 17). Con 20 partidas el ruido es de ±10 puntos (Normal de los escenarios 2-4 sale entre 0 y 25 según la ronda).
  - Personajes (escenario 1, Fácil, medio árbol, 12 partidas): Mago 92%, Bruja 67%, Gnomo 67%, Caballero 58%, Astrónoma 100%, Hijo del Sol 83%, Polilla 100%, Encapuchado 92%. Ninguno roto (ruido alto con 12 partidas); Astrónoma y Polilla, los primeros a vigilar. Poderes: ningún poder domina (en 7-9 de 20 partidas uno pasa del 40% del daño, y va rotando entre Ojo, Lluvia de estrellas, Portal, Espejo roto y Tormenta). Dones: sin efectos fuera de los topes.
  - Aspecto alternativo con maestría 5 (ver «Personajes»): `DB.skins`, `DB.masteryN`, `SAVE.mastery`, `SAVE.skin`; botón «Aspecto» en la selección.
  - Mago Espejo: sin la sonrisa (los ojos rasgados parecían sonreír); ahora ojos cian caídos hacia dentro y boca fina con las comisuras hacia abajo.
  - Repaso: partida completa en los 4 escenarios (3 jefes, victoria, sin fin, muerte, menú), pausa con Grimorio, temblor y calidad, árbol, misiones, créditos, duelo, abandonar desde la pausa y guardado tras recargar.
