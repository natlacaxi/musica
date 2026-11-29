            // ══ SORT ══
            function sortTracks(by) {
                if (currentSort === by) {
                    currentSort = 'random';
                    filtered = sortedBaseList();
                } else {
                    currentSort = by;
                    filtered = sortedBaseList();
                }
                buildGrid(filtered);
                TRACKS.forEach( (_, i) => {
                    const c = document.getElementById(`card${i}`);
                    if (c)
                        c.classList.toggle('active', i === cur);
                }
                );
                const tb = document.getElementById('sortTitleBtn')
                  , ab = document.getElementById('sortArtistBtn');
                if (tb) {
                    tb.style.color = currentSort === 'title' ? 'var(--c1)' : 'var(--muted)';
                    tb.textContent = currentSort === 'title' ? '✓ A→Z titre' : 'A→Z titre';
                }
                if (ab) {
                    ab.style.color = currentSort === 'artist' ? 'var(--c1)' : 'var(--muted)';
                    ab.textContent = currentSort === 'artist' ? '✓ A→Z artiste' : 'A→Z artiste';
                }
                showToast(currentSort !== 'random' ? `🔤 Trié par ${by === 'artist' ? 'artiste' : 'titre'}` : '🔀 Ordre aléatoire');
            }
