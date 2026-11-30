// Pochettes : Deezer d'abord (rapide, sans clé), iTunes en secours ; l'image est vérifiée avant d'être utilisée,
// sinon l'emoji reste. Remplace metaFetch (la dernière définition gagne).
const imgOK = u => new Promise(res => { const im = new Image(), tm = setTimeout(() => res(false), 7000);
    im.onload = () => { clearTimeout(tm); res(im.naturalWidth > 50); }; im.onerror = () => { clearTimeout(tm); res(false); }; im.src = u; });
async function metaFetch(i) {
    const t = TRACKS[i]; if (!metaNeeds(t)) return 'ok';
    const a0 = t.artist.split(/,\s*/)[0], name = t.title; let art = '', ys = [];
    try {
        const d = await jsonp('https://api.deezer.com/search?limit=10&q=' + encodeURIComponent('artist:"' + a0 + '" track:"' + name + '"'), 6000);
        const hit = ((d && d.data) || []).filter(x => x.album && normS(x.title).includes(normS(name)) && normS(x.artist && x.artist.name).includes(normS(a0).slice(0, 5)));
        const urls = [...new Set(hit.flatMap(x => [x.album.cover_xl, x.album.cover_big, x.album.cover_medium]).filter(coverOK))].slice(0, 3);
        for (const u of urls) if (await imgOK(u)) { art = u; window.__metaFast = true; break; }
    } catch (e) {}
    if (!art) {
        window.__metaFast = false;
        try {
            const r = await fetch('https://itunes.apple.com/search?media=music&entity=song&limit=8&country=fr&term=' + encodeURIComponent(name + ' ' + a0));
            if (!r.ok) return 'limit';
            const d = await r.json();
            const hit = (d.results || []).filter(x => normS(x.trackName).includes(normS(name)) && normS(x.artistName).includes(normS(a0).slice(0, 5)));
            ys = hit.map(x => new Date(x.releaseDate).getFullYear()).filter(y => y > 1900);
            const u = hit.map(x => String(x.artworkUrl100 || '').replace('100x100bb', '400x400bb')).find(coverOK);
            if (u && await imgOK(u)) art = u;
        } catch (e) { return 'err'; }
    }
    meta[metaKey(t)] = { y: ys.length ? Math.min(...ys) : 0, c: art || '' };
    try { localStorage.setItem(META_KEY, JSON.stringify(meta)); } catch (e) {}
    const had = t.year; applyMeta(t);
    if (t.year && !had) document.querySelectorAll('#card' + i + ' .tr-d').forEach(el => el.textContent = String(t.year));
    if (t.cover) refreshCoverDom(i);
    return 'ok';
}
// Pas de menu Android (appui long), de sélection de texte ni de glisser d'images
(function () {
    const inField = e => { const n = e.target && (e.target.nodeType === 3 ? e.target.parentElement : e.target); return !!(n && n.closest && n.closest('input,textarea,[contenteditable]')); };
    addEventListener('contextmenu', e => { if (!inField(e)) e.preventDefault(); }, true);
    addEventListener('selectstart', e => { if (!inField(e)) e.preventDefault(); }, true);
    addEventListener('dragstart', e => { if (e.target && e.target.tagName === 'IMG') e.preventDefault(); }, true);
})();

// Logo de l'application : Auto (blanc en mode sombre, noir en mode clair), Noir, Blanc ou Officiel
(function () {
    const KEY = 'talcoLogo_v1', mq = matchMedia('(prefers-color-scheme: dark)');
    const get = () => { try { return localStorage.getItem(KEY) || 'auto'; } catch (e) { return 'auto'; } };
    const dir = m => 'icons/' + (m === 'auto' ? (mq.matches ? 'blanc' : 'noir') : m) + '/';
    function apply() {
        const d = dir(get());
        document.querySelectorAll('link[rel~="icon"],link[rel="apple-touch-icon"]').forEach(l => {
            const f = (l.getAttribute('href') || '').split('?')[0].split('/').pop(); if (f) l.setAttribute('href', d + f);
        });
        document.querySelectorAll('.logo-spin img').forEach(im => { im.src = d + 'icon-192.png'; });
        document.querySelectorAll('#pLogos .pf-tile').forEach(b => b.classList.toggle('on', b.dataset.v === get()));
    }
    function build() {
        const box = document.getElementById('pLogos'); if (!box || box.firstChild) return;
        [['auto', 'Auto', 'linear-gradient(135deg,#0b0b0c 50%,#f7f7f9 50%)'], ['noir', 'Noir', 'url(icons/noir/icon-192.png)'], ['blanc', 'Blanc', 'url(icons/blanc/icon-192.png)'], ['officiel', 'Officiel', 'url(icons/officiel/icon-192.png)']].forEach(([v, n, bg]) => {
            const b = document.createElement('button'); b.type = 'button'; b.className = 'pf-tile'; b.dataset.v = v; b.style.setProperty('--tb', bg.startsWith('url(') ? 'url("' + new URL(bg.slice(4, -1), location.href).href + '")' : bg);
            b.innerHTML = '<span>' + n + '</span>';
            b.addEventListener('click', () => { try { localStorage.setItem(KEY, v); } catch (e) {} apply(); });
            box.appendChild(b);
        });
    }
    build(); apply();
    (mq.addEventListener ? mq.addEventListener('change', apply) : mq.addListener(apply));
})();

// iPhone : pas de zoom au pincement
['gesturestart', 'gesturechange', 'gestureend'].forEach(ev => document.addEventListener(ev, e => e.preventDefault(), { passive: false }));

// Disposition sur ordinateur : bibliothèque à gauche (défaut) ou à droite
(function () {
    const KEY = 'talcoSb_v1';
    const get = () => { try { return localStorage.getItem(KEY) || 'left'; } catch (e) { return 'left'; } };
    function apply() {
        document.documentElement.dataset.sb = get();
        document.querySelectorAll('#pLays .pf-tile').forEach(b => b.classList.toggle('on', b.dataset.v === get()));
    }
    const box = document.getElementById('pLays');
    if (box && !box.firstChild) [['left', 'Gauche', 'linear-gradient(90deg,#8b5cf6 38%,#26212e 38%)'], ['right', 'Droite', 'linear-gradient(90deg,#26212e 62%,#8b5cf6 62%)']].forEach(([v, n, bg]) => {
        const b = document.createElement('button'); b.type = 'button'; b.className = 'pf-tile'; b.dataset.v = v; b.style.setProperty('--tb', bg);
        b.innerHTML = '<span>' + n + '</span>'; b.addEventListener('click', () => { try { localStorage.setItem(KEY, v); } catch (e) {} apply(); }); box.appendChild(b);
    });
    apply();
})();
