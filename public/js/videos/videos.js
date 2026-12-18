let selectedVideoFiles = [];

async function loadVideos() {
  if (!elements.videoGalleryLoading) return;
  
  elements.videoGalleryLoading.classList.remove('hidden');
  elements.videoGalleryGrid.innerHTML = '';
  elements.videoGalleryEmpty.classList.add('hidden');
  
  try {
    const response = await fetch('/api/videos?order=desc');
    const videos = await response.json();
    
    state.videos = videos;
    elements.videoGalleryLoading.classList.add('hidden');
    
    if (videos.length === 0) {
      elements.videoGalleryEmpty.classList.remove('hidden');
      elements.videoCount.textContent = '0';
      return;
    }
    
    elements.videoCount.textContent = videos.length;
    renderVideoGallery(videos);
    
    // Start auto-play if currently on videos section
    const videosSection = document.getElementById('videos');
    if (videosSection && videosSection.classList.contains('active')) {
      startVideoGalleryAutoplay();
    }
    
  } catch (error) {
    console.error('Failed to load videos:', error);
    elements.videoGalleryLoading.classList.add('hidden');
    showToast('Failed to summon videos from the Pensieve', 'error');
  }
}

function renderVideoGallery(videos) {
  elements.videoGalleryGrid.innerHTML = '';
  
  videos.forEach((video, index) => {
    const card = createVideoCard(video, index);
    elements.videoGalleryGrid.appendChild(card);
  });
}

function createVideoCard(video, index) {
  const card = document.createElement('div');
  card.className = 'video-card';
  card.dataset.index = index;
  
  const formattedDate = formatMagicalDate(video.uploadedAt);
  const formattedSize = formatFileSize(video.fileSize);
  
  card.innerHTML = `
    <video 
      class="video-card-video" 
      muted 
      loop 
      playsinline 
      preload="metadata"
      data-src="${video.url}"
    >
      <source src="${video.url}" type="${video.mimeType}">
    </video>
    <div class="video-card-play">▶</div>
    <div class="video-card-overlay">
      <h3 class="video-card-title">${video.fileName}</h3>
      <div class="video-card-meta">
        <span>🕐 ${formattedDate}</span>
        <span>📊 ${formattedSize}</span>
      </div>
    </div>
    <button class="video-card-delete" data-id="${video.id}" title="Remove from Pensieve">🗑️</button>
  `;
  
  const videoEl = card.querySelector('.video-card-video');
  
  // Auto-play on hover
  card.addEventListener('mouseenter', () => {
    videoEl.play().catch(() => {});
    card.classList.add('playing');
  });
  
  card.addEventListener('mouseleave', () => {
    videoEl.pause();
    videoEl.currentTime = 0;
    card.classList.remove('playing');
  });
  
  // Click to open fullscreen
  card.addEventListener('click', (e) => {
    if (!e.target.classList.contains('video-card-delete')) {
      openVideoLightbox(index);
    }
  });
  
  // Delete button
  const deleteBtn = card.querySelector('.video-card-delete');
  deleteBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    deleteVideo(video.id);
  });
  
  return card;
}

async function deleteVideo(id) {
  if (!confirm('Are you sure you want to remove this video from the Pensieve?')) {
    return;
  }
  
  try {
    const response = await fetch(`/api/videos/${id}`, { method: 'DELETE' });
    const data = await response.json();
    
    if (data.success) {
      showToast('Video vanished from the Pensieve! ✨', 'success');
      loadVideos();
    } else {
      showToast(data.error || 'Failed to delete video', 'error');
    }
  } catch (error) {
    console.error('Delete failed:', error);
    showToast('The spell failed! Could not delete video.', 'error');
  }
}

// Video Auto-play functionality
function startVideoGalleryAutoplay() {
  const videoCards = document.querySelectorAll('.video-card-video');
  videoCards.forEach(video => {
    video.muted = true;
    video.play().catch(() => {});
  });
}

function stopVideoGalleryAutoplay() {
  const videoCards = document.querySelectorAll('.video-card-video');
  videoCards.forEach(video => {
    video.pause();
    video.currentTime = 0;
  });
}

// ============================================
// VIDEO UPLOAD
// ============================================

function initVideoUpload() {
  if (!elements.videoDropzone) return;
  
  // Dropzone click
  elements.videoDropzone.addEventListener('click', () => {
    elements.videoFileInput.click();
  });
  
  // File input change
  elements.videoFileInput.addEventListener('change', (e) => {
    const files = Array.from(e.target.files);
    if (files.length > 0) handleVideoFilesSelection(files);
  });
  
  // Drag and drop
  elements.videoDropzone.addEventListener('dragover', (e) => {
    e.preventDefault();
    elements.videoDropzone.classList.add('dragover');
  });
  
  elements.videoDropzone.addEventListener('dragleave', () => {
    elements.videoDropzone.classList.remove('dragover');
  });
  
  elements.videoDropzone.addEventListener('drop', (e) => {
    e.preventDefault();
    elements.videoDropzone.classList.remove('dragover');
    
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) handleVideoFilesSelection(files);
  });
  
  // Clear preview
  elements.clearVideoPreview.addEventListener('click', clearVideoSelection);
  
  // Upload button
  elements.videoUploadBtn.addEventListener('click', uploadVideos);
}

function handleVideoFilesSelection(files) {
  const allowedTypes = ['video/mp4', 'video/webm', 'video/ogg'];
  const maxSize = 100 * 1024 * 1024; // 100MB per file
  
  let validFiles = [];
  let errors = [];
  
  files.forEach(file => {
    if (!allowedTypes.includes(file.type)) {
      errors.push(`${file.name}: Invalid format (only MP4, WebM, OGG allowed)`);
    } else if (file.size > maxSize) {
      errors.push(`${file.name}: Exceeds 100MB limit`);
    } else {
      validFiles.push(file);
    }
  });
  
  if (errors.length > 0) {
    showVideoUploadStatus(errors.join('<br>'), 'error');
  }
  
  if (validFiles.length === 0) return;
  
  // Add to existing selection
  selectedVideoFiles = [...selectedVideoFiles, ...validFiles];
  
  hideVideoUploadStatus();
  updateVideoPreviewGrid();
}

function updateVideoPreviewGrid() {
  if (!elements.videoPreviewGrid) return;
  
  elements.videoPreviewGrid.innerHTML = '';
  
  selectedVideoFiles.forEach((file, index) => {
    const item = document.createElement('div');
    item.className = 'video-preview-item';
    
    // Create video preview
    const video = document.createElement('video');
    video.muted = true;
    video.src = URL.createObjectURL(file);
    video.addEventListener('loadeddata', () => {
      video.currentTime = 1; // Show frame at 1 second
    });
    
    const nameLabel = document.createElement('div');
    nameLabel.className = 'video-name';
    nameLabel.textContent = file.name;
    
    const removeBtn = document.createElement('button');
    removeBtn.className = 'remove-video';
    removeBtn.innerHTML = '✕';
    removeBtn.title = `Remove ${file.name}`;
    removeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      removeVideoFile(index);
    });
    
    item.appendChild(video);
    item.appendChild(nameLabel);
    item.appendChild(removeBtn);
    item.title = `${file.name} (${formatFileSize(file.size)})`;
    elements.videoPreviewGrid.appendChild(item);
  });
  
  // Update summary
  const totalSize = selectedVideoFiles.reduce((sum, f) => sum + f.size, 0);
  elements.videoPreviewCount.textContent = `${selectedVideoFiles.length} video${selectedVideoFiles.length !== 1 ? 's' : ''} selected`;
  elements.videoPreviewTotalSize.textContent = formatFileSize(totalSize);
  
  // Show/hide preview and enable/disable upload button
  if (selectedVideoFiles.length > 0) {
    elements.videoUploadPreview.classList.remove('hidden');
    elements.videoUploadBtn.disabled = false;
  } else {
    elements.videoUploadPreview.classList.add('hidden');
    elements.videoUploadBtn.disabled = true;
  }
}

function removeVideoFile(index) {
  selectedVideoFiles.splice(index, 1);
  updateVideoPreviewGrid();
  
  if (selectedVideoFiles.length === 0) {
    hideVideoUploadStatus();
  }
}

function clearVideoSelection() {
  selectedVideoFiles = [];
  elements.videoFileInput.value = '';
  elements.videoUploadPreview.classList.add('hidden');
  elements.videoUploadBtn.disabled = true;
  hideVideoUploadStatus();
}

async function uploadVideos() {
  if (selectedVideoFiles.length === 0) return;
  
  const fileCount = selectedVideoFiles.length;
  elements.videoUploadBtn.disabled = true;
  elements.videoUploadBtn.textContent = `Storing ${fileCount} memor${fileCount !== 1 ? 'ies' : 'y'}...`;
  
  const formData = new FormData();
  selectedVideoFiles.forEach(file => {
    formData.append('videos', file);
  });
  
  try {
    const response = await fetch('/api/videos/upload', {
      method: 'POST',
      body: formData
    });
    
    const data = await response.json();
    
    if (data.success) {
      const count = data.count || data.videos.length;
      showVideoUploadStatus(`✨ ${count} video${count !== 1 ? 's' : ''} successfully stored in the Pensieve!`, 'success');
      showToast(`${count} new video${count !== 1 ? 's' : ''} added to the Pensieve!`, 'success');
      clearVideoSelection();
      loadVideos();
    } else {
      showVideoUploadStatus(data.error || 'Storage spell failed!', 'error');
    }
  } catch (error) {
    console.error('Upload failed:', error);
    showVideoUploadStatus('The spell backfired! Upload failed.', 'error');
  }
  
  elements.videoUploadBtn.disabled = false;
  elements.videoUploadBtn.innerHTML = '<span class="btn-glow"></span>Store in Pensieve';
}

function showVideoUploadStatus(message, type) {
  elements.videoUploadStatus.innerHTML = message;
  elements.videoUploadStatus.className = `upload-status ${type}`;
  elements.videoUploadStatus.classList.remove('hidden');
  
  if (type === 'success') {
    setTimeout(hideVideoUploadStatus, 5000);
  }
}

function hideVideoUploadStatus() {
  if (elements.videoUploadStatus) {
    elements.videoUploadStatus.classList.add('hidden');
  }
}

// ============================================
// VIDEO LIGHTBOX
// ============================================

function initVideoLightbox() {
  const lightbox = document.getElementById('videoLightbox');
  const closeBtn = document.querySelector('.video-lightbox-close');
  const overlay = document.querySelector('.video-lightbox-overlay');
  const fullscreenBtn = document.getElementById('videoFullscreenBtn');
  
  if (!lightbox) {
    console.log('Video lightbox not found');
    return;
  }
  
  // Close button click
  if (closeBtn) {
    closeBtn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      closeVideoLightbox();
    });
  }
  
  // Overlay click to close
  if (overlay) {
    overlay.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      closeVideoLightbox();
    });
  }
  
  // Fullscreen button click
  if (fullscreenBtn) {
    fullscreenBtn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      toggleVideoFullscreen();
    });
  }
  
  // Prevent clicks on video container from closing
  const videoContainer = lightbox.querySelector('.video-lightbox-container');
  if (videoContainer) {
    videoContainer.addEventListener('click', (e) => {
      e.stopPropagation();
    });
  }
  
  // Prevent clicks on content area from closing
  const content = lightbox.querySelector('.video-lightbox-content');
  if (content) {
    content.addEventListener('click', (e) => {
      e.stopPropagation();
    });
  }
  
  // Keyboard navigation
  document.addEventListener('keydown', (e) => {
    if (!lightbox.classList.contains('active')) return;
    
    if (e.key === 'Escape') {
      e.preventDefault();
      closeVideoLightbox();
    }
    if (e.key === 'f' || e.key === 'F') {
      e.preventDefault();
      toggleVideoFullscreen();
    }
  });
  
  // Handle fullscreen change event
  document.addEventListener('fullscreenchange', handleFullscreenChange);
  document.addEventListener('webkitfullscreenchange', handleFullscreenChange);
  
  console.log('Video lightbox initialized');
}

// Toggle video fullscreen mode
function toggleVideoFullscreen() {
  const video = document.getElementById('fullscreenVideo');
  const container = document.querySelector('.video-lightbox-container');
  
  if (!video) return;
  
  // Try to fullscreen the video element directly for best experience
  if (!document.fullscreenElement && !document.webkitFullscreenElement) {
    // Enter fullscreen
    if (video.requestFullscreen) {
      video.requestFullscreen();
    } else if (video.webkitRequestFullscreen) {
      video.webkitRequestFullscreen();
    } else if (video.webkitEnterFullscreen) {
      // iOS Safari
      video.webkitEnterFullscreen();
    } else if (container.requestFullscreen) {
      container.requestFullscreen();
    }
  } else {
    // Exit fullscreen
    if (document.exitFullscreen) {
      document.exitFullscreen();
    } else if (document.webkitExitFullscreen) {
      document.webkitExitFullscreen();
    }
  }
}

// Handle fullscreen state change
function handleFullscreenChange() {
  const fullscreenBtn = document.getElementById('videoFullscreenBtn');
  if (!fullscreenBtn) return;
  
  if (document.fullscreenElement || document.webkitFullscreenElement) {
    fullscreenBtn.innerHTML = '⛶';
    fullscreenBtn.title = 'Exit Full Screen';
  } else {
    fullscreenBtn.innerHTML = '⛶';
    fullscreenBtn.title = 'Enter Full Screen';
  }
}

function openVideoLightbox(index) {
  state.currentVideoIndex = index;
  const video = state.videos[index];
  
  if (!video) return;
  
  // Stop gallery autoplay
  stopVideoGalleryAutoplay();
  
  // Set video source
  const fullscreenVideo = elements.fullscreenVideo;
  if (!fullscreenVideo) {
    console.error('Fullscreen video element not found');
    return;
  }
  
  fullscreenVideo.innerHTML = `<source src="${video.url}" type="${video.mimeType}">`;
  fullscreenVideo.load();
  
  // Set info
  if (elements.videoLightboxTitle) {
    elements.videoLightboxTitle.textContent = video.fileName;
  }
  if (elements.videoLightboxDate) {
    elements.videoLightboxDate.textContent = `🕐 ${formatMagicalDate(video.uploadedAt)}`;
  }
  if (elements.videoLightboxSize) {
    elements.videoLightboxSize.textContent = `📊 ${formatFileSize(video.fileSize)}`;
  }
  
  // Show lightbox
  elements.videoLightbox.classList.add('active');
  document.body.style.overflow = 'hidden';
  document.body.style.pointerEvents = 'auto';
  
  // Start playing the video
  setTimeout(() => {
    fullscreenVideo.play().catch(() => {});
  }, 300);
}

function closeVideoLightbox() {
  const fullscreenVideo = elements.fullscreenVideo;
  
  // Stop and clear the video completely
  if (fullscreenVideo) {
    fullscreenVideo.pause();
    fullscreenVideo.currentTime = 0;
    fullscreenVideo.innerHTML = ''; // Clear the source
    fullscreenVideo.load(); // Reset the video element
  }
  
  // Hide lightbox
  if (elements.videoLightbox) {
    elements.videoLightbox.classList.remove('active');
  }
  
  // Restore body scrolling and interaction
  document.body.style.overflow = '';
  document.body.style.pointerEvents = '';
  
  // Resume gallery autoplay if still on videos section
  const videosSection = document.getElementById('videos');
  if (videosSection && videosSection.classList.contains('active')) {
    setTimeout(() => {
      startVideoGalleryAutoplay();
    }, 100);
  }
}
