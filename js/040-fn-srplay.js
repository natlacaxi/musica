            function srPlay(i) {
                srRemember(document.getElementById('searchOverlayInput').value);
                playTrack(i);
                closeSheet(document.getElementById('overlaySearch'));
                showToast('▶️ ' + TRACKS[i].title);
            }
            function srSurprise() {
                const pool = TRACKS.map((t, i) => i).filter(i => !/^musique douce/i.test(TRACKS[i].title) && TRACKS[i].title !== '1-28');
                const i = pool[Math.floor(Math.random() * pool.length)];
                closeSheet(document.getElementById('overlaySearch'));
                playTrack(i);
                showToast('🎲 ' + TRACKS[i].title);
            }
            function srSetQuery(q) {
                const inp = document.getElementById('searchOverlayInput');
                inp.value = q; inp.dispatchEvent(new Event('input')); inp.focus();
            }
            function srSetActive(n, scroll) {
                const items = document.querySelectorAll('#searchOverlayResults .sr-item[data-i]');
                if (!items.length) return;
                srActive = (n + items.length) % items.length;
                items.forEach((e, k) => e.classList.toggle('active', k === srActive));
                if (scroll) items[srActive].scrollIntoView({ block: 'nearest' });
            }
