            function openPlaylist(i) {
                const pl = (typeof i === 'object') ? i : allPlaylists()[i];
                const box = document.getElementById('playlistTracks');
                document.getElementById('playlistGrid').style.display = 'none'; box.style.display = 'block';
                const ordered = listOrder(pl.tracks).filter(k => k >= 0 && k < TRACKS.length);
                box.innerHTML = '<div class="pl2-bar"><button type="button" class="sheet-nav-btn" id="pl2Back" aria-label="Retour"><svg fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><polyline points="15 18 9 12 15 6"/></svg></button><span></span><button type="button" class="sheet-nav-btn" id="pl2Close" aria-label="Fermer"><svg fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></button></div>'
                    + '<div class="pl2-hero">' + (pl.auto ? '<div class="pl2-cov round big" data-n="' + escH(pl.name) + '">' + escH((pl.name[0] || '?').toUpperCase()) + '</div>' : plCoverHTML(pl).replace('pl2-cov', 'pl2-cov big')) + '<div class="pl2-info"><h2 id="plTitle"></h2><p id="pl2Sub"></p></div></div>'
                    + '<div class="pl2-acts"><button type="button" class="tz-b ok" id="pl2Play">▶ Lecture</button><button type="button" class="tz-b" id="pl2Shuf">🔀 Aléatoire</button>' + (pl.mine && pl.ref ? '<button type="button" class="tz-b" id="pl2Edit">✏️ Modifier</button><button type="button" class="tz-b" id="pl2Add">＋ Titres</button><button type="button" class="tz-b danger" id="pl2Del">🗑</button>' : '') + '</div><div class="pl2-list" id="plTracksList"></div>';
                box.querySelector('#plTitle').textContent = pl.name;
                box.querySelector('#pl2Sub').textContent = ordered.length + ' titre' + (ordered.length > 1 ? 's' : '') + (pl.auto ? ' · artiste' : pl.shared ? ' · partagée' : pl.mine ? ' · perso' : '');
                if (pl.auto) { const art = box.querySelector('.pl2-cov'), u0 = artistPhotoURL(pl.name); if (u0) showPic(art, u0); else fetchArtistPhoto(pl.name).then(u => showPic(art, u)); }
                box.querySelector('#pl2Back').onclick = showPlaylistList;
                box.querySelector('#pl2Close').onclick = () => closeSheet(document.getElementById('overlayPlaylists'));
                const play = ids => { if (!ids.length) return; activatePlaylist(pl); playFromList(ids, ids[0]); closeSheet(document.getElementById('overlayPlaylists')); };
                box.querySelector('#pl2Play').onclick = () => play(ordered);
                box.querySelector('#pl2Shuf').onclick = () => play([...ordered].sort(() => Math.random() - .5));
                if (pl.mine && pl.ref) {
                    box.querySelector('#pl2Edit').onclick = () => editPlaylist(pl);
                    box.querySelector('#pl2Add').onclick = () => { closeSheet(document.getElementById('overlayPlaylists')); openAllTracks(); showToast('Appuie sur ＋ pour ajouter un titre à « ' + pl.name + ' »'); };
                    box.querySelector('#pl2Del').onclick = async () => { if (confirm('Supprimer la playlist « ' + pl.name + ' » ?')) { await deleteUserPlaylist(pl.id); showPlaylistList(); } };
                }
                const list = box.querySelector('#plTracksList');
                if (!ordered.length) list.innerHTML = '<p class="tz-p" style="text-align:center;padding:1.4rem">Playlist vide. Ajoute des titres avec le bouton ＋.</p>';
                ordered.forEach((ti, n) => {
                    const t = TRACKS[ti], d = document.createElement('div');
                    d.className = 'at-item' + (ti === cur ? ' active' : '');
                    d.innerHTML = '<div class="at-num">' + (n + 1) + '</div><div class="at-art" data-i="' + ti + '" style="background:' + (t.cover ? coverCSS(t) : gradStr(t)) + '">' + (t.cover ? '' : t.emoji) + '</div><div class="at-info"><div class="at-title"></div><div class="at-artist"></div></div>' + (pl.mine && pl.ref ? '<button type="button" class="at-add rm" title="Retirer de la playlist">✕</button>' : '');
                    d.querySelector('.at-title').textContent = t.title; d.querySelector('.at-artist').textContent = t.artist;
                    d.onclick = e => {
                        if (e.target.closest('.rm')) { e.stopPropagation(); (async () => { const left = pl.tracks.filter(k => k !== ti); try { await pl.ref.update({ trackTitles: left.map(k => TRACKS[k].orig || TRACKS[k].title) }); pl.tracks = left; openPlaylist(pl); } catch (er) { showToast('❌ Modification refusée'); } })(); return; }
                        activatePlaylist(pl); playFromList(ordered, ti); closeSheet(document.getElementById('overlayPlaylists'));
                    };
                    list.appendChild(d);
                });
            }
            function openSettings() { window.talcoSettings ? window.talcoSettings.open() : window.talcoAccount && window.talcoAccount.open(); }

            function refreshAddMarks() {
                const set = new Set(); userPlaylists.forEach(p => { if (p.mine) p.tracks.forEach(k => set.add(k)); });
                document.querySelectorAll('.at-add[data-i]:not(.rm)').forEach(b => { const on = set.has(+b.dataset.i); b.classList.toggle('in', on); b.title = on ? 'Déjà dans une playlist — ajouter aussi à une autre' : 'Ajouter à une playlist'; });
            }