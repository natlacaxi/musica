            // ══ WAVE CANVAS ══
            const waveCanvas = document.getElementById('waveCanvas');
            const wctx = waveCanvas.getContext('2d');
            let waveT = 0;
            resizeWave();
            window.addEventListener('resize', resizeWave);
            const waveColors = [{
                r: 194,
                g: 84,
                b: 252
            }, {
                r: 244,
                g: 114,
                b: 182
            }, {
                r: 251,
                g: 146,
                b: 60
            }, {
                r: 248,
                g: 113,
                b: 113
            }, {
                r: 251,
                g: 191,
                b: 36
            }, {
                r: 167,
                g: 139,
                b: 250
            }];