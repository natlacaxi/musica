            document.addEventListener('keydown', e => {
                if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')
                    return;
                if (e.code === 'Space') {
                    e.preventDefault();
                    togglePlay();
                }
                if (e.code === 'ArrowRight')
                    nextTrack();
                if (e.code === 'ArrowLeft')
                    prevTrack();
                if (e.code === 'ArrowUp') {
                    syncVol(Math.min(1, aud.volume + 0.1));
                }
                if (e.code === 'ArrowDown') {
                    syncVol(Math.max(0, aud.volume - 0.1));
                }
                if (e.key === 'Escape') {
                    document.querySelectorAll('.overlay.active').forEach(o => o.classList.remove('active'));
                    document.getElementById('npOverlay').classList.remove('active');
                }
            }
            );

            // ══ ARTISTES (playlists automatiques) ══
            // Un artiste qui a PLUS de 5 titres dans la bibliothèque (featurings
            // et collabs compris) obtient une playlist à son nom, mise à jour
            // toute seule. Pour inclure aussi ceux qui ont exactement 5 titres,
            // passer ARTIST_PL_MIN à 5.
            const ARTIST_PL_MIN = 3;