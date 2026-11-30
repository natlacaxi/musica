            function playTrack(idx) {
                try { window.talcoMetaNow && window.talcoMetaNow(idx); } catch (e) {}
                if (!keepQueue) queueList = null;
                keepQueue = false;
                cur = idx;
                document.getElementById('heroSuggest').style.display = 'none';
                document.getElementById('heroSuggest').innerHTML = '';
                document.getElementById('heroTitle').style.display = '';
                aud.pause();
                aud.currentTime = 0;
                aud.src = TRACKS[idx].url;
                aud.load();
                aud.volume = parseFloat(document.getElementById('volHero').value);
                aud.preload = 'auto'; playing = true; try { updateUI(); } catch (e) {} aud.play().then( () => {
                    playing = true;
                    updateUI();
                    cosmicSchedulePreloadNext();
                }
                ).catch( () => {
                    playing = true;
                    updateUI();
                    cosmicSchedulePreloadNext();
                }
                );
            }