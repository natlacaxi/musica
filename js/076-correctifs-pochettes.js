// Pochettes : Deezer d'abord (rapide, sans clé), iTunes en secours. Remplace metaFetch (la dernière définition gagne).
async function metaFetch(i) {
    const t = TRACKS[i]; if (!metaNeeds(t)) return 'ok';
    const a0 = t.artist.split(/,\s*/)[0], name = t.title; let art = '', ys = [];
    try {
        const d = await jsonp('https://api.deezer.com/search?limit=10&q=' + encodeURIComponent('artist:"' + a0 + '" track:"' + name + '"'), 6000);
        const hit = ((d && d.data) || []).filter(x => x.album && normS(x.title).includes(normS(name)) && normS(x.artist && x.artist.name).includes(normS(a0).slice(0, 5)));
        art = hit.map(x => x.album.cover_xl || x.album.cover_big).find(coverOK) || '';
    } catch (e) {}
    if (!art) {
        try {
            const r = await fetch('https://itunes.apple.com/search?media=music&entity=song&limit=8&country=fr&term=' + encodeURIComponent(name + ' ' + a0));
            if (!r.ok) return 'limit';
            const d = await r.json();
            const hit = (d.results || []).filter(x => normS(x.trackName).includes(normS(name)) && normS(x.artistName).includes(normS(a0).slice(0, 5)));
            ys = hit.map(x => new Date(x.releaseDate).getFullYear()).filter(y => y > 1900);
            art = hit.map(x => String(x.artworkUrl100 || '').replace('100x100bb', '400x400bb')).find(coverOK) || '';
        } catch (e) { return 'err'; }
    }
    meta[metaKey(t)] = { y: ys.length ? Math.min(...ys) : 0, c: art || '' };
    try { localStorage.setItem(META_KEY, JSON.stringify(meta)); } catch (e) {}
    const had = t.year; applyMeta(t);
    if (t.cover) { const im = new Image(); im.src = t.cover; }
    if (t.year && !had) document.querySelectorAll('#card' + i + ' .tr-d').forEach(el => el.textContent = String(t.year));
    if (t.cover) refreshCoverDom(i);
    return 'ok';
}
