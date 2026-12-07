/* Notebook reel kit: helpers on a GSAP timeline (see ../REEL-STYLE.md).
   const N = NB(tl, {seed: 7});   all times in seconds on the reel's timeline.
   Motion: fast, slightly wonky (random tilt that settles), never bouncy: expo/power3 ease-outs, transforms only. */
(function () {
  function NB(tl, opt) {
    opt = opt || {};
    let s = opt.seed || 1;
    const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);        // seeded: every render wobbles the same
    const tilt = (m) => (rnd() * 2 - 1) * (m == null ? 4 : m);
    const N = { rnd, tilt };

    // Pop in: from a small scale + random tilt, settles to a slight resting tilt. 0.3 s, no overshoot.
    N.pop = (sel, at, o = {}) => {
      const rest = o.rot != null ? o.rot : tilt(1.6);
      tl.fromTo(sel, { opacity: 0, scale: o.from || .84, rotation: rest + tilt(5), y: o.y != null ? o.y : 26 },
        { opacity: 1, scale: 1, rotation: rest, y: 0, duration: o.d || .3, ease: 'expo.out' }, at);
      return N;
    };
    // Slide in from a side (left/right/up/down) with a tilt.
    N.slide = (sel, at, dir = 'left', o = {}) => {
      const d = { left: [-260, 0], right: [260, 0], up: [0, -220], down: [0, 220] }[dir];
      tl.fromTo(sel, { opacity: 0, x: d[0], y: d[1], rotation: tilt(6) },
        { opacity: 1, x: 0, y: 0, rotation: o.rot != null ? o.rot : tilt(1.4), duration: o.d || .34, ease: 'power3.out' }, at);
      return N;
    };
    // Out: quick squash + fade (0.16 s).
    N.out = (sel, at, o = {}) => { tl.to(sel, { opacity: 0, scale: .9, scaleY: .82, y: -14, duration: o.d || .16, ease: 'power2.in' }, at); return N; };
    // Swap: a leaves as b arrives, overlapping by a few frames.
    N.swap = (a, b, at) => { N.out(a, at); N.pop(b, at + .08); return N; };
    // Idle life: gentle rotation/float so nothing is ever frozen.
    N.wobble = (sel, from, to, amp = .7) => {
      const n = Math.max(1, Math.floor((to - from) / 1.6));
      for (let i = 0; i < n; i++) tl.to(sel, { rotation: `+=${(i % 2 ? -1 : 1) * amp}`, y: `+=${(i % 2 ? 1 : -1) * 4}`, duration: 1.6, ease: 'sine.inOut' }, from + i * 1.6);
      return N;
    };
    // Camera drift on .nb-cam: slow push so the frame is never static; punch = quick 4% punch-in on a beat.
    N.drift = (sel, from, to, z = 1.035) => { tl.fromTo(sel, { scale: 1 }, { scale: z, duration: to - from, ease: 'none' }, from); return N; };
    N.punch = (sel, at, z = 1.05) => { tl.to(sel, { scale: z, duration: .14, ease: 'power3.out' }, at).to(sel, { scale: 1, duration: .5, ease: 'power2.out' }, at + .14); return N; };

    // Kinetic caption at the top. words: [{t: 'Claude', s: 1.2, k: true}], grouped into pages of maxLines.
    // A page clears when its last word is done and the next page starts.
    N.caption = (el, words, o = {}) => {
      // A page ends at a sentence end (. ? !), at a word with br: true, or after perPage words.
      const per = o.perPage || 9; const pages = [[]];
      words.forEach((w, i) => { const pg = pages[pages.length - 1]; pg.push(w);
        if (i < words.length - 1 && (w.br || /[.?!]$/.test(w.t) || pg.length >= per)) pages.push([]); });
      pages.forEach((pg, pi) => {
        const box = document.createElement('div'); box.className = 'abs'; box.style.cssText = 'left:0;right:0;top:0';
        pg.forEach((w) => { const sp = document.createElement('span'); sp.className = 'w' + (w.k ? ' k' : ''); sp.textContent = w.t; box.appendChild(sp);
          tl.fromTo(sp, { opacity: 0, y: 14, filter: 'blur(6px)' }, { opacity: 1, y: 0, filter: 'blur(0px)', duration: .16, ease: 'power2.out' }, w.s); });
        el.appendChild(box);
        const next = pages[pi + 1]; if (next) tl.to(box, { opacity: 0, y: -10, duration: .1, ease: 'power1.in' }, next[0].s - .1);
      });
      return N;
    };

    // Draw a hand-drawn accent ring around a box: {x, y, w, h} in page px. Returns the svg.
    N.ring = (root, at, b, o = {}) => {
      const ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg'), p = document.createElementNS(ns, 'path');
      svg.setAttribute('class', 'nb-ring'); svg.style.cssText = `left:${b.x - 20}px;top:${b.y - 20}px;width:${b.w + 40}px;height:${b.h + 40}px`;
      const cx = b.w / 2 + 20, cy = b.h / 2 + 20, rx = b.w / 2 + 14, ry = b.h / 2 + 12; let d = '';
      for (let i = 0; i <= 44; i++) { const a = -2.2 + i / 40 * Math.PI * 2, j = 1 + tilt(.03); d += (i ? 'L' : 'M') + (cx + Math.cos(a) * rx * j).toFixed(1) + ' ' + (cy + Math.sin(a) * ry * j).toFixed(1); }
      p.setAttribute('d', d); svg.appendChild(p); root.appendChild(svg);
      const len = p.getTotalLength(); p.style.strokeDasharray = len;
      tl.fromTo(p, { strokeDashoffset: len }, { strokeDashoffset: 0, duration: o.d || .38, ease: 'power2.out' }, at);
      if (o.out) tl.to(svg, { opacity: 0, duration: .15 }, o.out);
      return svg;
    };
    // Click: cursor glides to (x, y), presses, a ring pulses out.
    N.click = (cursor, pulse, at, x, y, o = {}) => {
      tl.to(cursor, { x, y, duration: o.d || .38, ease: 'power3.inOut' }, at - (o.d || .38))
        .to(cursor, { scale: .82, duration: .07 }, at).to(cursor, { scale: 1, duration: .12 }, at + .07)
        .fromTo(pulse, { left: x + 8, top: y + 6, scale: .2, opacity: .9 }, { scale: 1.2, opacity: 0, duration: .42, ease: 'power2.out' }, at);
      return N;
    };
    // Typing into an element at cps characters per second.
    N.type = (el, text, at, cps = 24) => {
      const st = { n: 0 };
      tl.to(st, { n: text.length, duration: text.length / cps, ease: 'none', onUpdate: () => { el.textContent = text.slice(0, Math.round(st.n)); } }, at);
      tl.set(el, { textContent: '' }, 0);
      return N;
    };
    // Tick a checklist box.
    N.tick = (box, at) => { tl.set(box, { className: 'box ok' }, at).fromTo(box, { scale: 1.35 }, { scale: 1, duration: .2, ease: 'power3.out' }, at); return N; };
    // Halftone wipe between sections: ink dots grow over the frame, the scene changes under it, dots shrink away.
    N.wipe = (el, at, d = .36) => {
      tl.set(el, { opacity: 1 }, at)
        .fromTo(el, { clipPath: 'circle(0% at 85% 90%)' }, { clipPath: 'circle(150% at 85% 90%)', duration: d / 2, ease: 'power2.in' }, at)
        .to(el, { clipPath: 'circle(0% at 15% 10%)', duration: d / 2, ease: 'power2.out' }, at + d / 2)
        .set(el, { opacity: 0 }, at + d);
      return N;
    };
    // Count a number up.
    N.count = (el, to, at, d = .7, fmt = (v) => Math.round(v).toLocaleString('en-US')) => {
      const st = { v: 0 }; tl.to(st, { v: to, duration: d, ease: 'power2.out', onUpdate: () => { el.textContent = fmt(st.v); } }, at); return N;
    };
    return N;
  }
  window.NB = NB;
})();
