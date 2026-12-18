// Shared Background Video
// ============================================

function initBackgroundVideo() {
  const video = document.getElementById('bgVideo');
  if (!video) {
    console.log('Video element not found');
    return;
  }
  
  console.log('Initializing background video...');
  
  // Ensure video attributes are set
  video.muted = true;
  video.loop = true;
  video.playsInline = true;
  video.autoplay = true;
  video.preload = 'auto';
  
  // Force load the video
  video.load();
  
  // Try to play video
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const playVideo = () => {
    if (reducedMotion) {
      video.pause();
      return;
    }

    video.play().then(() => {
      console.log('🎬 Background video playing successfully');
    }).catch((error) => {
      console.log('Video autoplay blocked:', error.message);
    });
  };
  
  // Play when video is ready
  video.addEventListener('canplay', () => {
    console.log('Video can play');
    playVideo();
  });
  
  video.addEventListener('loadeddata', () => {
    console.log('Video data loaded');
    playVideo();
  });
  
  video.addEventListener('error', (e) => {
    console.error('Video error:', e);
  });
  
  // Play on user interaction (for browsers that block autoplay)
  const playOnInteraction = () => {
    if (!reducedMotion) {
      video.play().catch(error => {
        console.warn('Background video could not start:', error.message);
      });
    }
  };
  
  document.addEventListener('click', playOnInteraction, { once: true });
  document.addEventListener('touchstart', playOnInteraction, { once: true });
  document.addEventListener('scroll', playOnInteraction, { once: true });
  
  // Attempt immediate play
  setTimeout(playVideo, 500);
  
  // Restart if ended (backup for loop)
  video.addEventListener('ended', () => {
    video.currentTime = 0;
    video.play().catch(() => {});
  });
  
  // Store reference for navigation control
  window.bgVideo = video;
}

// Control video based on active section
function updateVideoPlayback() {
  const video = window.bgVideo || document.getElementById('bgVideo');
  if (!video) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (reducedMotion) {
    video.pause();
    return;
  }

  video.play().catch(error => {
    console.warn('Background video could not start:', error.message);
  });
}
