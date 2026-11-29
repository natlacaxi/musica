            // ══ ALL TRACKS ══
            function openAllTracks() {
                const list = document.getElementById('allTracksList');
                list.innerHTML = '';
                document.getElementById('atCount').textContent = plSelectMode ? `— choisis les titres pour "${plSelectName}"` : `(${TRACKS.length})`;
                listOrder(TRACKS.map( (_, i) => i)).forEach( (i, n) => {
                    const t = TRACKS[i];
                    const d = document.createElement('div');
                    d.className = 'at-item' + (!plSelectMode && i === cur ? ' active' : '');
                    d.innerHTML = `<div class="at-num">${plSelectMode ? '☐' : (n + 1)}</div>
    <div class="at-art" data-i="${i}" style="background:${t.cover ? coverCSS(t) : gradStr(t)}">${t.cover ? '' : t.emoji}</div>
    <div class="at-info"><div class="at-title">${t.title}</div><div class="at-artist">${t.artist}</div></div>${plSelectMode ? '' : `<button type="button" class="at-add" data-i="${i}" title="Ajouter à une playlist" aria-label="Ajouter à une playlist">＋</button>`}`;
                    if (plSelectMode) {
                        d.onclick = () => togglePlSelection(i, d);
                    } else {
                        d.onclick = () => {
                            playTrack(i);
                            closeSheet(document.getElementById('overlayAllTracks'));
                        };
                    }
                    list.appendChild(d);
                }
                );
                const oldBar = document.getElementById('plSelectBar');
                if (oldBar)
                    oldBar.remove();
                if (plSelectMode) {
                    const bar = document.createElement('div');
                    bar.id = 'plSelectBar';
                    bar.style.cssText = 'position:sticky;bottom:0;display:flex;gap:.6rem;justify-content:space-between;align-items:center;background:rgba(10,5,20,.92);backdrop-filter:blur(20px);padding:.8rem 1rem;border-radius:14px;margin-top:.6rem;';
                    bar.innerHTML = `<span><span id="plSelectCount">0</span> titre(s) sélectionné(s)</span>
    <span style="display:flex;gap:.5rem;">
      <button class="sheet-nav-btn" id="plCancelBtn" style="width:auto;padding:0 .9rem;">Annuler</button>
      <button class="sheet-nav-btn" id="plSaveBtn" style="width:auto;padding:0 .9rem;background:linear-gradient(135deg,#7c3aed,#22d3c5);">✓ Enregistrer</button>
    </span>`;
                    list.appendChild(bar);
                    bar.querySelector('#plCancelBtn').onclick = cancelPlaylistCreation;
                    bar.querySelector('#plSaveBtn').onclick = confirmPlaylistCreation;
                } else {
                    const totalEl = document.createElement('div');
                    totalEl.className = 'at-total-duration';
                    totalEl.id = 'atTotalDuration';
                    totalEl.style.cssText = 'padding:0.9rem 0.4rem;text-align:center;font-size:0.78rem;color:var(--muted);opacity:.75;';
                    totalEl.textContent = 'Durée totale : calcul en cours…';
                    list.appendChild(totalEl);
                    computeTotalLibraryDuration('atTotalDuration');
                }
                openOverlay('overlayAllTracks');
            }
