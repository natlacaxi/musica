            function togglePlSelection(i, el) {
                if (plSelection.has(i)) {
                    plSelection.delete(i);
                    el.classList.remove('pl-selected');
                } else {
                    plSelection.add(i);
                    el.classList.add('pl-selected');
                }
                const bar = document.getElementById('plSelectBar');
                if (bar)
                    bar.querySelector('#plSelectCount').textContent = plSelection.size;
            }
            async function confirmPlaylistCreation() {
                if (plSelection.size === 0) {
                    alert('Choisis au moins un titre.');
                    return;
                }
                await saveUserPlaylist(plSelectName, [...plSelection]);
                plSelectMode = false;
                plSelection = new Set();
                closeSheet(document.getElementById('overlayAllTracks'));
                openPlaylists();
            }
            function cancelPlaylistCreation() {
                plSelectMode = false;
                plSelection = new Set();
                closeSheet(document.getElementById('overlayAllTracks'));
            }
