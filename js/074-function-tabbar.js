            // ══ BARRE D'ONGLETS flottante (verre) ══
            (function tabBar() {
                const I = {
                    home: '<path d="M3 11l9-8 9 8v9a1 1 0 01-1 1h-5v-6H9v6H4a1 1 0 01-1-1z"/>',
                    titles: '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
                    artists: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-7 8-7s8 3 8 7"/>',
                    search: '<circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>',
                    playlists: '<line x1="4" y1="6" x2="15" y2="6"/><line x1="4" y1="12" x2="15" y2="12"/><line x1="4" y1="18" x2="10" y2="18"/><path d="M18 17V8l4-1"/><circle cx="16" cy="18" r="2"/>',
                    settings: '<line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="17" x2="20" y2="17"/><circle cx="9" cy="7" r="2.4" fill="var(--bg0,#000)"/><circle cx="15" cy="17" r="2.4" fill="var(--bg0,#000)"/>'
                };
                const L = [['home', 'Accueil'], ['titles', 'Titres'], ['artists', 'Artistes'], ['search', 'Recherche'], ['playlists', 'Playlist'], ['settings', 'Paramètres']];
                const nav = document.createElement('nav'); nav.id = 'tabbar'; nav.setAttribute('aria-label', 'Navigation');
                nav.innerHTML = '<span class="tb-pill"></span>' + L.map(([k, n]) => '<button type="button" data-tab="' + k + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' + I[k] + '</svg><span>' + n + '</span></button>').join('');
                document.body.appendChild(nav);
                { const mp = document.getElementById('miniPlayer'); if (mp && mp.parentNode !== document.body) document.body.appendChild(mp); }
                const OV = { overlayAllTracks: 'titles', overlayArtists: 'artists', overlaySearch: 'search', overlayPlaylists: 'playlists' };
                const current = () => {
                    const pp = document.getElementById('profPage'); if (pp && !pp.hidden) return 'settings';
                    for (const id in OV) { const o = document.getElementById(id); if (o && o.classList.contains('active')) return OV[id]; }
                    return 'home';
                };
                const pill = nav.querySelector('.tb-pill');
                const btns = () => [...nav.querySelectorAll('button[data-tab]')];
                const place = (btn, animate) => {
                    if (!btn) return; const nr = nav.getBoundingClientRect(), br = btn.getBoundingClientRect();
                    pill.style.transition = animate === false ? 'none' : ''; pill.style.width = br.width + 'px';
                    pill.style.transform = 'translateX(' + (br.left - nr.left - nav.clientLeft) + 'px)';
                };
                const paint = () => { const c = current(); btns().forEach(b => b.classList.toggle('on', b.dataset.tab === c)); place(nav.querySelector('button.on')); };
                const closeAll = () => {
                    document.querySelectorAll('.overlay.active').forEach(o => closeSheet(o));
                    try { closeNowPlaying(); } catch (e) {}
                    if (window.talcoSettings) window.talcoSettings.close();
                };
                window.talcoTab = function (k) {
                    const was = current();
                    if (k === 'home') {
                        closeAll();
                        if (was === 'home') {
                            if (activePlaylist) exitPlaylist();
                            else if (currentSort === 'random') { for (let a = homeRank.length - 1; a > 0; a--) { const j = Math.floor(Math.random() * (a + 1)); [homeRank[a], homeRank[j]] = [homeRank[j], homeRank[a]]; } refreshCentralPanel(); showToast('🔀 Accueil mélangé'); }
                        }
                        const m = document.getElementById('mainContent'); if (m && m.scrollTo) m.scrollTo({ top: 0, behavior: 'smooth' });
                    } else if (k !== was) {
                        closeAll();
                        if (k === 'titles') openAllTracks(); else if (k === 'artists') openArtists(); else if (k === 'search') openSearch(); else if (k === 'playlists') openPlaylists(); else if (k === 'settings') window.talcoSettings && window.talcoSettings.open();
                    }
                    paint();
                };
                nav.addEventListener('click', e => { const b = e.target.closest('button[data-tab]'); if (b) window.talcoTab(b.dataset.tab); });
                const mo = new MutationObserver(paint);
                document.querySelectorAll('.overlay').forEach(o => mo.observe(o, { attributes: true, attributeFilter: ['class'] }));
                window.talcoTabPaint = paint; paint();
                addEventListener('resize', () => place(nav.querySelector('button.on'), false)); addEventListener('orientationchange', () => setTimeout(() => place(nav.querySelector('button.on'), false), 250));
                // glisser le doigt sur la barre : la pastille suit, et on arrive sur l'onglet relâché
                let drag = null;
                nav.addEventListener('pointerdown', e => { const b = e.target.closest('button[data-tab]'); if (b) drag = { x0: e.clientX, id: e.pointerId, moved: false, over: b }; });
                nav.addEventListener('pointermove', e => {
                    if (!drag || e.pointerId !== drag.id) return;
                    if (!drag.moved) { if (Math.abs(e.clientX - drag.x0) < 7) return; drag.moved = true; try { nav.setPointerCapture(e.pointerId); } catch (er) {} nav.classList.add('dragging'); }
                    const nr = nav.getBoundingClientRect(), pw = pill.offsetWidth;
                    const x = Math.min(nr.right - 3, Math.max(nr.left + 3, e.clientX));
                    pill.style.transition = 'none';
                    pill.style.transform = 'translateX(' + Math.min(nav.clientWidth - pw, Math.max(0, e.clientX - nr.left - nav.clientLeft - pw / 2)) + 'px) scale(1.07)';
                    const over = btns().find(b => { const r = b.getBoundingClientRect(); return x >= r.left && x < r.right; }) || drag.over;
                    if (over !== drag.over) { drag.over = over; if (navigator.vibrate) { try { navigator.vibrate(8); } catch (er) {} } }
                    btns().forEach(b => b.classList.toggle('hov', b === over));
                });
                const endDrag = e => {
                    if (!drag || e.pointerId !== drag.id) return;
                    const d = drag; drag = null; nav.classList.remove('dragging'); btns().forEach(b => b.classList.remove('hov'));
                    try { nav.releasePointerCapture(e.pointerId); } catch (er) {}
                    if (d.moved && e.type !== 'pointercancel') { pill.style.transition = ''; window.talcoTab(d.over.dataset.tab); }
                    paint();
                };
                nav.addEventListener('pointerup', endDrag); nav.addEventListener('pointercancel', endDrag);
            })();