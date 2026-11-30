            function toggleDiscoMode() {
                discoMode = !discoMode;
                document.getElementById('navDisco').classList.toggle('on', discoMode);
                const sd = document.getElementById('settingDisco');
                if (sd)
                    sd.checked = discoMode;
                const flash = document.getElementById('discoFlash')
                  , strobe = document.getElementById('discoStrobe');
                if (discoMode) {
                    document.body.classList.add('disco-mode');
                    flash.style.display = 'block';
                    strobe.style.display = 'block';
                    document.querySelectorAll('.hero-title,.logo-text,.sect-title,.np-title').forEach(el => el.classList.add('disco-text'));
                    document.querySelectorAll('.art-box,.np-art,.pbtn').forEach(el => el.classList.add('disco-beat'));
                    discoInterval = setInterval(spawnConfetti, 200);
                    discoRingInterval = setInterval( () => {
                        const cols = ['#f472b6', '#38bdf8', '#a78bfa', '#fb923c', '#34d399', '#fbbf24'];
                        spawnDiscoRing(Math.random() * window.innerWidth, Math.random() * window.innerHeight, cols[Math.floor(Math.random() * cols.length)]);
                    }
                    , 350);
                    spawnLasers();
                    document.body.style.animation = 'discoShake 0.15s ease-in-out infinite alternate';
                    showToast('🪩 TUFF MAXI ACTIVÉ !!!');
                } else {
                    document.body.classList.remove('disco-mode');
                    flash.style.display = 'none';
                    strobe.style.display = 'none';
                    document.querySelectorAll('.disco-text').forEach(el => el.classList.remove('disco-text'));
                    document.querySelectorAll('.disco-beat').forEach(el => el.classList.remove('disco-beat'));
                    if (discoInterval) {
                        clearInterval(discoInterval);
                        discoInterval = null;
                    }
                    if (discoRingInterval) {
                        clearInterval(discoRingInterval);
                        discoRingInterval = null;
                    }
                    document.querySelectorAll('.confetti-particle,.laser-beam,.disco-ring').forEach(e => e.remove());
                    document.body.style.animation = '';
                    showToast('💤 Mode Disco désactivé');
                }
            }