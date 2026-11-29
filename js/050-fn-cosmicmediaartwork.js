            function cosmicMediaArtwork(t) {
                const key = (t.g && t.g[0]) + '|' + (t.g && t.g[1]) + '|' + t.emoji;
                if (cosmicMediaArtCache[key]) return cosmicMediaArtCache[key];
                try {
                    const c = document.createElement('canvas');
                    c.width = c.height = 512;
                    const x = c.getContext('2d');
                    const g = x.createLinearGradient(0, 0, 512, 512);
                    g.addColorStop(0, (t.g && t.g[0]) || '#374151');
                    g.addColorStop(1, (t.g && t.g[1]) || '#6b7280');
                    x.fillStyle = g;
                    x.fillRect(0, 0, 512, 512);
                    x.font = '240px serif';
                    x.textAlign = 'center';
                    x.textBaseline = 'middle';
                    x.fillText(t.emoji || '🎵', 256, 280);
                    return (cosmicMediaArtCache[key] = c.toDataURL('image/png'));
                } catch (e) {
                    return null;
                }
            }
            function cosmicMediaPosition(force) {
                if (!('mediaSession' in navigator) || !navigator.mediaSession.setPositionState) return;
                const d = aud.duration;
                if (!isFinite(d) || d <= 0) return;
                const now = Date.now();
                if (!force && now - cosmicMediaLastPos < 1000) return;
                cosmicMediaLastPos = now;
                try {
                    navigator.mediaSession.setPositionState({
                        duration: d,
                        playbackRate: aud.playbackRate || 1,
                        position: Math.min(Math.max(aud.currentTime || 0, 0), d)
                    });
                } catch (e) {}
            }