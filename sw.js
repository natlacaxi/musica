// Service worker TalcoMusic : installation (PWA), démarrage hors ligne, mise à jour proposée à l'utilisateur.
const VERSION = 'v21';
const CACHE = 'talcomusic-' + VERSION;      // fichiers du site
const EXT = 'talcomusic-ext-v1';            // SDK Firebase (version figée) + polices Google
const SHELL = ['./', 'index.html', 'offline.html', 'manifest.webmanifest',
  'icon-192.png', 'icon-512.png', 'favicon-32.png'].concat(["css/001-background.css", "css/002-styles.css", "css/003-liquid-glass-base.css", "css/004-topbar.css", "css/005-styles.css", "css/006-styles.css", "css/007-sidebar.css", "css/008-styles.css", "css/009-styles.css", "css/010-styles.css", "css/011-main.css", "css/012-styles.css", "css/013-styles.css", "css/014-styles.css", "css/015-styles.css", "css/016-volume-row-big-percentage.css", "css/017-progress-bar.css", "css/018-styles.css", "css/019-random-paroles-row.css", "css/020-styles.css", "css/021-grid.css", "css/022-styles.css", "css/023-styles.css", "css/024-styles.css", "css/025-mini-player-bar-gradient-liquid-glass.css", "css/026-styles.css", "css/027-styles.css", "css/028-mini-player-progress-same-size-as-hero.css", "css/029-styles.css", "css/030-topbar-right-controls.css", "css/031-styles.css", "css/032-bottom-nav-bar-gradient.css", "css/033-styles.css", "css/034-styles.css", "css/035-overlays.css", "css/036-styles.css", "css/037-drag-to-close-handle.css", "css/038-styles.css", "css/039-form.css", "css/040-styles.css", "css/041-now-playing-full-screen.css", "css/042-styles.css", "css/043-styles.css", "css/044-styles.css", "css/045-styles.css", "css/046-styles.css", "css/047-styles.css", "css/048-styles.css", "css/049-styles.css", "css/050-reduction-agrandissement-en-douceur-pa.css", "css/051-adaptation-aux-ecrans-a-faible-hauteur.css", "css/052-playlists.css", "css/053-all-tracks.css", "css/054-styles.css", "css/055-search.css", "css/056-styles.css", "css/057-recherche-moderne.css", "css/058-settings.css", "css/059-styles.css", "css/060-styles.css", "css/061-toast.css", "css/062-disco-mode.css", "css/063-styles.css", "css/064-styles.css", "css/065-styles.css", "css/066-responsive.css", "css/067-tablet-7681024.css", "css/068-mobile.css", "css/069-styles.css", "css/070-mini-lecteur-facon-spotify-pochette-ti.css", "css/071-styles.css", "css/072-styles.css", "css/073-modernisation-couche-additive-meme-sty.css", "css/074-apple-music-liste-titre-artiste-date-v.css", "css/075-plein-ecran-pour-toutes-les-fenetres-i.css", "css/076-artistes.css", "css/077-consentement-profil-complet-badges.css", "css/078-boutons-meme-famille-partout-bien-cent.css", "css/079-v6-disposition-facon-apple-music.css", "css/080-16-9-paysage-la-liste-des-musiques-app.css", "css/081-styles.css", "css/082-parametres-liste.css", "css/083-v7-pastille-glissante-prenom-rien-ne-d.css", "css/084-simple-entoure-si-le-titre-est-deja-da.css", "css/085-styles.css", "css/086-curseurs-compacts.css", "css/087-correctifs.css", "js/001-function.js", "js/002-function.js", "js/003-function.js", "js/004-fn-resizewave.js", "js/005-fn-initdragclose.js", "js/006-fn-defaultorder.js", "js/007-fn-ti.js", "js/008-fn-saveuserplaylist.js", "js/009-fn-toggleplselection.js", "js/010-fn-fmt.js", "js/011-fn-fmttotalduration.js", "js/012-fn-fmtdate.js", "js/013-fn-artistmap.js", "js/014-fn-deezerphoto.js", "js/015-fn-setpicimg.js", "js/016-fn-openartist.js", "js/017-fn-notifycosmicclosed.js", "js/018-fn-cosmicsetmarqueetext.js", "js/019-fn-cosmiccomputelikelynextidx.js", "js/020-fn-updateui.js", "js/021-fn-renderlyrics.js", "js/022-fn-paintstaticlyrics.js", "js/023-fn-closelyricsbig.js", "js/024-fn-updateicons.js", "js/025-fn-playtrack.js", "js/026-fn-toggleplay.js", "js/027-fn-prevtrack.js", "js/028-fn-bindseekbarold.js", "js/029-fn-updatenpshrink.js", "js/030-fn-opennowplaying.js", "js/031-fn-artistkey.js", "js/032-fn-appendartistsection.js", "js/033-fn-refreshcentralpanel.js", "js/034-fn-openplaylist.js", "js/035-fn-editplaylist.js", "js/036-fn-openalltracks.js", "js/037-fn-togglegearmenu.js", "js/038-fn-srparse.js", "js/039-fn-srmark.js", "js/040-fn-srdidyoumean.js", "js/041-fn-srplay.js", "js/042-fn-srreset.js", "js/043-fn-srrun.js", "js/044-fn-openimport.js", "js/045-fn-opensettings.js", "js/046-fn-opencontact.js", "js/047-fn-sorttracks.js", "js/048-fn-showtoast.js", "js/049-fn-togglediscomode.js", "js/050-fn-spawnconfetti.js", "js/051-fn-cosmicmediaartwork.js", "js/052-fn-cosmicmediasessionupdate.js", "js/053-fn-metastep.js", "js/054-fn-wikiphoto.js", "js/055-fn-openaddtoplaylist.js", "js/056-fn-startplaylistcreation.js", "js/057-fn-openplaylist.js", "js/058-const-wavecanvas-document-getelementby.js", "js/059-drawwaves.js", "js/060-const-tracks-concat-apply-window-track.js", "js/061-const-homerank-function-const-a-tracks.js", "js/062-let-cosmicdb-null-cosmicuid-null-cosmi.js", "js/063-let-totaldurationcomputed-false.js", "js/064-const-cosmicmqels.js", "js/065-let-lyricsbigwanted-false.js", "js/066-aud-addeventlistener-ended.js", "js/067-document-getelementbyid-playbtn-addeve.js", "js/068-document-addeventlistener-keydown-e.js", "js/069-const-artist-emoji-jul-gims-davidguett.js", "js/070-let-srwords-null.js", "js/071-let-toasttimer-null.js", "js/072-const-cosmicmediaartcache.js", "js/073-const-metabusy-new-set.js", "js/074-function-tabbar.js", "js/075-const-lg-function.js", "js/076-window-talcolg-lg.js", "js/077-correctifs-pochettes.js", "data/pistes-1.js", "data/pistes-2.js", "data/pistes-3.js", "data/pistes-4.js", "data/pistes-5.js", "data/pistes-6.js", "data/playlists.js"]);
const WALLS = ['https://raw.githubusercontent.com/natlacaxi/itnb-screen/main/file_000000007bec820abe68fbdfca0b00ee.png', 'https://raw.githubusercontent.com/natlacaxi/itnb-screen/main/file_00000000a65881f999e07af4977a3071.png'];   // fonds par défaut, gardés en cache pour un affichage instantané

self.addEventListener('install', (e) => {
  // Pas de skipWaiting automatique : la page propose « Actualiser » (message SKIP_WAITING).
  e.waitUntil(Promise.all([
    caches.open(CACHE).then((c) => c.addAll(SHELL)),
    caches.open(EXT).then((c) => Promise.all(WALLS.map((u) => fetch(u, { mode: 'no-cors' }).then((r) => c.put(u, r)).catch(() => {}))))
  ]));
  self.skipWaiting();
});

self.addEventListener('message', (e) => {
  if (e.data && e.data.type === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    const keep = [CACHE, EXT];
    for (const k of await caches.keys()) if (!keep.includes(k)) await caches.delete(k);
    if (self.registration.navigationPreload) { try { await self.registration.navigationPreload.enable(); } catch (_) {} }
    await self.clients.claim();
  })());
});

const isExternalAsset = (u) =>
  (u.hostname === 'www.gstatic.com' && u.pathname.startsWith('/firebasejs/')) ||
  u.hostname === 'fonts.googleapis.com' || u.hostname === 'fonts.gstatic.com' ||
  (u.hostname === 'raw.githubusercontent.com' && u.pathname.startsWith('/natlacaxi/itnb-screen/')) ||
  /(^|\.)(dzcdn\.net|mzstatic\.com)$/.test(u.hostname);

async function staleWhileRevalidate(req, cacheName) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(req);
  const net = fetch(req).then((res) => {
    if (res && (res.status === 200 || res.type === 'opaque')) cache.put(req, res.clone()).catch(() => {});
    return res;
  }).catch(() => null);
  return cached || (await net) || Response.error();
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || req.headers.has('range')) return;   // audio en streaming : réseau direct
  const url = new URL(req.url);

  if (url.origin !== location.origin) {
    if (isExternalAsset(url)) e.respondWith(staleWhileRevalidate(req, EXT));
    return;                                                        // Firebase API, audio externes : réseau direct
  }

  if (req.mode === 'navigate') {
    e.respondWith((async () => {
      try {
        const res = (await e.preloadResponse) || (await fetch(req));
        if (res && res.status === 200) { const c = await caches.open(CACHE); c.put(req, res.clone()).catch(() => {}); }
        return res;
      } catch (_) {
        return (await caches.match(req)) || (await caches.match('index.html')) || (await caches.match('offline.html'));
      }
    })());
    return;
  }

  e.respondWith(staleWhileRevalidate(req, CACHE));
});
