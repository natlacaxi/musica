            function startPlaylistCreation() { newPlaylistModal(); }

            function plCoverHTML(pl, big) {
                const ids = pl.tracks.slice(0, 4), col = pl.color ? ' style="background:' + escH(pl.color) + '"' : '';
                if (!ids.length) return '<div class="pl2-cov one"' + col + '>' + escH(pl.emoji || '🎧') + '</div>';
                const cell = i => { const t = TRACKS[i]; return '<i data-i="' + i + '" style="background:' + (t.cover ? coverCSS(t) : gradStr(t)) + '">' + (t.cover ? '' : t.emoji) + '</i>'; };
                if (ids.length < 4) return '<div class="pl2-cov one"' + col + '><u class="solo" data-i="' + ids[0] + '" style="background:' + (TRACKS[ids[0]].cover ? coverCSS(TRACKS[ids[0]]) : gradStr(TRACKS[ids[0]])) + '">' + (TRACKS[ids[0]].cover ? '' : TRACKS[ids[0]].emoji) + '</u></div>';
                return '<div class="pl2-cov grid"' + col + '>' + ids.map(cell).join('') + '</div>';
            }
            function openPlaylists() {
                document.getElementById('playlistGrid').style.display = 'block';
                document.getElementById('playlistTracks').style.display = 'none';
                buildPlaylistGrid();
                openOverlay('overlayPlaylists');
            }
            function showPlaylistList() { document.getElementById('playlistGrid').style.display = 'block'; document.getElementById('playlistTracks').style.display = 'none'; buildPlaylistGrid(); }
            function buildPlaylistGrid() {
                const root = document.getElementById('playlistGrid');
                root.innerHTML = '<div class="pl2-head"><h2>Playlist</h2><button type="button" class="pl2-new" id="pl2New">＋ Nouvelle</button></div>'
                    + '<div class="pl2-seg"><button type="button" data-t="mine">Mes playlists</button><button type="button" data-t="shared">Partagées</button><button type="button" data-t="artists">Artistes</button></div><div class="pl2-grid" id="pl2Grid"></div>';
                root.querySelectorAll('.pl2-seg button').forEach(b => { b.classList.toggle('on', b.dataset.t === plTab); b.onclick = () => { plTab = b.dataset.t; buildPlaylistGrid(); }; });
                root.querySelector('#pl2New').onclick = () => newPlaylistModal();
                const grid = root.querySelector('#pl2Grid'); grid.classList.toggle('art', plTab === 'artists');
                const card = (cover, name, sub, fn, round) => { const d = document.createElement('button'); d.type = 'button'; d.className = 'pl2-card'; d.innerHTML = cover + '<b></b><small></small>'; d.querySelector('b').textContent = name; d.querySelector('small').textContent = sub; d.onclick = fn; grid.appendChild(d); return d; };
                const cta = (txt, btn, fn) => { const d = document.createElement('div'); d.className = 'pl2-empty'; d.innerHTML = '<p></p><button type="button" class="tz-b ok"></button>'; d.querySelector('p').textContent = txt; d.querySelector('button').textContent = btn; d.querySelector('button').onclick = fn; grid.appendChild(d); };
                if (plTab === 'artists') {
                    const list = buildArtistPlaylists();
                    if (!list.length) cta('Pas encore d’artiste avec 3 titres ou plus.', 'Voir les titres', () => { closeSheet(document.getElementById('overlayPlaylists')); openAllTracks(); });
                    list.forEach(pl => {
                        const c = card('<div class="pl2-cov round" data-n="' + escH(pl.name) + '">' + escH((pl.name[0] || '?').toUpperCase()) + '</div>', pl.name, pl.tracks.length + ' titres', () => openPlaylist(pl));
                        const art = c.querySelector('.pl2-cov'), u0 = artistPhotoURL(pl.name);
                        if (u0) showPic(art, u0); else fetchArtistPhoto(pl.name).then(u => showPic(art, u));
                    });
                    return;
                }
                PLAYLISTS.forEach(pl => card(plCoverHTML(pl), pl.name, pl.tracks.length + ' titres · fixe', () => openPlaylist(pl))); if (!cosmicAuthReady) { cta('Connecte-toi pour créer et retrouver tes playlists.', 'Se connecter', () => window.talcoAccount && window.talcoAccount.open()); return; }
                const list = allPlaylists().filter(p => !p.hard && (plTab === 'shared' ? p.shared : !p.shared));
                if (!list.length) cta(plTab === 'shared' ? 'Aucune playlist partagée pour le moment.' : 'Tu n’as pas encore de playlist. Crée la première !', 'Nouvelle playlist', () => newPlaylistModal());
                list.forEach(pl => card(plCoverHTML(pl), pl.name, pl.tracks.length + ' titres' + (pl.shared ? ' · partagée' : ''), () => openPlaylist(pl)));
            }