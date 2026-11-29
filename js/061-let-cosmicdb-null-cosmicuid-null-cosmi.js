            // ══ PLAYLISTS PERSONNELLES (Firebase) ══
            // Connexion SSO (même compte que le reste du site) pour pouvoir
            // enregistrer les playlists de la personne dans Firestore.
            let cosmicDb = null, cosmicUid = null, cosmicAuthReady = false;
            let userPlaylists = []; // playlists perso chargées depuis Firestore
            let plSelectMode = false, plSelection = new Set(), plSelectName = '', plSelectShared = false;

            // Playlists perso : liées au compte par code (fenêtre « Mon compte »).
            window.talcoSetUser = function (u) {
                cosmicUid = u ? u.uid : null; cosmicAuthReady = !!u; cosmicDb = u ? firebase.firestore() : null; userPlaylists = [];
                if (u) loadUserPlaylists();
                else if (document.getElementById('playlistGrid').style.display !== 'none') buildPlaylistGrid();
            };
            if (window._talcoUser) window.talcoSetUser(window._talcoUser);

            // ══ PLAYER STATE ══
            const aud = document.getElementById('aud');
            let cur = 0
              , playing = false
              , shuffle = false
              , repeat = false;
            let currentSort = 'random';
            let filtered = defaultOrder();

            // ══ SIDEBAR TOGGLE ══
            let sidebarOpen = true;