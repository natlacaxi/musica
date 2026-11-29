            // ══ TOAST ══
            let toastTimer = null;
            updateClock();
            setInterval(updateClock, 10000);

            // ══ DISCO ══
            let discoMode = false
              , discoInterval = null
              , discoRingInterval = null;
            const confettiColors = ['#a78bfa', '#f472b6', '#38bdf8', '#fb923c', '#34d399', '#fbbf24', '#f87171'];
            const discoShakeStyle = document.createElement('style');
            discoShakeStyle.textContent = '@keyframes discoShake{from{transform:translate(0,0) rotate(0deg);}to{transform:translate(2px,-1px) rotate(0.3deg);}}';
            document.head.appendChild(discoShakeStyle);
            // ══ INIT ══
            buildSidebar();
            buildGrid(filtered);
            renderHeroSuggestions();
            (function initSortBtnState() {
                const tb = document.getElementById('sortTitleBtn');
                if (tb) {
                    tb.style.color = 'var(--muted)';
                    tb.textContent = 'A→Z titre';
                }
            }
            )();