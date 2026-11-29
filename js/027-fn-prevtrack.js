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
                let dragging = false;

                const ratioFromEvent = (clientX) => {
                    const r = el.getBoundingClientRect();
                    const ratio = (clientX - r.left) / r.width;
                    return Math.max(0, Math.min(1, ratio));
                };

                const applyRatio = (ratio) => {
                    if (aud.duration) {
                        aud.currentTime = ratio * aud.duration;
                    }
                };

                const onMove = (e) => {
                    if (!dragging) return;
                    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
                    applyRatio(ratioFromEvent(clientX));
                };

                const onEnd = () => {
                    if (!dragging) return;
                    dragging = false;
                    document.removeEventListener('mousemove', onMove);
                    document.removeEventListener('mouseup', onEnd);
                    document.removeEventListener('touchmove', onMove);
                    document.removeEventListener('touchend', onEnd);
                };

                const onStart = (e) => {
                    dragging = true;
                    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
                    applyRatio(ratioFromEvent(clientX));
                    document.addEventListener('mousemove', onMove);
                    document.addEventListener('mouseup', onEnd);
                    document.addEventListener('touchmove', onMove, { passive: true });
                    document.addEventListener('touchend', onEnd);
                };

                el.addEventListener('mousedown', onStart);
                el.addEventListener('touchstart', onStart, { passive: true });
            }
