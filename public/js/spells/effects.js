// Magical Effects
// ============================================

function initEffects() {
  // Rain toggle
  elements.toggleRain.addEventListener('change', (e) => {
    state.effects.rain = e.target.checked;
    elements.rainContainer.classList.toggle('rain-active', e.target.checked);
    saveEffectPreferences();
  });
  
  // Particles toggle
  elements.toggleParticles.addEventListener('change', (e) => {
    state.effects.particles = e.target.checked;
    elements.particlesContainer.style.display = e.target.checked ? 'block' : 'none';
    saveEffectPreferences();
  });
  
  // Glow toggle
  elements.toggleGlow.addEventListener('change', (e) => {
    state.effects.glow = e.target.checked;
    document.body.classList.toggle('no-glow', !e.target.checked);
    saveEffectPreferences();
  });
  
  // Animations toggle
  elements.toggleAnimations.addEventListener('change', (e) => {
    state.effects.animations = e.target.checked;
    document.body.classList.toggle('no-animations', !e.target.checked);
    saveEffectPreferences();
  });
  
  // Night mode toggle
  elements.toggleNight.addEventListener('change', (e) => {
    state.effects.night = e.target.checked;
    document.body.classList.toggle('night-mode', e.target.checked);
    saveEffectPreferences();
  });
  
  // Storm toggle
  elements.toggleStorm.addEventListener('change', (e) => {
    state.effects.storm = e.target.checked;
    elements.stormContainer.classList.toggle('storm-hidden', !e.target.checked);
    if (window.lightningStorm) {
      window.lightningStorm.setActive(e.target.checked);
    }
    saveEffectPreferences();
  });
}

function saveEffectPreferences() {
  localStorage.setItem('magicalEffects', JSON.stringify(state.effects));
}

function loadEffectPreferences() {
  const saved = localStorage.getItem('magicalEffects');
  if (saved) {
    const effects = JSON.parse(saved);
    Object.assign(state.effects, effects);
    
    // Apply saved preferences
    elements.toggleRain.checked = effects.rain;
    elements.toggleParticles.checked = effects.particles;
    elements.toggleGlow.checked = effects.glow;
    elements.toggleAnimations.checked = effects.animations;
    elements.toggleNight.checked = effects.night;
    elements.toggleStorm.checked = effects.storm !== false; // default true
    
    // Apply effects
    elements.rainContainer.classList.toggle('rain-active', effects.rain);
    elements.particlesContainer.style.display = effects.particles ? 'block' : 'none';
    document.body.classList.toggle('no-glow', !effects.glow);
    document.body.classList.toggle('no-animations', !effects.animations);
    document.body.classList.toggle('night-mode', effects.night);
    elements.stormContainer.classList.toggle('storm-hidden', effects.storm === false);
    if (window.lightningStorm) {
      window.lightningStorm.setActive(effects.storm !== false);
    }
  }
}

// ============================================
// Particles System
// ============================================

function initParticles() {
  const container = elements.particlesContainer;
  const particleCount = 30;
  
  for (let i = 0; i < particleCount; i++) {
    createParticle(container);
  }
}

function createParticle(container) {
  const particle = document.createElement('div');
  particle.className = 'particle';
  
  // Random properties
  const x = Math.random() * 100;
  const size = 2 + Math.random() * 4;
  const duration = 10 + Math.random() * 20;
  const delay = Math.random() * duration;
  const hue = Math.random() > 0.7 ? 120 : 45; // Mostly gold, some green
  
  particle.style.cssText = `
    left: ${x}%;
    width: ${size}px;
    height: ${size}px;
    animation-duration: ${duration}s;
    animation-delay: -${delay}s;
    background: hsl(${hue}, 70%, 50%);
    box-shadow: 0 0 ${size * 2}px hsl(${hue}, 70%, 50%);
  `;
  
  container.appendChild(particle);
}

// ============================================
// Lightning Storm System
// ============================================

function initLightningStorm() {
  const storm = new LightningStorm(elements.stormContainer);
  window.lightningStorm = storm;
}

class LightningStorm {
  constructor(container) {
    this.container = container;
    this.isActive = true;
    this.flash = container.querySelector('.lightning-flash');
    this.thunderGlow = container.querySelector('.thunder-glow');
    
    // Lightning timing - more frequent!
    this.minInterval = 1500;  // Min time between strikes (1.5s)
    this.maxInterval = 4500;  // Max time between strikes (4.5s)
    
    // Ambient flicker timing
    this.flickerMinInterval = 800;
    this.flickerMaxInterval = 2000;
    
    this.scheduleNextStrike();
    this.scheduleAmbientFlicker();
  }
  
  scheduleNextStrike() {
    if (!this.isActive) return;
    
    const delay = this.minInterval + Math.random() * (this.maxInterval - this.minInterval);
    
    this.timeout = setTimeout(() => {
      this.strike();
      this.scheduleNextStrike();
    }, delay);
  }
  
  scheduleAmbientFlicker() {
    if (!this.isActive) return;
    
    const delay = this.flickerMinInterval + Math.random() * (this.flickerMaxInterval - this.flickerMinInterval);
    
    this.flickerTimeout = setTimeout(() => {
      this.ambientFlicker();
      this.scheduleAmbientFlicker();
    }, delay);
  }
  
  ambientFlicker() {
    if (!this.isActive) return;
    
    // Create soft ambient glow - no circles, just soft light
    const glow = document.createElement('div');
    glow.className = 'glow-orb';
    
    const x = Math.random() * 100;
    const y = Math.random() * 100;
    const width = 200 + Math.random() * 300;
    const height = 150 + Math.random() * 250;
    const angle = Math.random() * 360;
    
    glow.style.cssText = `
      left: ${x}%;
      top: ${y}%;
      width: ${width}px;
      height: ${height}px;
      background: linear-gradient(
        ${angle}deg,
        rgba(160, 160, 200, 0.25) 0%,
        rgba(140, 140, 180, 0.1) 50%,
        transparent 100%
      );
      transform: translate(-50%, -50%);
      filter: blur(60px);
      border-radius: 0;
    `;
    
    this.container.appendChild(glow);
    
    // Quick fade in/out
    glow.style.opacity = '0.5';
    setTimeout(() => {
      glow.style.transition = 'opacity 0.25s ease';
      glow.style.opacity = '0';
    }, 120);
    
    setTimeout(() => glow.remove(), 400);
  }
  
  strike() {
    if (!this.isActive) return;
    
    // Random glow type - distributed across screen
    const strikeType = Math.random();
    
    if (strikeType < 0.25) {
      // Single random glow orb
      this.createGlowOrb();
    } else if (strikeType < 0.5) {
      // Multiple glow orbs
      this.multipleGlowOrbs();
    } else if (strikeType < 0.75) {
      // Sheet lightning effect
      this.sheetLightning();
    } else {
      // Storm burst - multiple effects
      this.stormBurst();
    }
  }
  
  createGlowOrb(customX, customY) {
    const orb = document.createElement('div');
    orb.className = 'glow-orb';
    
    // Random position across entire screen
    const x = customX !== undefined ? customX : Math.random() * 100;
    const y = customY !== undefined ? customY : Math.random() * 100;
    const width = 300 + Math.random() * 500; // Wide spread
    const height = 200 + Math.random() * 400;
    
    // Soft blue-white color
    const hue = 210 + Math.random() * 30;
    const lightness = 80 + Math.random() * 15;
    
    orb.style.cssText = `
      left: ${x}%;
      top: ${y}%;
      width: ${width}px;
      height: ${height}px;
      background: linear-gradient(
        ${Math.random() * 360}deg,
        hsla(${hue}, 40%, ${lightness}%, 0.4) 0%,
        hsla(${hue}, 30%, ${lightness - 10}%, 0.2) 50%,
        transparent 100%
      );
      transform: translate(-50%, -50%);
    `;
    
    this.container.appendChild(orb);
    
    requestAnimationFrame(() => {
      orb.classList.add('active');
    });
    
    // Ambient screen flash
    this.thunderGlow.classList.remove('active');
    void this.thunderGlow.offsetWidth;
    this.thunderGlow.classList.add('active');
    
    // Cleanup
    setTimeout(() => orb.remove(), 700);
  }
  
  multipleGlowOrbs() {
    const count = 2 + Math.floor(Math.random() * 4); // 2-5 orbs
    
    for (let i = 0; i < count; i++) {
      setTimeout(() => {
        if (this.isActive) {
          this.createGlowOrb();
        }
      }, i * 80);
    }
  }
  
  sheetLightning() {
    // Create large ambient sheet effect - no circles
    const sheet = document.createElement('div');
    sheet.className = 'sheet-lightning';
    
    // Cover a large area with soft gradient
    const x = Math.random() * 100;
    const y = Math.random() * 80;
    const width = 500 + Math.random() * 600;
    const height = 400 + Math.random() * 500;
    const angle = Math.random() * 180;
    
    sheet.style.cssText = `
      left: ${x}%;
      top: ${y}%;
      width: ${width}px;
      height: ${height}px;
      background: linear-gradient(
        ${angle}deg,
        rgba(180, 180, 220, 0.35) 0%,
        rgba(160, 160, 210, 0.2) 30%,
        rgba(140, 140, 200, 0.1) 60%,
        transparent 100%
      );
      transform: translate(-50%, -50%);
    `;
    
    this.container.appendChild(sheet);
    
    requestAnimationFrame(() => {
      sheet.classList.add('active');
    });
    
    // Full ambient glow
    this.flash.classList.remove('active');
    void this.flash.offsetWidth;
    this.flash.classList.add('active');
    
    this.thunderGlow.classList.remove('active');
    void this.thunderGlow.offsetWidth;
    this.thunderGlow.classList.add('active');
    
    setTimeout(() => {
      this.flash.classList.remove('active');
    }, 350);
    
    setTimeout(() => sheet.remove(), 600);
  }
  
  stormBurst() {
    // Create multiple effects across the screen
    const positions = [
      { x: 20, y: 30 },
      { x: 50, y: 50 },
      { x: 80, y: 40 },
      { x: 35, y: 70 },
      { x: 65, y: 20 }
    ];
    
    // Ambient flash
    this.flash.classList.remove('active');
    void this.flash.offsetWidth;
    this.flash.classList.add('active');
    
    // Create orbs at different positions
    positions.forEach((pos, i) => {
      setTimeout(() => {
        if (this.isActive) {
          this.createGlowOrb(pos.x + (Math.random() * 10 - 5), pos.y + (Math.random() * 10 - 5));
        }
      }, i * 60);
    });
    
    // Secondary flash
    setTimeout(() => {
      this.flash.classList.remove('active');
      void this.flash.offsetWidth;
      this.flash.classList.add('active');
    }, 200);
    
    // Sheet lightning
    setTimeout(() => {
      if (this.isActive) this.sheetLightning();
    }, 300);
    
    setTimeout(() => {
      this.flash.classList.remove('active');
    }, 450);
  }
  
  setActive(active) {
    this.isActive = active;
    
    if (active) {
      this.scheduleNextStrike();
      this.scheduleAmbientFlicker();
    } else {
      clearTimeout(this.timeout);
      clearTimeout(this.flickerTimeout);
    }
  }
}

// ============================================
