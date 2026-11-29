            function defaultOrder() { return TRACKS.map((_, i) => i).sort((a, b) => homeRank[a] - homeRank[b]); }
            // Listes en A→Z, sauf accueil (aléatoire par défaut) et mode « Aléatoire » activé
            function listOrder(ids) { return [...ids].sort(shuffle ? (a, b) => homeRank[a] - homeRank[b] : azCmp); }
            function playFromList(ids, idx) { queueList = ids.slice(); keepQueue = true; playTrack(idx); }
            function coverCSS(t) { return t.cover ? `url("${t.cover}") center/cover` : ''; }
            function applyMeta(t) { const m = meta[metaKey(t)]; if (!m) return; if (!t.year && !t.date && m.y) t.year = m.y; if (!t.cover && coverOK(m.c)) t.cover = m.c; }
            function refreshCoverDom(i) {
                const t = TRACKS[i]; if (!t || !t.cover) return;
                document.querySelectorAll('.tr-cov[data-i="' + i + '"], .sb-thumb[data-i="' + i + '"]').forEach(el => { el.style.background = coverCSS(t); el.textContent = ''; });
                if (i === cur) { try { updateUI(); } catch (e) {} }
            }
            function metaKick() { if (metaRunning || !window.talcoConsentOK || !window.talcoConsentOK()) return; metaRunning = true; setTimeout(metaStep, 800); }
            async function metaStep() {
                const i = metaQ.shift(); if (i == null) { metaRunning = false; return; }
                const t = TRACKS[i]; if (!metaNeeds(t)) return metaStep();
                let delay = 3300;
                try {
                    const a0 = t.artist.split(/,\s*/)[0], name = t._disp || t.title;
                    const r = await fetch('https://itunes.apple.com/search?media=music&entity=song&limit=8&country=fr&term=' + encodeURIComponent(name + ' ' + a0));
                    if (!r.ok) { metaQ.unshift(i); delay = 60000; }
                    else {
                        const d = await r.json();
                        const hit = (d.results || []).filter(x => normS(x.trackName).includes(normS(name)) && normS(x.artistName).includes(normS(a0).slice(0, 5)));
                        const ys = hit.map(x => new Date(x.releaseDate).getFullYear()).filter(y => y > 1900);
                        const art = hit.map(x => String(x.artworkUrl100 || '').replace('100x100bb', '400x400bb')).find(coverOK);
                        meta[metaKey(t)] = { y: ys.length ? Math.min(...ys) : 0, c: art || '' };
                        try { localStorage.setItem(META_KEY, JSON.stringify(meta)); } catch (e) {}
                        const had = t.year; applyMeta(t);
                        if (t.year && !had) document.querySelectorAll('#card' + i + ' .tr-d').forEach(el => el.textContent = String(t.year));
                        if (t.cover) refreshCoverDom(i);
                    }
                } catch (e) { metaQ.unshift(i); delay = 30000; }
                setTimeout(metaStep, delay);
            }