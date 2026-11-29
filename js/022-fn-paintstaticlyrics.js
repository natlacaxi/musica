            function paintStaticLyrics() {
                const box = document.getElementById('npLyricsInner');
                const lines = staticLyricsLines;
                let bodyHtml;
                if (lines.length > LYRICS_MAX_LINES && !lyricsBigWanted) {
                    const visible = lines.slice(0, LYRICS_MAX_LINES);
                    const last = visible.pop();
                    bodyHtml = visible.join('<br>') + (visible.length ? '<br>' : '') + last +
                        '… <span class="np-lyrics-more" onclick="openLyricsBig()">Afficher plus</span>';
                } else {
                    bodyHtml = lines.join('<br>');
                }
                box.innerHTML = `<div class="np-lyrics-header">Paroles</div><div class="np-lyrics-subtitle">${staticLyricsTitle}</div><div class="np-lyrics-text">${bodyHtml}</div>`;
            }

            function openLyricsBig() {
                lyricsBigWanted = true;
                openNowPlaying();
                if (typeof TRACKS !== 'undefined' && TRACKS[cur]) {
                    renderLyrics(TRACKS[cur]);
                }
                const body = document.getElementById('npBody');
                if (!body) return;
                requestAnimationFrame(() => {
                    body.classList.add('lyrics-big');
                    const lyricsBox = document.getElementById('npLyrics');
                    if (lyricsBox) lyricsBox.scrollTop = 0;
                });
            }