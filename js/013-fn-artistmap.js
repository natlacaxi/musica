            // ══ ARTISTES ══
            function artistMap() {
                const m = new Map();
                TRACKS.forEach((t, i) => {
                    if (!t.artist || t.artist === '—') return;
                    t.artist.split(/,\s*/).forEach(a => { if (!m.has(a)) m.set(a, []); m.get(a).push(i); });
                });
                return m;
            }
            function artistPic(name, size) {
                const url = ARTIST_PHOTOS[name] || apCache[name];
                const ini = escH(name.charAt(0).toUpperCase());
                return `<div class="ar-pic" data-n="${escH(name)}" style="width:${size}px;height:${size}px;font-size:${size / 2.6}px">${url ? `<img src="${url}" alt="${escH(name)}" loading="lazy" onerror="this.remove()">` : ''}<span>${ini}</span></div>`;
            }
            function openArtists() {
                document.getElementById('arTitle').textContent = '🎤 Artistes';
                document.getElementById('arBack').style.display = 'none';
                const arr = [...artistMap().entries()].filter(([, ids]) => ids.length > 1).sort((x, y) => (ARTIST_PHOTOS[y[0]] ? 1 : 0) - (ARTIST_PHOTOS[x[0]] ? 1 : 0) || y[1].length - x[1].length || x[0].localeCompare(y[0]));
                document.getElementById('arBody').innerHTML = '<div class="ar-grid">' + arr.map(([n, ids]) => `<div class="ar-card" data-n="${escH(n)}">${artistPic(n, 110)}<div class="ar-name">${escH(n)}</div><div class="ar-cnt">${ids.length} titre${ids.length > 1 ? 's' : ''}</div></div>`).join('') + '</div>';
                document.querySelectorAll('#arBody .ar-card').forEach(c => c.onclick = () => openArtist(c.dataset.n));
                openOverlay('overlayArtists');
                hydrateArtistPics();
            }
            function artistPhotoURL(n) { return safeURL(ARTIST_PHOTOS[n]) || safeURL(apCache[n]); }
            function jsonp(url, ms) {
                return new Promise((res, rej) => {
                    const cb = 'dz' + Math.random().toString(36).slice(2), s = document.createElement('script');
                    const done = (v, e) => { clearTimeout(tm); delete window[cb]; s.remove(); e ? rej(e) : res(v); };
                    const tm = setTimeout(() => done(null, new Error('timeout')), ms || 7000);
                    window[cb] = d => done(d); s.onerror = () => done(null, new Error('erreur'));
                    s.src = url + (url.includes('?') ? '&' : '?') + 'output=jsonp&callback=' + cb; document.head.appendChild(s);
                });
            }