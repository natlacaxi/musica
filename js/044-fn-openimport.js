            // ══ IMPORT ══
            function openImport() {
                openOverlay('overlayImport');
            }
            function doImport() {
                const title = document.getElementById('impTitle').value.trim();
                const artist = document.getElementById('impArtist').value.trim();
                const url = document.getElementById('impUrl').value.trim();
                const emoji = document.getElementById('impEmoji').value.trim() || '🎵';
                if (!title || !artist || !url) {
                    showToast('⚠️ Remplis tous les champs');
                    return;
                }
                TRACKS.push({
                    title,
                    artist,
                    year: document.getElementById('impDate').value.trim(),
                    emoji,
                    g: ['#7c3aed', '#f472b6'],
                    url
                });
                currentSort = 'random';
                activePlaylist = null;
                { const xb = document.getElementById('exitPlBtn'), st = document.getElementById('sectTitle'); if (xb) xb.style.display = 'none'; if (st) st.textContent = 'Tous les titres'; }
                filtered = defaultOrder();
                buildSidebar();
                buildGrid(filtered);
                closeSheet(document.getElementById('overlayImport'));
                showToast('✅ "' + title + '" ajouté !');
                ['impTitle', 'impArtist', 'impUrl', 'impEmoji', 'impDate'].forEach(id => document.getElementById(id).value = '');
            }
