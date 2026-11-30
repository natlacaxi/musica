            // ══ CONTACT ══
            function openContact() {
                openOverlay('overlayContact');
            }

            // ══ DOWNLOAD ══
            function doDownload(idx) {
                const t = TRACKS[idx];
                const a = document.createElement('a');
                a.href = t.url;
                a.download = `${t.title} - ${t.artist}.mp3`;
                a.target = '_blank';
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                showToast('⬇️ Téléchargement : ' + t.title);
            }
            function downloadCurrentTrack() {
                doDownload(cur);
            }
            function exportLibrary() {
                const json = JSON.stringify({
                    tracks: TRACKS
                }, null, 2);
                const a = document.createElement('a');
                a.href = 'data:application/json;charset=utf-8,' + encodeURIComponent(json);
                a.download = 'cosmic-library-' + new Date().toISOString().slice(0, 10) + '.json';
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                showToast('📤 Bibliothèque exportée !');
            }