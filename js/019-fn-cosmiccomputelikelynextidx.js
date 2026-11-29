            function cosmicComputeLikelyNextIdx() {
                if (!Q() || !Q().length) return null;
                if (shuffle) {
                    const pool = Q().filter(i => i !== cur);
                    return pool.length ? pool[Math.floor(Math.random() * pool.length)] : (cur + 1) % TRACKS.length;
                }
                const pos = Q().indexOf(cur);
                if (pos === -1) return null;
                return Q()[(pos + 1) % Q().length];
            }
            function cosmicPreloadNext() {
                try {
                    const idx = cosmicComputeLikelyNextIdx();
                    if (idx == null || !TRACKS[idx]) return;
                    const url = TRACKS[idx].url;
                    if (url && cosmicAudPreload.src !== url) {
                        cosmicAudPreload.src = url;
                        cosmicAudPreload.load();
                    }
                } catch (e) {}
            }
            function cosmicSchedulePreloadNext() {
                clearTimeout(cosmicPreloadT);
                // Petit délai : on laisse d'abord le morceau en cours démarrer
                // sans lui disputer la bande passante, pour que LUI reste fluide.
                cosmicPreloadT = setTimeout(cosmicPreloadNext, 1500);
            }
