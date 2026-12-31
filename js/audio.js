/* Aasaan Urdu - Offline Native Urdu Audio Engine + Chimes + Auto-Play + AudioFocus/MediaSession */
(function () {
  let currentAudio = null;
  let activeEl = null;
  let audioCtx = null;
  let slowMode = false;
  let autoPlayTimer = null;
  let autoPlayActive = false;
  let autoStopCb = null;
  let playbackGen = 0;
  let autoPlayGen = 0;
  let wakeLock = null;
  const tabId = 'urdu_' + Math.random().toString(36).slice(2, 9);
  const bc = typeof BroadcastChannel === 'function' ? new BroadcastChannel('aasaan_urdu_audio') : null;

  function broadcastPlay() {
    if (bc) {
      try { bc.postMessage({ type: 'play', tabId }); } catch { /* ignore */ }
    }
    try { localStorage.setItem('aasaan_urdu_audio_lock', tabId + ':' + Date.now()); } catch { /* ignore */ }
  }

  if (bc) {
    bc.onmessage = (ev) => {
      if (ev.data && ev.data.type === 'play' && ev.data.tabId !== tabId) {
        stopAutoPlay();
      }
    };
  }
  window.addEventListener('storage', (ev) => {
    if (ev.key === 'aasaan_urdu_audio_lock' && ev.newValue && !ev.newValue.startsWith(tabId + ':')) {
      stopAutoPlay();
    }
  });

  function getCtx() {
    if (!audioCtx && (window.AudioContext || window.webkitAudioContext)) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function suspendCtx() {
    if (audioCtx && audioCtx.state === 'running' && typeof audioCtx.suspend === 'function') {
      audioCtx.suspend().catch(() => {});
    }
  }

  function releaseWakeLock() {
    if (wakeLock) {
      const wl = wakeLock;
      wakeLock = null;
      try { wl.release().catch(() => {}); } catch { /* ignore */ }
    }
  }

  function requestWakeLock() {
    if (navigator.wakeLock && typeof navigator.wakeLock.request === 'function' && !document.hidden) {
      navigator.wakeLock.request('screen').then((wl) => {
        wakeLock = wl;
        wl.addEventListener('release', () => { if (wakeLock === wl) wakeLock = null; });
      }).catch(() => {});
    }
  }

  function updateMediaSession(label) {
    if (!('mediaSession' in navigator)) return;
    try {
      if (typeof MediaMetadata === 'function') {
        navigator.mediaSession.metadata = new MediaMetadata({
          title: label || 'Aasaan Urdu',
          artist: 'Aasaan Urdu',
          album: 'Urdu Pronunciation',
          artwork: [
            { src: new URL('./icons/icon-192.png', location.href).href, sizes: '192x192', type: 'image/png' },
            { src: new URL('./icons/icon-512.png', location.href).href, sizes: '512x512', type: 'image/png' }
          ]
        });
      }
      navigator.mediaSession.playbackState = 'playing';
      navigator.mediaSession.setActionHandler('pause', () => stopAutoPlay());
      navigator.mediaSession.setActionHandler('stop', () => stopAutoPlay());
    } catch { /* ignore */ }
  }

  function clearMediaSession() {
    if (!('mediaSession' in navigator)) return;
    try { navigator.mediaSession.playbackState = 'paused'; } catch { /* ignore */ }
  }

  function playTone(freq, dur, type, gainVal, delay) {
    try {
      const ctx = getCtx();
      if (!ctx) return;
      const now = ctx.currentTime + (delay || 0);
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(freq, now);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime(gainVal || 0.08, now + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    } catch { /* ignore */ }
  }

  function sfxCorrect() {
    playTone(523.25, 0.14, 'sine', 0.08, 0);
    playTone(659.25, 0.22, 'sine', 0.09, 0.09);
  }

  function sfxWrong() {
    playTone(280, 0.14, 'triangle', 0.07, 0);
    playTone(230, 0.18, 'triangle', 0.06, 0.1);
  }

  function sfxComplete() {
    playTone(523.25, 0.12, 'sine', 0.08, 0);
    playTone(659.25, 0.12, 'sine', 0.08, 0.09);
    playTone(783.99, 0.28, 'sine', 0.09, 0.18);
  }

  function sfxTap() {
    playTone(440, 0.045, 'sine', 0.035, 0);
  }

  function normalizeKey(text) {
    return String(text || '')
      .trim()
      .replace(/[۔؟!،,.]/g, '')
      .replace(/\s+/g, ' ');
  }

  function clearActiveEl(el) {
    const target = el || activeEl;
    if (target) {
      target.classList.remove('is-playing');
      target.removeAttribute('aria-busy');
      if (target === activeEl) activeEl = null;
    }
  }

  function stop() {
    playbackGen++;
    clearActiveEl();
    if (currentAudio) {
      const a = currentAudio;
      currentAudio = null;
      try {
        a.onended = null;
        a.onerror = null;
        a.pause();
        a.currentTime = 0;
      } catch { /* ignore */ }
    }
    if (window.speechSynthesis) {
      try { window.speechSynthesis.cancel(); } catch { /* ignore */ }
    }
    clearMediaSession();
  }

  function speakFallback(text, myGen, onEnd) {
    if (!window.speechSynthesis || typeof SpeechSynthesisUtterance === 'undefined') {
      if (myGen === playbackGen && onEnd) onEnd();
      return;
    }
    try {
      const utter = new SpeechSynthesisUtterance(text);
      const voices = window.speechSynthesis.getVoices() || [];
      const urVoice = voices.find((v) => /^ur/i.test(v.lang)) || voices.find((v) => /^hi/i.test(v.lang));
      if (urVoice) utter.voice = urVoice;
      utter.lang = urVoice ? urVoice.lang : 'ur-PK';
      utter.rate = slowMode ? 0.72 : 0.94;
      let done = false;
      const finish = () => {
        if (done || myGen !== playbackGen) return;
        done = true;
        if (onEnd) onEnd();
      };
      utter.onend = finish;
      utter.onerror = finish;
      window.speechSynthesis.speak(utter);
    } catch {
      if (myGen === playbackGen && onEnd) onEnd();
    }
  }

  function playClip(text, opts) {
    const options = opts || {};
    const raw = String(text || '').trim();
    if (!raw) {
      if (options.onEnd) options.onEnd();
      return;
    }
    stop();
    const myGen = playbackGen;
    broadcastPlay();

    const map = window.URDU_AUDIO_MAP || {};
    const file = map[raw] || map[normalizeKey(raw)];
    const rate = (options.slow !== undefined ? options.slow : slowMode) ? 0.75 : 1.0;

    if (options.el) {
      activeEl = options.el;
      activeEl.classList.add('is-playing');
      activeEl.setAttribute('aria-busy', 'true');
    }
    updateMediaSession(raw);

    const clearPlaying = () => {
      if (myGen !== playbackGen) return;
      clearActiveEl(options.el);
      clearMediaSession();
      if (options.onEnd) options.onEnd();
    };

    if (file) {
      const audio = new Audio('./audio/' + file);
      const saveData = Boolean(navigator.connection && navigator.connection.saveData);
      audio.preload = saveData ? 'none' : 'auto';
      audio.playbackRate = rate;
      currentAudio = audio;
      audio.onended = () => {
        if (myGen !== playbackGen || currentAudio !== audio) return;
        currentAudio = null;
        clearPlaying();
      };
      audio.onerror = () => {
        if (myGen !== playbackGen || currentAudio !== audio) return;
        currentAudio = null;
        speakFallback(raw, myGen, clearPlaying);
      };
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch((err) => {
          if (myGen !== playbackGen || currentAudio !== audio) return;
          currentAudio = null;
          if (err && err.name === 'AbortError') {
            clearPlaying();
            return;
          }
          speakFallback(raw, myGen, clearPlaying);
        });
      }
    } else {
      speakFallback(raw, myGen, clearPlaying);
    }
  }

  function speak(text, opts) {
    if (autoPlayActive) stopAutoPlay();
    playClip(text, opts);
  }

  function stopAutoPlay() {
    const wasActive = autoPlayActive;
    autoPlayGen++;
    autoPlayActive = false;
    if (autoPlayTimer) {
      clearTimeout(autoPlayTimer);
      autoPlayTimer = null;
    }
    releaseWakeLock();
    stop();
    const cb = autoStopCb;
    autoStopCb = null;
    if (wasActive && cb) cb();
  }

  function startAutoPlay(items, onStep, onDone, pauseMs) {
    stopAutoPlay();
    if (!items || !items.length) return;
    autoPlayActive = true;
    autoStopCb = onDone || null;
    const mySeq = autoPlayGen;
    let idx = 0;
    requestWakeLock();

    function next() {
      if (!autoPlayActive || mySeq !== autoPlayGen) return;
      if (idx >= items.length) {
        autoPlayActive = false;
        autoStopCb = null;
        releaseWakeLock();
        if (onDone) onDone();
        return;
      }
      const item = items[idx];
      if (onStep) onStep(idx, item);
      playClip(item.ur || item, {
        onEnd: () => {
          if (!autoPlayActive || mySeq !== autoPlayGen) return;
          idx++;
          autoPlayTimer = setTimeout(next, pauseMs || 1400);
        }
      });
    }
    next();
  }

  // AudioFocus & background lifecycle hygiene
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      stopAutoPlay();
      suspendCtx();
    }
  });
  window.addEventListener('pagehide', () => {
    stopAutoPlay();
    suspendCtx();
  });
  window.addEventListener('pause_focus', () => {
    stopAutoPlay();
    suspendCtx();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && (autoPlayActive || currentAudio || (window.speechSynthesis && window.speechSynthesis.speaking))) {
      stopAutoPlay();
    }
  });

  window.UrduAudio = {
    speak,
    stop,
    setSlow(v) {
      slowMode = !!v;
      if (currentAudio) {
        try { currentAudio.playbackRate = slowMode ? 0.75 : 1.0; } catch { /* ignore */ }
      }
    },
    isSlow() { return slowMode; },
    startAutoPlay,
    stopAutoPlay,
    isAutoPlaying() { return autoPlayActive; },
    sfxCorrect,
    sfxWrong,
    sfxComplete,
    sfxTap
  };
})();
