            // ══ DURÉE TOTALE DE LA BIBLIOTHÈQUE ══
            // Les morceaux n'ont pas de durée connue à l'avance (juste une URL
            // mp3) : on charge les métadonnées de chaque piste (preload="metadata",
            // très léger, pas tout le fichier) pour récupérer aud.duration, puis
            // on additionne tout et on affiche le total en heures/minutes.
            let totalDurationComputed = false;
            let totalDurationSeconds = 0;
            let totalDurationSubscribers = [];
            const escH = v => String(v == null ? '' : v).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
            const ARTIST_PHOTOS = { 'Jul': 'https://res.cloudinary.com/tbmdciyv/image/upload/v1794314980/images.jpg' };
                        // ══ FICHE ARTISTE (plein écran : grande photo + titres) ══
            const AP_KEY = 'talcoArtistPics_v2';
            let apCache = {}; try { apCache = JSON.parse(localStorage.getItem(AP_KEY) || '{}') || {}; } catch (e) {}
            const safeURL = u => (typeof u === 'string' && /^https:\/\/[^"'()\s<>\\]+$/.test(u)) ? u : '';
            let apRunning = false;
            setTimeout(prefetchArtistPics, 6000);
            window.addEventListener('pagehide', notifyCosmicClosed);
            window.addEventListener('unload', notifyCosmicClosed);

            // Injecte UNE SEULE fois la règle CSS de l'image cosmic (au lieu de
            // la recopier en base64 dans le style de chaque élément/carte, ce
            // qui alourdissait le DOM de plusieurs Mo et faisait ramer le site
            // au chargement).
            (function initCosmicArtCss() {
                const art = (window.top && window.top.TALCO_COSMIC_ART) || null;
                if (!art) return;
                const style = document.createElement('style');
                style.textContent = `.cosmic-art-bg{background-image:url("${art}");background-size:cover;background-position:center;}`;
                document.head.appendChild(style);
            })();