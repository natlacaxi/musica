            async function saveUserPlaylist(name, trackIdxArr) {
                if (!cosmicAuthReady) {
                    if (window.talcoAccount) window.talcoAccount.open();
                    return;
                }
                const trackTitles = trackIdxArr.map(i => TRACKS[i].orig || TRACKS[i].title);
                if (plSelectShared) await cosmicDb.collection('sharedPlaylists').add({ name, trackTitles, createdAt: Date.now(), owner: cosmicUid });
                else await userPlaylistsRef().add({ name, trackTitles, createdAt: Date.now() });
                await loadUserPlaylists();
            }
            async function deleteUserPlaylist(id) {
                if (!cosmicAuthReady)
                    return;
                const pp = userPlaylists.find(x => x.id === id);
                if (pp && pp.ref) await pp.ref.delete();
                else await userPlaylistsRef().doc(id).delete();
                await loadUserPlaylists();
            }
            function allPlaylists() {
                return [...userPlaylists, ...PLAYLISTS];
            }

            // Sélection de titres pour créer une nouvelle playlist perso :
            // on réutilise l'écran "Toutes les musiques" en mode "sélection"
            // (case à cocher au lieu de lancer la lecture).
            function startPlaylistCreation() {
                const name = (prompt('Nom de la nouvelle playlist :') || '').trim();
                if (!name)
                    return;
                plSelectShared = !!window.confirm('Partager cette playlist avec tout le monde ?\nOK = partagée · Annuler = perso');
                plSelectMode = true;
                plSelection = new Set();
                plSelectName = name;
                openAllTracks();
            }