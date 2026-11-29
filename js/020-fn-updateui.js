            function updateUI() {
                const t = TRACKS[cur];
                cosmicSetMarqueeText(document.getElementById('heroTitle'), t.title);
                document.getElementById('heroArtist').textContent = t.artist;
                document.getElementById('heroDate').textContent = t.year || '';
                const ha = document.getElementById('heroArt');
                ha.textContent = '';
                cosmicArtStyle(ha, t);
                document.getElementById('heroGlow').style.background = `radial-gradient(ellipse at 20% 50%,${t.g[0]}80,transparent 70%)`;
                document.querySelector('.o1').style.background = `radial-gradient(${t.g[0]},transparent 70%)`;
                document.querySelector('.o2').style.background = `radial-gradient(${t.g[1]},transparent 70%)`;
                document.getElementById('mpArt').textContent = '';
                cosmicArtStyle(document.getElementById('mpArt'), t);
                cosmicSetMarqueeText(document.getElementById('mpName'), t.title);
                document.getElementById('mpArtist').textContent = t.artist;
                const grad = `linear-gradient(90deg,${t.g[0]},${t.g[1]})`;
                document.getElementById('progFill').style.background = grad;
                document.getElementById('mpProgFill').style.background = grad;
                document.getElementById('npProgFill').style.background = grad;
                document.getElementById('npArt').textContent = '';
                cosmicArtStyle(document.getElementById('npArt'), t);
                cosmicSetMarqueeText(document.getElementById('npTitle'), t.title);
                document.getElementById('npArtist').textContent = t.artist;
                document.getElementById('npDate').textContent = t.year || '';
                (function () { const rgba = (h, a) => { h = String(h || '').replace('#', ''); if (h.length === 3) h = h.replace(/./g, '$&$&'); if (!/^[0-9a-f]{6}$/i.test(h)) return null; const n = parseInt(h, 16); return 'rgba(' + (n >> 16 & 255) + ',' + (n >> 8 & 255) + ',' + (n & 255) + ',' + a + ')'; }; const ov = document.getElementById('npOverlay'); const c1 = rgba(t.g && t.g[0], 0.6), c2 = rgba(t.g && t.g[1], 0.5); if (c1) ov.style.setProperty('--np-a', c1); if (c2) ov.style.setProperty('--np-b', c2); })();
                                const lo = document.querySelector('.logo-spin-overlay');
                if (lo)
                    lo.style.background = `conic-gradient(${t.g[0]},${t.g[1]},${t.g[0]})`;
                document.querySelector('.logo-spin').style.boxShadow = `0 0 18px ${t.g[0]}99`;
                TRACKS.forEach( (_, i) => {
                    document.getElementById(`sb${i}`)?.classList.toggle('active', i === cur);
                    const pd = document.getElementById(`pd${i}`);
                    if (pd)
                        pd.style.display = i === cur ? 'block' : 'none';
                    document.getElementById(`card${i}`)?.classList.toggle('active', i === cur);
                }
                );
                updateIcons();
                const sc = document.getElementById('settingCurrentTitle');
                if (sc)
                    sc.textContent = t.title + ' — ' + t.artist;
                updateBrowserTab(t);
                renderLyrics(t);
            }
