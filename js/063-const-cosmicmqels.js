            const cosmicMqEls = [];
            let cosmicMqResizeT = null;
            window.addEventListener('resize', () => {
                clearTimeout(cosmicMqResizeT);
                cosmicMqResizeT = setTimeout(() => cosmicMqEls.forEach(cosmicMeasureMarquee), 200);
            });

            // ══ PRÉCHARGEMENT — le morceau suivant probable est chargé en
            // arrière-plan pendant la lecture du morceau en cours, pour un
            // enchaînement plus fluide (moins/pas de temps de chargement au
            // changement de piste). Best effort : en mode aléatoire, le vrai
            // "suivant" n'est tiré qu'au moment du changement, donc ce n'est
            // qu'une estimation, mais elle réchauffe déjà le cache réseau. ══
            const cosmicAudPreload = new Audio();
            cosmicAudPreload.preload = 'auto';
            let cosmicPreloadT = null;
            let lyricsLines = [];
            let lyricsActiveIdx = -1;

            const LYRICS_MAX_LINES = 6;
            let staticLyricsLines = [];
            let staticLyricsExpanded = false;
            let staticLyricsTitle = '';

            // ══ PAROLES — panneau cache d'edition des paroles (Firebase lyrics-8a6a5) ══
            // Declenchement : 7 taps sur la zone invisible en bas a droite de l'ecran,
            // en tapant "paroles" au clavier, ou via le bouton du menu (icone cadenas).
            // Code d'acces fixe "2686" (Anton / Talco), voir LYRICS_FIXED_CODE plus bas.
            // ATTENTION : ce code reste visible dans le code source de la page :
            // ce digicode filtre l'acces occasionnel, ce n'est PAS une vraie
            // authentification. La vraie protection doit venir des regles Firestore
            // (et Realtime Database si utilisee) cote console Firebase.
            (function () {
                // Code d'acces fixe pour l'edition des paroles (Anton / Talco).
                // ATTENTION : ce code reste visible dans le code source / l'onglet
                // Reseau : c'est un simple filtre anti-curieux, pas une vraie
                // authentification. La vraie protection doit venir des regles
                // Firestore (voir note plus bas).
                const LYRICS_FIXED_CODE = '1710';
                // Projet Firebase des paroles (séparé du compte par code). Colle ici sa config web (apiKey, appId…).
                const lyricsFirebaseConfig = {
                    apiKey: "AIzaSyCte97K_ahX53UTVfpWocPua1_52IMgVZ0",
                    authDomain: "lyrics-8a6a5.firebaseapp.com",
                    databaseURL: "https://lyrics-8a6a5-default-rtdb.europe-west1.firebasedatabase.app",
                    projectId: "lyrics-8a6a5",
                    storageBucket: "lyrics-8a6a5.firebasestorage.app",
                    messagingSenderId: "634733245791",
                    appId: "1:634733245791:web:d756015c110fab446f72ea",
                    measurementId: "G-CN9SP49DQN"
                };
                let lyricsApp = null, lyricsDb = null, lyricsAuthPromise = null;
                try {
                    if (!(window.firebase && window.talcoConsentOK && window.talcoConsentOK())) throw new Error('consentement requis');
                    lyricsApp = (firebase.apps || []).some(a => a.name === 'lyricsApp')
                        ? firebase.app('lyricsApp')
                        : firebase.initializeApp(lyricsFirebaseConfig, 'lyricsApp');
                    lyricsDb = firebase.firestore(lyricsApp);
                    lyricsAuthPromise = firebase.auth(lyricsApp).signInAnonymously()
                        .catch(e => { console.error('[Paroles] auth anonyme echouee :', e); throw e; });
                } catch (e) { console.error('[Paroles] init Firebase impossible :', e); }

                function slug(title) {
                    const id = String(title || '').trim().toLowerCase()
                        .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
                        .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'sans-titre';
                    // titre renommé (Hate to Feel – Mortal Love) : on garde l'ancien identifiant pour ne rien perdre
                    const ID_ALIAS = { 'hate-to-feel': 'hate-to-feel-mortal-love', 'lacrimosa': 'lacriosa', 'sky-high': 'elektronomia', 'axel-f': 'crazy-frog', 'astronomia-coffin-dance': 'coffin-dance' };
                    return ID_ALIAS[id] || id;
                }

                // Applique une version modifiee des paroles quand elle existe (lecture publique).
                const overrideCache = new Map();
                // Copie locale des paroles (navigateur) : elles restent affichées même si
                // la page est mise à jour ou si Firestore refuse / ne répond pas.
                const LS_LYR = 'talco_lyrics_cache_v1';
                let localLyrics = {};
                try { localLyrics = JSON.parse(localStorage.getItem(LS_LYR) || '{}') || {}; } catch (e) { localLyrics = {}; }
                function saveLocalLyric(id, text) {
                    if (!text) return;
                    localLyrics[id] = text;
                    try { localStorage.setItem(LS_LYR, JSON.stringify(localLyrics)); } catch (e) { }
                }
                try {
                    if (typeof TRACKS !== 'undefined') TRACKS.forEach(t => {
                        const c = localLyrics[slug(t.orig || t.title)];
                        if (c && !(t.lyrics && t.lyrics.trim())) t.lyrics = c;
                    });
                } catch (e) { }

                window.talcoApplyLyricsOverride = function (track) {
                    if (!track) return;
                    const id = slug(track.orig || track.title);
                    const reapply = (text) => {
                        if (text && text !== track.lyrics) {
                            track.lyrics = text;
                            if (typeof TRACKS !== 'undefined' && TRACKS[cur] === track && typeof renderLyrics === 'function') renderLyrics(track, true);
                        }
                    };
                    if (!(track.lyrics && track.lyrics.trim()) && localLyrics[id]) reapply(localLyrics[id]);
                    if (!lyricsDb) return;
                    if (overrideCache.has(id)) { reapply(overrideCache.get(id)); return; }
                    lyricsDb.collection('lyrics').doc(id).get().then(doc => {
                        const text = doc.exists ? (doc.data().text || '') : '';
                        overrideCache.set(id, text);
                        if (text) saveLocalLyric(id, text);
                        reapply(text);
                    }).catch(err => {
                        console.warn('[Paroles] lecture Firestore impossible pour "' + track.title + '" :', (err && (err.code || err.message)) || err);
                    });
                };

                // ── UI : overlay + digicode + editeur ──
                let ui = null, enteredCode = '', realCode = null, editingTrack = null;

                function buildUI() {
                    if (ui) return ui;
                    const wrap = document.createElement('div');
                    wrap.id = 'talcoParolesOverlay';
                    wrap.style.cssText = 'position:fixed !important;inset:0 !important;z-index:2147483647 !important;display:none;flex-direction:column;align-items:center;justify-content:flex-start;background:#000;overflow-y:auto;font-family:var(--font,"Inter",sans-serif);';
                    wrap.innerHTML = `
                        <div id="talcoParolesStepCode" style="min-height:100%;width:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:2rem 1rem;box-sizing:border-box;">
                            <div style="width:92px;height:92px;border-radius:50%;background:#fff;display:flex;align-items:center;justify-content:center;font-size:2.1rem;margin-bottom:1.4rem;box-shadow:0 0 40px rgba(255,255,255,.15);">🔒</div>
                            <div style="text-align:center;font-size:1rem;font-weight:700;color:#fff;margin-bottom:.2rem;">Paroles</div>
                            <div style="text-align:center;font-size:.75rem;color:rgba(255,255,255,.5);margin-bottom:1.6rem;">Entrez le code d'accès</div>
                            <div id="talcoPinDots" style="display:flex;justify-content:center;gap:12px;margin-bottom:1.6rem;"></div>
                            <div id="talcoPinPad" style="display:grid;grid-template-columns:repeat(3,64px);gap:14px;"></div>
                            <div id="talcoPinMsg" style="text-align:center;font-size:.75rem;color:#f43f5e;min-height:1.2em;margin-top:1rem;"></div>
                            <button id="talcoPinClose" type="button" style="margin-top:1.6rem;padding:.6rem 1.4rem;border-radius:999px;border:1px solid rgba(255,255,255,.2);background:none;color:rgba(255,255,255,.6);font-size:.78rem;cursor:pointer;">Annuler</button>
                        </div>
                        <div id="talcoParolesStepEdit" style="display:none;width:100%;min-height:100%;box-sizing:border-box;padding:1.2rem 1rem 3rem;">
                            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:1rem;position:sticky;top:0;background:#000;padding:.4rem 0;z-index:2;">
                                <div style="font-size:1rem;font-weight:700;color:#fff;">Paroles — <span id="talcoParolesCount">0</span> titres</div>
                                <button id="talcoParolesCancel" type="button" style="padding:.5rem 1rem;border-radius:999px;border:1px solid rgba(255,255,255,.2);background:none;color:rgba(255,255,255,.7);font-size:.75rem;cursor:pointer;">Fermer</button>
                            </div>
                            <input id="talcoParolesSearch" type="text" placeholder="Rechercher un titre..." style="width:100%;padding:.6rem .8rem;border-radius:12px;border:1px solid rgba(255,255,255,.15);background:rgba(255,255,255,.06);color:#fff;font-size:.85rem;margin-bottom:.9rem;box-sizing:border-box;">
                            <div id="talcoParolesList"></div>
                        </div>`;
                    document.body.appendChild(wrap);
                    ui = wrap;
                    wrap.querySelector('#talcoPinClose').addEventListener('click', closeUI);
                    wrap.querySelector('#talcoParolesCancel').addEventListener('click', closeUI);
                    wrap.querySelector('#talcoParolesSearch').addEventListener('input', onSearch);
                    buildPad();
                    return wrap;
                }

                function closeUI() {
                    if (!ui) return;
                    ui.style.display = 'none';
                    resetPin();
                    ui.querySelector('#talcoParolesStepEdit').style.display = 'none';
                    ui.querySelector('#talcoParolesStepCode').style.display = 'flex';
                }

                function buildPad() {
                    const pad = ui.querySelector('#talcoPinPad');
                    const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'DEL', '0', 'OK'];
                    pad.innerHTML = '';
                    keys.forEach(k => {
                        const b = document.createElement('button');
                        b.type = 'button'; b.textContent = k;
                        const isAction = (k === 'DEL' || k === 'OK');
                        b.style.cssText = `width:64px;height:64px;border-radius:50%;border:1px solid rgba(255,255,255,.25);`+
                            `background:${isAction ? 'rgba(255,255,255,.08)' : '#fff'};color:${isAction ? '#fff' : '#000'};`+
                            `font-size:${isAction ? '.72rem' : '1.15rem'};font-weight:700;cursor:pointer;`;
                        b.addEventListener('click', () => onPinKey(k));
                        pad.appendChild(b);
                    });
                }

                function resetPin() {
                    enteredCode = '';
                    paintDots();
                    const msg = ui.querySelector('#talcoPinMsg'); if (msg) msg.textContent = '';
                }

                function paintDots() {
                    const dots = ui.querySelector('#talcoPinDots');
                    dots.innerHTML = Array.from({ length: 4 }).map((_, i) =>
                        `<div style="width:13px;height:13px;border-radius:50%;background:${i < enteredCode.length ? '#fff' : 'rgba(255,255,255,.15)'};transition:background .15s;"></div>`
                    ).join('');
                }

                function onPinKey(k) {
                    if (k === 'DEL') { enteredCode = enteredCode.slice(0, -1); paintDots(); return; }
                    if (k === 'OK') { checkCode(); return; }
                    if (enteredCode.length >= 4) return;
                    enteredCode += k;
                    paintDots();
                    if (enteredCode.length === 4) checkCode();
                }

                function checkCode() {
                    const msg = ui.querySelector('#talcoPinMsg');
                    if (!realCode) { msg.textContent = "Code indisponible, reessaie plus tard."; return; }
                    const LKY = window.talcoLock('lyrics');
                    if (LKY.left()) { msg.textContent = LKY.txt(); enteredCode = ''; paintDots(); return; }
                    if (enteredCode === String(realCode)) {
                        LKY.reset();
                        openEditor();
                    } else {
                        msg.textContent = LKY.fail() ? LKY.txt() : 'Code incorrect.';
                        enteredCode = ''; paintDots();
                    }
                }

                function openEditor() {
                    ui.querySelector('#talcoParolesStepCode').style.display = 'none';
                    ui.querySelector('#talcoParolesStepEdit').style.display = 'block';
                    renderTrackList('');
                    preloadAllLyrics();
                }

                // Après une nouvelle version du site, TRACKS repart avec des paroles vides :
                // on relit ici tout ce qui est déjà enregistré pour que l'éditeur l'affiche
                // (sinon on croit qu'elles ont disparu, et on risque de les écraser).
                function preloadAllLyrics() {
                    if (!lyricsDb) return;
                    const listEl = ui.querySelector('#talcoParolesList');
                    let note = ui.querySelector('#talcoParolesNote');
                    if (!note) {
                        note = document.createElement('div');
                        note.id = 'talcoParolesNote';
                        note.style.cssText = 'font-size:.72rem;color:rgba(255,255,255,.5);margin:.2rem 0 .6rem;';
                        listEl.parentNode.insertBefore(note, listEl);
                    }
                    note.style.color = 'rgba(255,255,255,.5)'; note.textContent = 'Chargement des paroles enregistrées…';
                    (lyricsAuthPromise || Promise.resolve()).catch(() => { })
                        .then(() => lyricsDb.collection('lyrics').get())
                        .then(snap => {
                            const byId = {};
                            snap.forEach(d => { byId[d.id] = (d.data().text || ''); });
                            let n = 0;
                            TRACKS.forEach(t => {
                                const id = slug(t.orig || t.title), tx = byId[id];
                                if (tx) { t.lyrics = tx; overrideCache.set(id, tx); saveLocalLyric(id, tx); n++; }
                            });
                            note.textContent = n + ' titre(s) avec paroles enregistrées.';
                            const q = ui.querySelector('#talcoParolesSearch');
                            renderTrackList(q ? q.value : '');
                        })
                        .catch(err => {
                            note.style.color = '#f43f5e';
                            note.textContent = 'Lecture des paroles impossible (' + ((err && (err.code || err.message)) || 'erreur') + ') — vérifie les règles Firestore.';
                            console.error('[Paroles] lecture de la collection impossible :', err);
                        });
                }

                // Construit la liste complète des titres (306) avec bouton "Ajouter".
                // Le clic sur "Ajouter" ouvre une zone de collage juste sous la ligne ;
                // coller le texte l'enregistre immediatement, sans etape supplementaire.
                function renderTrackList(filterQ) {
                    const listEl = ui.querySelector('#talcoParolesList');
                    const countEl = ui.querySelector('#talcoParolesCount');
                    if (!listEl || typeof TRACKS === 'undefined') return;
                    const q = (filterQ || '').trim().toLowerCase();
                    const rows = TRACKS.map((t, i) => ({ t, i }))
                        .filter(({ t }) => !q || t.title.toLowerCase().includes(q) || (t.artist || '').toLowerCase().includes(q));
                    countEl.textContent = TRACKS.length;
                    listEl.innerHTML = rows.map(({ t, i }) => {
                        const has = !!(t.lyrics && t.lyrics.trim() && t.lyrics !== 'Aucune parole pour ce titre' && t.lyrics !== 'Aucune paroles pour ce titre');
                        return `
                        <div class="talco-paroles-row" data-i="${i}" style="border-bottom:1px solid rgba(255,255,255,.08);padding:.7rem .2rem;">
                          <div style="display:flex;align-items:center;justify-content:space-between;gap:.6rem;">
                            <div style="min-width:0;">
                              <div style="font-size:.85rem;font-weight:600;color:#fff;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${(t.emoji || '🎵')} ${t.title}</div>
                              <div style="font-size:.7rem;color:rgba(255,255,255,.45);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${t.artist || ''}${has ? ' · <span style="color:#4ade80;">paroles OK</span>' : ''}</div>
                            </div>
                            <button type="button" class="talco-paroles-add" data-i="${i}" style="flex:none;padding:.4rem .9rem;border-radius:999px;border:none;background:#fff;color:#000;font-weight:700;font-size:.72rem;cursor:pointer;">Ajouter</button>
                          </div>
                          <div class="talco-paroles-paste" id="talcoPaste${i}" style="display:none;margin-top:.6rem;"></div>
                        </div>`;
                    }).join('');
                    listEl.querySelectorAll('.talco-paroles-add').forEach(btn => {
                        btn.addEventListener('click', () => togglePasteBox(+btn.dataset.i));
                    });
                }

                function onSearch(e) { renderTrackList(e.target.value); }

                function togglePasteBox(i) {
                    const box = ui.querySelector('#talcoPaste' + i);
                    if (!box) return;
                    if (box.dataset.open === '1') { box.style.display = 'none'; box.dataset.open = '0'; box.innerHTML = ''; return; }
                    box.dataset.open = '1';
                    box.style.display = 'block';
                    box.innerHTML = `
                        <textarea placeholder="Écris ou colle les paroles ici…" rows="16"
                            style="width:100%;box-sizing:border-box;resize:vertical;padding:.6rem;border-radius:10px;border:1px solid rgba(255,255,255,.15);background:rgba(255,255,255,.06);color:#fff;font-size:.9rem;line-height:1.6;min-height:46vh;"></textarea>
                        <button type="button" class="talco-save" style="margin-top:.5rem;width:100%;padding:.75rem;border:0;border-radius:12px;font-weight:700;font-size:.9rem;color:#fff;background:linear-gradient(135deg,#a78bfa,#f472b6);cursor:pointer">💾 Enregistrer</button>
                        <div class="talco-paste-msg" style="font-size:.7rem;color:rgba(255,255,255,.5);min-height:1.1em;margin-top:.3rem;"></div>`;
                    const ta = box.querySelector('textarea');
                    const msg = box.querySelector('.talco-paste-msg');
                    ta.value = TRACKS[i].lyrics && TRACKS[i].lyrics !== 'Aucune parole pour ce titre' && TRACKS[i].lyrics !== 'Aucune paroles pour ce titre' ? TRACKS[i].lyrics : '';
                    ta.focus();
                    box.querySelector('.talco-save').addEventListener('click', () => saveLyricsFor(i, ta.value, msg));
                    ta.addEventListener('input', () => { msg.textContent = 'Modifié — pas encore enregistré'; msg.style.color = '#fbbf24'; });
                }

                function saveLyricsFor(i, text, msgEl) {
                    const track = TRACKS[i];
                    if (!track) return;
                    if (!lyricsDb) { if (msgEl) msgEl.textContent = 'Base de donnees indisponible.'; return; }
                    if (msgEl) { msgEl.textContent = 'Enregistrement...'; msgEl.style.color = 'rgba(255,255,255,.5)'; }
                    // On attend que l'auth anonyme soit bien etablie avant d'ecrire,
                    // sinon Firestore renvoie "Missing or insufficient permissions".
                    const authWait = lyricsAuthPromise || Promise.resolve();
                    authWait.then(() => lyricsDb.collection('lyrics').doc(slug(track.orig || track.title)).set({
                        text, updatedAt: firebase.firestore.FieldValue.serverTimestamp()
                    })).then(() => {
                        track.lyrics = text;
                        overrideCache.set(slug(track.orig || track.title), text);
                        saveLocalLyric(slug(track.orig || track.title), text);
                        if (typeof TRACKS !== 'undefined' && TRACKS[cur] === track && typeof renderLyrics === 'function') renderLyrics(track, true);
                        if (msgEl) { msgEl.textContent = '✓ Enregistré.'; msgEl.style.color = '#4ade80'; }
                        renderTrackList(ui.querySelector('#talcoParolesSearch').value);
                    }).catch(e => { if (msgEl) { msgEl.textContent = 'Erreur : ' + (e.message || e); msgEl.style.color = '#f43f5e'; } });
                }

                function fetchCodeThenOpen() {
                    try {
                        buildUI();
                        ui.style.display = 'flex';
                        ui.querySelector('#talcoParolesStepCode').style.display = 'flex';
                        ui.querySelector('#talcoParolesStepEdit').style.display = 'none';
                        resetPin();
                        // Code fixe (Anton / Talco) : plus d'appel au Worker Cloudflare,
                        // plus de code qui change chaque jour.
                        realCode = LYRICS_FIXED_CODE;
                    } catch (err) {
                        console.error('[Paroles] erreur ouverture :', err);
                        alert('Erreur ouverture Paroles : ' + (err && err.message ? err.message : err));
                    }
                }

                window.talcoOpenParolesDigicode = fetchCodeThenOpen;

                // ── Declencheurs : 7 taps zone invisible + saisie clavier "paroles" ──
                const zone = document.createElement('div');
                zone.id = 'talcoParolesZone';
                zone.style.cssText = 'position:fixed;right:0;bottom:0;width:70px;height:70px;z-index:40;opacity:0;';
                document.body.appendChild(zone);
                let tapCount = 0, tapTimer = null;
                zone.addEventListener('click', () => {
                    tapCount++;
                    clearTimeout(tapTimer);
                    tapTimer = setTimeout(() => { tapCount = 0; }, 4000);
                    if (tapCount >= 7) { tapCount = 0; window.talcoOpenParolesDigicode(); }
                });
                let typedBuffer = '';
                document.addEventListener('keydown', e => {
                    // Si le digicode Paroles est ouvert, le clavier ordi tape directement le code.
                    if (ui && ui.style.display === 'flex' && ui.querySelector('#talcoParolesStepCode').style.display !== 'none') {
                        if (/^[0-9]$/.test(e.key)) { e.preventDefault(); onPinKey(e.key); return; }
                        if (e.key === 'Backspace') { e.preventDefault(); onPinKey('DEL'); return; }
                        if (e.key === 'Enter') { e.preventDefault(); onPinKey('OK'); return; }
                        if (e.key === 'Escape') { e.preventDefault(); closeUI(); return; }
                        return;
                    }
                    if (e.key.length !== 1) return;
                    typedBuffer = (typedBuffer + e.key).slice(-7).toLowerCase();
                    if (typedBuffer === 'paroles') { typedBuffer = ''; window.talcoOpenParolesDigicode(); }
                });
            })();
