            async function metaStep() {
                const i = metaQ.shift(); if (i == null) { metaRunning = false; return; }
                if (!metaNeeds(TRACKS[i]) || metaBusy.has(i)) return metaStep();
                metaBusy.add(i);
                const r = await metaFetch(i); metaBusy.delete(i);
                if (r !== 'ok') metaQ.unshift(i);
                setTimeout(metaStep, r === 'limit' ? 60000 : r === 'err' ? 20000 : (window.__metaFast ? 200 : 900));
            }
            function refreshCoverDom(i) {
                const t = TRACKS[i]; if (!t || !t.cover) return;
                document.querySelectorAll('.tr-cov[data-i="' + i + '"], .sb-thumb[data-i="' + i + '"], .at-art[data-i="' + i + '"], .pl2-cov i[data-i="' + i + '"], .pl2-cov .solo[data-i="' + i + '"]').forEach(el => { el.style.background = coverCSS(t); el.textContent = ''; });
                const names = String(t.artist).split(/,\s*/);
                document.querySelectorAll('[data-n]:not(.has-photo)').forEach(el => { if (names.includes(el.dataset.n) && (el.classList.contains('ar-pic') || el.classList.contains('pl2-cov') || el.classList.contains('pl-card-art'))) showPic(el, t.cover); });
                if (i === cur) { try { updateUI(); } catch (e) {} }
            }
            function artistCoverFallback(n) {                         // pas de photo d'artiste : pochette d'un de ses titres
                const ids = (artistMap().get(n) || []).slice(0, 4);
                for (const i of ids) if (TRACKS[i].cover) return TRACKS[i].cover;
                ids.forEach(i => window.talcoMetaWant && window.talcoMetaWant(i));
                return '';
            }
            function showPic(el, u) {
                if (!el || !u) return;
                el.classList.add('has-photo');
                if (el.classList.contains('ar-pic') || el.classList.contains('pl2-cov') || el.classList.contains('pl-card-art')) { const im = new Image(); im.onload = () => { el.style.background = 'url("' + u + '") center/cover'; el.style.fontSize = '0'; el.textContent = ''; }; im.onerror = () => el.classList.remove('has-photo'); im.src = u; }
                else setPicImg(el, u);
            }