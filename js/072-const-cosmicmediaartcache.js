            // ══ MEDIA SESSION — écran de verrouillage, notification, casque, Bluetooth ══
            // Affiche titre / artiste / pochette et branche ⏮ ⏯ ⏭ + barre de
            // progression, comme Spotify. Rien n'est affiché tant qu'aucun
            // morceau n'a été lancé (donc pas de notification "toute seule").
            const cosmicMediaArtCache = {};
            let cosmicMediaLastPos = 0;
            (function initCosmicMediaSession() {
                if (!('mediaSession' in navigator)) return;
                const ms = navigator.mediaSession;
                const on = (action, fn) => { try { ms.setActionHandler(action, fn); } catch (e) {} };

                on('play', () => {
                    if (!aud.src) { playTrack(cur); return; }
                    if (!playing) togglePlay(); else aud.play();
                });
                on('pause', () => {
                    if (playing) togglePlay(); else aud.pause();
                });
                on('previoustrack', () => prevTrack());
                on('nexttrack', () => nextTrack());
                on('seekto', d => {
                    if (d.seekTime == null || !isFinite(aud.duration)) return;
                    if (d.fastSeek && typeof aud.fastSeek === 'function') aud.fastSeek(d.seekTime);
                    else aud.currentTime = d.seekTime;
                    cosmicMediaPosition(true);
                });
                on('stop', () => {
                    if (playing) togglePlay();
                    aud.currentTime = 0;
                    cosmicMediaPosition(true);
                });

                // Garde l'UI et le système synchronisés (pause par le casque, un
                // appel entrant, la notification...).
                aud.addEventListener('loadstart', cosmicMediaSessionUpdate);
                aud.addEventListener('loadedmetadata', () => cosmicMediaPosition(true));
                aud.addEventListener('durationchange', () => cosmicMediaPosition(true));
                aud.addEventListener('seeked', () => cosmicMediaPosition(true));
                aud.addEventListener('ratechange', () => cosmicMediaPosition(true));
                aud.addEventListener('timeupdate', () => cosmicMediaPosition(false));
                aud.addEventListener('play', () => {
                    if (!playing) { playing = true; updateIcons(); }
                    ms.playbackState = 'playing';
                });
                aud.addEventListener('pause', () => {
                    // évite l'évènement "pause" parasite de playTrack() (pause puis play)
                    if (!aud.paused || aud.ended) return;
                    if (playing) { playing = false; updateIcons(); }
                    ms.playbackState = 'paused';
                });
                window.addEventListener('pagehide', () => {
                    try { ms.metadata = null; ms.playbackState = 'none'; } catch (e) {}
                });
            })();
