            function updateIcons() {
                const ico = playing ? '<rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/>' : '<polygon points="5 3 19 12 5 21 5 3"/>';
                document.getElementById('playIco').innerHTML = ico;
                document.getElementById('mpPlayIco').innerHTML = ico;
                document.getElementById('npPlayIco').innerHTML = ico;
                const ha = document.getElementById('heroArt')
                  , na = document.getElementById('npArt');
                if (playing) {
                    ha.classList.add('spin');
                    ha.classList.remove('paused');
                    na.classList.add('spin');
                    na.classList.remove('paused');
                } else {
                    ha.classList.add('paused');
                    na.classList.add('paused');
                }
                document.getElementById('shuffleBtn').classList.toggle('on', shuffle);
                document.getElementById('repeatBtn').classList.toggle('on', repeat);
                document.getElementById('npShuffleBtn').classList.toggle('on', shuffle);
                document.getElementById('npRepeatBtn').classList.toggle('on', repeat);
            }

            // ══ SUGGESTIONS DE DÉPART ══
            // Rien ne joue à l'arrivée : on propose 3 titres au hasard, en vraies
            // cartes (pochette dégradée + titre + artiste), plus lisibles que les
            // anciennes petites pilules de texte.
            function renderHeroSuggestions() {
                const box = document.getElementById('heroSuggest');
                if (!box) return;
                if (!document.getElementById('heroSuggestScrollbarFix')) {
                    const st = document.createElement('style');
                    st.id = 'heroSuggestScrollbarFix';
                    st.textContent = '#heroSuggest::-webkit-scrollbar{display:none;}';
                    document.head.appendChild(st);
                }
                box.style.cssText = 'display:flex;flex-wrap:nowrap;gap:0.7rem;margin-bottom:0.3rem;overflow-x:auto;overflow-y:hidden;-webkit-overflow-scrolling:touch;scrollbar-width:none;padding-bottom:2px;';
                const pool = [...TRACKS.keys()];
                const picks = [];
                while (picks.length < 3 && pool.length) {
                    const i = pool.splice(Math.floor(Math.random() * pool.length), 1)[0];
                    picks.push(i);
                }
                box.innerHTML = '';
                picks.forEach(i => {
                    const t = TRACKS[i];
                    const g0 = (t.g && t.g[0]) || '#4f7cff', g1 = (t.g && t.g[1]) || '#ff6fa5';
                    const card = document.createElement('div');
                    card.className = 'hero-suggest-card';
                    card.style.cssText = `cursor:pointer;width:132px;flex:0 0 auto;border-radius:16px;overflow:hidden;`+
                        `border:1px solid rgba(255,255,255,0.12);background:rgba(255,255,255,0.05);`+
                        `backdrop-filter:blur(14px);transition:transform .18s ease,border-color .18s ease;`;
                    card.innerHTML = `
                        <div style="height:88px;background:linear-gradient(135deg,${g0},${g1});display:flex;align-items:center;justify-content:center;font-size:2rem;position:relative;">
                            <span>${t.emoji || '🎵'}</span>
                            <div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,0) 55%,rgba(0,0,0,.35) 100%);"></div>
                            <div style="position:absolute;bottom:6px;right:8px;width:26px;height:26px;border-radius:50%;background:rgba(0,0,0,.35);backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;font-size:.7rem;">▶</div>
                        </div>
                        <div style="padding:.55rem .6rem .65rem;">
                            <div style="font-size:.78rem;font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${t.title}</div>
                            <div style="font-size:.68rem;opacity:.65;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;margin-top:2px;">${t.artist || ''}</div>
                        </div>`;
                    card.onmouseenter = () => { card.style.transform = 'translateY(-3px)'; card.style.borderColor = 'rgba(255,255,255,0.3)'; };
                    card.onmouseleave = () => { card.style.transform = 'none'; card.style.borderColor = 'rgba(255,255,255,0.12)'; };
                    card.onclick = () => playTrack(i);
                    box.appendChild(card);
                });
            }
