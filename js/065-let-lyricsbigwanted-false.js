            // vrai quand les paroles sont ouvertes en grand : on affiche alors tout le texte (qui défile),
            // et plus de « Afficher plus / Fermer » : on réduit avec les boutons du haut ou du bas.
            let lyricsBigWanted = false;
            // toucher les paroles (en petit) = les ouvrir en grand ; en grand, un toucher ne fait rien (pas de saut)
            (function () {
                const box = document.getElementById('npLyrics');
                if (!box) return;
                box.addEventListener('click', e => {
                    if (e.target.closest('.np-lyrics-more')) return;
                    const body = document.getElementById('npBody');
                    if (body && !body.classList.contains('lyrics-big')) openLyricsBig();
                });
            })();

            aud.addEventListener('timeupdate', () => {
                if (!aud.duration)
                    return; if (window.talcoSeeking) return;
                const p = Math.max(0, Math.min(100, (aud.currentTime / aud.duration) * 100));
                document.getElementById('progFill').style.width = p + '%';
                document.getElementById('mpProgFill').style.width = p + '%';
                document.getElementById('npProgFill').style.width = p + '%';
                document.getElementById('tCur').textContent = fmt(aud.currentTime);
                document.getElementById('tTot').textContent = fmt(aud.duration);
                document.getElementById('npCur').textContent = fmt(aud.currentTime);
                document.getElementById('npTot').textContent = fmt(aud.duration);
                document.getElementById('mpCurTime').textContent = fmt(aud.currentTime);
                document.getElementById('mpTotTime').textContent = fmt(aud.duration);
                updateLyricsSync(aud.currentTime);
            }
            );