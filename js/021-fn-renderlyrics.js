            function renderLyrics(track, keepView) {
                const box = document.getElementById('npLyricsInner');
                if (typeof window.talcoApplyLyricsOverride === 'function') window.talcoApplyLyricsOverride(track);
                // keepView = re-rendu automatique (paroles arrivées après coup) : on ne touche ni au scroll
                // ni au mode « paroles en grand », sinon la vue se referme toute seule.
                if (!keepView) {
                    const lyricsScroll = document.getElementById('npLyrics');
                    if (lyricsScroll) lyricsScroll.scrollTop = 0;
                    if (typeof updateNpShrink === 'function') updateNpShrink(0);
                }
                if (track.lyrics && track.lyrics.trim()) {
                    lyricsLines = [];
                    lyricsActiveIdx = -1;
                    staticLyricsTitle = track.title;
                    staticLyricsLines = track.lyrics.split(/\r\n|\r|\n|<br\s*\/?>/i).map(l => l.trim());
                    staticLyricsExpanded = false;
                    paintStaticLyrics();
                    return;
                }
                lyricsLines = LYRICS_DB[track.title] || [];
                lyricsActiveIdx = -1;
                if (!lyricsLines.length) {
                    staticLyricsTitle = track.title;
                    staticLyricsLines = ['Aucune paroles pour le moment'];
                    staticLyricsExpanded = false;
                    paintStaticLyrics();
                    return;
                }
                box.innerHTML = `<div class="np-lyrics-header">Paroles</div><div class="np-lyrics-subtitle">${track.title}</div>` +
                    lyricsLines.map((l, i) =>
                        `<p class="np-lyrics-line${l.chorus ? ' np-lyrics-chorus' : ''}" data-i="${i}">${l.text}</p>`
                    ).join('');
            }
