            function openNowPlaying() {
                document.getElementById('npOverlay').classList.add('active');
                const lyricsBox = document.getElementById('npLyrics');
                if (lyricsBox) lyricsBox.scrollTop = 0;
                updateNpShrink(0);
                // Le panneau était caché (largeur 0) : on remesure le marquee du
                // titre maintenant qu'il est visible à sa vraie largeur.
                cosmicMeasureMarquee(document.getElementById('npTitle'));
            }
            function closeNowPlaying() {
                document.getElementById('npOverlay').classList.remove('active');
                const b = document.getElementById('npBody'); if (b) b.classList.remove('lyrics-big');
                lyricsBigWanted = false;
            }

            // ══ PLAYLISTS ══
            function openPlaylists() {
                document.getElementById('playlistGrid').style.display = 'block';
                document.getElementById('playlistTracks').style.display = 'none';
                buildPlaylistGrid();
                openOverlay('overlayPlaylists');
            }
            function buildPlaylistGrid() {
                const grid = document.getElementById('playlistGrid');
                grid.innerHTML = '';
                const newCard = document.createElement('div');
                newCard.className = 'pl-card';
                newCard.style.cssText = 'border:1px dashed rgba(255,255,255,.3);';
                newCard.innerHTML = `<div class="pl-card-art">➕</div>
    <div class="pl-card-info"><div class="pl-card-name">Nouvelle playlist</div><div class="pl-card-count">Créer une playlist perso</div></div>`;
                newCard.onclick = () => startPlaylistCreation();
                grid.appendChild(newCard);
                allPlaylists().forEach( (pl, i) => {
                    const d = document.createElement('div');
                    d.className = 'pl-card';
                    const n = pl.tracks.length;
                    d.innerHTML = `<div class="pl-card-art" ${pl.color ? `style="background:${escH(pl.color)}"` : ''}>${escH(pl.emoji)}</div>
    <div class="pl-card-info"><div class="pl-card-name">${escH(pl.name)}${pl.mine ? ` <span style="opacity:.6;font-size:.75em;">· ${pl.shared ? 'partagée' : 'perso'}</span>` : ''}</div><div class="pl-card-count">${n} titre${n > 1 ? 's' : ''}</div></div>
    ${pl.mine ? '<button class="sheet-nav-btn pl-del-btn" title="Supprimer">🗑</button>' : ''}
    <div class="pl-card-chevron">›</div>`;
                    d.onclick = (e) => {
                        if (e.target.closest('.pl-del-btn'))
                            return;
                        openPlaylist(i);
                    };
                    if (pl.mine) {
                        d.querySelector('.pl-del-btn').onclick = async (e) => {
                            e.stopPropagation();
                            if (confirm(`Supprimer la playlist "${pl.name}" ?`)) {
                                await deleteUserPlaylist(pl.id);
                                buildPlaylistGrid();
                            }
                        };
                    }
                    grid.appendChild(d);
                }
                );
                appendArtistSection(grid);
            }
