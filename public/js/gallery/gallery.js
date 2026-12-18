// Image Gallery
// ============================================

async function loadImages() {
  elements.galleryLoading.classList.remove('hidden');
  elements.galleryGrid.innerHTML = '';
  elements.galleryEmpty.classList.add('hidden');
  
  try {
    const sortValue = elements.sortSelect.value;
    const [sortBy, order] = sortValue.split('-');
    
    const response = await fetch(`/api/images?sort=${sortBy}&order=${order}`);
    const images = await response.json();
    
    state.images = images;
    elements.galleryLoading.classList.add('hidden');
    
    if (images.length === 0) {
      elements.galleryEmpty.classList.remove('hidden');
      elements.imageCount.textContent = '0';
      return;
    }
    
    elements.imageCount.textContent = images.length;
    renderGallery(images);
    
  } catch (error) {
    console.error('Failed to load images:', error);
    elements.galleryLoading.classList.add('hidden');
    showToast('Failed to summon images from the archive', 'error');
  }
}

function renderGallery(images) {
  elements.galleryGrid.innerHTML = '';
  
  images.forEach((image, index) => {
    const card = createGalleryCard(image, index);
    elements.galleryGrid.appendChild(card);
  });
}

function createGalleryCard(image, index) {
  const card = document.createElement('div');
  card.className = 'gallery-card loading';
  card.dataset.index = index;
  
  const formattedDate = formatMagicalDate(image.uploadedAt);
  const formattedSize = formatFileSize(image.fileSize);
  
  card.innerHTML = `
    <img 
      class="gallery-card-image lazy" 
      data-src="${image.url}" 
      alt="${image.fileName}"
      loading="lazy"
    >
    <div class="gallery-card-overlay">
      <h3 class="gallery-card-title">${image.fileName}</h3>
      <div class="gallery-card-meta">
        <span>🕐 ${formattedDate}</span>
        <span>📊 ${formattedSize}</span>
      </div>
    </div>
    <button class="gallery-card-delete" data-id="${image.id}" title="Remove from archive">🗑️</button>
  `;
  
  // Lazy load image
  const img = card.querySelector('.gallery-card-image');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        img.src = img.dataset.src;
        img.onload = () => {
          img.classList.add('loaded');
          card.classList.remove('loading');
        };
        img.onerror = () => {
          img.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"%3E%3Crect fill="%231a1a24" width="100" height="100"/%3E%3Ctext x="50" y="50" text-anchor="middle" dy=".3em" fill="%23d4af37" font-size="30"%3E✨%3C/text%3E%3C/svg%3E';
          img.classList.add('loaded');
          card.classList.remove('loading');
        };
        observer.unobserve(img);
      }
    });
  }, { rootMargin: '100px' });
  
  observer.observe(img);
  
  // Click to open lightbox
  card.addEventListener('click', (e) => {
    if (!e.target.classList.contains('gallery-card-delete')) {
      openLightbox(index);
    }
  });
  
  // Delete button
  const deleteBtn = card.querySelector('.gallery-card-delete');
  deleteBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    deleteImage(image.id);
  });
  
  return card;
}

async function deleteImage(id) {
  if (!confirm('Are you sure you want to remove this image from the archive?')) {
    return;
  }
  
  try {
    const response = await fetch(`/api/images/${id}`, { method: 'DELETE' });
    const data = await response.json();
    
    if (data.success) {
      showToast('Image vanished from the archive! ✨', 'success');
      loadImages();
    } else {
      showToast(data.error || 'Failed to delete image', 'error');
    }
  } catch (error) {
    console.error('Delete failed:', error);
    showToast('The spell failed! Could not delete image.', 'error');
  }
}

// Sort change handler
elements.sortSelect.addEventListener('change', loadImages);

// ============================================
