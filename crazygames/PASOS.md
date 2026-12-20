# Enviar Purple Dream Survivor a CrazyGames — paso a paso

Contenido de esta carpeta:
- `purple-dream-survivor.zip` — el juego (subir tal cual; `index.html` en la raíz del ZIP). Se regenera con `crazygames/build-zip.sh`.
- `covers/` — portadas `cover-landscape-1920x1080.png`, `cover-portrait-800x1200.png`, `cover-square-800x800.png`.
- Vídeos de 18 s sin sonido (en la rama `crazygames-media`, para que no pesen en `main`): [horizontal](https://github.com/karrayjunior-code/purple-dream-survivor/raw/crazygames-media/preview-landscape-1920x1080.mp4) y [vertical](https://github.com/karrayjunior-code/purple-dream-survivor/raw/crazygames-media/preview-portrait-1080x1620.mp4). Descárgalos de esos enlaces.
- `FICHA_EN.md` — textos en inglés para copiar. `REQUISITOS.md` — revisión de requisitos.

> No he podido abrir el portal de desarrolladores (solo la documentación), así que los nombres exactos de los botones pueden variar un poco.

## 1. Cuenta
1. Entra en **developer.crazygames.com** y crea la cuenta de desarrollador (o inicia sesión).
2. Rellena tu perfil de desarrollador y los datos de pago (Payouts) cuando te los pida; sin ellos no cobras en la Full Launch.

## 2. Subir el juego y probarlo en Preview (antes de enviarlo)
1. Pulsa **Submit a game** (o «Add game»).
2. Tipo de juego / motor: **HTML5**. Sube `purple-dream-survivor.zip`. Si pregunta por el archivo de entrada, es `index.html`.
3. Abre **Preview** (la herramienta de QA). Ahí el juego corre como en CrazyGames, con el SDK en modo real de pruebas. Comprueba:
   - **Carga y tamaño:** el panel muestra el tamaño de descarga inicial (medido hasta el primer `gameplayStart`): debe salir ~2 MB.
   - **Eventos del SDK:** al pulsar Jugar aparece `gameplayStart`; al pausar o abrir cartas de mejora, `gameplayStop`; al vencer un jefe, `happytime`.
   - **Anuncios:** muere tras jugar 3 min o más → «Revive (ad)» muestra un anuncio de prueba y te revive con media vida. Pulsa «Double Dust (ad)» y comprueba que el Polvo se duplica. Pulsa «Menu» o «Again» sin haber revivido… (si se ofrecía Revivir no sale anuncio intermedio; si no, sí). Activa la opción de **AdBlock / ad error** si el panel la tiene: los botones deben desaparecer sin premiar.
   - **Mute:** activa el ajuste de silenciar del panel (muteAudio): el juego debe callarse aunque su botón de sonido esté encendido.
   - **Guardado:** juega, gana Polvo, recarga la página: el Polvo sigue. Prueba con usuario invitado y con usuario conectado (el panel permite simular el login).
   - **Idioma:** cambia el idioma del panel (locale) a español y a otro: el juego sale en español o en inglés.
   - **Móvil:** cambia a vista de móvil/tablet, vertical y horizontal. Revisa que se lean los textos a 800×450 y que el joystick funcione.
   - **Safari:** si puedes, abre el enlace de Preview en un iPhone.
4. Si algo falla, corrige, regenera el ZIP y súbelo otra vez: puedes probar todas las versiones que quieras antes de enviar.

## 3. Ficha del juego (copiar de `FICHA_EN.md`)
- **Title:** Purple Dream Survivor
- **Short description, Description, Controls:** los de `FICHA_EN.md`.
- **Category:** Action. **Tags:** las de `FICHA_EN.md` que ofrezca la lista.
- **Covers:** sube las tres de `covers/` (landscape, portrait, square).
- **Preview videos:** horizontal `preview-landscape-1920x1080.mp4` y vertical `preview-portrait-1080x1620.mp4` (de la rama `crazygames-media`).

## 4. Opciones técnicas del formulario (qué marcar)
- **Platforms / Devices:** ☑ Desktop ☑ Mobile (☑ Tablet si sale aparte).
- **Mobile orientation:** **Both** (vertical y horizontal). Si solo deja una, **Landscape**.
- **SDK integrated:** ☑ Sí — HTML5 SDK v3.
- **Progress Save:** ☑ **CrazyGames Data Module (SDK)**. Es imprescindible: sin este toggle el módulo de datos está desactivado y el juego guarda solo en el navegador. **No** marques Automatic Progress Save (APS).
- **Ads:** ☑ Midgame ☑ Rewarded. ☐ Banners (no hay).
- **User accounts / login:** ☐ No (el juego no tiene cuentas propias).
- **Multiplayer:** ☐ No. **In-game purchases:** ☐ No.
- **Languages:** English, Spanish.
- **External links / analytics / datos personales:** ☐ No (el juego no recoge datos personales; no hace falta política de privacidad).
- **Kids / age:** no es un juego para niños; apto 12+ (PEGI 12).
- **Fullscreen:** lo pone CrazyGames; el juego no tiene botón propio.

## 5. Enviar
1. Revisa que el checklist de Preview salga en verde.
2. Pulsa **Submit**. QA lo revisa a mano (suele tardar días). Si lo aceptan entra en **Basic Launch** (anuncios desactivados, 7-21 días, mide tiempo de juego, retención del día 1, conversión y CTR de la portada).
3. Si va bien, pasa a **Full Launch** y se activan los anuncios. Las actualizaciones se suben desde el mismo juego en el portal (nueva versión del ZIP).

## Si hay que regrabar el vídeo
Graba tú 15-20 s en el móvil o el PC, sin sonido, sin cursor y sin barras negras: empieza con la portada 1 s, luego corre en círculo con 5-6 poderes subidos mientras aparece Helioth (minuto 5 en Fácil), y termina con un barrido de enemigos. Exporta a 1920×1080 y 1080×1620 (≤ 50 MB) con HandBrake.
