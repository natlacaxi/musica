            function cosmicMediaSessionUpdate() {
                if (!('mediaSession' in navigator) || !aud.src) return;
                const t = TRACKS[cur];
                if (!t) return;
                const artistOk = t.artist && t.artist.trim() && t.artist.trim() !== '—';
                const art = t.cover || cosmicMediaArtwork(t);
                try {
                    navigator.mediaSession.metadata = new MediaMetadata({
                        title: t.title,
                        artist: artistOk ? t.artist : 'Cosmic',
                        album: 'Cosmic',
                        artwork: art ? [{ src: art, sizes: '512x512', type: 'image/png' }] : []
                    });
                } catch (e) {}
                navigator.mediaSession.playbackState = aud.paused ? 'paused' : 'playing';
                cosmicMediaPosition(true);
            }
                        // ══════════ v6 : performances, navigation façon Apple Music, ajout aux playlists, playlists refaites ══════════
            // Perf : on ne précharge plus les 409 fichiers audio juste pour afficher une durée totale
            function computeTotalLibraryDuration(elId) { const el = elId && document.getElementById(elId); if (el) el.textContent = TRACKS.length + ' titres'; }

            async function metaFetch(i) {
                const t = TRACKS[i]; if (!metaNeeds(t)) return 'ok';
                try {
                    const a0 = t.artist.split(/,\s*/)[0], name = t.title;
                    const r = await fetch('https://itunes.apple.com/search?media=music&entity=song&limit=8&country=fr&term=' + encodeURIComponent(name + ' ' + a0));
                    if (!r.ok) return 'limit';
                    const d = await r.json();
                    const hit = (d.results || []).filter(x => normS(x.trackName).includes(normS(name)) && normS(x.artistName).includes(normS(a0).slice(0, 5)));
                    const ys = hit.map(x => new Date(x.releaseDate).getFullYear()).filter(y => y > 1900);
                    const art = hit.map(x => String(x.artworkUrl100 || '').replace('100x100bb', '400x400bb')).find(coverOK);
                    meta[metaKey(t)] = { y: ys.length ? Math.min(...ys) : 0, c: art || '' };
                    try { localStorage.setItem(META_KEY, JSON.stringify(meta)); } catch (e) {}
                    const had = t.year; applyMeta(t);
                    if (t.cover) { const im = new Image(); im.src = t.cover; }
                    if (t.year && !had) document.querySelectorAll('#card' + i + ' .tr-d').forEach(el => el.textContent = String(t.year));
                    if (t.cover) refreshCoverDom(i);
                    return 'ok';
                } catch (e) { return 'err'; }
            }