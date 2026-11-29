            function togglePlay() {
                if (!aud.src) {
                    playTrack(0);
                    return;
                }
                if (playing) {
                    aud.pause();
                    playing = false;
                } else {
                    aud.play();
                    playing = true;
                }
                updateIcons();
                const ha = document.getElementById('heroArt')
                  , na = document.getElementById('npArt');
                if (playing) {
                    ha.classList.remove('paused');
                    na.classList.remove('paused');
                } else {
                    ha.classList.add('paused');
                    na.classList.add('paused');
                }
            }
            function nextTrack() {
                let next;
                if (shuffle) {
                    const pool = Q().filter(i => i !== cur);
                    next = pool.length ? pool[Math.floor(Math.random() * pool.length)] : (cur + 1) % TRACKS.length;
                } else {
                    const pos = Q().indexOf(cur);
                    next = Q()[(pos + 1) % Q().length];
                }
                keepQueue = true; playTrack(next);
            }