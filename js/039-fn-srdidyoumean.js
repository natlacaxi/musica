            function srDidYouMean(q) {
                if (!srWords) {
                    const set = new Map();
                    TRACKS.forEach(t => {
                        [t.title, t.artist].forEach(v => { const n = srNorm(v); if (n && !set.has(n)) set.set(n, v); });
                        (srNorm(t.title) + ' ' + srNorm(t.artist)).split(' ').forEach(w => { if (w.length >= 4 && !set.has(w)) set.set(w, w); });
                    });
                    srWords = [...set.entries()];
                }
                const tol = Math.max(1, Math.min(3, Math.floor(q.length / 4)));
                let best = null, bd = tol + 1;
                for (const [n, orig] of srWords) {
                    const d = srLev(q, n, tol);
                    if (d < bd) { bd = d; best = orig; }
                }
                return bd === 0 ? null : best;
            }

            function srItemHTML(t, i, tokens, isNow) {
                const hasYear = t.year && t.year !== 'Inconnu';
                return '<div class="sr-art" style="background:' + gradStr(t) + '">' + t.emoji + '</div>' +
                    '<div class="sr-txt"><div class="sr-title">' + srMark(t.title, tokens) + '</div>' +
                    '<div class="sr-artist">' + srMark(t.artist, tokens) + '</div></div>' +
                    (hasYear ? '<span class="sr-year">' + srEsc(t.year) + '</span>' : '') +
                    '<span class="sr-play"><svg width="12" height="12" fill="currentColor" viewBox="0 0 24 24"><polygon points="6 3 20 12 6 21 6 3"/></svg></span>';
            }