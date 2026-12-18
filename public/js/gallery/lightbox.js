function initLightbox() {
  // Close button
  elements.lightboxClose.addEventListener('click', closeLightbox);
  
  // Overlay click
  document.querySelector('.lightbox-overlay').addEventListener('click', closeLightbox);
  
  // Navigation
  elements.lightboxPrev.addEventListener('click', () => navigateLightbox(-1));
  elements.lightboxNext.addEventListener('click', () => navigateLightbox(1));
  
  // Keyboard navigation
  document.addEventListener('keydown', (e) => {
    if (!elements.lightbox.classList.contains('active')) return;
    
    switch (e.key) {
      case 'Escape':
        closeLightbox();
        break;
      case 'ArrowLeft':
        navigateLightbox(-1);
        break;
      case 'ArrowRight':
        navigateLightbox(1);
        break;
    }
  });
}

function openLightbox(index) {
  state.currentImageIndex = index;
  const image = state.images[index];
  
  if (!image) return;
  
  // Show loading
  elements.lightboxLoading.classList.remove('hidden');
  
  // Set image
  elements.lightboxImage.src = '';
  elements.lightboxImage.src = image.url;
  
  elements.lightboxImage.onload = () => {
    elements.lightboxLoading.classList.add('hidden');
  };
  
  elements.lightboxImage.onerror = () => {
    elements.lightboxLoading.classList.add('hidden');
    elements.lightboxImage.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"%3E%3Crect fill="%231a1a24" width="400" height="300"/%3E%3Ctext x="200" y="150" text-anchor="middle" dy=".3em" fill="%23d4af37" font-size="40"%3E✨ Image not found%3C/text%3E%3C/svg%3E';
  };
  
  // Set info
  elements.lightboxTitle.textContent = image.fileName;
  elements.lightboxDate.textContent = `🕐 ${formatMagicalDate(image.uploadedAt)}`;
  elements.lightboxSize.textContent = image.fileSize ? `📊 ${formatFileSize(image.fileSize)}` : '';
  elements.lightboxSource.textContent = `🔮 ${image.source || 'Archive'}`;
  
  // Show lightbox
  elements.lightbox.classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeLightbox() {
  elements.lightbox.classList.remove('active');
  document.body.style.overflow = '';
}

function navigateLightbox(direction) {
  let newIndex = state.currentImageIndex + direction;
  
  if (newIndex < 0) {
    newIndex = state.images.length - 1;
  } else if (newIndex >= state.images.length) {
    newIndex = 0;
  }
  
  openLightbox(newIndex);
}

// ============================================
