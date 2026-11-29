            function closeLyricsBig() {
                const body = document.getElementById('npBody');
                if (!body) return;
                lyricsBigWanted = false;
                body.classList.remove('lyrics-big');
                if (typeof TRACKS !== 'undefined' && TRACKS[cur]) renderLyrics(TRACKS[cur]);
                const lyricsBox = document.getElementById('npLyrics');
                if (lyricsBox) lyricsBox.scrollTop = 0;
            }
            function toggleLyricsBig() {
                const body = document.getElementById('npBody');
                if (!body) return;
                if (body.classList.contains('lyrics-big')) closeLyricsBig();
                else openLyricsBig();
            }
            function toggleLyricsExpand() {
                staticLyricsExpanded = !staticLyricsExpanded;
                paintStaticLyrics();
                if (!staticLyricsExpanded) {
                    document.getElementById('npLyrics').scrollTop = 0;
                }
            }

            function updateLyricsSync(time) {
                if (!lyricsLines.length) return;
                let idx = -1;
                for (let i = 0; i < lyricsLines.length; i++) {
                    if (time >= lyricsLines[i].t) idx = i; else break;
                }
                if (idx === lyricsActiveIdx) return;
                lyricsActiveIdx = idx;
                const box = document.getElementById('npLyricsInner');
                box.querySelectorAll('.np-lyrics-line').forEach(el => el.classList.remove('active', 'past'));
                if (idx >= 0) {
                    const el = box.querySelector(`[data-i="${idx}"]`);
                    if (el) {
                        el.classList.add('active');
                        { const sc = document.getElementById('npLyrics'); if (sc) { const r = el.getBoundingClientRect(), br = sc.getBoundingClientRect(); sc.scrollTo({ top: sc.scrollTop + (r.top - br.top) - (sc.clientHeight / 2) + (el.offsetHeight / 2), behavior: 'smooth' }); } }
                    }
                    for (let i = 0; i < idx; i++) {
                        box.querySelector(`[data-i="${i}"]`)?.classList.add('past');
                    }
                }
            }

