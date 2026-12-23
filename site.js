// Code rain, the home page title and half-code figure, and the game screenshots that break up into code.
// Everything here is decoration: all text and links are in the HTML and work without it.
{
    const $ = (s, r = document) => r.querySelector(s);
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const GLYPHS = 'ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂ0123456789<>*+=';
    const narrow = () => innerWidth <= 1200;
    // Opened straight from a folder, "./" would list the files instead of showing the home page
    if (location.protocol === 'file:') document.querySelectorAll('a[href="./"]').forEach(a => { a.href = 'index.html'; });

    const rnd = i => { const v = Math.sin(i * 127.1 + 3.7) * 43758.5453; return v - Math.floor(v); };
    const glyph = (x, y, t) => GLYPHS[Math.floor(rnd(x * 91 + y * 17 + Math.floor(t * 3 * rnd(y + x))) * GLYPHS.length)];
    // Brightness (0 to 1) of the falling trail in column x at row y
    const fall = (x, y, t, rows) => { const b = (t * 7 * (.6 + rnd(x)) + rnd(x + 50) * 90) % (rows + 34) - y; return b < 0 || b > 30 ? 0 : 1 - b / 30; };
    const font = (g, size, weight = 400) => { g.font = `${weight} ${size}px "JetBrains Mono", monospace`; g.textAlign = 'center'; };

    // Sizes a canvas to its box and redraws it at the given frame rate, only while it is on screen
    const canvas = (c, draw, fps) => {
        const g = c.getContext('2d'), r = Math.min(2, devicePixelRatio || 1);
        let on = false, last = 0, clock = 3, w = 0, h = 0;
        const size = force => {
            const W = c.clientWidth, H = c.clientHeight;
            if (!W || !H || (force !== true && W === w && H === h)) return;
            w = W; h = H; c.width = W * r; c.height = H * r;
            g.setTransform(r, 0, 0, r, 0, 0);
            draw(g, W, H, clock, true);
        };
        const frame = now => {
            if (!on) return;
            if (now - last > 1000 / fps) { clock += Math.min(.1, (now - last) / 1000); last = now; draw(g, w, h, clock); }
            requestAnimationFrame(frame);
        };
        const resize = new ResizeObserver(size);
        resize.observe(c);
        document.fonts.ready.then(() => size(true));
        if (calm || !fps) return;
        const seen = new IntersectionObserver(([e]) => { const was = on; on = e.isIntersecting; if (on && !was) requestAnimationFrame(frame); });
        seen.observe(c);
    };

    // Plain rain
    document.querySelectorAll('canvas.rain').forEach(c => canvas(c, (g, W, H, t) => {
        const S = 10, cols = Math.ceil(W / S), rows = Math.ceil(H / S);
        g.clearRect(0, 0, W, H); font(g, S);
        for (let x = 0; x < cols; x++) for (let y = 0; y < rows; y++) {
            const f = fall(x, y, t, rows);
            if (f < .1) continue;
            g.fillStyle = `rgba(46,140,84,${f * .55 * Math.min(1, (rows - y) / 10)})`;
            g.fillText(glyph(x, y, t), x * S + S / 2, y * S + S);
        }
    }, 12));

    // The subject: a pre-rendered brightness map, redrawn in code
    const fig = $('.figure canvas');
    if (fig) {
        const map = new Image(); map.src = SUBJECT;
        map.decode().then(() => {
        const mw = map.naturalWidth / 2, mh = map.naturalHeight, o = document.createElement('canvas');
        o.width = mw * 2; o.height = mh; const oc = o.getContext('2d', { willReadFrequently: true }); oc.drawImage(map, 0, 0);
        const px = oc.getImageData(0, 0, mw * 2, mh).data, UNITS = 3.3, TOP = 1.68;
        let val, mat, cx, cy, CW, CH, PW, PH, FX, sheet, unit, stamp, img, out;
        const STEPS = 24, ROWS = 5; // cloth, hair, skin, code, rain
        const build = (W, H) => {
            const small = narrow(), r = Math.min(2, devicePixelRatio || 1);
            PW = Math.round((small ? 4 : 5) * r); PH = Math.round((small ? 5.5 : 7) * r); CW = PW / r; CH = PH / r;
            cx = Math.ceil(W / CW); cy = Math.ceil(H / CH); FX = small ? W / 2 : W * .565; unit = H / UNITS;
            val = new Float32Array(cx * cy); mat = new Uint8Array(cx * cy);
            const k = mh / H, x0 = FX - mw / k / 2;
            for (let j = 0; j < cy; j++) for (let i = 0; i < cx; i++) {
                let s = 0, n = 0; const c = [0, 0, 0, 0];
                for (let y = Math.floor(j * CH * k); y < Math.max((j + 1) * CH * k, j * CH * k + 1); y++) for (let x = Math.floor((i * CW - x0) * k); x < ((i + 1) * CW - x0) * k; x++) {
                    if (x < 0 || y < 0 || x >= mw || y >= mh) { c[0]++; continue; }
                    const m = Math.round(px[(y * mw * 2 + x + mw) * 4] / 80); c[m]++;
                    if (m) { s += px[(y * mw * 2 + x) * 4] / 255; n++; }
                }
                const m = c.indexOf(Math.max(...c)); mat[j * cx + i] = m; val[j * cx + i] = m && n ? s / n : 0;
            }
            stamps(); pointers();
        };
        const stamps = () => {
            sheet = document.createElement('canvas'); sheet.width = PW * GLYPHS.length; sheet.height = PH * STEPS * ROWS;
            const g = sheet.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#010302'; g.fillRect(0, 0, sheet.width, sheet.height); font(g, PH * .98, 700);
            for (let row = 0; row < STEPS * ROWS; row++) {
                const kind = row / STEPS | 0, k = (row % STEPS + 1) / STEPS, u = k * k; let ink, bg;
                if (kind === 0) { bg = [2 + u * 60, 7 + u * 130, 5 + u * 85]; ink = [14 + k * 130, 42 + k * 190, 28 + k * 140]; }
                if (kind === 1) { bg = [1 + u * 45, 8 + u * 165, 5 + u * 90]; ink = [10 + k * 180, 46 + k * 209, 26 + k * 175]; }
                if (kind === 2) { bg = [6 + u * 178, 14 + u * 210, 10 + u * 182]; ink = [34 + k * 214, 62 + k * 193, 48 + k * 200]; }
                if (bg) { g.fillStyle = 'rgb(' + bg.map(v => v | 0) + ')'; g.fillRect(0, row * PH, sheet.width, PH); g.fillStyle = 'rgb(' + ink.map(v => v | 0) + ')'; }
                else if (kind === 3) g.fillStyle = k === 1 ? '#f2fff6' : 'rgba(110,255,168,' + k + ')';
                else g.fillStyle = 'rgba(46,140,84,' + k * .42 + ')';
                for (let n = 0; n < GLYPHS.length; n++) { g.save(); g.beginPath(); g.rect(n * PW, row * PH, PW, PH); g.clip(); g.fillText(GLYPHS[n], n * PW + PW / 2, row * PH + PH * .86); g.restore(); }
            }
            stamp = new Uint32Array(g.getImageData(0, 0, sheet.width, sheet.height).data.buffer);
        };
        const targets = [[.5, .98], [.28, .08], [.95, -1.35]]; // mind, craft, body
        const pointers = () => {
            const svg = $('.subject > svg'); if (narrow()) { svg.innerHTML = ''; return; }
            const box = svg.getBoundingClientRect();
            svg.innerHTML = [...document.querySelectorAll('.slips .slip')].map((slip, i) => { const b = slip.getBoundingClientRect(), l = b.left - box.left, t = b.top - box.top + 24, X = FX + targets[i][0] * unit, Y = (TOP - targets[i][1]) * unit;
                return '<path d="M' + (l + 4) + ' ' + t + 'H' + (l - 26) + 'L' + X + ' ' + Y + '" fill="none" stroke="#e4e3cf" stroke-width="1.5"/><circle cx="' + X + '" cy="' + Y + '" r="6" fill="#010302" stroke="#e4e3cf" stroke-width="2"/>'; }).join('');
        };
        const mix = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
        canvas(fig, (g, W, H, t, resized) => {
            if (resized) build(W, H);
            const FW = fig.width, FH = fig.height, SW = sheet.width;
            if (!img || img.width !== FW || img.height !== FH) { img = g.createImageData(FW, FH); out = new Uint32Array(img.data.buffer); }
            out.fill(0xff020301);
            for (let i = 0; i < cx; i++) {
                const sp = .6 + rnd(i), head = (t * 7 * sp + rnd(i + 50) * 90) % (cy + 34), inner = t * 9 * sp + rnd(i + 20) * 40, X = (i * CW - FX) / unit;
                for (let j = 0; j < cy; j++) {
                    const m = mat[j * cx + i], v = val[j * cx + i], b = head - j, f = b < 0 || b > 30 ? 0 : 1 - b / 30, Y = TOP - j * CH / unit;
                    const code = 1 - (((inner - j) % 26 + 26) % 26) / 17; let kind, k;
                    if (!m) { if (f < .1) continue; kind = 4; k = f; }
                    else {
                        kind = m === 1 ? 2 : m === 2 ? 0 : 1; k = (m === 3 ? (v - .16) * 1.9 : m === 1 ? (v - .06) * 1.12 : v * 1.1) * (m === 1 ? .94 + .14 * f : .82 + .4 * f); if (m === 3) k = Math.max(k, .07);
                        { const q = mix(-.05, .6, X + .1 * Math.sin(Y * 5)); if (q > rnd(i * 5 + j * 11)) { kind = 3; k = k * .95 + Math.max(0, code) * (.12 + v * 1.1); } }
                        if (k < .03) continue;
                    }
                    const row = kind * STEPS + Math.max(0, Math.min(STEPS - 1, k * STEPS | 0));
                    const n = Math.floor(rnd(i * 91 + j * 17 + Math.floor(t * 3 * rnd(j + i))) * GLYPHS.length);
                    const w = Math.min(PW, FW - i * PW), h = Math.min(PH, FH - j * PH); let s = row * PH * SW + n * PW, d = j * PH * FW + i * PW;
                    for (let y = 0; y < h; y++, s += SW, d += FW) for (let x = 0; x < w; x++) out[d + x] = stamp[s + x];
                }
            }
            g.putImageData(img, 0, 0);
        }, 12);
        });
    }

    // The home page title: two layers of falling characters, trimmed to the letter shapes
    const name = $('.intro h1');
    if (name) document.fonts.load('700 100px "Saira Extra Condensed"').then(() => {
        const text = name.textContent, c = document.createElement('canvas'), mask = document.createElement('canvas');
        c.setAttribute('aria-hidden', 'true');
        name.append(c); name.classList.add('coded');
        let cw, ch, cells;
        const build = (W, H) => {
            const size = W / 2.8, r = c.width / W, top = size * .3; // the canvas is 2.8em wide and starts .3em above the title
            mask.width = c.width; mask.height = c.height;
            const s = mask.getContext('2d', { willReadFrequently: true });
            s.setTransform(r, 0, 0, r, 0, 0); s.font = `700 ${size}px "Saira Extra Condensed", Impact, sans-serif`; s.letterSpacing = '-.01em';
            const m = s.measureText(text), up = m.fontBoundingBoxAscent, down = m.fontBoundingBoxDescent;
            s.fillText(text, 0, top + (size * .8 - up - down) / 2 + up);
            const px = s.getImageData(0, 0, mask.width, mask.height).data;
            cw = Math.max(3.1, size / 36); ch = cw * 1.254; cells = [];
            for (let i = 0; (i + 1) * cw < W; i++) {
                const col = []; let any = false;
                for (let j = 0; (j + 1) * ch < H; j++) {
                    let a = 0;
                    for (const p of [.15, .38, .62, .85]) for (const q of [.15, .38, .62, .85]) a += px[(((j + q) * ch * r | 0) * mask.width + ((i + p) * cw * r | 0)) * 4 + 3] / 4080;
                    any ||= a > .3; col.push([i, j, a > .04]);
                }
                if (any) cells.push(...col);
            }
        };
        canvas(c, (g, W, H, t, resized) => {
            if (resized) build(W, H);
            g.clearRect(0, 0, W, H); font(g, cw * 1.346, 700);
            const small = W < 308, stray = [];
            const put = (i, j, x, y, o, bold) => {
                const s = GLYPHS[Math.floor(rnd(i * 91 + j * 17 + o + Math.floor(t * 2.4 * rnd(j + i + o))) * GLYPHS.length)];
                g.fillText(s, x + cw / 2, y + ch * .88); if (bold) g.strokeText(s, x + cw / 2, y + ch * .88);
            };
            g.lineWidth = cw * .06; g.lineJoin = 'round';
            for (const [i, j, inside] of cells) {
                const x = i * cw, y = j * ch, b = ((t * 9.45 * (.6 + rnd(i)) + rnd(i + 9) * 60 - j) % 30 + 30) % 30, f = Math.max(0, 1 - b / 20);
                if (!inside) { if (f > .1 && rnd(i + 70) > .45) stray.push([i, j, x, y, f]); continue; }
                g.fillStyle = g.strokeStyle = f > .93 ? '#fff' : `rgb(${128 + 112 * f | 0},${250 + 5 * f | 0},${174 + 72 * f | 0})`;
                if (small) { g.globalAlpha = .34; g.fillRect(x, y, cw + .2, ch + .2); g.globalAlpha = 1; }
                put(i, j, x, y, 0, true);
                g.globalAlpha = .8; put(i, j, x + cw / 2, y + ch / 2, 500); g.globalAlpha = 1;
            }
            g.globalCompositeOperation = 'destination-in'; g.drawImage(mask, 0, 0, W, H); g.globalCompositeOperation = 'source-over';
            for (const [i, j, x, y, f] of stray) { g.fillStyle = `rgba(80,205,128,${f * .3})`; put(i, j, x, y, 0); }
        }, 12);
    });

    // Screenshots break up into code towards one edge
    document.querySelectorAll('.work').forEach((work, n) => {
        const img = $('img', work), c = document.createElement('canvas');
        c.setAttribute('aria-hidden', 'true');
        work.prepend(c);
        const draw = (g, W, H) => {
            g.clearRect(0, 0, W, H);
            const S = W < 500 ? 6 : 9;
            font(g, S * 1.15, 700); g.fillStyle = '#fff';
            for (let x = 0; x < W / S; x++) {
                const q = n % 2 ? 1 - x * S / W : x * S / W;
                if (q < .44) continue;
                for (let y = 0; y < H / S; y++) if (rnd(x * 31 + y * 7 + n) > (q - .62) * 1.9) g.fillText(glyph(x, y, 1), x * S + S / 2, y * S + S);
            }
            const r = Math.max(W / img.naturalWidth, H / img.naturalHeight), w = img.naturalWidth * r, h = img.naturalHeight * r;
            g.globalCompositeOperation = 'source-in'; g.drawImage(img, (W - w) / 2, (H - h) / 2, w, h);
            g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(30,150,80,.34)'; g.fillRect(0, 0, W, H);
            g.globalCompositeOperation = 'source-over';
        };
        const start = () => canvas(c, draw, 0);
        if (img.complete && img.naturalWidth) start(); else img.addEventListener('load', start, { once: true });
    });
}
