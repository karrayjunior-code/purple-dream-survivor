# Requisitos de CrazyGames — revisión (docs.crazygames.com, diciembre 2026)

✅ = cumple · ⚠️ = cumple a medias o hay que comprobarlo en Preview · ❌ = no cumple

## Técnicos
| Requisito | Estado | Notas |
|---|---|---|
| Descarga inicial ≤ 50 MB (≤ 20 MB para la portada de móvil) | ✅ | ZIP 0,7 MB; juego descomprimido 2,1 MB. Entra también en la portada de móvil. |
| Tamaño total ≤ 250 MB, ≤ 1500 archivos | ✅ | 45 archivos. |
| Rutas relativas | ✅ | Todo con rutas relativas; el SDK es la única URL externa. |
| SDK + `gameplayStart` | ✅ | `crazy.js`: loadingStart/Stop, gameplayStart/Stop, happytime. |
| Ajuste `muteAudio` | ✅ | `CZ.watchMute`. |
| Chrome / Edge / Safari | ⚠️ | Probado en Chromium. Probar Safari (iPhone) en Preview. |
| Chromebook con 4 GB | ⚠️ | Calidad Auto baja efectos y resolución sola; no probado en un Chromebook real. |
| Ratón, teclado y táctil | ✅ | WASD/flechas (ahora también ZQSD en AZERTY), joystick táctil. |
| `user-select: none` en el body | ✅ | Ya estaba. |
| Audio en iOS tras una interrupción | ✅ | Nuevo: se reanuda al tocar la pantalla (`sonido.js`). |
| Zona segura en la app de CrazyGames | ✅ | Nuevo: HUD y pantallas usan `--safe-area-inset-*` del SDK. |
| Detectar móvil con systemInfo, no con el táctil | ✅ | El joystick sale al tocar/arrastrar (también con ratón); `pointer: coarse` solo ajusta la calidad. |
| Física igual a 60 / 144 Hz | ✅ | Todo usa `dt` (máx. 0,05 s). |
| Sitelock | ✅ | No hay. |

## Juego y calidad
| Requisito | Estado | Notas |
|---|---|---|
| Inglés (y el idioma de `systemInfo.locale`) | ✅ | Inglés completo; español si el locale es `es`. |
| PEGI 12 | ✅ | Fantasía de dibujo, sin sangre ni gore (el «sangrado» es un efecto mágico). |
| Entrar a jugar rápido (máx. 1 clic) | ✅ | Nuevo: la primera vez «Jugar» entra directo (Mago, Fácil). Luego ya hay selección de personaje y dificultad. |
| Sin botón propio de pantalla completa | ✅ | No hay. |
| Sin enlaces externos / promoción cruzada | ✅ | No hay enlaces en el juego (Créditos solo texto). |
| Nombre e iconos originales | ✅ | Modelos KayKit CC0 (en Créditos); el resto hecho por código. |
| Textos legibles a 800×450 y 907×510 | ⚠️ | Revisar en Preview (móvil horizontal 800×450 es lo más justo). |
| Esc sale de pantalla completa | ⚠️ | Esc pausa; también funciona P. Es aceptable. |

## Anuncios
| Requisito | Estado | Notas |
|---|---|---|
| Solo anuncios del SDK | ✅ | |
| Midgame en un momento lógico, nunca en botones de navegación en juego | ✅ | Solo tras morir o ganar (Menú / Otra vez). |
| No juntar midgame + «rewarded para seguir» en la misma pantalla | ✅ | Arreglado: si se ofrece Revivir, no sale el anuncio intermedio. |
| Revivir no en cada muerte | ✅ | Arreglado: una vez por partida y solo si has aguantado 3 min o más. |
| Juego en pausa, sin sonido y sin tocar nada mientras se pide/ve el anuncio | ✅ | Arreglado: interfaz bloqueada hasta adFinished/adError. |
| Con AdBlock o sin anuncio: no premiar y no dejar el botón sin efecto | ✅ | Arreglado: el botón desaparece si falla. |
| El botón indica que es un anuncio | ✅ | «Revive (ad)», «Double Dust (ad)». |
| Alternativa a ver el anuncio | ⚠️ | Recomendación, no obligatorio: revivir también sale de objetos/Dones; el Polvo doble no tiene alternativa. |
| En Basic Launch los anuncios están desactivados y el juego debe ir igual | ✅ | Sin anuncios los botones no salen. |

## Cuentas y guardado
| Requisito | Estado | Notas |
|---|---|---|
| Guardado con el módulo Data del SDK | ✅ | `pds_save` en `SDK.data`. Hay que marcar el toggle de Progress Save (ver PASOS.md). |
| Sin login propio | ✅ | |
| Usar el nombre/avatar de CrazyGames | ➖ | No aplica (el juego no tiene usuarios). |
| Ajustes en localStorage | ⚠️ | Idioma, sonido, calidad, último personaje, Grimorio… siguen en localStorage (no es progreso, salvo el Grimorio, que es solo informativo). |

## Portadas y vídeo
| Requisito | Estado |
|---|---|
| 1920×1080, 800×1200, 800×800, solo el título, sin bordes ni logos | ✅ (`covers/`) |
| Vídeo 15-20 s, 1080p horizontal y vertical 2:3, sin sonido, empieza con la portada | ✅ (rama `crazygames-media`) |
