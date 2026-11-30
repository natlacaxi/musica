            // ── comprend « années 80 », « 80s », « 2015-2020 », « avant 2000 », « après 2020 » ──
            function srParse(raw) {
                const tokens = srNorm(raw).split(' ').filter(Boolean);
                const rest = []; let yf = null, label = '';
                const dec = d => { d = d < 100 ? (d < 30 ? 2000 + d : 1900 + d) : d; return [d, d + 9]; };
                for (let i = 0; i < tokens.length; i++) {
                    const tk = tokens[i], nx = tokens[i + 1] || '';
                    let m;
                    if ((tk === 'annees' || tk === 'annee' || tk === 'decennie') && /^\d{2,4}$/.test(nx)) {
                        const [lo, hi] = dec(parseInt(nx, 10)); yf = y => y >= lo && y <= hi; label = 'années ' + lo + '–' + hi; i++;
                    } else if ((m = tk.match(/^(\d{2}|\d{4})s$/))) {
                        const [lo, hi] = dec(parseInt(m[1], 10)); yf = y => y >= lo && y <= hi; label = 'années ' + lo + '–' + hi;
                    } else if (tk === 'avant' && /^\d{4}$/.test(nx)) {
                        const n = parseInt(nx, 10); yf = y => y < n; label = 'avant ' + n; i++;
                    } else if (tk === 'apres' && /^\d{4}$/.test(nx)) {
                        const n = parseInt(nx, 10); yf = y => y > n; label = 'après ' + n; i++;
                    } else if (/^(19|20)\d{2}$/.test(tk) && /^(19|20)\d{2}$/.test(nx)) {
                        const lo = Math.min(+tk, +nx), hi = Math.max(+tk, +nx); yf = y => y >= lo && y <= hi; label = lo + '–' + hi; i++;
                    } else rest.push(tk);
                }
                return { tokens: rest, yf, label };
            }

            function srScore(t, tokens, scope) {
                const title = srNorm(t.title), artist = srNorm(t.artist), year = String(t.year || '');
                const hay = scope === 'title' ? title : scope === 'artist' ? artist : title + ' ' + artist;
                const words = hay.split(' ').filter(Boolean);
                let total = 0;
                for (const tk of tokens) {
                    let best = 0;
                    if (scope !== 'artist' && title === tk) best = 100;
                    else if (scope !== 'artist' && title.startsWith(tk)) best = 80;
                    else if (scope === 'artist' && artist.startsWith(tk)) best = 80;
                    else if (words.some(w => w.startsWith(tk))) best = 65;
                    else if (scope !== 'artist' && title.includes(tk)) best = 50;
                    else if (scope !== 'title' && artist.includes(tk)) best = 45;
                    else if (scope === 'all' && /^\d{4}$/.test(tk) && year === tk) best = 40;
                    else if (tk.length >= 4) {
                        const tol = tk.length >= 8 ? 2 : 1;
                        if (words.some(w => srLev(tk, w.slice(0, tk.length + 1), tol) <= tol || srLev(tk, w, tol) <= tol)) best = 25;
                    }
                    if (!best) return 0;
                    total += best;
                }
                if (tokens.length && scope !== 'artist' && title.includes(tokens.join(' '))) total += 30;
                return total || 1;
            }
