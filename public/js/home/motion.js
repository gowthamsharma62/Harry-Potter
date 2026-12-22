function applyReducedMotionMode() {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mobileViewport = window.matchMedia('(max-width: 768px)').matches;
  const shouldReduce = reducedMotion || mobileViewport;

  if (shouldReduce) {
    document.body.classList.add('mobile-reduced-effects');
    document.body.classList.add('reduced-motion');

    state.effects.rain = false;
    state.effects.particles = false;
    state.effects.storm = false;

    const rain = elements.rainContainer;
    const particles = elements.particlesContainer;
    const storm = elements.stormContainer;

    if (rain) {
      rain.classList.remove('rain-active');
      rain.style.display = 'none';
    }
    if (particles) {
      particles.style.display = 'none';
    }
    if (storm) {
      storm.classList.add('storm-hidden');
      storm.style.display = 'none';
    }

    const video = document.getElementById('bgVideo');
    if (video) {
      video.pause();
      video.muted = true;
      video.currentTime = 0;
    }
  }
}

function initFireTrailCursor() {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

  const canvas = document.createElement('canvas');
  canvas.id = 'fire-trail-cursor';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.appendChild(canvas);

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const particles = [];
  const mouse = { x: 0, y: 0, active: false, overInteractive: false };
  const config = {
    count: 5,
    rise: 2,
    size: 4,
    pointerAlpha: 0.35,
    pointerSizeMult: 1.5,
  };

  class FireParticle {
    constructor(x, y, options = {}) {
      this.x = x;
      this.y = y;
      this.isEmber = Boolean(options.isEmber);

      if (this.isEmber) {
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 5.5 + 1.5;
        this.vx = Math.cos(angle) * speed;
        this.vy = Math.sin(angle) * speed - 1.5;
        this.gravity = 0.14;
        this.size = Math.random() * config.size * 0.7 + 1.8;
        this.decay = Math.random() * 0.022 + 0.015;
      } else {
        this.vx = (Math.random() - 0.5) * 1.8;
        this.vy = -(Math.random() * config.rise + config.rise * 0.45);
        this.gravity = 0;
        this.size = (Math.random() * config.size + 2) * (options.sizeMult || 1);
        this.decay = Math.random() * 0.028 + 0.018;
      }

      this.life = 1;
      this.alphaMult = options.alphaMult || 1;
    }

    update() {
      this.x += this.vx;
      this.y += this.vy;

      if (this.isEmber) {
        this.vy += this.gravity;
        this.vx *= 0.985;
      } else {
        this.vx += (Math.random() - 0.5) * 0.12;
        this.vx *= 0.97;
      }

      this.size *= this.isEmber ? 0.97 : 0.955;
      this.life -= this.decay;
    }

    draw() {
      if (this.life <= 0 || this.size <= 0.1) return;

      const life = Math.max(0, Math.min(1, this.life));
      let r;
      let g;
      let b;

      if (life > 0.7) {
        const t = (life - 0.7) / 0.3;
        r = 255;
        g = Math.round(145 + t * 85);
        b = Math.round(20 + t * 60);
      } else if (life > 0.35) {
        const t = (life - 0.35) / 0.35;
        r = Math.round(220 + t * 35);
        g = Math.round(45 + t * 100);
        b = Math.round(15 + t * 5);
      } else {
        const t = life / 0.35;
        r = Math.round(55 + t * 165);
        g = Math.round(20 + t * 25);
        b = Math.round(18 - t * 3);
      }

      const alpha = Math.max(0, Math.min(1, life * this.alphaMult));
      ctx.save();
      ctx.beginPath();
      ctx.arc(this.x, this.y, Math.max(0.2, this.size), 0, Math.PI * 2);
      ctx.shadowBlur = 14;
      ctx.shadowColor = `rgba(${r}, ${g}, ${b}, ${alpha})`;
      ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha})`;
      ctx.fill();
      ctx.restore();
    }
  }

  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    canvas.style.width = `${window.innerWidth}px`;
    canvas.style.height = `${window.innerHeight}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function isInteractive(target) {
    return Boolean(target && target.closest(
      'a, button, input, textarea, select, label, [role="button"], .btn, .clickable'
    ));
  }

  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  document.addEventListener('mousemove', (event) => {
    mouse.x = event.clientX;
    mouse.y = event.clientY;
    mouse.active = true;
    mouse.overInteractive = isInteractive(event.target);
  });

  document.addEventListener('mouseleave', () => {
    mouse.active = false;
  });

  document.addEventListener('mouseenter', () => {
    mouse.active = true;
  });

  document.addEventListener('click', (event) => {
    for (let i = 0; i < 25; i++) {
      particles.push(new FireParticle(event.clientX, event.clientY, { isEmber: true }));
    }
  });

  function animate() {
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

    if (mouse.active) {
      const sizeMult = mouse.overInteractive ? config.pointerSizeMult : 1;
      const alphaMult = mouse.overInteractive ? config.pointerAlpha : 1;
      for (let i = 0; i < config.count; i++) {
        particles.push(new FireParticle(
          mouse.x + (Math.random() - 0.5) * 4,
          mouse.y + (Math.random() - 0.5) * 4,
          { sizeMult, alphaMult }
        ));
      }
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const particle = particles[i];
      particle.update();
      if (particle.life <= 0 || particle.size <= 0.1) {
        particles.splice(i, 1);
      } else {
        particle.draw();
      }
    }

    requestAnimationFrame(animate);
  }

  requestAnimationFrame(animate);
}

// ============================================
