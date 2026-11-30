# Purple Dream Survivor — guía del proyecto

## Idioma
- Habla siempre en **español**, con respuestas breves y directas.
- Textos del juego (menús, poderes, mensajes) en español por ahora.
- En guías de comandos, cada comando en su propio bloque de código (solo agrupa si deben ejecutarse juntos).

## Qué es
Survivors-like (tipo Vampire Survivors / Megabonk) en **3D low-poly** para navegador, hecho con **Three.js**.
El jugador solo se mueve; los hechizos se lanzan solos. Al subir de nivel eliges 1 de 3 mejoras.

**Objetivo:** publicarlo en **CrazyGames**. Requisitos a tener en cuenta:
- Descarga inicial ≤ 50 MB (≤ 20 MB para la portada de móvil).
- Debe funcionar bien en móvil (controles táctiles) y en PC.
- Contenido apto PEGI 12, nada de gore.
- El jugador debe entrar a jugar rápido, sin menús largos.
- Nombre e iconos originales; nada de propiedad intelectual ajena (nada de Pokémon, etc.).
- Más adelante habrá que integrar el SDK de CrazyGames (anuncios, etc.).

## Estética: "old dark fantasy" / dreamcore
Inspirada en la tendencia de TikTok de CGI de finales de los 90 / principios de los 2000:
- Colores muy saturados: morado y azul eléctrico de base, verde ácido y naranja fuego.
- Texturas con venas de rayos, piedra brillante, suelos de ajedrez, galaxias en espiral.
- Elementos surrealistas: soles con cara, ojos flotantes, gigantes de piedra, torres con ventanas iluminadas, setas.
- Imagen nítida y suave (resolución completa y antialiasing); lo retro viene de los modelos low-poly, los colores y las texturas, no de pixelar la imagen. Ambiente de sueño raro, más inquietante que oscuro.
- Los gráficos "feos de los 90" son parte del estilo: low-poly, sin buscar realismo.

## Contenido decidido
**Protagonista:** mago con sombrero de punta y túnica estrellada.

**Poderes (magia surrealista, nada de armas), 16 en 4 escuelas, 7 niveles cada uno:**
- Sueño: Ojo vigilante (inicial), Lunas orbitales, Suelo de ajedrez, Campana del sueño (onda que aturde).
- Vacío: Portal galáctico, Tormenta morada, Lluvia de estrellas (meteoritos con aviso), Espejo roto (abanico de fragmentos hacia donde caminas).
- Pantano: Champiñón de ácido, Hiedra de espinas (rastro al andar), Mariposas nocturnas (enjambre que muerde), Calavera aullante (atraviesa y empuja).
- Fuego: Bola de lava (rebota y quema), Linterna de almas (cono de fuego al más cercano), Látigo de sombra (barrido a los dos lados), Reloj roto (zona que frena el tiempo).

**Reliquias (12), 5 niveles:** Botas de niebla (+6% velocidad), Corazón astral (+15% vida), Imán de cristales (+20% recogida), Orbe arcano (+8% daño), Reloj de arena (−6% recarga), Lupa de cristal (+8% área), Espejo gemelo (+1 proyectil, solo 2 niveles), Vela negra (+8% duración), Trébol podrido (+8% suerte: setas curativas, cofres y bolitas dobles), Escama de dragón (+1 armadura), Cáliz de sangre (+0,15 vida/s), Pluma de cuervo (+10% velocidad de proyectil).

**Topes globales (todas las fuentes se suman, no se multiplican; `DB.caps`):** daño +150%, recarga −50%, área +100%, velocidad +60%, proyectiles +3, armadura 10 (mínimo 1 de daño por golpe), esquiva 30%.

**Enemigos (mucha variedad):** goblins, esqueletos, ojos flotantes, encapuchados rojos (disparan) y gnomos súper raros (el gnomo se divide en 2 mini-gnomos más pequeños y débiles; se quieren más variantes raras).

**Jefes:** gigantes surrealistas (**Helioth, el Sol que Sueña** ✅ implementado — sol con cara; la barra de vida muestra solo "Helioth" y el aviso el nombre completo —, gigante de piedra con rayos), magos oscuros (uno que copia tus hechizos), criaturas enormes (árbol vivo, dragón low-poly) y el rey gnomo.

## Guía visual (referencia para todo cambio gráfico)
Sacada de capturas de la tendencia "old dark fantasy" (CGI de finales de los 90). Copiar el **estilo**, nunca personajes ni escenas concretas.

**Paleta** (constante `PAL` en `js/personajes.js`):
| Uso | Color | Código |
|---|---|---|
| Fondo / sombras | morado casi negro | `#1A0638` |
| Base | morado intenso | `#7A1CFF` |
| Luces mágicas | violeta | `#B04AFF` |
| Rayos, venas, bordes de luz | azul eléctrico | `#1E5BFF` |
| Agua / brillos fríos | cian | `#3EF0FF` |
| Ácido, ojos, setas | verde ácido | `#8CFF1A` |
| Túnicas, peligro | rojo sangre | `#B0001E` |
| Sol, lava, fuego | naranja fuego | `#FF5A00` |
| Ventanas, chispas | oro | `#FFB300` |

**Reglas de estilo:**
- Negros profundos teñidos de morado y mucho contraste; nada de grises neutros.
- Nada de tonos de piel ni ropa "normales": pieles moradas, verdes ácido, lilas o en sombra total.
- Superficies nunca lisas: textura moteada/ruidosa (piedra, escamas, tela vieja), aunque sea a baja resolución.
- Brillos emisivos fuertes: ojos que brillan en todos los enemigos, venas de rayos azules sobre piedra oscura, lava naranja en el fuego, ventanas doradas.
- Borde de luz (rim light) morado/azul en los personajes para separarlos del fondo.
- Contraste de temperatura: fondo frío (morado/azul) con focos cálidos (naranja/oro) o tóxicos (verde ácido).
- Elementos recurrentes: soles con cara, ojos flotantes, gigantes de piedra con venas eléctricas, encapuchados rojos con casco plateado y ojos verdes, suelos de ajedrez, galaxias en espiral, setas con puntos brillantes, agua cian luminosa.
- Ambiente: sueño raro, inquietante más que terrorífico; viñeta oscura morada.

**Interfaz:**
- Tipografías en `fonts/` (OFL): **Uncial Antiqua** solo para el título del juego, **Pirata One** para encabezados, botones y nombres, **VT323** (pixel) para el texto.
- **Nada de emojis.** Los iconos son pixel art propio de 12×12 (`ICONS` + `icon()` en `js/base.js`, se pintan como SVG nítido); para uno nuevo, dibuja la cuadrícula con las letras de `ICON_PAL`.
- Paneles con esquinas recortadas y doble borde biselado (clase `.frame`), barras segmentadas (vida rojo sangre, experiencia cian, jefe fuego), botones morados con texto dorado.
- Menú de inicio: el mundo animado de fondo (cámara de cine alrededor del mago), título, un solo botón y el mejor tiempo.

**Implementación actual:** shader común de personajes (`charShader`: moteado, rim light, ojos con brillo, venas) y post-proceso final (FXAA ligero, saturación, contraste, sombras moradas, viñeta que respira). El color de cada pieza va en `PAL`; los modelos KayKit se recolorean en `tools/prepare-models.mjs`.

## Estado actual
- `index.html`: HTML y CSS; carga los scripts de `js/` en orden.
- `js/`: el código, en **scripts clásicos sin build** (no módulos ES): todos comparten el ámbito global, así que el **orden de `<script>` en `index.html` importa** (un archivo solo puede usar al cargar lo de los anteriores; dentro de funciones, cualquier cosa). Lo que arranca el juego (carga de modelos y bucle) va en `main.js`, el último.
  - `base.js`: utilidades (`$`, `rand`, `pick`, `TAU`) e iconos pixel art (`ICON_PAL`, `ICONS`, `icon()`): uno por poder y reliquia.
  - `sonido.js`: `SND` (efectos y música sintetizados).
  - `render.js`: renderer, escena, cámara, post-proceso, `resize`, resolución dinámica (`perfTick`/`dynScale`), luces, `canvasTex`, texturas y geometrías/materiales compartidos (`G`, `M`).
  - `personajes.js`: `charShader`, `Rig`, `mergeParts`, poses, paleta `PAL` y modelos por código (`PROC`: goblin, ojo, gnomo).
  - `jefes.js`: Helioth (`lavaMat`, `flameMat`, `buildBoss`, `animBoss`) y la tabla de jefes `B`.
  - `mundo.js`: suelo por zonas, decoración fusionada, obstáculos sólidos (`SOLIDS`, `solidAt`, `pushOut`), horizonte y cielo con luna (`updateSky`).
  - `particulas.js`: partículas de hechizos (`emit`, `burst`).
  - `enemigos.js`: `ETYPES`, `WAVES`, horneado de animaciones e InstancedMesh (`bakeProc`, `bakeGltf`, `renderEnemies`) y `spawnPoint`.
  - `jugador.js`: aura del jugador (`buildPlayer`) y mago KayKit animado (`mage*`).
  - `datos.js`: `DB` (poderes con sus tablas de 7 niveles `st`, reliquias, evoluciones, objetos, curvas), `BAL`, `upText()` (texto de cada nivel), `POWERS`, `PASSIVES`.
  - `juego.js`: estado de la partida (`P`, `state`, listas, temporizadores `W`), bonus del jugador (`bonus(tipo)` suma reliquias y `P.mods` con los topes de `DB.caps`; `dmgMul`, `cdMul`, `areaMul`, `durMul`, `nProj`, `projSpd`, `armor`, `regen`, `luck`, `maxHpOf`), `reset`, combate (`hurt`, `kill`, `damagePlayer`...), proyectiles (`shoot`, `fireBolt`), bolitas de exp y efectos.
  - `poderes.js`: mallas, efectos y lógica de los 16 poderes (`ST(k)` lee las stats del nivel, `syncPowerMeshes`, `updatePowers`; quemaduras, sangrado y aturdidos) y de sus evoluciones (`P.evo[k]`) y fusiones (`P.fused[k]`).
  - `cofres.js`: élites (`spawnElite`, golpe con aviso), cofre normal (`dropChest`, `chestRewards`, `evolve`), altar de fusión (`spawnAltar`, `fuse`), pantalla de cofre/fusión (`showReveal`), setas curativas (`updateHealShrooms`, `healK`), indicadores en el borde (`updateMarks`) y Grimorio (`renderGrim`, guardado en `localStorage`).
  - `ui.js`: subida de nivel, mensajes, controles (teclado y joystick), pausa con build, créditos, botones, mejor tiempo y game over.
  - `sim.js`: simulador (`?sim=`).
  - `main.js`: carga de modelos, `update`, HUD y bucle principal.
- `vendor/three.min.js`: Three.js r128 (sin dependencias de CDN). `vendor/GLTFLoader.js`: cargador glTF de r128 (minificado).
- `models/`: mago, esqueleto y encapuchado de KayKit (CC0), recortados con `tools/prepare-models.mjs` (accesorios fuera, pocas animaciones, menos polígonos, recoloreados).
- Goblin, ojo, gnomo y Helioth (el sol) están hechos por código con el mismo estilo (color por vértice + sombreado plano).
- Helioth: hecho por código. Esfera de lava (`lavaMat`: relieve por ruido y venas amarillas, sin venas en la zona de la cara) con rasgos grandes de colores distintos a la piel para que se lean a distancia de juego: cejas casi negras caídas hacia fuera, cuencas en sombra, ojos de tamaño normal (blanco, iris azul oscuro y pupila negra) con párpados algo caídos, nariz grande marcada con sombra debajo y labios amarillo ocre finos con las comisuras hacia abajo. Parpadeo lento, mirada que sigue un poco al jugador, el labio inferior baja antes de atacar y el iris se aviva. La cara gira despacio hacia el jugador, se inclina hacia la cámara y se balancea. Llamaradas con shader de fuego (`flameMat`). Expresión: seria e inquietante, nunca sonriente.
- Créditos: pantalla desde el menú de inicio que lee `CREDITS.md` (mantenerlo al día al añadir recursos de terceros).
- Todo se dibuja con la paleta de la Guía visual, shader de personaje y un post-proceso de color final.
- Enemigos: sus animaciones (andar, golpe, morir) se hornean en fotogramas al cargar y se dibujan con InstancedMesh (pocas draw calls con 400 enemigos). El mago usa animaciones reales (correr, hechizo, golpe, morir).
- Cámara en tercera persona a ~45º en vertical y ~42º en horizontal, mago al ~60% de la altura de pantalla para ver lo que viene por detrás; FOV 88 en vertical y 72 en horizontal, con una franja de cielo arriba. Textura del suelo sin costuras. Cielo pintado una vez en un canvas (degradado, estrellas, nubes de colores) con una luna con cara; la niebla tiene el color del horizonte y la cámara no dibuja más allá de 80 unidades.
- Resolución: 100% en PC (hasta 2x) y ~75-90% en móvil; un medidor baja la resolución solo lo necesario si el dispositivo no llega a ~45 fps y la recupera poco a poco (`perfTick`/`dynScale`). Texturas pintadas a 2-4x con filtrado suave, mipmaps y anisotrópico; textura del mago a 256 px.
- Escenario: suelo con un shader de zonas (mapa de datos 512×512: piedra con grietas eléctricas, hierba morada, senderos de ajedrez, charcos cian animados). Decoración (setas, árboles retorcidos, torres con ventanas, cristales, caras de piedra, rocas, matas) hecha con piezas de muy pocos polígonos y fusionada por trozos de 40×40 (≈100k vértices en total, pocas draw calls). Siluetas de montañas, castillos y árboles en un anillo en el horizonte.
- El mago lleva un círculo de luz bajo los pies y un borde de luz más claro que el resto.
- Partículas de hechizos: un único sistema de puntos aditivos (`emit`/`burst`): estelas de proyectiles, chispas de lunas, remolino del portal, destellos de rayos, ácido de setas, brillo del ajedrez, estelas de meteoritos y lava, fuego de la linterna, arena del reloj, estrellitas de aturdidos y al morir enemigos.
- Sonido (módulo `SND`): todo sintetizado con Web Audio, sin archivos. Un efecto por cada poder (y golpe de meteorito y chisporroteo de lava), golpes, muertes, cristales (suben de tono en racha), subir de nivel, daño, Helioth y game over; música en bucle por secuenciador (tranquila 70 bpm inquietante y otra de jefe 128 bpm, con fundido). Límite de voces por sonido, eco compartido y compresor. Arranca al pulsar "Jugar"; se suspende en pausa; botón de silencio (y tecla M) recordado en `localStorage`.
- Los enemigos aparecen siempre fuera de la vista (`spawnPoint`: comprueba el campo de visión) o dentro de la niebla al frente.
- Colisiones: torres, árboles grandes y caras de piedra son círculos sólidos (rejilla de 10×10) que bloquean al mago y a los enemigos; los enemigos los rodean por un lado fijo para no atascarse. Setas, matas, cristales y rocas pequeñas no chocan. Enemigos y bolitas nunca aparecen dentro. Helioth (flota) no choca.
- **Diseño y plan por fases:** `docs/DISENO.md` (referencia para todo lo nuevo; incluye la tabla de niveles de cada poder). Fases 1, 2 y 3 hechas.
- **Datos (`DB` en `js/datos.js`):** 16 poderes y 12 reliquias activos; 16 evoluciones y 6 fusiones activas; 12 objetos especiales solo como datos (`active: false`, Fase 4); bolitas de experiencia, curvas de dificultad e inventario 6 + 6. Cada poder tiene `st`: una columna por estadística con su valor en los niveles 1-7 (cd = recarga, n = cuántos, r = área/alcance...); para equilibrar, cambia esas tablas (el texto de las cartas sale solo con `upText`). En la subida de nivel, lo que ya tienes sale el doble de a menudo.
- **Equilibrio (`DB.balance`, en `js/datos.js`):** vida del jugador 115, fórmula de exp por nivel `3 + 19,2·nivel + 0,56·nivel²` (`xpNeed`; los 4 primeros niveles cuestan 52-88%) (nivel ≈ 15/30/45 en los minutos 5/10/15), Helioth a las 2:30 con 930 de vida, 8 de daño por contacto y disparos de 4; encapuchados: disparo 5, cada 4-6 s, alcance 12, velocidad 6. Oleadas: ojos 0:30, gnomos 1:00, esqueletos 2:00, encapuchados 4:00.
- **Curvas (`DB.curve`, t en minutos):** vida de enemigos 1 + 0,12t + 0,012t² (×1,15 por minuto pasado el 15), daño 1 + 0,06t, velocidad +2%/min (tope +30%), enemigos a la vez 30 → 150 (min 5) → 300 (min 10) → 400 (min 15).
- **Bolitas de exp:** esferas brillantes con núcleo blanco: 1 cian, 5 morada, 25 oro (con aura) y 100 roja con aura grande (la suelta Helioth junto a 4 de 25). En un radio de 3 veces el imán se acercan despacio y dentro del imán aceleran; vuelan con estela; con 300 en el suelo, la nueva se suma a una bolita a menos de 4 del sitio o, si no hay, la más lejana del jugador se mueve allí con todo su valor (la exp nunca se pierde lejos).
- **Pausa:** muestra la build (6 huecos de poderes y 6 de reliquias), tiempo, nivel, enemigos y vida. La pantalla de muerte añade jefes derrotados y el reparto de daño por poder.
- **Simulador:** `index.html?sim=50` juega 50 partidas sin dibujar con un bot (círculo de radio 20, se acerca a bolitas cercanas, va a por cofres, al altar si puede fundir y a las setas curativas si le falta vida, se aparta de enemigos pegados, mejoras al azar) y muestra minuto de muerte, nivel y DPS por minuto, tiempo de combate con Helioth (desde el primer golpe), élites, cofres, curación, evoluciones y fusiones, reparto de daño y daño recibido por fuente. Parámetros: `&r=` radio, `&avoid=` evasión, `&min=` minuto de corte, `&bal={...}` para probar otros valores de `DB.balance`.
- Publicado con GitHub Pages: https://karrayjunior-code.github.io/purple-dream-survivor/
- **Fase 3:** élites con aura (2:30 tras morir Helioth, 4, 6:30, 8, 11:30, 13; nunca durante un jefe) que sueltan cofre normal; Helioth también suelta cofre normal y hace aparecer el altar de fusión. Cofre con animación (tiembla, se abre, giran los premios; se salta tocando) que sube 1/3/5 cosas o evoluciona. 16 evoluciones y 6 fusiones activas (`DB.evolutions`, `DB.fusions`), Grimorio en la pausa. Iconos nuevos: `chest`, `chestopen`, `altar`, `healshroom`.
- **Setas curativas** (sustituyen a las pociones; `DB.balance.heal`): cada 30-45 s (÷ (1 + suerte)) crece una cerca del jugador, fuera de pantalla o en el borde, en 2 s y con brillo verde ácido; como mucho 3; cada élite y Helioth dejan otra al morir; cura el 20% de la vida máxima. Gula de Cristal las dejará en la mitad y al Hijo del Sol no le curan (`healK()`).
- **Indicadores en el borde:** cofres (oro), setas curativas (verde), altar con fusión lista (violeta) y Helioth (fuego, icono de sol).
- **Altar de fusión:** al pisarlo se abre un menú con las 6 fusiones: las posibles se eligen; las demás salen en gris con lo que falta; botón Salir.
- Implementado: 16 poderes con 7 niveles y sus evoluciones, 6 fusiones, 12 reliquias, 6 tipos de enemigo y élites, jefe Helioth a las 2:30 (pasará al minuto 5 en la Fase 4), joystick táctil, pausa con build y Grimorio, mejor tiempo guardado, simulador.
- Pendiente: Fases 4-9 de `docs/DISENO.md` (evoluciones, élites, jefes, personajes, progresión, escenarios, pulido, CrazyGames).

## Diseño completo
- El plan del juego completo (poderes, evoluciones, fusiones, Dones, jefes, cofres, personajes, árbol de mejoras, escenarios) está en `docs/DISENO.md`, dividido en 9 fases. Cada fase se pide por número; si algo no encaja con el código, propón antes de hacerlo.

## Forma de trabajar
- El dueño prueba desde el **móvil** usando el enlace de GitHub Pages: después de cada cambio, haz commit y push a `main` para que se publique.
- Al terminar cada respuesta con cambios subidos, pon siempre el enlace para jugar: https://karrayjunior-code.github.io/purple-dream-survivor/
- Una o dos mejoras por vez; antes de subir, comprueba que el juego arranca sin errores.
- Mantén el juego ligero (rendimiento en móviles) y sin recursos externos que no estén en el repo.
- Código dividido en `js/` (scripts clásicos, sin build). Para un archivo nuevo, añádelo a `index.html` en el orden correcto y apúntalo en la lista de arriba.
