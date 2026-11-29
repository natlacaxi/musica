            window.talcoLG = LG;
            (function glassUI() {
                const tb = document.getElementById('tabbar'), mp = document.getElementById('miniPlayer');
                LG.bar(tb, { bezel: 22, thick: 80, scale: .85, sat: 1.7, spec: .8 });
                LG.bar(mp, { radius: 26, bezel: 20, thick: 80, scale: .85, sat: 1.7, spec: .8 });
                LG.bar(tb && tb.querySelector('.tb-pill'), { bezel: 18, thick: 70, scale: 1, sat: 2.4, spec: .9 });
                // poignées en verre sur les curseurs (progression de l'accueil, du mini-lecteur et du lecteur plein écran)
                const add = (trackId, fillId, size) => {
                    const tr = document.getElementById(trackId), fl = document.getElementById(fillId); if (!tr || !fl || fl.querySelector('.lg-thumb')) return;
                    let th = fl.querySelector('.np-prog-thumb'); if (!th) { th = document.createElement('span'); fl.appendChild(th); } th.classList.add('lg-thumb', 'sz-' + size);
                    const on = () => th.classList.add('lg-on'), off = () => th.classList.remove('lg-on');
                    tr.addEventListener('pointerdown', on); ['pointerup', 'pointercancel'].forEach(ev => window.addEventListener(ev, off));
                };
                add('progTrack', 'progFill', 'M'); add('mpProg', 'mpProgFill', 'S'); add('npProgTrack', 'npProgFill', 'L');
            })();
            { const _lup = loadUserPlaylists; loadUserPlaylists = async function () { await _lup(); refreshAddMarks(); }; }
            new MutationObserver(() => refreshAddMarks()).observe(document.getElementById('allTracksList'), { childList: true });
            window.talcoApplyHome = function () { currentSort = (window.talcoProf && window.talcoProf.rand === false) ? 'title' : 'random'; if (!activePlaylist) { try { refreshCentralPanel(); } catch (e) {} } };
            if (window.talcoProf && window.talcoProf.rand === false) window.talcoApplyHome();
            // Plus d'auto-play au chargement : ça déclenchait une lecture audio
            // sans geste utilisateur, qui faisait apparaître la notification
            // média du téléphone (verrouillage / centre de contrôle) toute
            // seule dès l'ouverture de Cosmic. On se contente maintenant de
            // préparer l'aperçu sans lancer le son.