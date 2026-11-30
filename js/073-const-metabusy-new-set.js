            // Pochettes : chargées en priorité pour le titre cliqué, puis pour les titres visibles à l'écran
            const metaBusy = new Set();
            window.talcoMetaNow = function (i) {                      // clic sur un titre : sa pochette passe avant tout
                if (!window.talcoConsentOK || !window.talcoConsentOK() || !metaNeeds(TRACKS[i]) || metaBusy.has(i)) return;
                metaQ = metaQ.filter(x => x !== i); metaBusy.add(i);
                metaFetch(i).then(r => { metaBusy.delete(i); if (r !== 'ok') { metaQ.unshift(i); metaKick(); } });
            };
            metaQ = [];                                               // plus de file géante au démarrage
            { // observe les pochettes : une pochette visible est demandée
                const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io.unobserve(e.target); window.talcoMetaWant(+e.target.dataset.i); } }), { rootMargin: '150px' });
                const scan = n => { if (n.nodeType !== 1) return; if (n.matches && n.matches('.tr-cov[data-i],.sb-thumb[data-i],.at-art[data-i],.pl2-cov i[data-i],.pl2-cov .solo[data-i]')) io.observe(n); n.querySelectorAll && n.querySelectorAll('.tr-cov[data-i],.sb-thumb[data-i],.at-art[data-i],.pl2-cov i[data-i],.pl2-cov .solo[data-i]').forEach(el => io.observe(el)); };
                new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(scan))).observe(document.body, { childList: true, subtree: true });
                scan(document.body);
            }

            document.getElementById('allTracksList').addEventListener('click', e => {
                const b = e.target.closest && e.target.closest('.at-add'); if (!b) return;
                e.stopPropagation(); e.preventDefault(); openAddToPlaylist(+b.dataset.i);
            }, true);

            // ══ PLAYLISTS : nouvelle interface ══
            let plTab = 'mine';
            // les playlists d'artistes passent par le même écran (marquées « auto »)
            { const _bap = buildArtistPlaylists; buildArtistPlaylists = function () { return _bap().map(p => Object.assign(p, { auto: true })); }; }
