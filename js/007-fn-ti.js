            // ══ PLAYLISTS ══
            function ti(title) {
                { const k = TRACKS.findIndex(t => t.orig === title); return k >= 0 ? k : TRACKS.findIndex(t => t.title === title); }
            }
            function userPlaylistsRef() {
                return cosmicDb.collection('clouddata').doc(cosmicUid).collection('musicPlaylists');
            }
            async function loadUserPlaylists() {
                if (!cosmicAuthReady)
                    return;
                try {
                    const snap = await userPlaylistsRef().get();
                    userPlaylists = snap.docs.map(doc => {
                        const d = doc.data();
                        const tracksIdx = (d.trackTitles || []).map(ti).filter(t => t >= 0 && t < TRACKS.length);
                        return { id: doc.id, ref: doc.ref, name: d.name || 'Playlist', emoji: d.emoji || '⭐', color: d.color || '', tracks: tracksIdx, mine: true, createdAt: d.createdAt || 0 };
                    });
                    if (window.talcoAdmin) {
                        try {
                            const all = await cosmicDb.collectionGroup('musicPlaylists').get();
                            userPlaylists = all.docs.map(doc => {
                                const d = doc.data(), own = doc.ref.parent.parent.id;
                                return { id: doc.id, ref: doc.ref, name: (d.name || 'Playlist') + (own === cosmicUid ? '' : ' · ' + own.slice(0, 5)), emoji: d.emoji || '⭐', color: d.color || '', tracks: (d.trackTitles || []).map(ti).filter(t => t >= 0 && t < TRACKS.length), mine: true, createdAt: d.createdAt || 0 };
                            });
                        } catch (e) { console.warn('Vue admin indisponible (règles Firestore ?) :', e.message); }
                    }
                    try {
                        const sh = await cosmicDb.collection('sharedPlaylists').get();
                        sh.forEach(doc => {
                            const d = doc.data();
                            userPlaylists.push({ id: doc.id, ref: doc.ref, name: d.name || 'Playlist', emoji: d.emoji || '🌍', color: d.color || '', tracks: (d.trackTitles || []).map(ti).filter(t => t >= 0 && t < TRACKS.length), mine: d.owner === cosmicUid || !!window.talcoAdmin, shared: true, createdAt: d.createdAt || 0 });
                        });
                    } catch (e) { console.warn('Playlists partagées indisponibles :', e.message); }
                    userPlaylists.sort((a,b)=> (b.createdAt||0) - (a.createdAt||0));
                    if (document.getElementById('playlistGrid').style.display !== 'none')
                        buildPlaylistGrid();
                } catch (err) {
                    console.warn('Chargement des playlists perso impossible :', err.message);
                }
            }