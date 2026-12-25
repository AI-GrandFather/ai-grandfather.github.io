(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1. The pile: jobs fall, a full row clears. Move and click to play. */
  const cv = $('#pile'), hero = $('.hero');
  if (cv) {
    const C = { red: ['#d92638', '#fff'], green: ['#0b7d4b', '#fff'], orange: ['#ff8a1f', '#14161f'], blue: ['#2454ff', '#fff'], purple: ['#6a35e8', '#fff'], teal: ['#14b8b0', '#14161f'], yellow: ['#ffc52e', '#14161f'] };
    const JOBS = [['Missed calls', 2, 'red'], ['Chasing replies', 3, 'red'], ['Unpaid invoices', 3, 'green'], ['Old website', 2, 'orange'], ['Weekly reports', 3, 'blue'], ['200-page RFP', 3, 'purple'], ['Quiet customers', 3, 'teal'], ['50 deals to read', 3, 'yellow'], ['Follow-ups', 2, 'teal'], ['Data entry', 2, 'yellow'], ['Copy, paste', 2, 'blue']];
    const g = cv.getContext('2d'), out = $('#count');
    let W, H, cols, u, h, rows, dpr, fixed = [], cur = null, bits = [], notes = [], last = 0, seen = true, mouse = -1, idle = 9, used = [], cleared = 0, pause = 1.4, flash = null;

    const occ = (c, r) => fixed.some(p => p.r === r && c >= p.c && c < p.c + p.w);
    const land = (c, w) => { let r = 0; for (const p of fixed) if (p.c < c + w && p.c + p.w > c) r = Math.max(r, p.r + 1); return r; };
    const make = (j, c, r) => ({ t: j[0], w: j[1], k: j[2], c, r, y: r, v: 0, sq: 0 });

    function choose() {
      let best = null;
      for (const j of JOBS) for (let c = 0; c + j[1] <= cols; c++) {
        const r = land(c, j[1]); let s = r * 12 + Math.random() * 4 + (used.includes(j[0]) ? 9 : 0);
        for (let x = c; x < c + j[1]; x++) for (let y = 0; y < r; y++) if (!occ(x, y)) s += 30;
        if ((c === 1 || (c > 1 && occ(c - 2, r))) && !occ(c - 1, r)) s += 22;
        const e = c + j[1]; if (e < cols && !occ(e, r) && (e + 1 === cols || occ(e + 1, r))) s += 22;
        if (!best || s < best.s) best = { s, j, c };
      }
      used.push(best.j[0]); if (used.length > 4) used.shift();
      return best;
    }
    function fill() {
      fixed = []; used = [];
      const gap = Math.max(2, Math.floor(cols * .55)), part = (n, small) => { if (small && n % 2 === 0) return Array(n / 2).fill(2); const a = []; while (n > 0) { const w = n === 4 ? 2 : n >= 5 && n !== 5 ? 3 : n >= 3 ? (n === 5 ? 3 : n) : n; a.push(w); n -= w; } return a; };
      for (let r = 0; r < (rows >= 6 ? 3 : 2); r++) {
        for (const [from, n] of [[0, gap], [gap + 3, cols - gap - 3]]) {
          let c = from; const ws = part(n, r === 1);
          for (const w of ws) { const pool = JOBS.filter(j => j[1] === w && !used.slice(-4).includes(j[0])), j = pool[Math.floor(Math.random() * pool.length)] || JOBS.filter(j => j[1] === w).sort(() => Math.random() - .5)[0] || ['', w, 'blue']; used.push(j[0]); fixed.push(make(j, c, r)); c += w; }
        }
      }
      used = used.slice(-4);
    }
    function size() {
      const box = hero.getBoundingClientRect(), top = $('.intro').getBoundingClientRect().bottom - box.top;
      const nw = box.width, nc = nw < 560 ? 6 : nw < 1000 ? 9 : 12;
      const nh = Math.max(nw < 760 ? 270 : 300, box.height - top - 34);
      const again = nc !== cols;
      W = nw; H = nh; cols = nc; u = W / cols; h = Math.min(68, Math.max(48, u * .56)); rows = Math.max(3, Math.floor(H / h) - 1);
      dpr = Math.min(2, devicePixelRatio || 1); cv.width = W * dpr; cv.height = H * dpr; cv.style.height = H + 'px';
      hero.style.setProperty('--pile', H + 'px'); if (box.height - top < nh) hero.style.minHeight = top + nh + 34 + 'px';
      if (again) { cur = null; fill(); }
      paint();
    }
    function block(x, y, w, k, t, a = 1, lit = 0) {
      const [bg, fg] = C[k], q = 2.5, X = x * u + q, Y = H - (y + 1) * h + q, w2 = w * u - q * 2, h2 = h - q * 2;
      g.globalAlpha = a; g.fillStyle = bg; g.beginPath(); g.roundRect(X, Y, w2, h2, 11); g.fill();
      g.save(); g.clip(); g.fillStyle = 'rgba(255,255,255,.26)'; g.fillRect(X, Y, w2, 5); g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(X, Y + h2 - 7, w2, 7);
      if (lit) { g.fillStyle = `rgba(255,255,255,${lit})`; g.fillRect(X, Y, w2, h2); } g.restore();
      const f = Math.min(21, Math.max(14, h * .32)); g.font = `650 ${f}px Geist, sans-serif`; g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, X + w2 / 2, Y + h2 / 2, w2 - 12); g.globalAlpha = 1;
    }
    function paint() {
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
      for (const p of fixed) block(p.c, p.y, p.w, p.k, p.t, 1, flash && flash.rows.includes(p.r) ? Math.min(.9, (.24 - flash.t) * 5) : 0);
      if (cur) {
        const r = land(cur.c, cur.w); g.strokeStyle = C[cur.k][0]; g.globalAlpha = .55; g.lineWidth = 2; g.setLineDash([6, 6]); g.beginPath(); g.roundRect(cur.c * u + 4, H - (r + 1) * h + 4, cur.w * u - 8, h - 8, 10); g.stroke(); g.setLineDash([]); g.globalAlpha = 1;
        block(cur.x, cur.y, cur.w, cur.k, cur.t, Math.min(1, cur.a));
      }
      for (const b of bits) { g.globalAlpha = Math.min(1, b.l * 2); g.fillStyle = b.c; g.save(); g.translate(b.x, b.y); g.rotate(b.r); g.fillRect(-b.s / 2, -b.s / 2, b.s, b.s); g.restore(); }
      for (const n of notes) { g.globalAlpha = Math.min(1, n.l * 1.6); g.fillStyle = '#14161f'; g.font = `800 ${Math.min(64, W / 9)}px Geist, sans-serif`; g.textAlign = 'center'; g.fillText('Cleared', W / 2, n.y); }
      g.globalAlpha = 1;
    }
    function wipe(list) {
      for (const p of fixed.filter(p => list.includes(p.r))) for (let i = 0; i < p.w * 5; i++) bits.push({ x: (p.c + Math.random() * p.w) * u, y: H - (p.r + Math.random()) * h, vx: (Math.random() - .5) * 420, vy: -Math.random() * 520 - 80, r: Math.random() * 6, vr: (Math.random() - .5) * 12, s: 7 + Math.random() * 13, c: C[p.k][0], l: 1.1 });
      fixed = fixed.filter(p => !list.includes(p.r));
      for (const p of fixed) p.r -= list.filter(r => r < p.r).length;
      notes = [{ y: H - (Math.max(...list) + 1.7) * h, l: 1.2 }];
      cleared += list.length; out.hidden = false; out.textContent = `Rows cleared: ${cleared}`;
    }
    function settle() {
      const p = make([cur.t, cur.w, cur.k], cur.c, land(cur.c, cur.w)); fixed.push(p); cur = null; pause = .3;
      const full = []; for (let r = 0; r <= p.r; r++) { let n = 0; for (const q of fixed) if (q.r === r) n += q.w; if (n === cols) full.push(r); }
      if (!full.length && p.r >= rows - 1) for (let r = 0; r < rows; r++) full.push(r);
      if (full.length) { flash = { rows: full, t: .24 }; pause = .75; }
    }
    function tick(now) {
      if (!seen || document.hidden) { last = 0; return; }
      const dt = Math.min(.04, last ? (now - last) / 1000 : .016); last = now; idle += dt;
      if (flash && (flash.t -= dt) <= 0) { const r = flash.rows; flash = null; wipe(r); }
      if (!cur && !flash && (pause -= dt) <= 0) { const b = choose(); cur = { t: b.j[0], w: b.j[1], k: b.j[2], c: b.c, x: Math.min(cols - b.j[1], Math.max(0, b.c + (Math.random() < .5 ? -2 : 2))), y: H / h - .7, a: 0, go: false, aim: b.c }; }
      if (cur) {
        const mine = idle < 4 && mouse >= 0; cur.a += dt * 6;
        if (!cur.go) cur.c = mine ? Math.max(0, Math.min(cols - cur.w, Math.round(mouse / u - cur.w / 2))) : cur.aim;
        cur.x += (cur.c - cur.x) * Math.min(1, dt * 13);
        cur.y -= dt * (cur.go ? 24 : mine ? .55 : 2.5 + (H / h) * .16);
        if (cur.y <= land(cur.c, cur.w)) settle();
      }
      for (const p of fixed) if (p.y > p.r) { p.v += dt * 60; p.y = Math.max(p.r, p.y - p.v * dt); } else { p.y = p.r; p.v = 0; }
      for (const b of bits) { b.vy += 1500 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.r += b.vr * dt; b.l -= dt; } bits = bits.filter(b => b.l > 0);
      for (const n of notes) { n.l -= dt; n.y -= dt * 34; } notes = notes.filter(n => n.l > 0);
      paint(); requestAnimationFrame(tick);
    }
    const at = e => { mouse = e.clientX - cv.getBoundingClientRect().left; idle = 0; };
    cv.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') at(e); });
    cv.addEventListener('pointerleave', () => { idle = 9; });
    cv.addEventListener('click', e => { at(e); if (cur && !cur.go) { cur.c = Math.max(0, Math.min(cols - cur.w, Math.round(mouse / u - cur.w / 2))); cur.go = true; } });
    if (matchMedia('(hover: none)').matches) $('#hint').textContent = 'Tap to drop a block. Fill the row to clear it.';
    if (calm) $('.hint').hidden = true;
    const wake = () => { if (!calm && seen && !document.hidden && !last) requestAnimationFrame(tick); };
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) { last = 0; wake(); } }).observe(cv);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) { last = 0; wake(); } });
    let rw = 0; addEventListener('resize', () => { if (innerWidth !== rw) { rw = innerWidth; hero.style.minHeight = ''; size(); } });
    rw = innerWidth; size(); document.fonts && document.fonts.ready.then(size);
  }

  /* 2. Service panels: play the example that is in view, fill the row at the top. */
  if ($('.panel')) {
  const panels = $$('.panel'), keys = $$('.pick a'), pick = $('.pick');
  const live = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('on', e.isIntersecting)), { threshold: .25 });
  panels.forEach(p => live.observe(p));
  const stacked = matchMedia('(min-width: 901px) and (min-height: 641px)'), marks = $$('.at'); let due = false;
  function place() {
    due = false; const tops = marks.map(m => m.getBoundingClientRect().top), vh = innerHeight; let now = -1;
    tops.forEach((t, i) => { const inn = t < vh * .55; keys[i].classList.toggle('full', inn); if (inn) now = i; });
    keys.forEach((k, i) => k.classList.toggle('now', i === now && tops[0] < vh * .55));
    pick.classList.toggle('done', now === keys.length - 1);
    if (stacked.matches && !calm) panels.forEach((p, i) => { const n = panels[i + 1]; if (n) p.style.setProperty('--k', Math.max(0, Math.min(1, 1 - (n.getBoundingClientRect().top - 72) / (vh * .8))).toFixed(3)); });
  }
  addEventListener('scroll', () => { if (!due) { due = true; requestAnimationFrame(place); } }, { passive: true }); place();
  }

  /* 3. Steps drop into a row, videos play only in view. */
  const how = $('.how');
  if (how && !calm) { how.classList.add('wait'); new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { how.classList.remove('wait'); o.disconnect(); } }, { threshold: .3 }).observe(how); }
  if (!calm) { const v = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) e.target.play().catch(() => {}); else e.target.pause(); }), { threshold: .3 }); $$('video').forEach(x => v.observe(x)); }

  /* 4. Copy the email address. */
  const copy = $('#copy');
  if (copy && navigator.clipboard) { copy.hidden = false; copy.addEventListener('click', () => navigator.clipboard.writeText('athar@atharbuilds.com').then(() => { copy.textContent = 'Copied'; setTimeout(() => copy.textContent = 'Copy address', 1800); })); }
})();
