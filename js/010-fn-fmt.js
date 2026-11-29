            function fmt(s) {
                if (isNaN(s) || s === Infinity)
                    return '0:00';
                const m = Math.floor(s / 60)
                  , sec = Math.floor(s % 60);
                return `${m}:${sec.toString().padStart(2, '0')}`;
            }
            function gradStr(t) {
                return `linear-gradient(135deg,${t.g[0]},${t.g[1]})`;
            }

            function toggleSidebar() {
                sidebarOpen = !sidebarOpen;
                const sb = document.getElementById('sidebar');
                const app = document.querySelector('.app');
                if (sidebarOpen) {
                    sb.classList.remove('collapsed');
                    app.style.gridTemplateColumns = 'var(--sb-width) 1fr';
                } else {
                    sb.classList.add('collapsed');
                    app.style.gridTemplateColumns = '0 1fr';
                }
            }

            // ══ BUILD UI ══
            function buildSidebar() {
                const list = document.getElementById('sbList');
                list.innerHTML = '';
                document.getElementById('sbCount').textContent = TRACKS.length;
                listOrder(TRACKS.map( (_, i) => i)).forEach( i => {
                    const t = TRACKS[i];
                    const d = document.createElement('div');
                    d.className = 'sb-item';
                    d.id = `sb${i}`;
                    d.innerHTML = `<div class="sb-thumb" data-i="${i}" style="background:${t.cover ? coverCSS(t) : gradStr(t)}">${t.cover ? '' : t.emoji}</div>
    <div class="sb-info"><div class="sb-title">${t.title}</div><div class="sb-artist">${t.artist}</div></div>
    <div class="playing-dot" id="pd${i}" style="display:none"></div>`;
                    d.onclick = () => playTrack(i);
                    list.appendChild(d);
                }
                );
                computeTotalLibraryDuration('sbTotalDuration');
            }
