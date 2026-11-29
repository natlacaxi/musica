            function resizeWave() {
                waveCanvas.width = window.innerWidth;
                waveCanvas.height = window.innerHeight;
            }
            function drawWaves() {
                waveCanvas.width = waveCanvas.offsetWidth;
                waveCanvas.height = waveCanvas.offsetHeight;
                const W = waveCanvas.width
                  , H = waveCanvas.height;
                wctx.clearRect(0, 0, W, H);
                waveT += 0.005;
                const ci = Math.floor(waveT * 0.18) % waveColors.length;
                const col = waveColors[ci]
                  , col2 = waveColors[(ci + 1) % waveColors.length];
                const mix = (waveT * 0.18) % 1;
                const r = col.r + (col2.r - col.r) * mix
                  , g = col.g + (col2.g - col.g) * mix
                  , b = col.b + (col2.b - col.b) * mix;
                // Bigger waves
                for (let i = 0; i < 5; i++) {
                    const amp = 140 + i * 40
                      , freq = 0.0025 + i * 0.0006
                      , phase = waveT + i * 0.85
                      , alpha = 0.16 - i * 0.025;
                    wctx.beginPath();
                    wctx.moveTo(0, H * 0.5);
                    for (let x = 0; x <= W; x += 3) {
                        const y = H * 0.5 + Math.sin(x * freq + phase) * amp + Math.sin(x * freq * 1.6 + phase * 0.75) * amp * 0.45;
                        wctx.lineTo(x, y);
                    }
                    wctx.lineTo(W, H);
                    wctx.lineTo(0, H);
                    wctx.closePath();
                    wctx.fillStyle = `rgba(${Math.round(r)},${Math.round(g)},${Math.round(b)},${alpha})`;
                    wctx.fill();
                }
                requestAnimationFrame(drawWaves);
            }