const TRACKS = [].concat.apply([], window.TRACKS_PARTS);
            TRACKS.forEach(t => {
                ['title', 'artist'].forEach(k => {
                    if (typeof t[k] === 'string') t[k] = t[k].replace(/[\u2018\u2019]/g, "'").replace(/\s{2,}/g, ' ').trim();
                });
            });
                        // ══ NORMALISATION DES ARTISTES + ORDRE ALÉATOIRE + FILE DE LECTURE ══
            // Les titres gardent leur nom exact (playlists et paroles s'y réfèrent) ; seul le champ artist est complété.
            let queueList = null, keepQueue = false;
            const Q = () => queueList || filtered;
            (function fixArtists() {
                TRACKS.forEach(t => { t.orig = t.title; t.origArtist = t.artist; });
                const aposFix = s => String(s || '')
                    .replace(/(?<![\p{L}'’])(don|doesn|didn|can|won|isn|aren|wasn|couldn|wouldn|shouldn|haven|hasn|i|you|we|they|it|that|what|let|he|she|there) (t|s|re|ll|ve|d|m)(?![\p{L}'’])/giu, "$1'$2")
                    .replace(/(?<![\p{L}'’])(j|t|l|d|n|s|c|m|qu|jusqu) (?=[aeiouhàâéèêëîïôùûœ])/giu, "$1'")
                    .replace(/(?<![\p{L}'’])(j) (?=(?:les|me|te|suis|sais|veux|peux|crois|vais)(?![\p{L}]))/giu, "$1'");
                TRACKS.forEach(t => { t.title = aposFix(t.title); });
                const TITLE_FIX = { 'Aint t your Mama': "Ain't Your Mama" };
                TRACKS.forEach(t => { if (TITLE_FIX[t.orig]) t.title = TITLE_FIX[t.orig]; });
                const ALIAS = {'Kendrick Lama':'Kendrick Lamar','Rexa':'Bebe Rexha','Bébé Rexa':'Bebe Rexha','Michaël Jackson':'Michael Jackson','The Weekend':'The Weeknd','Travis Scoot':'Travis Scott','Lost Frquencies':'Lost Frequencies','The Black Eyes Peas':'Black Eyed Peas','Wolfang Amadeus Mozart':'Wolfgang Amadeus Mozart','W-A Mozart':'Wolfgang Amadeus Mozart','L-W Beethoven':'Ludwig van Beethoven','L.V. Beethoven':'Ludwig van Beethoven','Kalvin Harris':'Calvin Harris','R3HAD':'R3HAB','Moderne Talking':'Modern Talking','Boris Way Topic':'Boris Way','Wolfang':'Wolfgang'};
                const EXTRA = ['Tove Lo','Kendrick Lama','Jaymes Young','M. Pokora','G. Bizet','Offenbach','Teddy Swims','Lainey Wilson','Purple Disco Machine','Bakermat','Willy William','David Guetta','Kim Petras','Gims','Dadju','Dua Lipa','Calvin Harris','Kalvin Harris','Ellie Goulding','Jennifer Lopez','Inna','Sean Paul','Bruno Mars','Rosé','Alan Walker','Alok','Alesso','Sia','Bébé Rexa','Rexa','Gabry Ponte','Sam Feldt','Jonas Blue','Imagine Dragons','Tame Impala','Jennie','Niklas Dee','Hugel','Arash','Cascada','Upsilone','Koba laD','Shotas','L2B','SCH','Kofs','Naps','Soso Maness','Elams','Solda','Mouari',"Heuss l'Enfoiré",'Jul','Justice','Angéle','Farruko','Greeicy','Steve Aoki','Lost Frequencies','Nathan Dawe','Ninho','Pabllo Vittar','Yseult','Sevdaliza','Romina Power','Al Bano','One Républic','Tones and I','Robin Schultz','Oliver Tree','Cris MJ','FloyyMenor','Boomfunk Mc s','Kris Kross Amsterdam','Fantomel','Kath Linn','Mark Ronson','Natinatasha'];
                const SEP = /\s+(?:ft\.?|feat\.?|et|x|&|avec)\s+|\s*[,;/]\s*/i;
                const cnt = {};
                TRACKS.forEach(t => { if (t.artist && t.artist !== '—' && !SEP.test(t.artist)) cnt[t.artist] = (cnt[t.artist] || 0) + 1; });
                const ATOMS = [...new Set([...Object.keys(cnt).filter(a => cnt[a] >= 2), ...EXTRA].map(aposFix))].filter(a => a.length >= 3).sort((a, b) => b.length - a.length);
                const clean = s => { s = aposFix(s).replace(/\bTopic\b/g, '').replace(/\s+\d+$/, '').replace(/\s{2,}/g, ' ').trim(); return ALIAS[s] || s; };
                function split(str) {
                    const out = [];
                    (function rec(s) {
                        s = clean(s); if (!s) return;
                        const parts = s.split(SEP).map(x => x.trim()).filter(Boolean);
                        if (parts.length > 1) { parts.forEach(rec); return; }
                        const sl = s.toLowerCase();
                        for (const a of ATOMS) {
                            const al = a.toLowerCase();
                            if (sl === al) break;
                            if (sl.startsWith(al + ' ')) { rec(a); rec(s.slice(a.length)); return; }
                            if (sl.endsWith(' ' + al)) { rec(s.slice(0, s.length - a.length)); rec(a); return; }
                        }
                        out.push(s);
                    })(str);
                    return [...new Set(out)];
                }
                TRACKS.forEach(t => {
                    t._disp = t.title;
                    if (!t.artist || t.artist === '—') {
                        let ti = t.title;
                        const m = ti.match(/^(.*?)\.m4a\s+Art\w*\s+(.+)$/i);            // « Make you Mouv.m4a   Artriste DJ-e Maxx »
                        if (m) { t.artist = m[2].trim(); t._disp = m[1].trim(); return; }
                        if (/ - /.test(ti)) { const p = ti.split(' - '); t.artist = split(p.slice(1).join(' ')).join(', '); t._disp = p[0].trim(); return; }
                        const sl = ti.toLowerCase();
                        for (const a of ATOMS) {
                            if (sl.endsWith(' ' + a.toLowerCase()) && ti.length > a.length + 2) { t.artist = split(a).join(', '); t._disp = ti.slice(0, ti.length - a.length).trim(); return; }
                        }
                        t.artist = '—';
                    } else {
                        const raw = aposFix(t.artist);
                        t.artist = split(t.artist).join(', ') || t.artist;
                        const ti = t.title, tl = ti.toLowerCase();
                        let done = false;
                        for (const a of [raw, ...t.artist.split(/,\s*/)]) {   // « Titre Artiste » : on retire l'artiste du titre affiché
                            if (a.length > 2 && tl.endsWith(' ' + a.toLowerCase()) && ti.length > a.length + 2) { t._disp = ti.slice(0, ti.length - a.length).trim(); done = true; break; }
                        }
                        if (!done) for (const a of ATOMS) {                         // un autre artiste (featuring) collé au titre
                            if (a.length >= 5 && tl.endsWith(' ' + a.toLowerCase()) && ti.length > a.length + 2 && !t.artist.toLowerCase().includes(a.toLowerCase())) {
                                t._disp = ti.slice(0, ti.length - a.length).trim();
                                t.artist = [...new Set([...t.artist.split(/,\s*/), ...split(a)])].join(', ');
                                break;
                            }
                        }
                    }
                });
                TRACKS.forEach(t => { t._disp = TITLE_FIX[t.orig] || t._disp || t.title; t.title = t._disp; });   // titre propre (sans artiste) partout
            })();
            