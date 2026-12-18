// ============================================
// Navigation
// ============================================

function initNavigation() {
  // Nav link clicks
  elements.navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      const section = link.dataset.section;
      if (!section) return;

      e.preventDefault();
      navigateToSection(section);
      
      // Close mobile menu
      elements.navbarMenu.classList.remove('active');
      elements.navbarToggle.classList.remove('active');
    });
  });
  
  // Hero and other section buttons
  document.querySelectorAll('[data-section]').forEach(btn => {
    if (!btn.classList.contains('nav-link')) {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const section = btn.dataset.section;
        navigateToSection(section);
      });
    }
  });
  
  // Mobile menu toggle
  elements.navbarToggle.addEventListener('click', () => {
    elements.navbarToggle.classList.toggle('active');
    elements.navbarMenu.classList.toggle('active');
  });
  
  // Close mobile menu on outside click
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.navbar')) {
      elements.navbarMenu.classList.remove('active');
      elements.navbarToggle.classList.remove('active');
    }
  });
}

function navigateToSection(sectionId) {
  // Update nav links
  elements.navLinks.forEach(link => {
    link.classList.toggle('active', link.dataset.section === sectionId);
  });
  
  // Update sections
  elements.sections.forEach(section => {
    section.classList.toggle('active', section.id === sectionId);
  });
  
  // Keep the shared background video running across sections.
  updateVideoPlayback();
  
  // Handle video gallery auto-play
  if (sectionId === 'videos') {
    startVideoGalleryAutoplay();
  } else {
    stopVideoGalleryAutoplay();
  }
  
  // Update URL hash
  history.pushState(null, null, `#${sectionId}`);
  
  // Scroll to top
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Make navigateToSection available globally for onclick handlers
window.navigateToSection = navigateToSection;

function handleHashNavigation() {
  const hash = window.location.hash.slice(1);
  if (hash && document.getElementById(hash)) {
    navigateToSection(hash);
  }
  
  // Handle back/forward navigation
  window.addEventListener('popstate', () => {
    const hash = window.location.hash.slice(1) || 'home';
    navigateToSection(hash);
  });
}

// ============================================
