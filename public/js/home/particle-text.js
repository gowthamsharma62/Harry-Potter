/* ================================================
   GOLDEN STARDUST OVERLAY ON ORIGINAL HERO FONT
   Samples the exact rendered .title-main typography
   and adds delicate, interactive antique-gold &
   warm-ivory particles that shimmer, scatter on
   pointer/touch, and return smoothly to the letters.
   ================================================ */

(function () {
  'use strict';

  const GOLD_PALETTE = [
    [184, 141, 50],  // deep antique gold
    [212, 175, 55],  // Hogwarts antique gold
    [232, 198, 108], // brushed warm gold
    [244, 208, 63],  // enchanted gold highlight
    [245, 235, 212], // warm ivory
    [255, 248, 231], // luminous ivory
  ];

  const SPARK_COLOR = [255, 249, 232];

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function samplePaletteColor(t) {
    const clamped = Math.max(0, Math.min(1, t));
    const scaled = clamped * (GOLD_PALETTE.length - 1);
    const idx = Math.floor(scaled);
    const frac = scaled - idx;
    const c1 = GOLD_PALETTE[idx];
    const c2 = GOLD_PALETTE[Math.min(idx + 1, GOLD_PALETTE.length - 1)];
    return [
      Math.round(lerp(c1[0], c2[0], frac)),
      Math.round(lerp(c1[1], c2[1], frac)),
      Math.round(lerp(c1[2], c2[2], frac)),
    ];
  }

  function createSoftDot(rgb, size) {
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');
    const half = size / 2;
    const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
    grad.addColorStop(0, `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, 1)`);
    grad.addColorStop(0.28, `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, 0.78)`);
    grad.addColorStop(0.58, `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, 0.18)`);
    grad.addColorStop(1, `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, 0)`);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
    return c;
  }

  class FontStardustOverlay {
    constructor(host) {
      this.host = host;
      this.label = host.querySelector('.particle-text-label');
      this.canvas = host.querySelector('.particle-text-canvas');
      this.ctx = this.canvas ? this.canvas.getContext('2d', { alpha: true }) : null;

      this.reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
      this.reducedMotion = this.reducedMotionQuery.matches;

      this.dpr = 1;
      this.width = 0;
      this.height = 0;
      this.offsetX = 0;
      this.offsetY = 0;

      // Typed particle pools
      this.count = 0;
      this.x = new Float32Array(0);
      this.y = new Float32Array(0);
      this.ox = new Float32Array(0);
      this.oy = new Float32Array(0);
      this.vx = new Float32Array(0);
      this.vy = new Float32Array(0);
      this.size = new Float32Array(0);
      this.colorIdx = new Uint8Array(0);
      this.phase = new Float32Array(0);
      this.twinkleSpeed = new Float32Array(0);
      this.baseAlpha = new Float32Array(0);

      // Ambient drifting gold dust motes
      this.moteCount = 0;
      this.moteX = new Float32Array(0);
      this.moteY = new Float32Array(0);
      this.moteVx = new Float32Array(0);
      this.moteVy = new Float32Array(0);
      this.moteSize = new Float32Array(0);
      this.motePhase = new Float32Array(0);

      this.sprites = [];
      this.sparkSprite = null;
      this.buildSprites();

      this.pointer = {
        x: -9999,
        y: -9999,
        lastX: -9999,
        lastY: -9999,
        vx: 0,
        vy: 0,
        active: false,
        radius: 120,
        strength: 5.5,
      };

      this.bursts = [];
      this.rafId = null;
      this.lastTime = 0;
      this.elapsed = 0;
      this.isVisible = true;
      this.isHovered = false;
      this.hoverOpacity = 0;
      this.needsRebuild = true;
      this.resizeTimer = null;
      this.homeSection = document.getElementById('home');
      this.resizeObserver = null;
      this.sectionObserver = null;

      this.boundFrame = this.frame.bind(this);
      this.boundResize = this.scheduleRebuild.bind(this);
      this.boundVisibility = this.onVisibilityChange.bind(this);
      this.boundMotionChange = this.onMotionPreferenceChange.bind(this);
      this.boundPointerEnter = this.onPointerEnter.bind(this);
      this.boundPointerMove = this.onPointerMove.bind(this);
      this.boundPointerDown = this.onPointerDown.bind(this);
      this.boundPointerLeave = this.onPointerLeave.bind(this);
      this.boundTouchStart = this.onTouchStart.bind(this);
      this.boundTouchMove = this.onTouchMove.bind(this);
      this.boundTouchEnd = this.onTouchEnd.bind(this);

      if (this.label && this.canvas && this.ctx) {
        this.init();
      }
    }

    buildSprites() {
      const steps = 12;
      this.sprites = [];
      for (let i = 0; i < steps; i++) {
        this.sprites.push(createSoftDot(samplePaletteColor(i / (steps - 1)), 20));
      }
      this.sparkSprite = createSoftDot(SPARK_COLOR, 22);
    }

    init() {
      this.bindEvents();
      this.updateVisibility();

      if (!this.reducedMotion) {
        const preSample = () => {
          if (this.needsRebuild) {
            this.rebuild();
            this.needsRebuild = false;
          }
        };

        if (document.fonts && document.fonts.ready) {
          document.fonts.ready.then(preSample);
        } else {
          preSample();
        }
      }
    }

    bindEvents() {
      window.addEventListener('resize', this.boundResize, { passive: true });
      document.addEventListener('visibilitychange', this.boundVisibility);

      if (this.reducedMotionQuery.addEventListener) {
        this.reducedMotionQuery.addEventListener('change', this.boundMotionChange);
      } else if (this.reducedMotionQuery.addListener) {
        this.reducedMotionQuery.addListener(this.boundMotionChange);
      }

      this.host.addEventListener('pointerenter', this.boundPointerEnter, { passive: true });
      this.host.addEventListener('pointermove', this.boundPointerMove, { passive: true });
      this.host.addEventListener('pointerdown', this.boundPointerDown, { passive: true });
      this.host.addEventListener('pointerleave', this.boundPointerLeave, { passive: true });
      this.host.addEventListener('pointercancel', this.boundPointerLeave, { passive: true });

      this.host.addEventListener('touchstart', this.boundTouchStart, { passive: true });
      this.host.addEventListener('touchmove', this.boundTouchMove, { passive: true });
      this.host.addEventListener('touchend', this.boundTouchEnd, { passive: true });
      this.host.addEventListener('touchcancel', this.boundTouchEnd, { passive: true });

      if (typeof ResizeObserver !== 'undefined') {
        this.resizeObserver = new ResizeObserver(this.boundResize);
        this.resizeObserver.observe(this.label);
      }

      if (this.homeSection && typeof MutationObserver !== 'undefined') {
        this.sectionObserver = new MutationObserver(() => {
          this.updateVisibility();
          if (!this.isVisible) {
            this.isHovered = false;
            this.hoverOpacity = 0;
            this.stopLoop();
            if (this.ctx) this.ctx.clearRect(0, 0, this.width, this.height);
          }
        });
        this.sectionObserver.observe(this.homeSection, {
          attributes: true,
          attributeFilter: ['class'],
        });
      }
    }

    updateVisibility() {
      const homeActive = !this.homeSection || this.homeSection.classList.contains('active');
      this.isVisible = homeActive && !document.hidden;
    }

    onMotionPreferenceChange(e) {
      this.reducedMotion = e.matches;
      if (this.reducedMotion) {
        this.isHovered = false;
        this.hoverOpacity = 0;
        this.stopLoop();
        if (this.ctx) this.ctx.clearRect(0, 0, this.width, this.height);
      } else {
        this.needsRebuild = true;
        this.rebuild();
        this.needsRebuild = false;
      }
    }

    onVisibilityChange() {
      this.updateVisibility();
      if (!this.isVisible) {
        this.isHovered = false;
        this.stopLoop();
        if (this.ctx && this.hoverOpacity <= 0.004) {
          this.ctx.clearRect(0, 0, this.width, this.height);
        }
      } else if (this.isHovered || this.hoverOpacity > 0.004) {
        this.lastTime = performance.now();
        this.startLoop();
      }
    }

    activateHover() {
      if (this.reducedMotion || !this.isVisible) return;
      if (this.needsRebuild || this.count === 0) {
        this.rebuild();
        this.needsRebuild = false;
      }
      this.isHovered = true;
      this.startLoop();
    }

    updatePointer(clientX, clientY) {
      // Measure canvas rect directly so pointer mapping stays exact during the 10s upward rise
      const rect = this.canvas.getBoundingClientRect();
      const nx = clientX - rect.left;
      const ny = clientY - rect.top;

      if (this.pointer.active) {
        this.pointer.vx = Math.max(-40, Math.min(40, (nx - this.pointer.lastX) * 0.85));
        this.pointer.vy = Math.max(-40, Math.min(40, (ny - this.pointer.lastY) * 0.85));
      } else {
        this.pointer.vx = 0;
        this.pointer.vy = 0;
      }

      this.pointer.lastX = nx;
      this.pointer.lastY = ny;
      this.pointer.x = nx;
      this.pointer.y = ny;
      this.pointer.active = true;
    }

    onPointerEnter(e) {
      if (this.reducedMotion) return;
      this.activateHover();
      this.pointer.active = false;
      this.updatePointer(e.clientX, e.clientY);
    }

    onPointerMove(e) {
      if (this.reducedMotion) return;
      this.activateHover();
      this.updatePointer(e.clientX, e.clientY);
    }

    onPointerDown(e) {
      if (this.reducedMotion) return;
      this.activateHover();
      this.updatePointer(e.clientX, e.clientY);
      this.spawnBurst(this.pointer.x, this.pointer.y);
    }

    onPointerLeave() {
      this.isHovered = false;
      this.pointer.active = false;
      this.pointer.vx = 0;
      this.pointer.vy = 0;
      this.pointer.x = -9999;
      this.pointer.y = -9999;
    }

    onTouchStart(e) {
      if (this.reducedMotion || !e.touches || !e.touches.length) return;
      this.activateHover();
      this.pointer.active = false;
      this.updatePointer(e.touches[0].clientX, e.touches[0].clientY);
      this.spawnBurst(this.pointer.x, this.pointer.y);
    }

    onTouchMove(e) {
      if (this.reducedMotion || !e.touches || !e.touches.length) return;
      this.activateHover();
      this.updatePointer(e.touches[0].clientX, e.touches[0].clientY);
    }

    onTouchEnd() {
      this.onPointerLeave();
    }

    spawnBurst(x, y) {
      this.bursts.push({
        x,
        y,
        radius: 6,
        maxRadius: Math.max(170, Math.min(310, this.width * 0.32)),
        speed: 480,
        strength: 8.5,
        life: 1,
      });
      if (this.bursts.length > 4) this.bursts.shift();
    }

    scheduleRebuild() {
      if (this.reducedMotion) return;
      clearTimeout(this.resizeTimer);
      this.resizeTimer = setTimeout(() => this.rebuild(), 150);
    }

    collectExactLineBoxes(canvasRect) {
      // Read the browser's exact rendered line boxes from the real text node
      const range = document.createRange();
      range.selectNodeContents(this.label);
      const clientRects = Array.from(range.getClientRects()).filter((r) => r.width > 1 && r.height > 1);
      const lines = [];

      if (clientRects.length === 0) return lines;

      // Group rects on the same line (in case of word spans)
      const groups = [];
      for (const rect of clientRects) {
        const midY = rect.top + rect.height / 2;
        let group = groups.find((g) => Math.abs(g.midY - midY) < rect.height * 0.45);
        if (!group) {
          group = { midY, left: rect.left, right: rect.right, top: rect.top, bottom: rect.bottom };
          groups.push(group);
        } else {
          group.left = Math.min(group.left, rect.left);
          group.right = Math.max(group.right, rect.right);
          group.top = Math.min(group.top, rect.top);
          group.bottom = Math.max(group.bottom, rect.bottom);
        }
      }

      const rawText = (this.label.textContent || '').replace(/\s+/g, ' ').trim();
      if (groups.length === 1) {
        const g = groups[0];
        lines.push({
          text: rawText,
          cx: (g.left + g.right) / 2 - canvasRect.left,
          cy: (g.top + g.bottom) / 2 - canvasRect.top,
        });
      } else {
        // Map words onto wrapped visual lines cleanly
        const words = rawText.split(' ');
        if (groups.length === words.length) {
          for (let i = 0; i < groups.length; i++) {
            const g = groups[i];
            lines.push({
              text: words[i],
              cx: (g.left + g.right) / 2 - canvasRect.left,
              cy: (g.top + g.bottom) / 2 - canvasRect.top,
            });
          }
        } else {
          const half = Math.ceil(words.length / 2);
          lines.push({
            text: words.slice(0, half).join(' '),
            cx: (groups[0].left + groups[0].right) / 2 - canvasRect.left,
            cy: (groups[0].top + groups[0].bottom) / 2 - canvasRect.top,
          });
          lines.push({
            text: words.slice(half).join(' '),
            cx: (groups[1].left + groups[1].right) / 2 - canvasRect.left,
            cy: (groups[1].top + groups[1].bottom) / 2 - canvasRect.top,
          });
        }
      }

      return lines;
    }

    rebuild() {
      const canvasRect = this.canvas.getBoundingClientRect();
      const width = Math.max(100, Math.round(canvasRect.width));
      const height = Math.max(100, Math.round(canvasRect.height));
      if (width <= 100 || height <= 100) return;

      const isMobile = window.innerWidth <= 768;
      this.width = width;
      this.height = height;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);

      this.canvas.width = Math.round(width * this.dpr);
      this.canvas.height = Math.round(height * this.dpr);
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

      this.pointer.radius = isMobile ? 84 : 126;
      this.pointer.strength = isMobile ? 4.8 : 5.8;

      const style = window.getComputedStyle(this.label);
      const off = document.createElement('canvas');
      off.width = width;
      off.height = height;
      const offCtx = off.getContext('2d', { willReadFrequently: true });

      offCtx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
      offCtx.textAlign = 'center';
      offCtx.textBaseline = 'middle';
      offCtx.fillStyle = '#ffffff';

      if ('letterSpacing' in offCtx && style.letterSpacing && style.letterSpacing !== 'normal') {
        offCtx.letterSpacing = style.letterSpacing;
      }
      if ('wordSpacing' in offCtx && style.wordSpacing && style.wordSpacing !== 'normal') {
        offCtx.wordSpacing = style.wordSpacing;
      }

      const lines = this.collectExactLineBoxes(canvasRect);
      for (const line of lines) {
        const display = style.textTransform === 'uppercase' ? line.text.toUpperCase() : line.text;
        offCtx.fillText(display, line.cx, line.cy);
      }

      const imageData = offCtx.getImageData(0, 0, width, height).data;

      // Sample delicate stardust mostly along letter strokes & glistening edges
      const targetParticles = isMobile ? 950 : 1850;
      const candidates = [];
      const step = isMobile ? 3 : 2.5;

      for (let y = 1; y < height - 1; y += step) {
        const iy = Math.floor(y);
        for (let x = 1; x < width - 1; x += step) {
          const ix = Math.floor(x);
          const alpha = imageData[(iy * width + ix) * 4 + 3];
          if (alpha > 120) {
            const left = imageData[(iy * width + (ix - 1)) * 4 + 3];
            const right = imageData[(iy * width + (ix + 1)) * 4 + 3];
            const up = imageData[((iy - 1) * width + ix) * 4 + 3];
            const down = imageData[((iy + 1) * width + ix) * 4 + 3];
            const isEdge = left < 120 || right < 120 || up < 120 || down < 120;

            // Favor edges heavily so the real gold typography stays super sharp while edges glisten
            if (isEdge || Math.random() < 0.24) {
              const jx = (Math.random() - 0.5) * 1.6;
              const jy = (Math.random() - 0.5) * 1.6;
              candidates.push(ix + jx, iy + jy, isEdge ? 1 : 0);
            }
          }
        }
      }

      // Thin evenly if above target count
      const totalCand = candidates.length / 3;
      const keepProb = totalCand > targetParticles ? targetParticles / totalCand : 1;
      const kept = [];
      for (let i = 0; i < totalCand; i++) {
        if (keepProb >= 1 || Math.random() < keepProb) {
          kept.push(candidates[i * 3], candidates[i * 3 + 1], candidates[i * 3 + 2]);
        }
      }

      const count = kept.length / 3;
      this.count = count;
      this.x = new Float32Array(count);
      this.y = new Float32Array(count);
      this.ox = new Float32Array(count);
      this.oy = new Float32Array(count);
      this.vx = new Float32Array(count);
      this.vy = new Float32Array(count);
      this.size = new Float32Array(count);
      this.colorIdx = new Uint8Array(count);
      this.phase = new Float32Array(count);
      this.twinkleSpeed = new Float32Array(count);
      this.baseAlpha = new Float32Array(count);

      const spriteCount = this.sprites.length;
      for (let i = 0; i < count; i++) {
        const tx = kept[i * 3];
        const ty = kept[i * 3 + 1];
        const isEdge = kept[i * 3 + 2] === 1;

        this.x[i] = tx;
        this.y[i] = ty;
        this.ox[i] = tx;
        this.oy[i] = ty;
        this.vx[i] = 0;
        this.vy[i] = 0;

        const tone = Math.min(1, Math.max(0, (1 - ty / height) * 0.5 + (isEdge ? 0.25 : 0) + Math.random() * 0.35));
        this.colorIdx[i] = Math.round(tone * (spriteCount - 1));

        const r = Math.random();
        this.size[i] = r > 0.9 ? 2.9 : r > 0.65 ? 2.1 : 1.45;
        this.phase[i] = Math.random() * Math.PI * 2;
        this.twinkleSpeed[i] = 1.4 + Math.random() * 2.8;
        this.baseAlpha[i] = isEdge ? 0.42 + Math.random() * 0.35 : 0.2 + Math.random() * 0.26;
      }

      // Subtle ambient drifting gold dust motes around the title
      this.moteCount = isMobile ? 16 : 30;
      this.moteX = new Float32Array(this.moteCount);
      this.moteY = new Float32Array(this.moteCount);
      this.moteVx = new Float32Array(this.moteCount);
      this.moteVy = new Float32Array(this.moteCount);
      this.moteSize = new Float32Array(this.moteCount);
      this.motePhase = new Float32Array(this.moteCount);

      for (let i = 0; i < this.moteCount; i++) {
        this.moteX[i] = Math.random() * width;
        this.moteY[i] = Math.random() * height;
        this.moteVx[i] = (Math.random() - 0.5) * 12;
        this.moteVy[i] = -5 - Math.random() * 11;
        this.moteSize[i] = 2.0 + Math.random() * 3.4;
        this.motePhase[i] = Math.random() * Math.PI * 2;
      }
    }

    startLoop() {
      if (this.rafId !== null || this.reducedMotion || !this.isVisible) return;
      this.lastTime = performance.now();
      this.rafId = requestAnimationFrame(this.boundFrame);
    }

    stopLoop() {
      if (this.rafId !== null) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
    }

    frame(now) {
      this.rafId = null;
      if (this.reducedMotion || !this.isVisible) return;

      const dtMs = Math.min(48, Math.max(4, now - this.lastTime));
      const dt = dtMs / 16.6667;
      const sec = dtMs / 1000;
      this.lastTime = now;
      this.elapsed += sec;

      const ctx = this.ctx;
      const w = this.width;
      const h = this.height;
      ctx.clearRect(0, 0, w, h);

      // Fade particle overlay smoothly in on hover/touch and out once pointer leaves
      const targetOpacity = this.isHovered ? 1 : 0;
      const fadeRate = this.isHovered ? 0.16 : 0.05;
      this.hoverOpacity += (targetOpacity - this.hoverOpacity) * Math.min(1, fadeRate * dt);
      if (!this.isHovered && this.hoverOpacity < 0.004) this.hoverOpacity = 0;
      const overlayAlpha = this.hoverOpacity;

      // Advance shockwaves
      for (let b = this.bursts.length - 1; b >= 0; b--) {
        const burst = this.bursts[b];
        burst.radius += burst.speed * sec;
        burst.life = 1 - burst.radius / burst.maxRadius;
        if (burst.life <= 0) this.bursts.splice(b, 1);
      }

      const px = this.pointer.x;
      const py = this.pointer.y;
      const pActive = this.pointer.active;
      const pRad = this.pointer.radius;
      const pRadSq = pRad * pRad;
      const pStrength = this.pointer.strength;
      const pvx = this.pointer.vx;
      const pvy = this.pointer.vy;

      this.pointer.vx *= Math.pow(0.74, dt);
      this.pointer.vy *= Math.pow(0.74, dt);

      const frictionPow = Math.pow(0.83, dt);
      const spring = 0.062 * dt;
      const t = this.elapsed;

      const count = this.count;
      const xArr = this.x;
      const yArr = this.y;
      const oxArr = this.ox;
      const oyArr = this.oy;
      const vxArr = this.vx;
      const vyArr = this.vy;
      const sizeArr = this.size;
      const cIdxArr = this.colorIdx;
      const phaseArr = this.phase;
      const twinkleArr = this.twinkleSpeed;
      const alphaArr = this.baseAlpha;
      const sprites = this.sprites;
      const sparkSprite = this.sparkSprite;
      const bursts = this.bursts;
      const burstCount = bursts.length;
      let hasMotion = burstCount > 0;

      ctx.globalCompositeOperation = 'source-over';

      for (let i = 0; i < count; i++) {
        let x = xArr[i];
        let y = yArr[i];
        let vx = vxArr[i];
        let vy = vyArr[i];
        const ox = oxArr[i];
        const oy = oyArr[i];

        if (pActive) {
          const dx = x - px;
          const dy = y - py;
          const distSq = dx * dx + dy * dy;
          if (distSq < pRadSq && distSq > 0.001) {
            const dist = Math.sqrt(distSq);
            const falloff = 1 - dist / pRad;
            const eased = falloff * falloff;
            const invDist = 1 / dist;
            const push = eased * pStrength * dt;

            vx += dx * invDist * push + pvx * eased * 0.14 * dt;
            vy += dy * invDist * push + pvy * eased * 0.14 * dt;
          }
        }

        if (burstCount > 0) {
          for (let b = 0; b < burstCount; b++) {
            const burst = bursts[b];
            const dx = x - burst.x;
            const dy = y - burst.y;
            const dist = Math.sqrt(dx * dx + dy * dy) || 0.001;
            const band = Math.abs(dist - burst.radius);
            if (band < 40) {
              const force = (1 - band / 40) * burst.strength * burst.life * dt;
              vx += (dx / dist) * force;
              vy += (dy / dist) * force;
            }
          }
        }

        const hx = ox - x;
        const hy = oy - y;
        vx += hx * spring;
        vy += hy * spring;

        vx *= frictionPow;
        vy *= frictionPow;

        x += vx * dt;
        y += vy * dt;

        xArr[i] = x;
        yArr[i] = y;
        vxArr[i] = vx;
        vyArr[i] = vy;

        const disp = Math.sqrt(hx * hx + hy * hy);
        const speed = Math.sqrt(vx * vx + vy * vy);
        if (disp > 0.35 || speed > 0.08) hasMotion = true;

        const energy = Math.min(1, disp * 0.025 + speed * 0.12);
        const drawAlpha = overlayAlpha > 0 ? overlayAlpha : Math.min(1, energy);
        if (drawAlpha <= 0.005) continue;

        // Bright golden shimmer strictly during hover / scatter interaction
        const twinkleWave = 0.5 + 0.5 * Math.sin(t * twinkleArr[i] + phaseArr[i]);
        const alpha = Math.min(0.95, (alphaArr[i] * (0.4 + 0.85 * twinkleWave) + energy * 0.55) * drawAlpha);
        const half = sizeArr[i] * (1.05 + energy * 0.6);

        ctx.globalAlpha = alpha;
        ctx.drawImage(energy > 0.32 ? sparkSprite : sprites[cIdxArr[i]], x - half, y - half, half * 2, half * 2);
      }

      // Floating gold dust motes fade in only while hovering
      if (overlayAlpha > 0.01) {
        ctx.globalCompositeOperation = 'lighter';
        for (let m = 0; m < this.moteCount; m++) {
          let mx = this.moteX[m] + this.moteVx[m] * sec;
          let my = this.moteY[m] + this.moteVy[m] * sec;

          if (my < -8) {
            my = h + 8;
            mx = Math.random() * w;
          }
          if (mx < -8) mx = w + 8;
          if (mx > w + 8) mx = -8;

          this.moteX[m] = mx;
          this.moteY[m] = my;

          const mAlpha = (0.14 + 0.26 * (0.5 + 0.5 * Math.sin(t * 1.9 + this.motePhase[m]))) * overlayAlpha;
          const ms = this.moteSize[m];
          ctx.globalAlpha = mAlpha;
          ctx.drawImage(sparkSprite, mx - ms, my - ms, ms * 2, ms * 2);
        }
      }

      for (let b = 0; b < burstCount; b++) {
        const burst = bursts[b];
        ctx.globalAlpha = burst.life * 0.28;
        ctx.strokeStyle = '#f8da72';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(burst.x, burst.y, burst.radius, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;

      if (this.isHovered || this.hoverOpacity > 0.004 || hasMotion) {
        this.rafId = requestAnimationFrame(this.boundFrame);
      } else {
        ctx.clearRect(0, 0, w, h);
      }
    }
  }

  function initFontStardust() {
    document.querySelectorAll('.particle-text-host').forEach((host) => {
      if (host.dataset.stardustInit === 'true') return;
      host.dataset.stardustInit = 'true';
      new FontStardustOverlay(host);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initFontStardust);
  } else {
    initFontStardust();
  }
})();
