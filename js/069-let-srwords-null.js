            let srWords = null;
            document.getElementById('searchOverlayInput').addEventListener('input', srRun);
            document.getElementById('searchOverlayInput').addEventListener('keydown', function(e) {
                if (e.key === 'ArrowDown') { e.preventDefault(); srSetActive(srActive + 1, true); }
                else if (e.key === 'ArrowUp') { e.preventDefault(); srSetActive(srActive - 1, true); }
                else if (e.key === 'Enter') { const el = document.querySelector('#searchOverlayResults .sr-item.active[data-i]'); if (el) { e.preventDefault(); srPlay(parseInt(el.dataset.i, 10)); } }
                else if (e.key === 'Escape') { closeSheet(document.getElementById('overlaySearch')); }
            });
            document.getElementById('srClear').addEventListener('click', () => { srSetQuery(''); });
            document.querySelectorAll('#srScopes .sr-scope').forEach(b => b.addEventListener('click', () => {
                srScope = b.dataset.scope;
                document.querySelectorAll('#srScopes .sr-scope').forEach(x => x.classList.toggle('active', x === b));
                srRun(); document.getElementById('searchOverlayInput').focus();
            }));

            document.getElementById('libImportFile').addEventListener('change', function(e) {
                const file = e.target.files[0];
                if (!file)
                    return;
                const reader = new FileReader();
                reader.onload = ev => {
                    try {
                        const data = JSON.parse(ev.target.result);
                        const list = data.tracks || data;
                        if (!Array.isArray(list))
                            throw new Error('invalid');
                        let added = 0;
                        list.forEach(t => {
                            if (t.title && t.url && !TRACKS.find(x => x.url === t.url)) {
                                TRACKS.push({
                                    title: t.title,
                                    artist: t.artist || '—',
                                    year: t.year || '',
                                    emoji: t.emoji || '🎵',
                                    g: t.g || ['#7c3aed', '#f472b6'],
                                    url: t.url
                                });
                                added++;
                            }
                        }
                        );
                        currentSort = 'random';
                        activePlaylist = null;
                        { const xb = document.getElementById('exitPlBtn'), st = document.getElementById('sectTitle'); if (xb) xb.style.display = 'none'; if (st) st.textContent = 'Tous les titres'; }
                        filtered = defaultOrder();
                        buildSidebar();
                        buildGrid(filtered);
                        showToast(`✅ ${added} titre${added > 1 ? 's' : ''} importé${added > 1 ? 's' : ''} !`);
                    } catch {
                        showToast('❌ Fichier invalide');
                    }
                }
                ;
                reader.readAsText(file);
                e.target.value = '';
            });
