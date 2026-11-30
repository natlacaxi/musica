                        // ══════════ LIQUID GLASS (méthode de la démo : carte de déplacement + reflet de bord) ══════════
            // Chrome/Edge : vraie réfraction via backdrop-filter:url(#filtre SVG). Safari/Firefox : verre « lite » (flou + reflet de bord).
            const LG = (function () {
                const ua = navigator.userAgent, probe = document.createElement('div');
                probe.style.backdropFilter = 'url(#t)';
                const isChromium = !!window.chrome || !!(navigator.userAgentData && navigator.userAgentData.brands.some(b => /Chrom/.test(b.brand)));
                const native = isChromium && !/Firefox|FxiOS|iPhone|iPad|iPod/.test(ua) && /url/.test(probe.style.backdropFilter || '');
                document.documentElement.classList.add(native ? 'lg-native' : 'lg-lite');
                const NS = 'http://www.w3.org/2000/svg';
                const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('aria-hidden', 'true'); svg.style.cssText = 'position:absolute;width:0;height:0;pointer-events:none';
                const defs = document.createElementNS(NS, 'defs'); svg.appendChild(defs); document.body.appendChild(svg);
                const squircle = x => Math.pow(1 - Math.pow(1 - x, 4), 1 / 4);
                function profile(thick, bezel, n) {
                    const eta = 1 / n, out = [], N = 96;
                    for (let i = 0; i < N; i++) {
                        const x = i / N, y = squircle(x), dx = x < 1 ? 1e-4 : -1e-4, y2 = squircle(Math.max(0, Math.min(1, x + dx)));
                        const d = (y2 - y) / dx, mag = Math.sqrt(d * d + 1), nx = -d / mag, ny = -1 / mag, k = 1 - eta * eta * (1 - ny * ny);
                        if (k < 0) { out.push(0); continue; }
                        const ks = Math.sqrt(k), rx = -(eta * ny + ks) * nx, ry = eta - (eta * ny + ks) * ny;
                        out.push(rx * ((y * bezel + thick) / ry));
                    }
                    return out;
                }
                const toURL = img => { const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; c.getContext('2d').putImageData(img, 0, 0); return c.toDataURL(); };
                const cache = new Map();
                function maps(w, h, r, bezel, thick, n, needDisp) {
                    const key = [w, h, r, bezel, thick, n].join('|'); let m = cache.get(key);
                    if (!m) { m = {}; cache.set(key, m); if (cache.size > 40) cache.delete(cache.keys().next().value); }
                    const wr = w - r * 2, hr = h - r * 2;
                    const geo = (x1, y1) => { const l = x1 < r, rt = x1 >= w - r, tp = y1 < r, bt = y1 >= h - r; const x = l ? x1 - r : rt ? x1 - r - wr : 0, y = tp ? y1 - r : bt ? y1 - r - hr : 0; return [x, y, Math.sqrt(x * x + y * y)]; };
                    if (needDisp && !m.disp) {
                        const pre = profile(thick, bezel, n), maxD = Math.max(1, ...pre.map(Math.abs)), img = new ImageData(w, h), d = img.data;
                        for (let i = 0; i < d.length; i += 4) { d[i] = 128; d[i + 1] = 128; d[i + 3] = 255; }
                        for (let y1 = 0; y1 < h; y1++) for (let x1 = 0; x1 < w; x1++) {
                            const [x, y, dist] = geo(x1, y1); if (dist > r + 1 || dist < Math.max(0, r - bezel)) continue;
                            const op = dist < r ? 1 : 1 - (dist - r), ratio = Math.max(0, Math.min(1, (r - dist) / bezel));
                            const v = pre[Math.max(0, Math.min(pre.length - 1, Math.floor(ratio * pre.length)))] || 0, cos = dist > 0 ? x / dist : 0, sin = dist > 0 ? y / dist : 0, idx = (y1 * w + x1) * 4;
                            d[idx] = Math.max(0, Math.min(255, 128 + (-cos * v / maxD) * 127 * op)); d[idx + 1] = Math.max(0, Math.min(255, 128 + (-sin * v / maxD) * 127 * op));
                        }
                        m.disp = toURL(img); m.max = maxD;
                    }
                    if (!m.spec) {
                        const img = new ImageData(w, h), d = img.data, ang = Math.PI / 3, sv = [Math.cos(ang), Math.sin(ang)], th = 1.5;
                        for (let y1 = 0; y1 < h; y1++) for (let x1 = 0; x1 < w; x1++) {
                            const [x, y, dist] = geo(x1, y1); if (dist > r + 1 || dist < Math.max(0, r - th)) continue;
                            const op = dist < r ? 1 : 1 - (dist - r), cos = dist > 0 ? x / dist : 0, sin = dist > 0 ? -y / dist : 0;
                            const dot = Math.abs(cos * sv[0] + sin * sv[1]), edge = Math.max(0, Math.min(1, (r - dist) / th)), sharp = Math.sqrt(1 - (1 - edge) * (1 - edge)), co = dot * sharp;
                            const c = Math.min(255, 255 * co), idx = (y1 * w + x1) * 4; d[idx] = d[idx + 1] = d[idx + 2] = c; d[idx + 3] = Math.min(255, c * co * op);
                        }
                        m.spec = toURL(img);
                    }
                    return m;
                }
                const css = n => parseFloat(getComputedStyle(document.documentElement).getPropertyValue(n));
                const blurStd = () => Math.max(.2, (css('--gb') || 30) / 9);
                const specAmt = () => Math.max(.25, Math.min(1.2, .3 + (css('--ga') || 1) * .35));
                function filter(id, w, h, r, o) {
                    const m = maps(w, h, r, o.bezel, o.thick, o.n, native);
                    if (!native) return m;
                    let f = document.getElementById(id);
                    if (!f) { f = document.createElementNS(NS, 'filter'); f.id = id; f.setAttribute('x', '-50%'); f.setAttribute('y', '-50%'); f.setAttribute('width', '200%'); f.setAttribute('height', '200%'); f.setAttribute('color-interpolation-filters', 'sRGB'); defs.appendChild(f); }
                    f.innerHTML = '<feGaussianBlur in="SourceGraphic" stdDeviation="' + (o.fixedBlur != null ? o.fixedBlur : blurStd()) + '" result="b"/><feImage href="' + m.disp + '" x="0" y="0" width="' + w + '" height="' + h + '" result="dm" preserveAspectRatio="none"/>'
                        + '<feDisplacementMap in="b" in2="dm" scale="' + (m.max * o.scale) + '" xChannelSelector="R" yChannelSelector="G" result="d"/><feColorMatrix in="d" type="saturate" values="' + o.sat + '" result="ds"/>'
                        + '<feImage href="' + m.spec + '" x="0" y="0" width="' + w + '" height="' + h + '" result="sp" preserveAspectRatio="none"/><feComponentTransfer in="sp" result="sf"><feFuncA type="linear" slope="' + (o.spec * specAmt()) + '"/></feComponentTransfer><feBlend in="sf" in2="ds" mode="screen"/>';
                    return m;
                }
                const items = new Map(); let timer = null;
                function build(el) {
                    const it = items.get(el), w = Math.round(el.offsetWidth), h = Math.round(el.offsetHeight); if (!w || !h) return;
                    const r = Math.max(1, Math.min(it.o.radius || h / 2, w / 2, h / 2)), m = filter(it.id, w, h, r, it.o);
                    if (native) { el.style.setProperty('backdrop-filter', 'url(#' + it.id + ')', 'important'); el.style.setProperty('-webkit-backdrop-filter', 'url(#' + it.id + ')', 'important'); }
                    else el.style.setProperty('--lg-spec', 'url(' + m.spec + ')');
                }
                function bar(el, o) {
                    if (!el || items.has(el)) return;
                    o = Object.assign({ bezel: 16, thick: 70, n: 1.45, scale: .8, sat: 1.5, spec: .7 }, o);
                    items.set(el, { id: 'lg-' + (el.id || el.className.toString().split(' ')[0] || 'x') + '-' + items.size, o }); el.classList.add('lg');
                    new ResizeObserver(() => { clearTimeout(timer); timer = setTimeout(() => build(el), 80); }).observe(el); build(el);
                }
                function thumbs() { // 3 tailles de poignées (curseurs)
                    [['L', 30, 18], ['M', 26, 16], ['S', 22, 14]].forEach(([k, w, h]) => filter('lg-thumb-' + k, w, h, h / 2, { bezel: Math.round(h * .5), thick: 80, n: 1.45, scale: 1, sat: 3, spec: .6, fixedBlur: .15 }));
                }
                function refresh() { items.forEach((_, el) => build(el)); thumbs(); }
                thumbs();
                return { native, bar, refresh };
            })();