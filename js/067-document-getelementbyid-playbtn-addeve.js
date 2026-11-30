            document.getElementById('playBtn').addEventListener('click', togglePlay);
            document.getElementById('prevBtn').addEventListener('click', prevTrack);
            document.getElementById('nextBtn').addEventListener('click', nextTrack);
            document.getElementById('shuffleBtn').addEventListener('click', () => {
                shuffle = !shuffle;
                updateIcons();
                try { buildSidebar(); updateUI(); } catch (e) {}
            }
            );
            document.getElementById('repeatBtn').addEventListener('click', () => {
                repeat = !repeat;
                updateIcons();
            }
            );
            document.getElementById('npShuffleBtn').addEventListener('click', () => {
                shuffle = !shuffle;
                updateIcons();
                try { buildSidebar(); updateUI(); } catch (e) {}
            }
            );
            document.getElementById('npRepeatBtn').addEventListener('click', () => {
                repeat = !repeat;
                updateIcons();
            }
            );
