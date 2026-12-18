// Background Music
// ============================================

function initBackgroundMusic() {
  if (!elements.bgMusic || !elements.musicToggle) return;
  
  const audio = elements.bgMusic;
  
  // Set initial audio properties
  audio.volume = 0.5;
  audio.loop = true;
  audio.preload = 'auto';
  
  // Check if user previously paused the music
  const savedMusicState = localStorage.getItem('hp-gallery-music');
  const shouldPlay = savedMusicState !== 'paused';
  
  // Set initial visual state
  if (shouldPlay) {
    elements.musicToggle.classList.add('playing');
    state.music.isPlaying = true;
  }
  
  // Toggle button click handler
  elements.musicToggle.addEventListener('click', toggleMusic);
  
  // Function to attempt playing audio
  const attemptPlay = () => {
    if (!shouldPlay || audio.paused === false) return;
    
    audio.play()
      .then(() => {
        console.log('🎵 Music started playing');
        state.music.isPlaying = true;
        state.music.hasInteracted = true;
        elements.musicToggle.classList.add('playing');
      })
      .catch((error) => {
        console.log('Autoplay blocked, waiting for interaction:', error.message);
      });
  };
  
  // Try to play when audio is loaded
  audio.addEventListener('canplaythrough', attemptPlay, { once: true });
  
  // Try to play when metadata is loaded
  audio.addEventListener('loadeddata', attemptPlay, { once: true });
  
  // Enable audio on user interaction (required by most browsers)
  const enableOnInteraction = (e) => {
    if (shouldPlay && !state.music.hasInteracted) {
      console.log('User interaction detected, starting music...');
      state.music.hasInteracted = true;
      
      audio.play()
        .then(() => {
          console.log('✨ Music playing after interaction');
          state.music.isPlaying = true;
          elements.musicToggle.classList.add('playing');
        })
        .catch((err) => {
          console.log('Play failed:', err.message);
        });
    }
  };
  
  // Add listeners for user interactions
  const interactionEvents = ['click', 'touchstart', 'keydown', 'mousedown'];
  interactionEvents.forEach(event => {
    document.addEventListener(event, enableOnInteraction, { once: true, passive: true });
  });
  
  // Handle audio ended (backup for loop attribute)
  audio.addEventListener('ended', () => {
    if (state.music.isPlaying) {
      audio.currentTime = 0;
      audio.play().catch(() => {});
    }
  });
  
  // Sync state with actual audio events
  audio.addEventListener('play', () => {
    state.music.isPlaying = true;
    elements.musicToggle.classList.add('playing');
  });
  
  audio.addEventListener('pause', () => {
    state.music.isPlaying = false;
    elements.musicToggle.classList.remove('playing');
  });
  
  // Handle errors
  audio.addEventListener('error', (e) => {
    console.error('Audio error:', e.target.error);
    elements.musicToggle.classList.remove('playing');
  });
  
  // Force load the audio
  audio.load();
  
  // Initial play attempt
  setTimeout(attemptPlay, 100);
}

// Force play audio - simplified
function forcePlay() {
  if (!elements.bgMusic) return;
  
  const playPromise = elements.bgMusic.play();
  
  if (playPromise !== undefined) {
    playPromise
      .then(() => {
        console.log('✨ Auto-play successful');
        state.music.isPlaying = true;
        elements.musicToggle.classList.add('playing');
      })
      .catch((error) => {
        console.log('Auto-play blocked, waiting for user interaction...', error.message);
        // Keep the visual state ready
        elements.musicToggle.classList.add('playing');
      });
  }
}

function tryAutoPlay() {
  if (!elements.bgMusic) return;
  
  const playPromise = elements.bgMusic.play();
  
  if (playPromise !== undefined) {
    playPromise
      .then(() => {
        state.music.isPlaying = true;
        state.music.hasInteracted = true;
        elements.musicToggle.classList.add('playing');
        localStorage.setItem('hp-gallery-music', 'playing');
      })
      .catch((error) => {
        console.log('Autoplay blocked - waiting for user interaction');
        // Keep the button showing as "should be playing"
        // It will start on first interaction
      });
  }
}

function toggleMusic() {
  if (state.music.isPlaying) {
    pauseMusic();
  } else {
    playMusic();
  }
}

function playMusic(silent = false) {
  if (!elements.bgMusic) return;
  
  const playPromise = elements.bgMusic.play();
  
  if (playPromise !== undefined) {
    playPromise
      .then(() => {
        state.music.isPlaying = true;
        elements.musicToggle.classList.add('playing');
        localStorage.setItem('hp-gallery-music', 'playing');
        if (!silent) {
          showToast('🎵 Magical music playing...', 'success');
        }
      })
      .catch((error) => {
        console.log('Play prevented:', error);
        if (!silent) {
          showToast('Click anywhere to enable music', 'info');
        }
      });
  }
}

function pauseMusic() {
  if (!elements.bgMusic) return;
  
  elements.bgMusic.pause();
  state.music.isPlaying = false;
  elements.musicToggle.classList.remove('playing');
  localStorage.setItem('hp-gallery-music', 'paused');
  showToast('🔇 Music paused', 'info');
}

// ============================================
// Toast Notifications
// ============================================
