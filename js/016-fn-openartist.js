            function openArtist(name) {
                const ids = (artistMap().get(name) || []).slice().sort((a, b) => TRACKS[a].title.localeCompare(TRACKS[b].title));
                document.getElementById('arTitle').textContent = name;
                document.getElementById('arBack').style.display = '';
                const photo = artistPhotoURL(name);
                document.getElementById('arBody').innerHTML = `<div class="ar-cover"><div class="ar-bg" id="arBg" style="${photo ? `background-image:url('${photo}')` : ''}"></div>
      <div class="ar-cover-in">${artistPic(name, 210)}<div class="ar-meta"><div class="ar-kick">Artiste</div><div class="ar-h1">${escH(name)}</div><div class="ar-cnt">${ids.length} titre${ids.length > 1 ? 's' : ''}</div>
      <div class="ar-actions"><button class="ar-btn" id="arPlay">▶ Lecture</button><button class="ar-btn alt" id="arShuf">🔀 Aléatoire</button></div></div></div></div>
      <div class="am-list"><div class="trow trow-head"><div class="tr-n">#</div><div class="tr-t">Titre</div><div class="tr-a">Artiste</div><div class="tr-d">Date</div></div>${ids.map((i, n) => `<div class="trow" data-i="${i}">${trowHTML(i, n + 1)}</div>`).join('')}</div>`;
                document.querySelectorAll('#arBody .trow[data-i]').forEach(r => r.onclick = () => playFromList(ids, +r.dataset.i));
                document.getElementById('arPlay').onclick = () => ids.length && playFromList(ids, ids[0]);
                document.getElementById('arShuf').onclick = () => { if (!ids.length) return; const s = ids.slice().sort(() => Math.random() - .5); playFromList(s, s[0]); };
                openOverlay('overlayArtists');
                const sc = document.querySelector('#overlayArtists .sheet'); if (sc) sc.scrollTop = 0;
                if (!photo) fetchArtistPhoto(name).then(u => { if (u && document.getElementById('arTitle').textContent === name) { setPicImg(document.querySelector('#arBody .ar-cover .ar-pic'), u); const bg = document.getElementById('arBg'); if (bg) bg.style.backgroundImage = `url('${u}')`; } });
            }

            function updateBrowserTab(t) {
                // Certains morceaux ont un artiste vide/inconnu stocké comme "—" :
                // dans ce cas on n'affiche que le titre pour éviter un tiret
                // qui traîne tout seul (ex: "1-28 — —") dans l'onglet du navigateur.
                const artistOk = t.artist && t.artist.trim() && t.artist.trim() !== '—';
                document.title = t.title + (artistOk ? ' — ' + t.artist : '');
                try {
                    window.parent.postMessage({ type: 'talco-now-playing', title: t.title, artist: artistOk ? t.artist : '' }, '*');
                } catch (e) {}
                try { cosmicMediaSessionUpdate(); } catch (e) {}
            }