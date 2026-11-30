            function prevTrack() {
                if (aud.currentTime > 3) {
                    aud.currentTime = 0;
                    return;
                }
                const pos = Q().indexOf(cur);
                keepQueue = true; playTrack(Q()[(pos - 1 + Q().length) % Q().length]);
            }

            function bindSeekBar(el) {
    if (!el) return;
    const fills = { progTrack: 'progFill', mpProg: 'mpProgFill', npProgTrack: 'npProgFill' };
    const times = { progTrack: 'tCur', mpProg: 'mpCurTime', npProgTrack: 'npCur' };
    const fill = document.getElementById(fills[el.id]), tx = document.getElementById(times[el.id]);
    let pid = null, ratio = 0, last = 0;
    el.style.touchAction = 'none';
    const calc = x => { const r = el.getBoundingClientRect(); return Math.max(0, Math.min(1, (x - r.left) / (r.width || 1))); };
    const paint = r => {
        if (fill) { fill.style.transition = 'none'; fill.style.width = (r * 100) + '%'; }
        if (tx && aud.duration && typeof fmt === 'function') tx.textContent = fmt(r * aud.duration);
    };
    const commit = r => { if (aud.duration) aud.currentTime = r * aud.duration; };
    el.addEventListener('pointerdown', e => {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        pid = e.pointerId; try { el.setPointerCapture(pid); } catch (_) {}
        window.talcoSeeking = true; ratio = calc(e.clientX); paint(ratio); commit(ratio);
    });
    el.addEventListener('pointermove', e => {
        if (e.pointerId !== pid) return;
        ratio = calc(e.clientX); paint(ratio);
        const n = performance.now(); if (n - last > 140) { last = n; commit(ratio); }
    });
    const end = e => {
        if (e.pointerId !== pid) return; pid = null; commit(ratio);
        window.talcoSeeking = false; if (fill) fill.style.transition = '';
    };
    el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
}