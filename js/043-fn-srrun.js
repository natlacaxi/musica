            function srRun() {
                const inp = document.getElementById('searchOverlayInput');
                const raw = inp.value; srQuery = raw;
                document.getElementById('srField').classList.toggle('has-text', !!raw);
                const res = document.getElementById('searchOverlayResults');
                if (!srNorm(raw)) { srReset(); return; }
                const { tokens, yf, label } = srParse(raw);
                srHits = TRACKS.map((t, i) => ({ i, sc: srScore(t, tokens, srScope) }))
                    .filter(h => h.sc > 0)
                    .filter(h => !yf || (parseInt(TRACKS[h.i].year, 10) > 0 && yf(parseInt(TRACKS[h.i].year, 10))))
                    .sort((a, b) => b.sc - a.sc || (yf ? parseInt(TRACKS[a.i].year, 10) - parseInt(TRACKS[b.i].year, 10) : 0) || String(TRACKS[a.i].title).localeCompare(String(TRACKS[b.i].title), 'fr'))
                    .slice(0, 60).map(h => h.i);
                res.innerHTML = '';
                if (!srHits.length) {
                    let h = '<div class="sr-empty">Aucun résultat pour <b>' + srEsc(raw.trim()) + '</b> 🔍</div>';
                    const dym = tokens.length ? srDidYouMean(tokens.join(' ')) : null;
                    h += '<div class="sr-didyou sr-chip-row" style="justify-content:center">';
                    if (dym) h += '<button type="button" class="sr-chip" data-q="' + srEsc(dym) + '">Vous cherchiez « ' + srEsc(dym) + ' » ?</button>';
                    if (srScope !== 'all') h += '<button type="button" class="sr-chip" data-all="1">Chercher dans Tout</button>';
                    h += '</div>';
                    res.innerHTML = h;
                    res.querySelectorAll('.sr-chip[data-q]').forEach(b => b.onclick = () => srSetQuery(b.dataset.q));
                    res.querySelectorAll('.sr-chip[data-all]').forEach(b => b.onclick = () => document.querySelector('#srScopes [data-scope="all"]').click());
                    return;
                }
                const meta = document.createElement('div'); meta.className = 'sr-meta';
                meta.innerHTML = '<span>' + srHits.length + ' résultat' + (srHits.length > 1 ? 's' : '') + (label ? ' · ' + srEsc(label) : '') + '</span><span>↑↓ choisir · Entrée lancer</span>';
                res.appendChild(meta);
                srHits.forEach((i, k) => {
                    const t = TRACKS[i];
                    const d = document.createElement('div');
                    d.className = 'sr-item' + (TRACKS[cur] === t ? ' now' : ''); d.dataset.i = i;
                    d.innerHTML = srItemHTML(t, i, tokens, TRACKS[cur] === t);
                    d.onclick = () => srPlay(i);
                    d.onmousemove = () => { if (srActive !== k) srSetActive(k, false); };
                    res.appendChild(d);
                });
                srActive = 0; srSetActive(0, false); res.scrollTop = 0;
            }