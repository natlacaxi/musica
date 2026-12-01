            const homeRank = (function () { const a = TRACKS.map((_, i) => i); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } const r = []; a.forEach((idx, pos) => r[idx] = pos); return r; })();
            const azCmp = (a, b) => TRACKS[a].title.localeCompare(TRACKS[b].title, 'fr', { sensitivity: 'base', numeric: true });
            // ══ DATES + POCHETTES : table fiable + iTunes en arrière-plan (cache navigateur). Pas de pochette trouvée = emoji conservé. ══
            const YEARS = {"Sur ma Route|Black M": 2014, "Stumblin In|Cyril": 2018, "Rock my Body|R3HAB Inna Sash": 2021, "Parle à ma Main|Fatal Bazooka": 2007, "Ma Chérie|Dj Antoine et The Beat Sheakers": 2011, "In My Mind|Dynoro": 2019, "Les démons de Minuit|Images": 1986, "I Adore You|Hugel Topic Arash": 2020, "Hôtel Room Service|Pitbull": 2009, "Goosebumps|Travis Scott": 2016, "Girl like Me|Black Eyes Peas, Shakira": 2020, "Enemy|Imagine Dragons JID": 2021, "Emmenez-moi|Charles Aznavour 1": 1967, "Dancing in the Flammes|The Weekend": 2021, "Dai Dai|Shakira, Burna Boy": 2024, "Friday|Riton-Nightcrawlers, Dopamine": 2020, "Beggin|Mâneskin": 2017, "Basique|Orelsan": 2017, "Ego|Willy William": 2015, "Tourner dans le Vide|Indila": 2014, "Ainsi Bas la Vida|Indila": 2014, "All the Stars Kendrick Lama|SZA": 2018, "Monaco|Bad Bunny": 2023, "Gata Only|FloyyMenor ft Cris MJ": 2024, "Stargazing|Myles Smith": 2024, "Home|Good Neighbours": 2022, "Andalouse|Kendji Girac": 2014, "Bei mir bist du schön|": 1932, "Symphonie en Do 2 Mouvement G. Bizet|": 1855};
            const META_KEY = 'talcoMeta_v2'; let meta = {}; try { meta = JSON.parse(localStorage.getItem(META_KEY) || '{}') || {}; } catch (e) {}
            try { const old = JSON.parse(localStorage.getItem('talcoYears_v1') || '{}'); Object.keys(old).forEach(k => { if (!(k in meta) && old[k]) meta[k] = { y: old[k], c: '' }; }); } catch (e) {}
            const metaKey = t => t.orig + '|' + (t.origArtist === '—' ? '' : t.origArtist);
            const coverOK = u => /^https:\/\/([a-z0-9.-]+\.mzstatic\.com|[a-z0-9.-]*dzcdn\.net)\//i.test(u || '');
            const normS = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '');
            TRACKS.forEach(t => { if (!t.year && !t.date && YEARS[metaKey(t)]) t.year = YEARS[metaKey(t)]; applyMeta(t); });
            let metaQ = [], metaRunning = false;
            const metaNeeds = t => t && !(metaKey(t) in meta) && t.artist && t.artist !== '—';
            window.talcoMetaWant = function (i) { if (!metaNeeds(TRACKS[i])) return; metaQ = metaQ.filter(x => x !== i); metaQ.unshift(i); metaKick(); };
            metaQ = defaultOrder().filter(i => metaNeeds(TRACKS[i]));
            setTimeout(metaKick, 3000);


            // Partage la bibliothèque de pistes avec les autres apps (DJ Mode, etc.)
            // via window.top, pour éviter toute dépendance à un site externe.
            try {
                window.top.__talcoTracks = TRACKS.map(t => ({ title: t.title, artist: t.artist, url: t.url, year: t.year }));
            } catch (e) {}

            // Plus aucune playlist prédéfinie : seules les playlists créées
            // par l'utilisateur (Firestore) sont affichées.
            const PLAYLISTS = (window.HARD_PLAYLISTS || []).map(h => ({ id: 'hard-' + h.id, name: h.name, emoji: h.emoji, shared: true, hard: true, tracks: h.urls.map(u => TRACKS.findIndex(t => t.url === u)).filter(i => i >= 0) }));
