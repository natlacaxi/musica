            function spawnConfetti() {
                if (!discoMode)
                    return;
                for (let i = 0; i < 10; i++) {
                    const p = document.createElement('div');
                    p.className = 'confetti-particle';
                    const size = 5 + Math.random() * 12;
                    p.style.cssText = `width:${size}px;height:${size}px;left:${Math.random() * 100}vw;top:-20px;background:${confettiColors[Math.floor(Math.random() * confettiColors.length)]};animation-duration:${1 + Math.random() * 2}s;animation-delay:${Math.random() * 0.2}s;transform:rotate(${Math.random() * 360}deg);border-radius:${Math.random() > 0.5 ? '50%' : '3px'};`;
                    document.body.appendChild(p);
                    p.addEventListener('animationend', () => p.remove());
                }
            }
            function spawnDiscoRing(x, y, color) {
                const r = document.createElement('div');
                r.className = 'disco-ring';
                r.style.cssText = `left:${x - 50}px;top:${y - 50}px;width:100px;height:100px;border-color:${color};box-shadow:0 0 20px ${color};`;
                document.body.appendChild(r);
                r.addEventListener('animationend', () => r.remove());
            }
            function spawnLasers() {
                document.querySelectorAll('.laser-beam').forEach(e => e.remove());
                const cols = ['#f472b6', '#38bdf8', '#a78bfa', '#fb923c', '#34d399', '#fbbf24', '#f87171', '#22d3ee', '#4ade80', '#e879f9'];
                for (let i = 0; i < 10; i++) {
                    const el = document.createElement('div');
                    el.className = 'laser-beam';
                    el.style.cssText = `left:${i * 10}vw;background:${cols[i % cols.length]};animation-delay:${i * 0.12}s;animation-duration:${0.5 + Math.random() * 0.5}s;box-shadow:0 0 8px 3px ${cols[i % cols.length]};transform:rotate(${(Math.random() - 0.5) * 35}deg);width:${1 + Math.random() * 3}px;`;
                    document.body.appendChild(el);
                }
                setInterval( () => {
                    if (!discoMode)
                        return;
                    document.querySelectorAll('.laser-beam').forEach( (el) => {
                        el.style.left = Math.random() * 95 + 'vw';
                        el.style.transform = `rotate(${(Math.random() - 0.5) * 45}deg)`;
                    }
                    );
                }
                , 400);
            }
