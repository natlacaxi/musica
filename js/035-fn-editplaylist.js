            function editPlaylist(pl) {
                if (!pl || !pl.ref) return;
                document.getElementById('plEditModal')?.remove();
                const m = document.createElement('div'); m.id = 'plEditModal';
                m.innerHTML = `<div class="ple-card"><h3>Personnaliser la playlist</h3><input id="pleName" maxlength="40" placeholder="Nom"><div class="ple-row" id="pleEmo"></div><div class="ple-row" id="pleCol"></div><div class="ple-act"><button class="ple-b" id="pleCancel">Annuler</button><button class="ple-b ok" id="pleOk">Enregistrer</button></div></div>`;
                document.body.appendChild(m);
                const nm = m.querySelector('#pleName'); nm.value = pl.name.replace(/ · [^·]{1,5}$/, '');
                let emo = pl.emoji, col = pl.color || '';
                const draw = () => {
                    m.querySelector('#pleEmo').innerHTML = PL_EMOJIS.map(e => `<button type="button" class="ple-e${e === emo ? ' on' : ''}" data-e="${e}">${e}</button>`).join('');
                    m.querySelector('#pleCol').innerHTML = PL_COLORS.map((c, i) => `<button type="button" class="ple-c${c === col ? ' on' : ''}" data-i="${i}" style="${c ? 'background:' + c : ''}"></button>`).join('');
                    m.querySelectorAll('.ple-e').forEach(b => b.onclick = () => { emo = b.dataset.e; draw(); });
                    m.querySelectorAll('.ple-c').forEach(b => b.onclick = () => { col = PL_COLORS[+b.dataset.i]; draw(); });
                };
                draw();
                m.querySelector('#pleCancel').onclick = () => m.remove();
                m.onclick = e => { if (e.target === m) m.remove(); };
                m.querySelector('#pleOk').onclick = async () => {
                    const name = nm.value.trim().slice(0, 40) || pl.name;
                    try { await pl.ref.update({ name, emoji: emo, color: col }); } catch (e) { showToast('❌ Modification refusée'); return; }
                    m.remove(); await loadUserPlaylists(); showPlaylistList(); buildPlaylistGrid(); showToast('✅ Playlist mise à jour');
                };
            }
            function showPlaylistList() {
                document.getElementById('playlistTracks').style.display = 'none';
                document.getElementById('playlistGrid').style.display = 'block';
            }
