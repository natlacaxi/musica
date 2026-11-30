            drawWaves();

            // Init after DOM
            setTimeout( () => {
                initDragClose('plHandle', 'overlayPlaylists', document.querySelector('#overlayPlaylists .sheet'));
                initDragClose('atHandle', 'overlayAllTracks', document.querySelector('#overlayAllTracks .sheet'));
            }
            , 100);

            // ══ TRACKS DATA ══
            
            // Paroles synchronisées : clé = titre exact du morceau (voir TRACKS ci-dessous).
            // t = temps en secondes où la ligne doit s'afficher/se surligner.
            // ⚠️ Exemple ABCDEFU rempli avec un texte générique à remplacer par les vraies
            // paroles + les vrais timestamps (droit d'auteur : je ne peux pas les fournir).
            const LYRICS_DB = {
                "ABCDEFU": [
                    { t: 0,  text: "[Intro]" },
                    { t: 8,  text: "Ligne du premier couplet, à remplacer" },
                    { t: 14, text: "Deuxième ligne du couplet, à remplacer" },
                    { t: 20, text: "Troisième ligne du couplet, à remplacer" },
                    { t: 26, text: "Quatrième ligne du couplet, à remplacer" },
                    { t: 32, text: "A-B-C-D-E, F-U", chorus: true },
                    { t: 36, text: "Ligne du refrain à compléter", chorus: true },
                    { t: 42, text: "Ligne du refrain à compléter", chorus: true },
                    { t: 48, text: "Ligne du refrain à compléter", chorus: true },
                    { t: 54, text: "Nah, nah, nah, nah, nah, nah, nah, nah" },
                ]
            };