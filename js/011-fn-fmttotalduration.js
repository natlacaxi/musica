            function fmtTotalDuration(totalSec, count) {
                const h = Math.floor(totalSec / 3600);
                const m = Math.round((totalSec % 3600) / 60);
                return `Durée totale : ${h} h ${m.toString().padStart(2,'0')} min (${count} titres)`;
            }
            // Calcule une seule fois la durée totale de la bibliothèque, puis
            // notifie tous les éléments abonnés (sidebar, liste "Toutes les
            // musiques", etc.) au lieu de relancer le calcul à chaque ouverture.
            function computeTotalLibraryDuration(elId) {
                if (elId) totalDurationSubscribers.push(elId);
                if (totalDurationComputed) {
                    const el = elId && document.getElementById(elId);
                    if (el) el.textContent = fmtTotalDuration(totalDurationSeconds, TRACKS.length);
                    return;
                }
                totalDurationComputed = true;
                if (!TRACKS.length) return;
                let done = 0;
                const updateAll = (text) => {
                    totalDurationSubscribers.forEach(id => {
                        const el = document.getElementById(id);
                        if (el) el.textContent = text;
                    });
                };
                TRACKS.forEach(t => {
                    const a = new Audio();
                    a.preload = 'metadata';
                    const finish = (sec) => {
                        totalDurationSeconds += (isFinite(sec) && sec > 0) ? sec : 0;
                        done++;
                        updateAll(`Durée totale : calcul en cours… (${done}/${TRACKS.length})`);
                        if (done === TRACKS.length) {
                            updateAll(fmtTotalDuration(totalDurationSeconds, TRACKS.length));
                        }
                    };
                    a.addEventListener('loadedmetadata', () => finish(a.duration));
                    a.addEventListener('error', () => finish(0));
                    a.src = t.url;
                });
            }
