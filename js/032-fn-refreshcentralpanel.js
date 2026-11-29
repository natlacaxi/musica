            function refreshCentralPanel() {
                filtered = sortedBaseList();
                buildGrid(filtered);
                TRACKS.forEach( (_, i) => {
                    const c = document.getElementById('card' + i);
                    if (c)
                        c.classList.toggle('active', i === cur);
                }
                );
                const st = document.getElementById('sectTitle');
                if (st)
                    st.textContent = activePlaylist ? (activePlaylist.emoji + ' ' + activePlaylist.name) : 'Tous les titres';
                const xb = document.getElementById('exitPlBtn');
                if (xb)
                    xb.style.display = activePlaylist ? '' : 'none';
            }
            function activatePlaylist(pl) {
                activePlaylist = { name: pl.name, emoji: pl.emoji || '🎧', tracks: [...pl.tracks] };
                refreshCentralPanel();
            }
            function exitPlaylist() {
                activePlaylist = null;
                refreshCentralPanel();
                const m = document.getElementById('mainContent');
                if (m && m.scrollTo)
                    m.scrollTo({ top: 0, behavior: 'smooth' });
                showToast('🏠 Retour à l\'accueil');
            }