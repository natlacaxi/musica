            function appendArtistSection(grid) {
                const list = buildArtistPlaylists();
                if (!list.length)
                    return;
                const h = document.createElement('div');
                h.className = 'pl-section-title';
                h.textContent = '🎤 Artistes';
                grid.appendChild(h);
                list.forEach(pl => {
                    const d = document.createElement('div');
                    d.className = 'pl-card';
                    const n = pl.tracks.length;
                    d.innerHTML = '<div class="pl-card-art">' + pl.emoji + '</div><div class="pl-card-info"><div class="pl-card-name"></div><div class="pl-card-count">' + n + ' titres</div></div><div class="pl-card-chevron">›</div>';
                    d.querySelector('.pl-card-name').textContent = pl.name;
                    { const art = d.querySelector('.pl-card-art'); art.dataset.n = pl.name; const u0 = artistPhotoURL(pl.name); if (u0) showPic(art, u0); else fetchArtistPhoto(pl.name).then(u => showPic(art, u)); }
                    d.onclick = () => openPlaylist(pl);
                    grid.appendChild(d);
                });
            }
            function sortedBaseList() {
                const base = activePlaylist ? activePlaylist.tracks.filter(i => i >= 0 && i < TRACKS.length) : TRACKS.map( (_, i) => i);
                if (currentSort === 'random' && !activePlaylist) return [...base].sort((a, b) => homeRank[a] - homeRank[b]);
                const k = currentSort === 'artist' ? 'artist' : 'title';
                return [...base].sort( (a, b) => TRACKS[a][k].localeCompare(TRACKS[b][k]));
            }