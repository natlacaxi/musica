            // état « rien tapé » : récents, idées de recherche, suggestions
            function srReset() {
                const inp = document.getElementById('searchOverlayInput');
                inp.value = ''; srQuery = ''; srHits = [];
                document.getElementById('srField').classList.remove('has-text');
                const res = document.getElementById('searchOverlayResults');
                const rec = srRecent();
                let h = '';
                if (rec.length) h += '<div class="sr-section">Recherches récentes</div><div class="sr-chip-row">' + rec.map(r => '<button type="button" class="sr-chip" data-q="' + srEsc(r) + '">🕘 ' + srEsc(r) + '</button>').join('') + '</div>';
                h += '<div class="sr-section">Essaie</div><div class="sr-chip-row">' +
                    ['jul 2019', 'années 80', 'beethoven', '2015-2020', 'avant 1900', 'gims soleil'].map(r => '<button type="button" class="sr-chip" data-q="' + srEsc(r) + '">' + srEsc(r) + '</button>').join('') + '</div>';
                h += '<div class="sr-section">Suggestions</div><div id="srSuggest"></div>';
                res.innerHTML = h;
                res.querySelectorAll('.sr-chip').forEach(b => b.onclick = () => srSetQuery(b.dataset.q));
                const pool = TRACKS.map((t, i) => i).filter(i => !/^musique douce/i.test(TRACKS[i].title) && TRACKS[i].title !== '1-28');
                const box = document.getElementById('srSuggest');
                for (let k = 0; k < 4 && pool.length; k++) {
                    const i = pool.splice(Math.floor(Math.random() * pool.length), 1)[0], t = TRACKS[i];
                    const d = document.createElement('div'); d.className = 'sr-item'; d.dataset.s = '1';
                    d.innerHTML = srItemHTML(t, i, [], false);
                    d.onclick = () => srPlay(i);
                    box.appendChild(d);
                }
            }
