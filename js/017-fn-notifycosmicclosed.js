            // Quand on quitte Cosmic (fermeture du pane, changement de module,
            // retour à l'accueil...), l'iframe est détachée/déchargée : on prévient
            // TalcoITN de remettre son titre + favicon d'origine, sinon ils restent
            // affichés indéfiniment dans l'onglet du navigateur.
            function notifyCosmicClosed() {
                try {
                    window.parent.postMessage({ type: 'talco-now-playing-stop' }, '*');
                } catch (e) {}
            }
            function cosmicArtStyle(el, t) {
                if (t.cover) { el.style.position = 'relative'; el.classList.remove('cosmic-art-bg'); el.style.background = coverCSS(t); el.textContent = ''; return; }
                const art = (window.top && window.top.TALCO_COSMIC_ART) || null;
                el.style.position = 'relative';
                if (art) {
                    el.style.background = gradStr(t);
                    el.classList.add('cosmic-art-bg');
                    // L'emoji reste visible : petit badge en incrustation, au lieu
                    // de disparaître derrière l'image de fond.
                    el.innerHTML = `<span style="position:absolute;right:6px;bottom:6px;background:rgba(0,0,0,.5);border-radius:50%;width:34%;height:34%;min-width:18px;min-height:18px;display:flex;align-items:center;justify-content:center;font-size:min(2.2em,60%);line-height:1;">${t.emoji}</span>`;
                } else {
                    el.style.background = gradStr(t);
                    el.textContent = t.emoji;
                }
            }
            // ══ MARQUEE — les 3 titres (hero / mini-lecteur / plein écran)
            // défilent en boucle dès qu'ils débordent, sans être ni tronqués
            // ni centrés. Deux copies du texte, translation continue -50%. ══
            function cosmicMqEscape(s) {
                return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
            }