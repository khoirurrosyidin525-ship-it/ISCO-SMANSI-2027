(() => {
  const musicControl = document.querySelector('.music-control');
  if (!musicControl) return;

  const musicToggle = document.getElementById('musicToggle');
  const musicStatus = document.getElementById('musicStatus');
  const backgroundAudio = document.getElementById('backgroundAudio');
  const audioSource = encodeURI(musicControl.dataset.audioSrc.trim());
  const storageKey = 'isco-smansi-backsound';
  let resumeTime = 0;
  let hasStartedAfterGesture = false;

  function updateControl(isPlaying, statusText) {
    musicControl.classList.toggle('is-playing', Boolean(isPlaying));
    musicToggle.textContent = isPlaying ? 'Ⅱ' : '♫';
    musicToggle.setAttribute('aria-label', isPlaying ? 'Jeda backsound' : 'Putar backsound');
    musicStatus.textContent = statusText;
  }

  function saveState(isPlaying) {
    if (!audioSource) return;
    sessionStorage.setItem(storageKey, JSON.stringify({
      source: audioSource,
      currentTime: backgroundAudio.currentTime || 0,
      isPlaying
    }));
  }

  function startPlayback(restoreTime) {
    if (!backgroundAudio.getAttribute('src')) {
      backgroundAudio.src = audioSource;
    }

    const play = () => {
      if (Number.isFinite(restoreTime) && restoreTime > 0) {
        const duration = Number.isFinite(backgroundAudio.duration) ? backgroundAudio.duration : restoreTime;
        backgroundAudio.currentTime = Math.min(restoreTime, Math.max(0, duration - 0.1));
      }

      backgroundAudio.play().then(() => {
        resumeTime = backgroundAudio.currentTime;
        updateControl(true, 'Backsound sedang diputar');
        saveState(true);
      }).catch(() => {
        updateControl(false, 'Tekan tombol untuk melanjutkan backsound');
      });
    };

    if (backgroundAudio.readyState >= 1) {
      play();
    } else {
      backgroundAudio.addEventListener('loadedmetadata', play, { once: true });
      backgroundAudio.load();
    }
  }

  musicToggle.addEventListener('click', () => {
    if (!audioSource) {
      updateControl(false, 'Isi nama file audio pada data-audio-src.');
      return;
    }

    if (backgroundAudio.paused) {
      startPlayback(resumeTime);
    } else {
      backgroundAudio.pause();
      resumeTime = backgroundAudio.currentTime;
      updateControl(false, 'Backsound dijeda');
      saveState(false);
    }
  });

  backgroundAudio.addEventListener('error', () => {
    updateControl(false, 'File backsound tidak ditemukan. Periksa data-audio-src.');
  });

  document.addEventListener('pointerdown', (event) => {
    if (event.target.closest('#musicToggle')) return;
    if (!audioSource || hasStartedAfterGesture || !backgroundAudio.paused) return;
    hasStartedAfterGesture = true;
    startPlayback(resumeTime);
  }, { once: true });

  window.addEventListener('pagehide', () => {
    saveState(!backgroundAudio.paused);
  });

  const savedStateText = sessionStorage.getItem(storageKey);
  if (savedStateText) {
    let savedState;
    try {
      savedState = JSON.parse(savedStateText);
    } catch {
      sessionStorage.removeItem(storageKey);
      updateControl(false, 'Status backsound tidak dapat dipulihkan.');
    }

    if (savedState && savedState.source === audioSource && savedState.isPlaying) {
      resumeTime = savedState.currentTime;
      startPlayback(savedState.currentTime);
    } else if (savedState && savedState.source === audioSource) {
      resumeTime = savedState.currentTime;
      updateControl(false, 'Backsound dijeda');
    }
  }
})();