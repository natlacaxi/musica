            function showToast(msg) {
                const t = document.getElementById('toast');
                t.textContent = msg;
                t.classList.add('show');
                if (toastTimer)
                    clearTimeout(toastTimer);
                toastTimer = setTimeout( () => t.classList.remove('show'), 2500);
            }

            // ══ SECTION ══
            function showSection(s, e) {
                if (e) {
                    document.querySelectorAll('.sb-nav-item').forEach(el => el.classList.remove('active'));
                    e.currentTarget?.classList.add('active');
                }
            }

            // ══ RANDOM ══
            function playRandomTrack() {
                const idx = Math.floor(Math.random() * TRACKS.length);
                playTrack(idx);
                showToast('🎲 ' + TRACKS[idx].title);
            }

            // ══ CLOCK ══
            function updateClock() {
                const now = new Date();
                const h = String(now.getHours()).padStart(2, '0')
                  , m = String(now.getMinutes()).padStart(2, '0');
                const days = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];
                const months = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Jun', 'Jul', 'Aoû', 'Sep', 'Oct', 'Nov', 'Déc'];
                const ct = document.getElementById('clockTime')
                  , cd = document.getElementById('clockDate');
                if (ct)
                    ct.textContent = `${h}:${m}`;
                if (cd)
                    cd.textContent = `${days[now.getDay()]} ${now.getDate()} ${months[now.getMonth()]}`;
            }