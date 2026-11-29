            function artistKey(n) {
                return n.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
            }
            function splitArtists(str) {
                if (!str || str === '—')
                    return [];
                const ALIAS = { 'upsilonecascada': ['Upsilone', 'Cascada'], 'farrukogreeicysteveaoki': ['Farruko', 'Greeicy', 'Steve Aoki'], 'leonieniklasdee': ['Léonie', 'Niklas Dee'] };
                const k = artistKey(str);
                if (ALIAS[k])
                    return ALIAS[k];
                return str.replace('Earth, Wind & Fire', 'Earth Wind & Fire§').split(/\s*(?:,|&|\bfeat\.?|\bft\.?|\bet\b|\bx\b|\s-\s)\s*/i).map(p => p.replace('Earth Wind & Fire§', 'Earth, Wind & Fire').trim()).filter(Boolean);
            }
            function buildArtistPlaylists() {
                const map = new Map();
                TRACKS.forEach( (t, i) => {
                    const seen = new Set();
                    splitArtists(t.artist).forEach(name => {
                        const key = artistKey(name);
                        if (!key || seen.has(key))
                            return;
                        seen.add(key);
                        if (!map.has(key))
                            map.set(key, { name, tracks: [], forms: {} });
                        const e = map.get(key);
                        e.tracks.push(i);
                        e.forms[name] = (e.forms[name] || 0) + 1;
                    });
                });
                return [...map.values()].filter(e => e.tracks.length >= ARTIST_PL_MIN).map(e => {
                    e.name = Object.keys(e.forms).sort( (a, b) => e.forms[b] - e.forms[a])[0];
                    e.tracks.sort( (a, b) => TRACKS[a].title.localeCompare(TRACKS[b].title));
                    return { name: e.name, emoji: ARTIST_EMOJI[artistKey(e.name)] || '🎤', tracks: e.tracks, artist: true };
                }).sort( (a, b) => b.tracks.length - a.tracks.length || a.name.localeCompare(b.name));
            }