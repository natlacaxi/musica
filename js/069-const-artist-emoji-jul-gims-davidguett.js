            // Emoji de chaque playlist d'artiste (🎤 par défaut)
            const ARTIST_EMOJI = { 'jul': '🛸', 'gims': '🎩', 'davidguetta': '🎛️', 'soundoflegend': '🎶', 'beberexha': '💜', 'werenoi': '🖋️' };
            // ══ PLAYLIST ACTIVE ══
            // Quand une playlist est active, le panneau central n'affiche que ses
            // titres (et suivant/précédent/aléatoire restent dans la playlist).
            // « Sortir » revient à l'accueil sans toucher à la lecture en cours.
            let activePlaylist = null;
            const PL_COLORS = ['', 'linear-gradient(135deg,#8b7bff,#ff4fa3)', 'linear-gradient(135deg,#38bdf8,#34d399)', 'linear-gradient(135deg,#ff3d6e,#ff7a45)', 'linear-gradient(135deg,#f59e0b,#ef4444)', 'linear-gradient(135deg,#111827,#4b5563)'];
            const PL_EMOJIS = ['⭐', '🔥', '💜', '🎧', '🌙', '🏖️', '🚗', '💪', '😌', '🎉', '🌍', '🎤'];
            document.addEventListener('click', function(e) {
                const menu = document.getElementById('gearMenu')
                  , btn = document.getElementById('gearBtn');
                if (menu && menu.classList.contains('open') && !menu.contains(e.target) && e.target !== btn && !btn.contains(e.target)) {
                    menu.classList.remove('open');
                }
            });

            const srNorm = x => String(x || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’'`´]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
            const srEsc = x => String(x == null ? '' : x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
            // ── état de la recherche ──
            let srScope = 'all', srHits = [], srActive = 0, srQuery = '';
            const SR_KEY = 'cosmic_recent_searches';
            const srRecent = () => { try { return JSON.parse(localStorage.getItem(SR_KEY) || '[]') || []; } catch (e) { return []; } };
            const srRemember = q => {
                q = String(q || '').trim(); if (!q) return;
                const r = srRecent().filter(x => x !== q); r.unshift(q);
                try { localStorage.setItem(SR_KEY, JSON.stringify(r.slice(0, 6))); } catch (e) { }
            };
