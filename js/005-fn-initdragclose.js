            // ══ DRAG TO CLOSE SHEETS ══
            function initDragClose(handleId, overlayId, sheetEl) {
                const handle = document.getElementById(handleId);
                const overlay = document.getElementById(overlayId);
                if (!handle || !sheetEl)
                    return;
                let startY = 0
                  , curY = 0
                  , dragging = false;
                function onStart(e) {
                    dragging = true;
                    startY = e.touches ? e.touches[0].clientY : e.clientY;
                    curY = 0;
                    sheetEl.style.transition = 'none';
                }
                function onMove(e) {
                    if (!dragging)
                        return;
                    curY = (e.touches ? e.touches[0].clientY : e.clientY) - startY;
                    if (curY < 0)
                        curY = 0;
                    sheetEl.style.transform = `translateY(${curY}px)`;
                    sheetEl.style.opacity = 1 - curY / 400;
                }
                function onEnd() {
                    if (!dragging)
                        return;
                    dragging = false;
                    sheetEl.style.transition = '';
                    sheetEl.style.transform = '';
                    sheetEl.style.opacity = '';
                    if (curY > 90) {
                        overlay.classList.remove('active');
                    }
                }
                handle.addEventListener('touchstart', onStart, {
                    passive: true
                });
                handle.addEventListener('touchmove', onMove, {
                    passive: true
                });
                handle.addEventListener('touchend', onEnd);
                handle.addEventListener('mousedown', onStart);
                window.addEventListener('mousemove', onMove);
                window.addEventListener('mouseup', onEnd);
            }