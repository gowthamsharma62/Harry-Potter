/**
 * Hogwarts Magical Gallery - Main Application
 * A Harry Potter-themed image gallery with magical effects
 */

// ============================================
// Application State
// ============================================

const state = {
  images: [],
  currentImageIndex: 0,
  videos: [],
  currentVideoIndex: 0,
  effects: {
    rain: true,
    particles: true,
    glow: true,
    animations: true,
    night: false,
    storm: true
  },
  music: {
    isPlaying: false,
    hasInteracted: false
  }
};

// ============================================
// DOM Elements
// ============================================

const elements = {
  // Navigation
  navLinks: document.querySelectorAll('.nav-link'),
  navbarToggle: document.querySelector('.navbar-toggle'),
  navbarMenu: document.querySelector('.navbar-menu'),
  
  // Sections
  sections: document.querySelectorAll('.section'),
  
  // Gallery
  galleryGrid: document.getElementById('gallery-grid'),
  galleryEmpty: document.getElementById('gallery-empty'),
  galleryLoading: document.getElementById('gallery-loading'),
  sortSelect: document.getElementById('sortSelect'),
  imageCount: document.getElementById('imageCount'),
  
  // Upload
  dropzone: document.getElementById('dropzone'),
  fileInput: document.getElementById('fileInput'),
  uploadPreview: document.getElementById('uploadPreview'),
  previewGrid: document.getElementById('previewGrid'),
  previewCount: document.getElementById('previewCount'),
  previewTotalSize: document.getElementById('previewTotalSize'),
  clearPreview: document.getElementById('clearPreview'),
  uploadBtn: document.getElementById('uploadBtn'),
  storageInfo: document.getElementById('storageInfo'),
  storageUsed: document.getElementById('storageUsed'),
  storageUsedText: document.getElementById('storageUsedText'),
  imageUrl: document.getElementById('imageUrl'),
  imageName: document.getElementById('imageName'),
  addUrlBtn: document.getElementById('addUrlBtn'),
  uploadStatus: document.getElementById('uploadStatus'),
  
  // Lightbox
  lightbox: document.getElementById('lightbox'),
  lightboxImage: document.getElementById('lightboxImage'),
  lightboxTitle: document.getElementById('lightboxTitle'),
  lightboxDate: document.getElementById('lightboxDate'),
  lightboxSize: document.getElementById('lightboxSize'),
  lightboxSource: document.getElementById('lightboxSource'),
  lightboxClose: document.querySelector('.lightbox-close'),
  lightboxPrev: document.querySelector('.lightbox-prev'),
  lightboxNext: document.querySelector('.lightbox-next'),
  lightboxLoading: document.querySelector('.lightbox-loading'),
  
  // Effects containers
  rainContainer: document.getElementById('rain-container'),
  particlesContainer: document.getElementById('particles-container'),
  stormContainer: document.getElementById('storm-container'),
  
  // Effect toggles
  toggleRain: document.getElementById('toggleRain'),
  toggleParticles: document.getElementById('toggleParticles'),
  toggleGlow: document.getElementById('toggleGlow'),
  toggleAnimations: document.getElementById('toggleAnimations'),
  toggleNight: document.getElementById('toggleNight'),
  toggleStorm: document.getElementById('toggleStorm'),
  
  // Toast
  toastContainer: document.getElementById('toastContainer'),
  
  // Music
  bgMusic: document.getElementById('bgMusic'),
  musicToggle: document.getElementById('musicToggle'),
  
  // Video Gallery
  videoGalleryGrid: document.getElementById('video-gallery-grid'),
  videoGalleryEmpty: document.getElementById('video-gallery-empty'),
  videoGalleryLoading: document.getElementById('video-gallery-loading'),
  videoCount: document.getElementById('videoCount'),
  
  // Video Upload
  videoDropzone: document.getElementById('videoDropzone'),
  videoFileInput: document.getElementById('videoFileInput'),
  videoUploadPreview: document.getElementById('videoUploadPreview'),
  videoPreviewGrid: document.getElementById('videoPreviewGrid'),
  videoPreviewCount: document.getElementById('videoPreviewCount'),
  videoPreviewTotalSize: document.getElementById('videoPreviewTotalSize'),
  clearVideoPreview: document.getElementById('clearVideoPreview'),
  videoUploadBtn: document.getElementById('videoUploadBtn'),
  videoUploadStatus: document.getElementById('videoUploadStatus'),
  
  // Video Lightbox
  videoLightbox: document.getElementById('videoLightbox'),
  fullscreenVideo: document.getElementById('fullscreenVideo'),
  videoLightboxTitle: document.getElementById('videoLightboxTitle'),
  videoLightboxDate: document.getElementById('videoLightboxDate'),
  videoLightboxSize: document.getElementById('videoLightboxSize'),
  videoLightboxClose: document.querySelector('.video-lightbox-close'),
  videoLightboxOverlay: document.querySelector('.video-lightbox-overlay')
};

// ============================================
// Initialization
// ============================================

document.addEventListener('DOMContentLoaded', () => {
  initNavigation();
  initBooksSection();
  initUpload();
  initLightbox();
  initEffects();
  loadImages();
  initParticles();
  initLightningStorm();
  initBackgroundMusic();
  initBackgroundVideo();
  initFireTrailCursor();
  
  // Video Gallery
  initVideoUpload();
  initVideoLightbox();
  loadVideos();
  
  applyReducedMotionMode();
  loadEffectPreferences();
  
  // Handle URL hash navigation
  handleHashNavigation();
});
