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

function initWandSparkles() {
  document.addEventListener('click', createSparkle);
}

function createSparkle(e) {
  const colors = ['#d4af37', '#ffd700', '#fff8dc', '#f4d03f', '#ffffff'];
  const sparkleCount = 8;
  
  for (let i = 0; i < sparkleCount; i++) {
    const sparkle = document.createElement('div');
    sparkle.className = 'wand-sparkle';
    
    const size = Math.random() * 8 + 4;
    const color = colors[Math.floor(Math.random() * colors.length)];
    const angle = (Math.PI * 2 * i) / sparkleCount;
    const velocity = Math.random() * 60 + 30;
    const tx = Math.cos(angle) * velocity;
    const ty = Math.sin(angle) * velocity;
    
    sparkle.style.cssText = `
      position: fixed;
      left: ${e.clientX}px;
      top: ${e.clientY}px;
      width: ${size}px;
      height: ${size}px;
      background: ${color};
      border-radius: 50%;
      pointer-events: none;
      z-index: 10000;
      box-shadow: 0 0 ${size}px ${color}, 0 0 ${size * 2}px ${color};
      animation: sparkle-burst 0.6s ease-out forwards;
      --tx: ${tx}px;
      --ty: ${ty}px;
    `;
    
    document.body.appendChild(sparkle);
    
    setTimeout(() => sparkle.remove(), 600);
  }
}

// ============================================
