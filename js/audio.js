/* Aasaan Urdu - Offline Native Urdu Audio Engine + Crisp UI Chimes + Auto-Play Loop */
(function () {
  'use strict';

  let currentAudio = null;
  let activeEl = null;
  let audioCtx = null;
  let slowMode = false;
  let autoPlayTimer = null;
  let autoPlayActive = false;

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
    } catch (_) {}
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

  function stop() {
    if (activeEl) {
      activeEl.classList.remove('is-playing');
      activeEl = null;
    }
    if (currentAudio) {
      const a = currentAudio;
      currentAudio = null;
      try {
        a.pause();
        a.currentTime = 0;
      } catch (_) {}
    }
    if (window.speechSynthesis) {
      try { window.speechSynthesis.cancel(); } catch (_) {}
    }
  }

  function speakFallback(text, onEnd) {
    if (!window.speechSynthesis) {
      if (onEnd) onEnd();
      return;
    }
    try {
      const utter = new SpeechSynthesisUtterance(text);
      const voices = window.speechSynthesis.getVoices() || [];
      const urVoice = voices.find(v => /^ur/i.test(v.lang)) || voices.find(v => /^hi/i.test(v.lang));
      if (urVoice) utter.voice = urVoice;
      utter.lang = urVoice ? urVoice.lang : 'ur-PK';
      utter.rate = slowMode ? 0.72 : 0.94;
      utter.onend = () => { if (onEnd) onEnd(); };
      utter.onerror = () => { if (onEnd) onEnd(); };
      window.speechSynthesis.speak(utter);
    } catch (_) {
      if (onEnd) onEnd();
    }
  }

  function speak(text, opts) {
    const options = opts || {};
    const raw = String(text || '').trim();
    if (!raw) return;
    stop();

    const map = window.URDU_AUDIO_MAP || {};
    const file = map[raw] || map[normalizeKey(raw)];
    const rate = (options.slow !== undefined ? options.slow : slowMode) ? 0.75 : 1.0;

    if (options.el) {
      activeEl = options.el;
      activeEl.classList.add('is-playing');
    }
    const clearPlaying = () => {
      if (options.el) {
        options.el.classList.remove('is-playing');
        if (activeEl === options.el) activeEl = null;
      }
      if (options.onEnd) options.onEnd();
    };

    if (file) {
      const audio = new Audio('./audio/' + file);
      audio.playbackRate = rate;
      currentAudio = audio;
      audio.onended = () => {
        if (currentAudio !== audio) return;
        currentAudio = null;
        clearPlaying();
      };
      audio.onerror = () => {
        if (currentAudio !== audio) return;
        currentAudio = null;
        speakFallback(raw, clearPlaying);
      };
      audio.play().catch(() => {
        if (currentAudio !== audio) return;
        currentAudio = null;
        speakFallback(raw, clearPlaying);
      });
    } else {
      speakFallback(raw, clearPlaying);
    }
  }

  function stopAutoPlay() {
    autoPlayActive = false;
    if (autoPlayTimer) {
      clearTimeout(autoPlayTimer);
      autoPlayTimer = null;
    }
    stop();
  }

  function startAutoPlay(items, onStep, onDone, pauseMs) {
    stopAutoPlay();
    if (!items || !items.length) return;
    autoPlayActive = true;
    let idx = 0;

    function next() {
      if (!autoPlayActive) return;
      if (idx >= items.length) {
        autoPlayActive = false;
        if (onDone) onDone();
        return;
      }
      const item = items[idx];
      if (onStep) onStep(idx, item);
      speak(item.ur || item, {
        onEnd: () => {
          if (!autoPlayActive) return;
          idx++;
          autoPlayTimer = setTimeout(next, pauseMs || 1400);
        }
      });
    }
    next();
  }

  window.UrduAudio = {
    speak,
    stop,
    setSlow(v) {
      slowMode = !!v;
      if (currentAudio) {
        try { currentAudio.playbackRate = slowMode ? 0.75 : 1.0; } catch (_) {}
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
