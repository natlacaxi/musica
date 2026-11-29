            function updateNpShrink() {
                // Ancien effet « l'image rétrécit quand on fait défiler » : supprimé, c'était lui qui
                // faisait sauter la mise en page et refermait les paroles tout seul.
                ['npArtWrap', 'npProgWrap'].forEach(id => { const e = document.getElementById(id); if (e) e.removeAttribute('style'); });
            }

            function syncVol(v) {
                v = parseFloat(v);
                aud.volume = v;
                document.getElementById('volHero').value = v;
                document.getElementById('volMp').value = v;
                const pct = Math.round(v * 100) + '%';
                document.getElementById('volPct').textContent = pct;
                document.getElementById('mpVolPct').textContent = pct;
            }
            // ══ OVERLAYS ══
            function closeSheet(el) {
                if (el && el.id === 'overlayAllTracks' && plSelectMode) {
                    plSelectMode = false;
                    plSelection = new Set();
                }
                if (el)
                    el.classList.remove('active');
            }
            function openOverlay(id) {
                document.getElementById(id).classList.add('active');
            }
