            async function deezerPhoto(n) {
                const d = await jsonp('https://api.deezer.com/search/artist?limit=6&q=' + encodeURIComponent(n));
                const k = normS(n), list = (d && d.data) || [];
                const hit = list.find(a => normS(a.name) === k) || list.find(a => k.length > 4 && normS(a.name).includes(k));
                const u = hit && (hit.picture_big || hit.picture_medium || '');
                return u && !/\/artist\/\//.test(u) ? u : '';
            }
            async function wikiPhoto(n) {
                for (const lang of ['fr', 'en']) {
                    const r = await fetch(`https://${lang}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(n.replace(/ /g, '_'))}`);
                    if (!r.ok) continue;
                    const d = await r.json(), txt = (d.description || '') + ' ' + (d.extract || '').slice(0, 220);
                    if (d.type === 'standard' && d.thumbnail && /chant|rappeu|DJ|musici|compositeur|groupe|singer|rapper|band|producer|producteur|composer|duo|pianiste|songwriter|artiste/i.test(txt)) return d.thumbnail.source;
                }
                return '';
            }
            async function fetchArtistPhoto(n) {
                if (artistPhotoURL(n)) return artistPhotoURL(n);
                if (n in apCache) return artistCoverFallback(n);
                if (!window.talcoConsentOK || !window.talcoConsentOK()) return '';
                let u = '', failed = 0;
                try { u = await deezerPhoto(n); } catch (e) { failed++; }
                if (!u) { try { u = await wikiPhoto(n); } catch (e) { failed++; } }
                if (!u && failed >= 2) return '';
                apCache[n] = safeURL(u);
                try { localStorage.setItem(AP_KEY, JSON.stringify(apCache)); } catch (e) {}
                return apCache[n] || artistCoverFallback(n);
            }