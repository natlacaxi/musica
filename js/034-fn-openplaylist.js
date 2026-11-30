            function openPlaylist(i) {
                const pl = (typeof i === 'object') ? i : allPlaylists()[i];
                document.getElementById('playlistGrid').style.display = 'none';
                document.getElementById('playlistTracks').style.display = 'block';
                document.getElementById('plTitle').textContent = (pl.emoji || '') + ' ' + pl.name;
                (function () {
                    let b = document.getElementById('plEditBtn');
                    if (!b) { b = document.createElement('button'); b.id = 'plEditBtn'; b.className = 'sheet-nav-btn'; b.title = 'Personnaliser'; b.textContent = '✏️'; document.getElementById('plTitle').insertAdjacentElement('afterend', b); }
                    b.style.display = pl.mine ? '' : 'none';
                    b.onclick = () => editPlaylist(pl);
                })();
                const list = document.getElementById('plTracksList');
                list.innerHTML = '';
                listOrder(pl.tracks).forEach( (ti, n) => {
                    if (ti >= TRACKS.length || ti < 0)
                        return;
                    const t = TRACKS[ti];
                    const d = document.createElement('div');
                    d.className = 'at-item' + (ti === cur ? ' active' : '');
                    d.innerHTML = `<div class="at-num">${n + 1}</div>
    <div class="at-art" style="background:${t.cover ? coverCSS(t) : gradStr(t)}">${t.cover ? '' : t.emoji}</div>
    <div class="at-info"><div class="at-title">${t.title}</div><div class="at-artist">${t.artist}</div></div>`;
                    d.onclick = () => {
                        activatePlaylist(pl);
                        playTrack(ti);
                        closeSheet(document.getElementById('overlayPlaylists'));
                    }
                    ;
                    list.appendChild(d);
                }
                );
            }