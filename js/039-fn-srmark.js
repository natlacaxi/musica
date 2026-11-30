            // surligne les morceaux de texte qui correspondent (même sans accents / apostrophes)
            function srMark(text, tokens) {
                text = String(text == null ? '' : text);
                if (!tokens.length) return srEsc(text);
                let norm = '', map = [];
                for (let i = 0; i < text.length; i++) {
                    let n = text[i].normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
                    if (/[’'`´]/.test(text[i])) n = '';
                    else if (!/[a-z0-9]/.test(n)) n = ' ';
                    for (const c of n) { norm += c; map.push(i); }
                }
                const hit = new Array(text.length).fill(false);
                for (const tk of tokens) {
                    let from = 0, k;
                    while (tk && (k = norm.indexOf(tk, from)) !== -1) {
                        for (let j = k; j < k + tk.length; j++) hit[map[j]] = true;
                        from = k + tk.length;
                    }
                }
                let out = '', open = false;
                for (let i = 0; i < text.length; i++) {
                    if (hit[i] && !open) { out += '<mark class="sr-mark">'; open = true; }
                    if (!hit[i] && open) { out += '</mark>'; open = false; }
                    out += srEsc(text[i]);
                }
                return open ? out + '</mark>' : out;
            }
