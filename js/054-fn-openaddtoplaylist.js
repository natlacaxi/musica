            function openAddToPlaylist(i) {
                const t = TRACKS[i];
                if (!cosmicAuthReady) {
                    const m = modalShell('plAddModal', '<h3>Ajouter à une playlist</h3><p class="tz-p">Connecte-toi pour enregistrer tes playlists.</p><div class="tz-act"><button class="tz-b" data-x>Fermer</button><button class="tz-b ok" id="tzLogin">Se connecter</button></div>');
                    m.querySelector('[data-x]').onclick = () => m.remove(); m.querySelector('#tzLogin').onclick = () => { m.remove(); window.talcoAccount && window.talcoAccount.open(); }; return;
                }
                const mine = userPlaylists.filter(p => p.mine && p.ref);
                const m = modalShell('plAddModal', '<h3>Ajouter à une playlist</h3><p class="tz-p"><b></b></p><div class="tz-list" id="tzList"></div><div class="tz-act"><button class="tz-b" data-x>Fermer</button></div>');
                m.querySelector('.tz-p b').textContent = t.title + ' — ' + t.artist;
                m.querySelector('[data-x]').onclick = () => m.remove();
                const box = m.querySelector('#tzList');
                const mk = (ico, name, sub, fn, on) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'tz-row' + (on ? ' on' : ''); b.innerHTML = '<i></i><span><b></b><small></small></span><em>' + (on ? '✓' : '＋') + '</em>'; b.querySelector('i').textContent = ico; b.querySelector('b').textContent = name; b.querySelector('small').textContent = sub; b.onclick = fn; box.appendChild(b); return b; };
                mk('✨', 'Nouvelle playlist', 'Créer et y ajouter ce titre', () => { m.remove(); newPlaylistModal(i); });
                mine.forEach(pl => mk(pl.emoji || '⭐', pl.name, pl.tracks.length + ' titres' + (pl.shared ? ' · partagée' : ''), async function () {
                    try { const ok = await addTrackToPlaylist(pl, i); refreshAddMarks(); showToast(ok ? '✅ Ajouté à « ' + pl.name + ' »' : 'Déjà dans « ' + pl.name + ' »'); m.remove(); } catch (e) { showToast('❌ Ajout refusé'); }
                }, pl.tracks.includes(i)));
            }
            // ══ Nouvelle playlist (formulaire propre au lieu de prompt/confirm) ══
            function newPlaylistModal(firstTrack) {
                if (!cosmicAuthReady) { window.talcoAccount && window.talcoAccount.open(); return; }
                const m = modalShell('plNewModal', '<h3>Nouvelle playlist</h3><input id="tzName" maxlength="40" placeholder="Nom de la playlist"><label class="tz-sw"><input type="checkbox" id="tzShared"><i></i><span>Partager avec tous les comptes</span></label><div class="tz-act"><button class="tz-b" data-x>Annuler</button><button class="tz-b ok" id="tzOk">Créer</button></div>');
                m.querySelector('[data-x]').onclick = () => m.remove();
                setTimeout(() => m.querySelector('#tzName').focus(), 50);
                m.querySelector('#tzOk').onclick = async () => {
                    const name = m.querySelector('#tzName').value.trim(); if (!name) { m.querySelector('#tzName').focus(); return; }
                    plSelectShared = m.querySelector('#tzShared').checked; plSelectName = name; m.remove();
                    if (typeof firstTrack === 'number') { try { await saveUserPlaylist(name, [firstTrack]); showToast('✅ Playlist « ' + name + ' » créée'); } catch (e) { showToast('❌ Création refusée'); } if (!document.getElementById('overlayPlaylists').classList.contains('active')) return; buildPlaylistGrid(); return; }
                    plSelectMode = true; plSelection = new Set(); openAllTracks();
                    showToast('Coche les titres puis « Enregistrer »');
                };
            }