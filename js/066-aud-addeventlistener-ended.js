            aud.addEventListener('ended', () => {
                if (repeat) {
                    aud.currentTime = 0;
                    aud.play();
                } else
                    nextTrack();
            }
            );
            aud.addEventListener('loadedmetadata', () => {
                document.getElementById('tTot').textContent = fmt(aud.duration);
                document.getElementById('npTot').textContent = fmt(aud.duration);
                document.getElementById('mpTotTime').textContent = fmt(aud.duration);
            }
            );

            bindSeekBar(document.getElementById('progTrack'));
            bindSeekBar(document.getElementById('mpProg'));
            bindSeekBar(document.getElementById('npProgTrack'));

            // ── Rétrécissement pochette + barre de progression au scroll des paroles ──
            const npShrinkRange = 90; // px de scroll pour atteindre le rétrécissement max

            document.getElementById('volHero').addEventListener('input', e => syncVol(e.target.value));
            document.getElementById('volMp').addEventListener('input', e => syncVol(e.target.value));
