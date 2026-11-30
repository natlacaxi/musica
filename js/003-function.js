        (function () {
          window.talcoLock = function (key) {
            var K = 'talco_lock_' + key;
            function g() { try { return JSON.parse(localStorage.getItem(K) || '{}') || {}; } catch (e) { return {}; } }
            return {
              left: function () { var l = g(); return l.until > Date.now() ? l.until - Date.now() : 0; },
              fail: function () { var l = g(); if (l.until && l.until <= Date.now()) l = {}; l.n = (l.n || 0) + 1; if (l.n >= 3) l = { until: Date.now() + 864e5, n: 0 }; try { localStorage.setItem(K, JSON.stringify(l)); } catch (e) {} return this.left(); },
              reset: function () { try { localStorage.removeItem(K); } catch (e) {} },
              txt: function () { return 'Trop d’essais : réessaie dans ' + Math.ceil(this.left() / 36e5) + ' h.'; }
            };
          };
          var LK = window.talcoLock('account');
          var ADMIN_EMAIL = 'uf9ebd075e0164a6a3d583634@talcomusic.app';
          var CFG = {
            apiKey: "AIzaSyCte97K_ahX53UTVfpWocPua1_52IMgVZ0",
            authDomain: "lyrics-8a6a5.firebaseapp.com",
            projectId: "lyrics-8a6a5",
            storageBucket: "lyrics-8a6a5.firebasestorage.app",
            messagingSenderId: "634733245791",
            appId: "1:634733245791:web:d756015c110fab446f72ea"
          };
          var $ = function (id) { return document.getElementById(id); };
          var ERR = {
            'auth/operation-not-allowed': 'Connexion par code non activée (Firebase → Authentication → E-mail/Mot de passe).',
            'auth/too-many-requests': 'Trop de tentatives — réessaie plus tard.',
            'auth/network-request-failed': 'Pas de connexion réseau.',
            'auth/unauthorized-domain': 'Domaine non autorisé : Firebase → Authentication → Paramètres → Domaines autorisés (ajoute le domaine du site).',
            'auth/email-already-in-use': 'Ce code existe déjà : utilise « Connexion ».',
            'auth/configuration-not-found': 'Authentication non activée dans Firebase.',
            'auth/invalid-api-key': 'Clé API Firebase invalide.'
          };
          var auth = null, db = null;
          if (window.firebase && window.talcoConsentOK && window.talcoConsentOK()) { try { firebase.initializeApp(CFG); } catch (e) {} auth = firebase.auth(); db = firebase.firestore(); }
          var say = function (t, ok) { $('acErr').textContent = t || ''; $('acErr').className = 'ac-err' + (ok ? ' ok' : ''); };
          var show = function (on) { $('acct').hidden = !on; if (on) { say(''); setTimeout(function () { var i = $(auth && auth.currentUser ? 'acMsg' : 'acCode'); if (i) i.focus(); }, 60); } };
          // Le code sert de compte : identifiant = empreinte du code, mot de passe = code (Firebase exige 6 caractères minimum).
          function cred(c) {
            return crypto.subtle.digest('SHA-256', new TextEncoder().encode(c)).then(function (b) {
              var h = Array.from(new Uint8Array(b)).map(function (x) { return x.toString(16).padStart(2, '0'); }).join('');
              return { email: 'u' + h.slice(0, 24) + '@talcomusic.app', pass: c + '#Talco' };
            });
          }
          var okCode = function (c) { return /^[A-Za-z0-9]{6,32}$/.test(c); };
          var fail = function (e) { say(ERR[e.code] || ('Erreur (' + (e.code || e.message) + ')')); };
          function login() {
            var c = $('acCode').value.trim();
            if (!auth) { say('Firebase indisponible (réseau ?).'); return; }
            if (LK.left()) { say(LK.txt()); return; }
            if (!okCode(c)) { say('Code invalide : 6 chiffres.'); return; }
            say(''); 
            cred(c).then(function (k) { return auth.signInWithEmailAndPassword(k.email, k.pass); }).then(function () { LK.reset(); }).catch(function (e) {
              if (e.code === 'auth/invalid-credential' || e.code === 'auth/user-not-found' || e.code === 'auth/wrong-password') { $('acCreate').hidden = false; say(/^\d{6}$/.test(c) ? 'Ce code n’existe pas encore. Appuie sur « Créer un compte avec ce code » pour l’utiliser.' : 'Code inconnu. Pour créer un compte, choisis 6 chiffres.'); }
              else fail(e);
            });
          }
          $('acGo').addEventListener('click', login);
          $('acCode').addEventListener('keydown', function (e) { if (e.key === 'Enter') login(); });
          $('acMk').addEventListener('click', function () {
            var c = $('acCode').value.trim(); if (LK.left()) { say(LK.txt()); return; } if (!/^\d{6}$/.test(c)) { say('Pour créer un compte : 6 chiffres exactement.'); return; }
            cred(c).then(function (k) { return auth.createUserWithEmailAndPassword(k.email, k.pass); }).catch(fail);
          });
          function loadAdmin() {
            db.collection('adminMessages').orderBy('ts', 'desc').limit(100).get().then(function (q) {
              var box = $('acAdminList'); box.textContent = ''; $('acAdmin').hidden = false;
              var nn = 0; q.forEach(function (d) { if (!d.data().reply) nn++; }); var wb = $('talcoWho'); if (wb) { if (nn) wb.setAttribute('data-n', nn); else wb.removeAttribute('data-n'); }
              if (q.empty) { box.textContent = 'Aucun message.'; return; }
              q.forEach(function (d) {
                var m = d.data(), row = document.createElement('div'), b = document.createElement('b'), p = document.createElement('p');
                row.className = 'ac-row'; b.textContent = (m.from || 'Anonyme') + ' · ' + new Date(m.ts).toLocaleString('fr-FR'); p.textContent = m.text;
                row.appendChild(b); row.appendChild(p);
                if (m.reply) { var r = document.createElement('p'); r.className = 'ac-rep'; r.textContent = '↪ ' + m.reply; row.appendChild(r); }
                var inp = document.createElement('input'); inp.maxLength = 500; inp.placeholder = m.reply ? 'Modifier la réponse…' : 'Répondre…';
                var go = document.createElement('button'), x = document.createElement('button');
                go.type = 'button'; go.textContent = 'Répondre'; x.type = 'button'; x.textContent = 'Supprimer';
                go.addEventListener('click', function () { var v = inp.value.trim(); if (v) d.ref.update({ reply: v.slice(0, 500), replyTs: Date.now() }).then(loadAdmin).catch(function () { say('Réponse refusée (règles Firestore).'); }); });
                x.addEventListener('click', function () { d.ref.delete().then(loadAdmin); });
                row.appendChild(inp); row.appendChild(go); row.appendChild(x); box.appendChild(row);
              });
            }).catch(function () { $('acAdmin').hidden = true; });
          }
          function loadThread() {
            var u = auth && auth.currentUser; if (!u || window.talcoAdmin) return;
            db.collection('adminMessages').where('uid', '==', u.uid).limit(50).get().then(function (q) {
              var box = $('acThread'), arr = []; box.textContent = '';
              q.forEach(function (d) { arr.push(d.data()); });
              arr.sort(function (a, b) { return (a.ts || 0) - (b.ts || 0); });
              arr.forEach(function (m) {
                var a = document.createElement('div'); a.className = 'ac-b me'; a.textContent = m.text; box.appendChild(a);
                if (m.reply) { var r = document.createElement('div'); r.className = 'ac-b adm'; r.textContent = 'Admin : ' + m.reply; box.appendChild(r); }
              });
              box.scrollTop = box.scrollHeight;
            }).catch(function () {});
          }
          // ── Paramètres : liquid glass, apparence, compte (sans compte : réglages gardés sur l'appareil) ──
          var COLORS = [['#8b7bff', '#ff4fa3'], ['#38bdf8', '#34d399'], ['#ff3d6e', '#ff7a45'], ['#f59e0b', '#ef4444'], ['#22d3ee', '#8b5cf6'], ['#a3e635', '#22c55e'], ['#f472b6', '#fb923c'], ['#e5e7eb', '#9ca3af']];
          var CNAMES = ['Aurore', 'Lagon', 'Braise', 'Ambre', 'Néon', 'Menthe', 'Coucher', 'Argent'];
          var WALLS = ['', 'radial-gradient(900px 600px at 20% 0%,#2b1b5e,transparent 60%),#07070c', 'linear-gradient(160deg,#0b1f2a,#050507)', 'linear-gradient(160deg,#2a0b1a,#050507)', 'linear-gradient(160deg,#0b2a1a,#050507)', 'linear-gradient(160deg,#2a1f0b,#050507)', '#000'];
          var WNAMES = ['Par défaut', 'Nuit violette', 'Océan', 'Grenat', 'Forêt', 'Ambre', 'Noir pur'];
          var FONTS = ['Inter', 'Sora', 'DM Sans', 'Syne', 'JetBrains Mono'];
          var AVS = ['🎧', '🎵', '🎤', '🎸', '🎹', '🥁', '🔥', '🌙', '⚡', '💜', '🦄', '🐺', '🚀', '🌴', '👾', '😎'];
          var IMGOK = /^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/;
          var HEX = /^#[0-9a-fA-F]{6}$/;
          // Import automatique sur Cloudinary (préréglage « unsigned » nommé talcomusic) ; sinon l'image reste dans le profil
          var CLD = { cloud: 'tbmdciyv', preset: 'talcomusic' };
          var CLD_OK = /^https:\/\/res\.cloudinary\.com\/tbmdciyv\/image\/upload\/[A-Za-z0-9_\-\/.%,]+$/;
          var imgOK = function (v) { return typeof v === 'string' && (IMGOK.test(v) || CLD_OK.test(v)); };
          function uploadCld(dataUrl, kind) {
            var fd = new FormData(); fd.append('file', dataUrl); fd.append('upload_preset', CLD.preset); fd.append('folder', 'talcomusic/' + kind);
            return fetch('https://api.cloudinary.com/v1_1/' + CLD.cloud + '/image/upload', { method: 'POST', body: fd })
              .then(function (r) { if (!r.ok) throw new Error('cld ' + r.status); return r.json(); })
              .then(function (j) {
                var tr = kind === 'avatars' ? 'c_fill,g_face,w_240,h_240,q_auto,f_auto' : 'c_limit,w_1600,q_auto,f_auto';
                var u = String(j.secure_url || '').replace('/image/upload/', '/image/upload/' + tr + '/');
                if (!CLD_OK.test(u)) throw new Error('url'); return u;
              });
          }
          var PTITLE = { home: 'Paramètres', acc: 'Mon compte', bg: 'Fond d’écran', col: 'Couleurs', ui: 'Style', logo: 'Logo de l’application', lay: 'Disposition (ordinateur)', play: 'Accueil & lecture' };
          var defProf = function () { return { name: '', bio: '', av: '🎧', avImg: '', c: 0, c1: '#8b7bff', c2: '#ff4fa3', w: 0, wc1: '#1b1038', wc2: '#050507', wa: 160, img: '', dim: 55, gb: 34, ga: 100, font: 'Inter', rad: 100, anim: true, rand: true, compact: false }; };
          var prof = defProf(), saveT = null, panel = 'home', lastRand = true;
          function pmsg(s, ok) { var e = $('ppSt'); if (e) { e.textContent = s || ''; e.className = 'pf-st' + (ok ? ' ok' : ''); } }
          function applyProf() {
            var st = $('talcoProfStyle'); if (!st) { st = document.createElement('style'); st.id = 'talcoProfStyle'; document.head.appendChild(st); }
            var c1 = prof.c >= 0 ? (COLORS[prof.c] || COLORS[0])[0] : (HEX.test(prof.c1) ? prof.c1 : '#8b7bff');
            var c2 = prof.c >= 0 ? (COLORS[prof.c] || COLORS[0])[1] : (HEX.test(prof.c2) ? prof.c2 : '#ff4fa3');
            var wall = '';
            if (prof.img && imgOK(prof.img)) wall = 'linear-gradient(rgba(5,5,8,' + (prof.dim / 100) + '),rgba(5,5,8,' + Math.min(.95, prof.dim / 100 + .2) + ')),url("' + prof.img + '") center/cover no-repeat';
            else if (prof.w === -1 && HEX.test(prof.wc1) && HEX.test(prof.wc2)) wall = 'linear-gradient(' + (+prof.wa || 0) + 'deg,' + prof.wc1 + ',' + prof.wc2 + ')';
            else if (WALLS[prof.w]) wall = WALLS[prof.w];
            var font = FONTS.indexOf(prof.font) >= 0 ? prof.font : 'Inter';
            st.textContent = ':root{--c1:' + c1 + ';--c2:' + c2 + ';--acc:' + c2 + ';--gb:' + (+prof.gb) + 'px;--ga:' + (prof.ga / 100) + ';--rad:' + (prof.rad / 100) + (wall ? ';--wall:' + wall : '') + '}'
              + "body,button,input,textarea,select{font-family:'" + font + "',system-ui,sans-serif}"
              + (prof.anim ? '' : '*{animation:none!important;transition:none!important}');
            document.documentElement.classList.toggle('compact', !!prof.compact);
            window.talcoProf = prof; clearTimeout(window.__lgT); window.__lgT = setTimeout(function () { if (window.talcoLG) window.talcoLG.refresh(); }, 60);
            if (lastRand !== (prof.rand !== false)) { lastRand = prof.rand !== false; if (window.talcoApplyHome) window.talcoApplyHome(); }
            var who = $('talcoWho'), u = window._talcoUser;
            if (who) {
              who.hidden = false; who.textContent = ''; who.classList.toggle('guest', !u);
              var av = document.createElement('span'); av.className = 'who-av';
              if (u && prof.avImg && imgOK(prof.avImg)) av.style.backgroundImage = 'url("' + prof.avImg + '")';
              else av.textContent = u ? (prof.av || '🎧') : '👤';
              who.appendChild(av); { var fn = u ? String(prof.name || '').trim().split(/\s+/)[0] : ''; if (fn) { var nm = document.createElement('span'); nm.className = 'who-name'; nm.textContent = fn; who.appendChild(nm); } } who.setAttribute('aria-label', u ? (prof.name || 'Mon compte') : 'Se connecter'); who.title = u ? (prof.name || 'Mon compte') : 'Se connecter';
            }
          }
          function drawHero() {
            var a = $('stAv'); if (!a) return;
            var u = window._talcoUser; a.textContent = ''; a.style.backgroundImage = '';
            if (u && prof.avImg && imgOK(prof.avImg)) a.style.backgroundImage = 'url("' + prof.avImg + '")'; else a.textContent = u ? (prof.av || '🎧') : '👤';
            $('stName').textContent = u ? (prof.name || 'Ton prénom') : 'Se connecter';
            $('stSub').textContent = u ? (window.talcoAdmin ? '★ Administrateur · gérer mon compte' : (prof.bio || 'Gérer mon compte')) : 'Playlists, profil et messages sur tous tes appareils';
            $('acHello').textContent = 'Connecté ✓' + (prof.name ? ' — ' + prof.name : '');
            $('aIn').hidden = !u; $('aOut').hidden = !!u;
          }
          function saveProf() {
            var u = auth && auth.currentUser;
            if (!u) { try { localStorage.setItem('talcoProf_guest', JSON.stringify(prof)); pmsg('✓ Enregistré sur cet appareil', true); } catch (e) {} return; }
            try { localStorage.setItem('talcoProf_' + u.uid, JSON.stringify(prof)); } catch (e) {}
            db.collection('profiles').doc(u.uid).set(prof).then(function () { pmsg('✓ Enregistré', true); }).catch(function () { pmsg('Enregistré sur cet appareil'); });
          }
          function changed() { applyProf(); drawHero(); pmsg('…'); clearTimeout(saveT); saveT = setTimeout(saveProf, 600); }
          function tiles(box, items, sel, pick) {
            box.textContent = '';
            items.forEach(function (it, i) {
              var b = document.createElement('button'); b.type = 'button'; b.className = 'pf-tile' + (i === sel ? ' on' : ''); b.style.setProperty('--tb', it.bg);
              var l = document.createElement('span'); l.textContent = it.label || ''; b.appendChild(l);
              b.addEventListener('click', function () { pick(i); }); box.appendChild(b);
            });
          }
          function drawProf() {
            if (!$('stName')) return;
            $('pName').value = prof.name; $('pBio').value = prof.bio;
            $('pAvs').textContent = '';
            AVS.forEach(function (e) { var b = document.createElement('button'); b.type = 'button'; b.className = 'pf-em' + (!prof.avImg && e === prof.av ? ' on' : ''); b.textContent = e; b.addEventListener('click', function () { prof.av = e; prof.avImg = ''; drawProf(); changed(); }); $('pAvs').appendChild(b); });
            tiles($('pColors'), COLORS.map(function (c, i) { return { bg: 'linear-gradient(135deg,' + c[0] + ',' + c[1] + ')', label: CNAMES[i] }; }), prof.c, function (i) { prof.c = i; drawProf(); changed(); });
            $('pC1').value = HEX.test(prof.c1) ? prof.c1 : '#8b7bff'; $('pC2').value = HEX.test(prof.c2) ? prof.c2 : '#ff4fa3';
            tiles($('pWalls'), WALLS.map(function (w, i) { return { bg: i === 0 ? 'var(--wall-p)' : w, label: WNAMES[i] }; }), (prof.img || prof.w === -1) ? -2 : prof.w, function (i) { prof.w = i; prof.img = ''; drawProf(); changed(); });
            $('pW1').value = HEX.test(prof.wc1) ? prof.wc1 : '#1b1038'; $('pW2').value = HEX.test(prof.wc2) ? prof.wc2 : '#050507'; $('pWa').value = prof.wa;
            $('pFonts').textContent = '';
            FONTS.forEach(function (f) { var b = document.createElement('button'); b.type = 'button'; b.className = 'pf-chip' + (f === prof.font ? ' on' : ''); b.style.fontFamily = "'" + f + "',sans-serif"; b.textContent = f; b.addEventListener('click', function () { prof.font = f; drawProf(); changed(); }); $('pFonts').appendChild(b); });
            $('pDim').value = prof.dim; $('pGb').value = prof.gb; $('pGa').value = prof.ga; $('pRad').value = prof.rad; $('pAnim').checked = !!prof.anim; $('pRand').checked = prof.rand !== false; $('pCompact').checked = !!prof.compact;
            $('pGbV').textContent = prof.gb + ' px'; $('pGaV').textContent = prof.ga + ' %'; $('pRadV').textContent = prof.rad + ' %'; $('pDimV').textContent = prof.dim + ' %';
            drawHero();
          }
          function loadGuest() { try { var c = JSON.parse(localStorage.getItem('talcoProf_guest') || 'null'); prof = Object.assign(defProf(), c || {}); } catch (e) { prof = defProf(); } applyProf(); drawProf(); }
          function loadProfile(u) {
            try { var c = JSON.parse(localStorage.getItem('talcoProf_' + u.uid) || 'null'); if (c) { prof = Object.assign(defProf(), c); applyProf(); drawProf(); } } catch (e) {}
            db.collection('profiles').doc(u.uid).get().then(function (d) {
              if (d.exists) { prof = Object.assign(defProf(), d.data()); applyProf(); drawProf(); try { localStorage.setItem('talcoProf_' + u.uid, JSON.stringify(prof)); } catch (e) {} }
            }).catch(function () {});
          }
          function photo(file, size, crop, cb) {
            var kind = crop ? 'avatars' : 'fonds', im = new Image(), url = URL.createObjectURL(file);
            im.onload = function () {
              var render = function (sz) {
                var cv = document.createElement('canvas');
                if (crop) { cv.width = cv.height = sz; var m = Math.min(im.width, im.height); cv.getContext('2d').drawImage(im, (im.width - m) / 2, (im.height - m) / 2, m, m, 0, 0, sz, sz); }
                else { var s = Math.min(1, sz / Math.max(im.width, im.height)); cv.width = Math.round(im.width * s); cv.height = Math.round(im.height * s); cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height); }
                return cv;
              };
              var big = render(crop ? 400 : 1600).toDataURL('image/jpeg', .86);
              var q = .75, d = render(size).toDataURL('image/jpeg', q); while (d.length > (crop ? 60000 : 600000) && q > .3) { q -= .1; d = render(size).toDataURL('image/jpeg', q); }
              URL.revokeObjectURL(url); pmsg('Envoi de l’image…');
              uploadCld(big, kind).then(function (u) { pmsg('✓ Image envoyée sur Cloudinary', true); cb(u); })
                .catch(function () { pmsg('Cloudinary indisponible : image gardée dans ton profil'); cb(d); });
            };
            im.onerror = function () { pmsg('Image illisible.'); }; im.src = url;
          }
          function go(id) {
            panel = id;
            document.querySelectorAll('#profPage .pf-panel').forEach(function (p) { p.hidden = p.dataset.p !== id; });
            $('stTitle').textContent = PTITLE[id] || 'Paramètres';
            $('profPage').scrollTop = 0;
          }
          function buildTools() {
            var box = $('stTools'); box.textContent = '';
            document.querySelectorAll('#gearMenu .gear-menu-item').forEach(function (it) {
              var tx = it.textContent.replace(/\s+/g, ' ').trim();
              if (/Paramètres|Artistes|Mon compte/.test(tx) || getComputedStyle(it).display === 'none') return;
              var ico = (it.querySelector('.gmi-ico') || {}).textContent || '•', label = tx.replace(ico, '').trim();
              var b = document.createElement('button'); b.type = 'button'; b.className = 'pf-row';
              b.innerHTML = '<i></i><span><b></b></span><em>›</em>'; b.querySelector('i').textContent = ico; b.querySelector('b').textContent = label;
              b.addEventListener('click', function () { closeSettingsPage(); it.click(); });
              box.appendChild(b);
            });
          }
          function openSettingsPage(sec) { drawProf(); buildTools(); go(sec || 'home'); $('profPage').hidden = false; document.body.style.overflow = 'hidden'; if (window.talcoTabPaint) window.talcoTabPaint(); }
          function closeSettingsPage() { var p = $('profPage'); if (!p || p.hidden) return; p.hidden = true; document.body.style.overflow = ''; if (window.talcoTabPaint) window.talcoTabPaint(); }
          function exportData() {
            var u = auth && auth.currentUser; if (!u) return;
            var out = { exporte_le: new Date().toISOString(), profil: prof };
            try { out.playlists = userPlaylists.filter(function (p) { return p.mine; }).map(function (p) { return { nom: p.name, emoji: p.emoji, partagee: !!p.shared, titres: p.tracks.map(function (i) { return TRACKS[i].title + ' — ' + TRACKS[i].artist; }) }; }); } catch (e) {}
            db.collection('adminMessages').where('uid', '==', u.uid).get().then(function (q) { out.messages = []; q.forEach(function (d) { var m = d.data(); out.messages.push({ date: new Date(m.ts).toISOString(), message: m.text, reponse: m.reply || '' }); }); }).catch(function () {}).then(function () {
              var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(out, null, 2)], { type: 'application/json' })); a.download = 'mes-donnees-talcomusic.json'; document.body.appendChild(a); a.click(); a.remove(); pmsg('✓ Export téléchargé', true);
            });
          }
          function deleteAll() {
            var u = auth && auth.currentUser; if (!u || !confirm('Supprimer définitivement ton compte, tes playlists, ton profil et tes messages ? Cette action est irréversible.')) return;
            var delQ = function (q) { return q.get().then(function (s) { return Promise.all(s.docs.map(function (d) { return d.ref.delete(); })); }); };
            Promise.all([
              delQ(db.collection('clouddata').doc(u.uid).collection('musicPlaylists')),
              delQ(db.collection('sharedPlaylists').where('owner', '==', u.uid)),
              delQ(db.collection('adminMessages').where('uid', '==', u.uid)),
              db.collection('profiles').doc(u.uid).delete()
            ]).then(function () { return u.delete(); }).then(function () { try { localStorage.removeItem('talcoProf_' + u.uid); } catch (e) {} location.reload(); })
              .catch(function (e) { pmsg(e.code === 'auth/requires-recent-login' ? 'Par sécurité : déconnecte-toi, reconnecte-toi, puis réessaie.' : 'Suppression impossible (' + (e.code || e.message) + ').'); });
          }
          (function buildSettingsPage() {
            var pp = document.createElement('div'); pp.id = 'profPage'; pp.hidden = true; pp.setAttribute('role', 'dialog'); pp.setAttribute('aria-label', 'Paramètres');
            var rg = function (label, id, min, max) { return '<label class="pf-rg"><span>' + label + '</span><b id="' + id + 'V"></b><input type="range" id="' + id + '" min="' + min + '" max="' + max + '"></label>'; };
            var row = function (id, ico, t, s, cls) { return '<button type="button" class="pf-row' + (cls ? ' ' + cls : '') + '" id="' + id + '"><i>' + ico + '</i><span><b>' + t + '</b>' + (s ? '<small>' + s + '</small>' : '') + '</span><em>›</em></button>'; };
            var sw = function (id, label, sub) { return '<label class="pf-sw"><input type="checkbox" id="' + id + '"><i></i><span><b>' + label + '</b>' + (sub ? '<small>' + sub + '</small>' : '') + '</span></label>'; };
            pp.innerHTML = '<div class="pf-wrap"><div class="pf-bar"><button type="button" class="pf-back" id="ppClose" aria-label="Retour">‹</button><b id="stTitle">Paramètres</b><span class="pf-st" id="ppSt"></span></div>'
              + '<div class="pf-panel" data-p="home">'
              +   '<button type="button" class="st-acc" id="stAcc"><div class="pf-av sm" id="stAv"></div><span><b id="stName"></b><small id="stSub"></small></span><em>›</em></button>'
              +   '<div class="pf-h">Liquid glass</div><div class="st-card"><div class="pf-prev"><div class="pf-prev-bg"></div><div class="pf-prev-glass"><b>Barre du bas &amp; fenêtres</b><small>Aperçu en direct</small></div></div>' + rg('Intensité du flou', 'pGb', 0, 60) + rg('Épaisseur du verre', 'pGa', 0, 250) + '<button type="button" class="pf-btn ghost" id="pGlassReset">↺ Verre par défaut</button></div>'
              +   '<div class="pf-h">Apparence</div>' + row('goBg', '🖼️', 'Fond d’écran', 'Image par défaut, dégradé ou ta photo') + row('goCol', '🎨', 'Couleurs', 'Thèmes et couleurs personnalisées') + row('goUi', '🔤', 'Style', 'Police, arrondis, animations') + row('goLogo', '🪪', 'Logo de l’application', 'Officiel, noir, blanc ou automatique') + row('goLay', '🖥️', 'Disposition (ordinateur)', 'Bibliothèque à gauche ou à droite')
              +   '<div class="pf-h">Accueil &amp; lecture</div>' + row('goPlay', '🏠', 'Accueil &amp; lecture', 'Ordre aléatoire, affichage compact')
              +   '<div class="pf-h">Outils</div><div id="stTools"></div>'
              +   '<div class="pf-h">Aide &amp; légal</div>' + row('goMsg', '💬', 'Contacter l’administrateur', 'Une question ou un problème ?') + row('goTerms', '📄', 'Conditions &amp; confidentialité', 'Cookies, données, mentions légales')
              + '</div>'
              + '<div class="pf-panel" data-p="acc" hidden>'
              +   '<div id="aOut"><div class="st-note"><b>Pas encore de compte ?</b><p>Crée-en un en 10 secondes avec un code à 6 chiffres : tes playlists, ton profil et tes réglages te suivent sur tous tes appareils.</p></div><button type="button" class="pf-btn" id="aLogin">Se connecter / créer un compte</button></div>'
              +   '<div id="aIn" hidden><label class="pf-f"><span>Prénom</span><input id="pName" maxlength="24" placeholder="Ton prénom"></label><label class="pf-f"><span>Présentation</span><input id="pBio" maxlength="80" placeholder="Une phrase sur toi"></label><div class="pf-h">Avatar</div><div class="pf-ems" id="pAvs"></div><label class="pf-btn ghost">📷 Importer ma photo<input type="file" id="pAvFile" accept="image/*" hidden></label>'
              +   '<div class="pf-h">Gérer mon compte</div>' + row('pPl', '🎵', 'Mes playlists', 'Créer, partager, personnaliser') + row('pMsg', '💬', 'Messagerie avec l’administrateur', 'Écrire, lire les réponses') + row('pExport', '📦', 'Exporter mes données', 'Télécharger profil, playlists, messages') + row('pOut', '🚪', 'Se déconnecter', 'Tu pourras te reconnecter avec ton code') + '<div class="pf-h danger">Zone sensible</div>' + row('pDel', '🗑', 'Supprimer mon compte', 'Efface profil, playlists et messages', 'danger') + '</div>'
              + '</div>'
              + '<div class="pf-panel" data-p="bg" hidden><div class="pf-h">Fonds</div><div class="pf-tiles wide" id="pWalls"></div><div class="pf-h">Dégradé personnalisé</div><div class="pf-pair"><label class="pf-pick"><input type="color" id="pW1"><span>Couleur A</span></label><label class="pf-pick"><input type="color" id="pW2"><span>Couleur B</span></label></div>' + rg('Angle', 'pWa', 0, 360).replace('<b id="pWaV"></b>', '') + '<div class="pf-h">Ma photo</div><label class="pf-btn ghost">📷 Choisir une photo de fond<input type="file" id="pWallFile" accept="image/*" hidden></label>' + rg('Assombrir la photo', 'pDim', 0, 90) + '</div>'
              + '<div class="pf-panel" data-p="col" hidden><div class="pf-h">Thèmes</div><div class="pf-tiles round" id="pColors"></div><div class="pf-h">Couleurs personnalisées</div><div class="pf-pair"><label class="pf-pick"><input type="color" id="pC1"><span>Principale</span></label><label class="pf-pick"><input type="color" id="pC2"><span>Secondaire</span></label></div></div>'
              + '<div class="pf-panel" data-p="ui" hidden><div class="pf-h">Police</div><div class="pf-chips" id="pFonts"></div>' + rg('Arrondis', 'pRad', 30, 170) + sw('pAnim', 'Animations et transitions') + '<button type="button" class="pf-btn ghost" id="pReset">↺ Réinitialiser l’apparence</button></div>'
              + '<div class="pf-panel" data-p="lay" hidden><div class="pf-h">Disposition sur ordinateur</div><div class="pf-tiles" id="pLays"></div><div class="st-note"><p>Place la bibliothèque (la liste des musiques) à gauche ou à droite de l’écran. Ne s’applique que sur grand écran.</p></div></div>' + '<div class="pf-panel" data-p="logo" hidden><div class="pf-h">Logo de l’application</div><div class="pf-tiles" id="pLogos"></div><div class="st-note"><p>Automatique : logo blanc quand ton téléphone est en mode sombre, noir en mode clair. Le logo du haut et l’onglet du navigateur suivent ton choix ; l’icône déjà installée sur l’écran d’accueil ne change pas.</p></div></div>' + '<div class="pf-panel" data-p="play" hidden>' + sw('pRand', 'Accueil en ordre aléatoire', 'Les titres de l’accueil sont mélangés') + sw('pCompact', 'Affichage compact', 'Listes plus serrées') + '</div></div>';
            document.body.appendChild(pp);
            var bind = function (id, key, num, label) { $(id).addEventListener('input', function () { prof[key] = num ? +this.value : this.value; if (id === 'pC1' || id === 'pC2') prof.c = -1; if (id === 'pW1' || id === 'pW2' || id === 'pWa') { prof.w = -1; prof.img = ''; } if (label) $(label).textContent = this.value + (label === 'pGbV' ? ' px' : ' %'); changed(); if (/^p(C|W)[12a]?$/.test(id)) drawProf(); }); };
            bind('pName', 'name'); bind('pBio', 'bio'); bind('pC1', 'c1'); bind('pC2', 'c2'); bind('pW1', 'wc1'); bind('pW2', 'wc2'); bind('pWa', 'wa', 1);
            bind('pDim', 'dim', 1, 'pDimV'); bind('pGb', 'gb', 1, 'pGbV'); bind('pGa', 'ga', 1, 'pGaV'); bind('pRad', 'rad', 1, 'pRadV');
            $('pAnim').addEventListener('change', function () { prof.anim = this.checked; changed(); });
            $('pRand').addEventListener('change', function () { prof.rand = this.checked; changed(); });
            $('pCompact').addEventListener('change', function () { prof.compact = this.checked; changed(); });
            $('pAvFile').addEventListener('change', function (e) { var f = e.target.files[0]; if (f) photo(f, 160, true, function (d) { prof.avImg = d; drawProf(); changed(); }); e.target.value = ''; });
            $('pWallFile').addEventListener('change', function (e) { var f = e.target.files[0]; if (f) photo(f, 1400, false, function (d) { prof.img = d; drawProf(); changed(); }); e.target.value = ''; });
            $('pGlassReset').addEventListener('click', function () { prof.gb = 34; prof.ga = 100; drawProf(); changed(); });
            $('pReset').addEventListener('click', function () { var k = ['name', 'bio', 'av', 'avImg', 'gb', 'ga', 'rand', 'compact'], keep = {}; k.forEach(function (x) { keep[x] = prof[x]; }); prof = Object.assign(defProf(), keep); drawProf(); changed(); });
            $('goBg').addEventListener('click', function () { go('bg'); }); $('goCol').addEventListener('click', function () { go('col'); }); $('goUi').addEventListener('click', function () { go('ui'); }); $('goLogo').addEventListener('click', function () { go('logo'); }); $('goLay').addEventListener('click', function () { go('lay'); }); $('goPlay').addEventListener('click', function () { go('play'); });
            $('stAcc').addEventListener('click', function () { if (auth && auth.currentUser) go('acc'); else { closeSettingsPage(); show(true); } });
            $('aLogin').addEventListener('click', function () { closeSettingsPage(); show(true); });
            $('goMsg').addEventListener('click', function () { show(true); });
            $('goTerms').addEventListener('click', function () { if (window.talcoShowTerms) window.talcoShowTerms(); });
            $('ppClose').addEventListener('click', function () { if (panel !== 'home') go('home'); else closeSettingsPage(); });
            $('pPl').addEventListener('click', function () { closeSettingsPage(); if (window.talcoTab) window.talcoTab('playlists'); });
            $('pMsg').addEventListener('click', function () { show(true); });
            $('pExport').addEventListener('click', exportData);
            $('pOut').addEventListener('click', function () { closeSettingsPage(); auth.signOut(); });
            $('pDel').addEventListener('click', deleteAll);
          })();
          $('acProf').addEventListener('click', function () { show(false); openSettingsPage('acc'); });
          window.talcoSettings = { open: openSettingsPage, close: closeSettingsPage };
          document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('#talcoWho')) { if (auth && auth.currentUser) openSettingsPage('acc'); else show(true); } });
          document.addEventListener('DOMContentLoaded', function () { applyProf(); });
          loadGuest();
          
if (auth) auth.onAuthStateChanged(function (u) {
            window.talcoAdmin = !!(u && u.email === ADMIN_EMAIL);
            window._talcoUser = u || null;
            if (window.talcoSetUser) window.talcoSetUser(window._talcoUser);
            $('acOut').hidden = !!u; $('acIn').hidden = !u; $('acCode').value = ''; $('acAdmin').hidden = true; $('acChat').hidden = !!window.talcoAdmin;
            if (u) { applyProf(); loadProfile(u); if (window.talcoAdmin) loadAdmin(); else loadThread(); }
            else { loadGuest(); }
          });
          $('acSend').addEventListener('click', function () {
            var tx = $('acMsg').value.trim(), u = auth && auth.currentUser; if (!u || !tx) return;
            db.collection('adminMessages').add({ uid: u.uid, from: (prof.name || 'Anonyme').slice(0, 30), text: tx.slice(0, 1000), ts: Date.now() })
              .then(function () { $('acMsg').value = ''; say('Message envoyé à l’administrateur ✓', true); loadThread(); }).catch(function () { say('Envoi impossible.'); });
          });
          $('acPl').addEventListener('click', function () { show(false); if (window.openPlaylists) window.openPlaylists(); });
          $('acOutBtn').addEventListener('click', function () { auth.signOut(); });
          $('acClose').addEventListener('click', function () { show(false); });
          $('acct').addEventListener('click', function (e) { if (e.target === $('acct')) show(false); });
          document.addEventListener('keydown', function (e) { if (e.key === 'Escape') show(false); });
          window.talcoAccount = { open: function () { show(true); if (auth && auth.currentUser) { if (window.talcoAdmin) loadAdmin(); else loadThread(); } } };

          // ── Installation (PWA) ──
          var deferred = null;
          var standalone = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone;
          var ios = /iphone|ipad|ipod/i.test(navigator.userAgent) && !window.MSStream;
          function showInstall(on) {
            var b = $('gearInstall');
            if (b) b.style.display = on ? '' : 'none';
          }
          window.talcoInstallApp = function () {
            if (deferred) { deferred.prompt(); deferred.userChoice.then(function () { deferred = null; showInstall(false); }); }
            else if (ios) { alert('Sur iPhone / iPad : touche le bouton Partager, puis « Sur l’écran d’accueil ».'); }
          };
          window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); deferred = e; showInstall(true); });
          window.addEventListener('appinstalled', function () { deferred = null; showInstall(false); });
          document.addEventListener('DOMContentLoaded', function () {
            var n = window.SITE_NAME || 'TalcoMusic';
            document.querySelectorAll('[data-site-name]').forEach(function (el) { el.textContent = n; });
            if (ios && !standalone) showInstall(true);
            if (window.top === window) {
              document.querySelectorAll('.gear-menu-item').forEach(function (el) {
                if ((el.getAttribute('onclick') || '').indexOf('openModule') !== -1) el.style.display = 'none';
              });
            }
          });

          // ── Notifications (toast) ──
          var tEl = null, tTimer = null;
          function toast(msg, label, fn, ms) {
            tEl = tEl || $('talcoToast'); if (!tEl) return;
            tEl.textContent = '';
            var sp = document.createElement('span'); sp.textContent = msg; tEl.appendChild(sp);
            if (label) {
              var b = document.createElement('button'); b.type = 'button'; b.textContent = label;
              b.addEventListener('click', function () { tEl.classList.remove('show'); if (fn) fn(); });
              tEl.appendChild(b);
            }
            tEl.classList.add('show'); clearTimeout(tTimer);
            if (ms) tTimer = setTimeout(function () { tEl.classList.remove('show'); }, ms);
          }
          var unlocked = function () { return !document.body.classList.contains('auth-locked'); };
          window.addEventListener('offline', function () { if (unlocked()) toast('Vous êtes hors ligne', null, null, 4000); });
          window.addEventListener('online', function () { if (unlocked()) toast('De retour en ligne', null, null, 2500); });

          // ── Service worker (+ mise à jour proposée à l'utilisateur) ──
          if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
            var hadController = !!navigator.serviceWorker.controller, reloading = false;
            navigator.serviceWorker.addEventListener('controllerchange', function () {
              if (!hadController || reloading) return; reloading = true; location.reload();
            });
            window.addEventListener('load', function () {
              navigator.serviceWorker.register('sw.js').then(function (reg) {
                var ask = function (w) { toast('Nouvelle version disponible', 'Actualiser', function () { w.postMessage({ type: 'SKIP_WAITING' }); }, 20000); };
                if (reg.waiting && navigator.serviceWorker.controller) ask(reg.waiting);
                reg.addEventListener('updatefound', function () {
                  var w = reg.installing; if (!w) return;
                  w.addEventListener('statechange', function () { if (w.state === 'installed' && navigator.serviceWorker.controller) ask(w); });
                });
                setInterval(function () { reg.update().catch(function () {}); }, 60 * 60 * 1000);
              }).catch(function () {});
            });
          }
        })();