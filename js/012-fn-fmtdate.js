            function fmtDate(t) { return t.date ? new Date(t.date).toLocaleDateString('fr-FR') : (t.year ? String(t.year) : '—'); }
            function trowHTML(i, n) {
                const t = TRACKS[i];
                return `<div class="tr-n"><span class="num">${n}</span><svg class="pl" fill="currentColor" viewBox="0 0 24 24"><polygon points="6 3 20 12 6 21"/></svg></div>
      <div class="tr-t"><div class="tr-cov" data-i="${i}" style="background:${t.cover ? coverCSS(t) : gradStr(t)}">${t.cover ? '' : t.emoji}</div><div class="tr-txt"><div class="tr-tt">${escH(t._disp||t.title)}</div><div class="tr-sub">${escH(t.artist)}</div></div></div>
      <div class="tr-a" data-artist="${escH(t.artist)}">${escH(t.artist)}</div><div class="tr-d">${fmtDate(t)}</div>`;
            }
            function buildGrid(list) {
                const grid = document.getElementById('grid');
                grid.innerHTML = '';
                grid.classList.add('am-list');
                const head = document.createElement('div');
                head.className = 'trow trow-head';
                head.innerHTML = '<div class="tr-n">#</div><div class="tr-t" onclick="sortTracks(\'title\')">Titre</div><div class="tr-a" onclick="sortTracks(\'artist\')">Artiste</div><div class="tr-d">Date</div>';
                grid.appendChild(head);
                const frag = document.createDocumentFragment();
                list.forEach((i, n) => {
                    const d = document.createElement('div');
                    d.className = 'trow';
                    d.id = `card${i}`;
                    d.innerHTML = trowHTML(i, n + 1);
                    d.onclick = (e) => {
                        const a = e.target.closest('.tr-a');
                        if (a && a.dataset.artist && a.dataset.artist !== '—') { openArtist(a.dataset.artist.split(/,\s*/)[0]); return; }
                        playTrack(i);
                    };
                    frag.appendChild(d);
                });
                grid.appendChild(frag);
                if (cur >= 0) document.getElementById(`card${cur}`)?.classList.toggle('active', true);
            }
