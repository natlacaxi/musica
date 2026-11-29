            // ══ SEARCH ══
            // ══ GEAR MENU ══
            function toggleGearMenu(e) {
                if (e)
                    e.stopPropagation();
                document.getElementById('gearMenu').classList.toggle('open');
            }
            function closeGearMenu() {
                document.getElementById('gearMenu').classList.remove('open');
            }
            function openSearch() {
                openOverlay('overlaySearch');
                if (typeof srReset === 'function') srReset();
                setTimeout( () => document.getElementById('searchOverlayInput').focus(), 100);
            }
            function srLev(a, b, max) {
                if (Math.abs(a.length - b.length) > max) return max + 1;
                let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
                for (let i = 1; i <= a.length; i++) {
                    const cur = [i]; let rowMin = i;
                    for (let j = 1; j <= b.length; j++) {
                        const v = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
                        cur.push(v); if (v < rowMin) rowMin = v;
                    }
                    if (rowMin > max) return max + 1;
                    prev = cur;
                }
                return prev[b.length];
            }
