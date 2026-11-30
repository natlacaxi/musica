            async function wikiPhoto(n) {
                const MUSIC = /chant|rappeu|DJ|musici|compositeur|groupe|singer|rapper|band|producer|producteur|composer|duo|pianiste|songwriter|artiste|orchestr/i;
                for (const lang of ['fr', 'en']) {
                    const r = await fetch(`https://${lang}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(n.replace(/ /g, '_'))}`);
                    if (r.ok) { const d = await r.json(), txt = (d.description || '') + ' ' + (d.extract || '').slice(0, 240); if (d.type === 'standard' && d.thumbnail && MUSIC.test(txt)) return d.thumbnail.source; }
                    const q = encodeURIComponent(n + (lang === 'fr' ? ' chanteur groupe musicien' : ' singer band musician'));
                    const r2 = await fetch(`https://${lang}.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${q}&gsrlimit=4&prop=pageimages&piprop=thumbnail&pithumbsize=500&format=json&origin=*`);
                    if (r2.ok) {
                        const d = await r2.json(), k = normS(n);
                        const pages = Object.values((d.query && d.query.pages) || {}).sort((a, b) => a.index - b.index);
                        const hit = pages.find(p => p.thumbnail && normS(p.title).includes(k));
                        if (hit) return hit.thumbnail.source;
                    }
                }
                return '';
            }
            // ══ Ajouter un titre à une playlist (petit bouton ＋ dans « Titres ») ══
            function modalShell(id, inner) {
                document.getElementById(id)?.remove();
                const m = document.createElement('div'); m.id = id; m.className = 'tz-modal'; m.innerHTML = '<div class="tz-card">' + inner + '</div>';
                m.addEventListener('click', e => { if (e.target === m) m.remove(); });
                document.body.appendChild(m); return m;
            }
            async function addTrackToPlaylist(pl, i) {
                if (pl.tracks.includes(i)) return false;
                const titles = [...pl.tracks, i].map(k => TRACKS[k].orig || TRACKS[k].title);
                await pl.ref.update({ trackTitles: titles }); pl.tracks.push(i); return true;
            }