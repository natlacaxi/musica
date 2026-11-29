            function setPicImg(el, url) {
                if (!el || !url || el.querySelector('img')) return;
                const im = new Image(); im.alt = ''; im.onerror = () => im.remove(); im.src = url; el.insertBefore(im, el.firstChild);
            }
            function showPic(el, u) {
                if (!el || !u) return;
                if (el.classList.contains('pl-card-art')) { el.style.background = 'url("' + u + '") center/cover'; el.classList.add('has-photo'); }
                else setPicImg(el, u);
            }
            function paintArtistPic(n, u) { document.querySelectorAll('[data-n]').forEach(el => { if (el.dataset.n === n && (el.classList.contains('ar-pic') || el.classList.contains('pl-card-art'))) showPic(el, u); }); }
            async function prefetchArtistPics() {
                if (apRunning || !window.talcoConsentOK || !window.talcoConsentOK()) return;
                apRunning = true;
                const names = [...artistMap().entries()].filter(([n, ids]) => n !== '—' && ids.length >= 2 && !artistPhotoURL(n) && !(n in apCache)).sort((a, b) => b[1].length - a[1].length).map(x => x[0]);
                for (const n of names) {
                    const u = await fetchArtistPhoto(n);
                    if (u) paintArtistPic(n, u);
                    await new Promise(r => setTimeout(r, 700));
                }
                apRunning = false;
            }
            async function hydrateArtistPics() {
                for (const el of [...document.querySelectorAll('#arBody .ar-pic[data-n]')]) {
                    if (!document.getElementById('overlayArtists').classList.contains('active')) return;
                    if (el.querySelector('img')) continue;
                    const u = await fetchArtistPhoto(el.dataset.n);
                    setPicImg(el, u);
                }
            }
            