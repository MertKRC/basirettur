/**
 * Basiret Turizm — Scroll-Driven Frame Background Engine
 * -------------------------------------------------------
 * Files: assets/frames/mekke/mekke_1.jpg … mekke_300.jpg
 *        assets/frames/medine/medine_1.jpg … medine_300.jpg
 *
 * Scroll split:
 *   0 % – 50 %  →  Mekke  frames 1..300
 *  50 % – 100 % →  Medine frames 1..300
 */
(function () {
  'use strict';

  const MEKKE_TOTAL  = 300;
  const MEDINE_TOTAL = 300;

  function framePath(seq, idx) {
    return `assets/frames/${seq}/${seq}_${idx}.jpg`;
  }

  /* ─────────────── Engine ─────────────── */
  class ScrollFrameEngine {
    constructor() {
      this.canvas = document.getElementById('scroll-canvas');
      if (!this.canvas) return;

      this.ctx   = this.canvas.getContext('2d', { alpha: false });
      this.cache = new Map();       // url → HTMLImageElement
      this.inflight = new Set();    // urls currently loading

      this.seq   = 'mekke';
      this.frame = 1;
      this.lastKey = null;
      this.ticking = false;
      this.scrollProgress = 0;

      this.dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      this._resize();

      window.addEventListener('resize', () => this._resize(), { passive: true });
      window.addEventListener('scroll', () => this._onScroll(), { passive: true });

      // Paint frame 1 immediately, then background-load the rest
      this._preload(framePath('mekke', 1)).then(img => img && this._draw(img));

      if ('requestIdleCallback' in window) {
        requestIdleCallback(() => this._progressiveLoad());
      } else {
        setTimeout(() => this._progressiveLoad(), 400);
      }

      this._onScroll();
    }

    _resize() {
      this.dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      this.canvas.width  = Math.floor(window.innerWidth  * this.dpr);
      this.canvas.height = Math.floor(window.innerHeight * this.dpr);
      this.lastKey = null;
      this._renderFrame();
    }

    _onScroll() {
      const docH  = document.documentElement.scrollHeight - window.innerHeight;
      this.scrollProgress = docH > 0
        ? Math.min(Math.max((window.pageYOffset || 0) / docH, 0), 1)
        : 0;

      if (!this.ticking) {
        requestAnimationFrame(() => {
          this._calcFrame();
          this._renderFrame();
          this.ticking = false;
        });
        this.ticking = true;
      }
    }

    _calcFrame() {
      if (this.scrollProgress < 0.5) {
        this.seq   = 'mekke';
        const p    = this.scrollProgress / 0.5;
        this.frame = Math.min(Math.max(Math.floor(p * (MEKKE_TOTAL - 1)) + 1, 1), MEKKE_TOTAL);
      } else {
        this.seq   = 'medine';
        const p    = (this.scrollProgress - 0.5) / 0.5;
        this.frame = Math.min(Math.max(Math.floor(p * (MEDINE_TOTAL - 1)) + 1, 1), MEDINE_TOTAL);
      }
    }

    _preload(url) {
      if (this.cache.has(url))    return Promise.resolve(this.cache.get(url));
      if (this.inflight.has(url)) {
        return new Promise(res => {
          const poll = () => this.cache.has(url) ? res(this.cache.get(url)) : setTimeout(poll, 30);
          poll();
        });
      }
      this.inflight.add(url);
      return new Promise(res => {
        const img = new Image();
        img.decoding = 'async';
        img.onload  = () => { this.cache.set(url, img); this.inflight.delete(url); res(img); };
        img.onerror = () => { this.inflight.delete(url); res(null); };
        img.src = url;
      });
    }

    async _progressiveLoad() {
      // Priority 1 – first 40 frames of both sequences (covers early scroll)
      const phase1 = [];
      for (let i = 1; i <= 40; i++) {
        phase1.push(framePath('mekke',  i));
        phase1.push(framePath('medine', i));
      }
      for (const url of phase1) await this._preload(url);

      // Priority 2 – every 5th frame (keyframes for fast fallback)
      const kf = [];
      for (let i = 5; i <= MEKKE_TOTAL;  i += 5) kf.push(framePath('mekke',  i));
      for (let i = 5; i <= MEDINE_TOTAL; i += 5) kf.push(framePath('medine', i));
      for (let i = 0; i < kf.length; i += 8) {
        await Promise.all(kf.slice(i, i + 8).map(u => this._preload(u)));
      }

      // Priority 3 – remaining frames
      const rest = [];
      for (let i = 1; i <= MEKKE_TOTAL;  i++) { const u = framePath('mekke',  i); if (!this.cache.has(u)) rest.push(u); }
      for (let i = 1; i <= MEDINE_TOTAL; i++) { const u = framePath('medine', i); if (!this.cache.has(u)) rest.push(u); }
      for (let i = 0; i < rest.length; i += 4) {
        await Promise.all(rest.slice(i, i + 4).map(u => this._preload(u)));
      }
    }

    _nearestCached(seq, target) {
      const max = seq === 'mekke' ? MEKKE_TOTAL : MEDINE_TOTAL;
      const exact = framePath(seq, target);
      if (this.cache.has(exact)) return this.cache.get(exact);

      // Kick off exact-frame load then fall back to nearest
      this._preload(exact).then(img => {
        if (img && this.seq === seq && Math.abs(this.frame - target) <= 3) this._renderFrame();
      });

      for (let d = 1; d <= 30; d++) {
        const prev = framePath(seq, Math.max(1,   target - d));
        if (this.cache.has(prev)) return this.cache.get(prev);
        const next = framePath(seq, Math.min(max,  target + d));
        if (this.cache.has(next)) return this.cache.get(next);
      }
      return null;
    }

    _renderFrame() {
      const key = `${this.seq}_${this.frame}`;
      if (key === this.lastKey) return;

      const img = this._nearestCached(this.seq, this.frame);
      if (!img) return;

      this._draw(img);
      this.lastKey = key;
    }

    _draw(img) {
      if (!img?.naturalWidth) return;
      const cw = this.canvas.width, ch = this.canvas.height;
      const ir = img.naturalWidth / img.naturalHeight;
      const cr = cw / ch;
      let dw, dh, dx, dy;
      if (cr > ir) { dw = cw; dh = cw / ir; dx = 0; dy = (ch - dh) / 2; }
      else          { dh = ch; dw = ch * ir; dy = 0; dx = (cw - dw) / 2; }
      this.ctx.drawImage(img, dx, dy, dw, dh);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => { window.__sfe = new ScrollFrameEngine(); });
  } else {
    window.__sfe = new ScrollFrameEngine();
  }
})();
