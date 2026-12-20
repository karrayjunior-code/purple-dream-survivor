// Purple Dream Survivor — SDK de CrazyGames (Fase 9). Única dependencia externa.
// Se carga antes que el juego: index.html espera a CZ.ready para cargar el resto de js/ (así el guardado ya puede leer SDK.data).
// Sin SDK (GitHub Pages, local sin red, simulador) todo son llamadas vacías y el juego funciona igual.
const CZ = { sdk: null, data: null, ads: false, adOn: false, playing: false };
CZ.ready = new Promise(done => {
  if (/[?&]sim=/.test(location.search)) return done();
  const s = document.createElement('script'), t = setTimeout(done, 4000);   // red lenta o bloqueada: no esperar más
  s.src = 'https://sdk.crazygames.com/crazygames-sdk-v3.js';
  s.onerror = () => { clearTimeout(t); done(); };
  s.onload = () => {
    const sdk = window.CrazyGames && window.CrazyGames.SDK; if (!sdk) { clearTimeout(t); return done(); }
    sdk.init().then(() => {
      const env = sdk.environment;   // 'crazygames' | 'local' | 'disabled' (otra web)
      if (env !== 'disabled') { CZ.sdk = sdk; CZ.ads = true; czCall('game', 'loadingStart'); }
      // guardado en la nube (misma API que localStorage); si el módulo está desactivado lanza dataModuleDisabled: entonces localStorage
      if (env === 'crazygames' && sdk.data) try { sdk.data.getItem('pds_save'); CZ.data = sdk.data; } catch (e) { console.warn('CrazyGames data', e); }
      const loc = sdk.user && sdk.user.systemInfo && sdk.user.systemInfo.locale;   // idioma de CrazyGames si el jugador no ha elegido otro
      if (env === 'crazygames' && loc) { let saved = null; try { saved = localStorage.getItem('pds_lang'); } catch (e) {} const want = /^es\b/i.test(loc) ? 'es' : 'en'; if (!saved && want !== LANG) setLang(want, false); }
    }).catch(e => console.warn('CrazyGames SDK', e)).finally(() => { clearTimeout(t); done(); });
  };
  document.head.appendChild(s);
});
function czCall(mod, fn, ...a) { try { if (CZ.sdk) return CZ.sdk[mod][fn](...a); } catch (e) { console.warn('CrazyGames', fn, e); } }
CZ.loaded = () => czCall('game', 'loadingStop');
CZ.happy = () => czCall('game', 'happytime');
// Ajuste muteAudio de CrazyGames: manda sobre el botón de sonido (sonido.js llama a CZ.watchMute al cargar)
CZ.watchMute = () => { if (!CZ.sdk) return; const f = () => SND.setCgMute(!!(CZ.sdk.game.settings && CZ.sdk.game.settings.muteAudio)); f(); czCall('game', 'addSettingsChangeListener', f); };
// Llamado en cada fotograma desde main.js: avisa solo de los cambios (jugando ↔ pausa, menús, cartas, anuncios)
CZ.play = on => { if (on === CZ.playing) return; CZ.playing = on; czCall('game', on ? 'gameplayStart' : 'gameplayStop'); };
// Anuncio 'midgame' o 'rewarded': durante el anuncio, sin sonido y sin dibujar. done(true) si se vio entero.
// Si falla o no hay SDK, done(false) enseguida y el juego sigue.
CZ.ad = (type, done) => {
  if (!CZ.ads || CZ.adOn) return done(false);
  let fin = false; const end = ok => { if (fin) return; fin = true; CZ.adOn = false; document.body.style.pointerEvents = ''; SND.pause(false); done(ok); };
  document.body.style.pointerEvents = 'none';   // nada se puede tocar hasta adFinished o adError
  try {
    CZ.sdk.ad.requestAd(type, {
      adStarted: () => { CZ.adOn = true; CZ.play(false); SND.pause(true); },
      adFinished: () => end(true),
      adError: e => { console.warn('CrazyGames ad', e); end(false); },
    });
  } catch (e) { end(false); }
};
