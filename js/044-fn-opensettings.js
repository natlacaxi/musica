            // ══ SETTINGS ══
            function openSettings() {
                openOverlay('overlaySettings');
            }
            function toggleWaves(on) {
                waveCanvas.style.display = on ? 'block' : 'none';
            }
            function toggleOrbs(on) {
                document.querySelectorAll('.orb').forEach(o => o.style.display = on ? 'block' : 'none');
            }
            function setAccentColor(c) {
                document.documentElement.style.setProperty('--c1', c);
            }
            function setShuffle(v) {
                shuffle = v;
                updateIcons();
            }
            function setRepeat(v) {
                repeat = v;
                updateIcons();
            }
            function toggleCardStyle(v) {
                document.getElementById('grid').style.gridTemplateColumns = v === 'list' ? '1fr' : '';
            }
            function clearAllData() {
                if (confirm('Réinitialiser toutes les données ?')) {
                    localStorage.clear();
                    showToast('🗑️ Données effacées');
                }
            }
