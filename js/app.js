/* Aasaan Urdu - Main Application Controller (Simple, Clean, Zero Clutter, Zero Jargon) */
(function () {
  const STORAGE_KEY = 'aasaan_urdu_v1';
  const DRAFT_KEY = 'aasaan_urdu_draft_v1';
  const CORE = window.URDU_CORE;
  const PRAC = window.URDU_PRACTICE;

  function createDefaultState() {
    return {
      schemaVersion: 1,
      theme: 'paper',
      script: 'nastaliq',
      urduScale: 1,
      showRoman: true,
      showKbHints: true,
      slowAudio: false,
      completedLessons: [],
      completedPassages: [],
      tracedLetters: [],
      savedWords: [],
      mistakes: [], // [{ right, roman, en, why, clears: 0 }]
      dailyDoneDate: '',
      dailyChecks: [],
      levelChecked: false,
      recommendedStart: 'confusing'
    };
  }

  function clampScale(val) {
    const n = Number(val);
    if (!Number.isFinite(n) || n <= 0) return 1;
    return Math.min(1.35, Math.max(0.85, Math.round(n * 100) / 100));
  }

  function sanitizeState(raw) {
    const base = createDefaultState();
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return base;
    base.theme = raw.theme === 'dark' ? 'dark' : 'paper';
    base.script = typeof raw.script === 'string' ? raw.script : 'nastaliq';
    base.urduScale = clampScale(raw.urduScale);
    base.showRoman = raw.showRoman !== false;
    base.showKbHints = raw.showKbHints !== false;
    base.slowAudio = Boolean(raw.slowAudio);
    base.completedLessons = Array.isArray(raw.completedLessons)
      ? Array.from(new Set(raw.completedLessons.filter((x) => typeof x === 'string')))
      : [];
    base.completedPassages = Array.isArray(raw.completedPassages)
      ? Array.from(new Set(raw.completedPassages.filter((x) => typeof x === 'string')))
      : [];
    base.tracedLetters = Array.isArray(raw.tracedLetters)
      ? Array.from(new Set(raw.tracedLetters.filter((x) => typeof x === 'string')))
      : [];
    base.savedWords = Array.isArray(raw.savedWords)
      ? raw.savedWords
          .filter((w) => w && typeof w === 'object' && typeof w.ur === 'string' && w.ur.trim())
          .map((w) => ({
            ur: String(w.ur),
            roman: typeof w.roman === 'string' ? w.roman : '',
            en: typeof w.en === 'string' ? w.en : ''
          }))
      : [];
    base.mistakes = Array.isArray(raw.mistakes)
      ? raw.mistakes
          .filter((m) => m && typeof m === 'object' && typeof m.right === 'string' && m.right.trim())
          .map((m) => ({
            right: String(m.right),
            roman: typeof m.roman === 'string' ? m.roman : '',
            en: typeof m.en === 'string' ? m.en : '',
            why: typeof m.why === 'string' ? m.why : '',
            clears: Math.max(0, Math.min(3, Math.floor(Number(m.clears) || 0)))
          }))
      : [];
    base.dailyDoneDate = typeof raw.dailyDoneDate === 'string' ? raw.dailyDoneDate : '';
    base.dailyChecks = Array.isArray(raw.dailyChecks)
      ? Array.from(new Set(raw.dailyChecks.filter((x) => typeof x === 'string')))
      : [];
    base.levelChecked = Boolean(raw.levelChecked);
    base.recommendedStart = typeof raw.recommendedStart === 'string' ? raw.recommendedStart : 'confusing';
    return base;
  }

  let state = loadState();
  let route = { tab: 'learn', sub: 'home', item: null };
  let activeSpeechRec = null;
  let storageWarned = false;

  // Ephemeral UI state
  let ui = {
    selectedLetter: CORE.ALPHABET_FAMILIES[1].letters[0],
    joinerChars: ['گ', 'ھ', 'ر'],
    comboGroup: 'breath',
    vocabCat: 'messages',
    vocabMode: 'cards', // cards | list
    vocabIdx: 0,
    vocabStep: 0, // 0=Urdu only, 1=+Roman, 2=+Meaning+Example
    vocabSearch: '',
    passageIdx: 0,
    passageGroups: false,
    passageGuide: false,
    readSub: 'read', // read | type
    typeSub: 'dictation', // dictation | free
    dictIdx: 0,
    dictInput: '',
    dictResult: null,
    showDictHint: false,
    freeInput: '',
    pinnedPassage: null,
    pinnedResult: null,
    pinnedShowUrdu: false,
    miniQuizAnswered: {},
    pracMode: 'spelling', // spelling | listen | build | trace
    spellIdx: 0,
    spellScore: 0,
    spellAnswered: null,
    listenIdx: 0,
    listenScore: 0,
    listenAnswered: null,
    buildIdx: 0,
    buildPicked: [],
    buildPool: [],
    buildResult: null,
    traceIdx: 2, // default to Noon (ن)
    showLevelModal: false,
    levelRead: 'B',
    levelWrite: 'B',
    nbSub: 'mistakes' // mistakes | saved | plan | settings
  };

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createDefaultState();
      return sanitizeState(JSON.parse(raw));
    } catch {
      return createDefaultState();
    }
  }

  function mergePersisted(remote, local) {
    if (!remote) return local;
    const merged = Object.assign({}, local);
    merged.completedLessons = Array.from(new Set(remote.completedLessons.concat(local.completedLessons)));
    merged.completedPassages = Array.from(new Set(remote.completedPassages.concat(local.completedPassages)));
    merged.tracedLetters = Array.from(new Set(remote.tracedLetters.concat(local.tracedLetters)));
    if (remote.dailyDoneDate === local.dailyDoneDate) {
      merged.dailyChecks = Array.from(new Set(remote.dailyChecks.concat(local.dailyChecks)));
    }
    return merged;
  }

  function saveState(opts) {
    const skipMerge = Boolean(opts && opts.overwrite);
    try {
      if (!skipMerge) {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const remote = sanitizeState(JSON.parse(raw));
          state = mergePersisted(remote, state);
        }
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      if (!storageWarned) {
        storageWarned = true;
        showToast('Device storage is restricted; progress will stay active for this session.');
      }
    }
    updateBadges();
  }

  function saveDraft() {
    try {
      sessionStorage.setItem(DRAFT_KEY, JSON.stringify({
        dictIdx: ui.dictIdx,
        dictInput: ui.dictInput,
        freeInput: ui.freeInput,
        readSub: ui.readSub,
        typeSub: ui.typeSub,
        pracMode: ui.pracMode,
        nbSub: ui.nbSub
      }));
    } catch { /* ignore private-mode quota */ }
  }

  function restoreDraft() {
    try {
      const raw = sessionStorage.getItem(DRAFT_KEY);
      if (!raw) return;
      const d = JSON.parse(raw);
      if (!d || typeof d !== 'object') return;
      if (typeof d.dictIdx === 'number' && d.dictIdx >= 0) ui.dictIdx = Math.floor(d.dictIdx);
      if (typeof d.dictInput === 'string') ui.dictInput = d.dictInput;
      if (typeof d.freeInput === 'string') ui.freeInput = d.freeInput;
      if (d.readSub === 'read' || d.readSub === 'type') ui.readSub = d.readSub;
      if (d.typeSub === 'dictation' || d.typeSub === 'free') ui.typeSub = d.typeSub;
      if (['spelling', 'listen', 'build', 'trace'].includes(d.pracMode)) ui.pracMode = d.pracMode;
      if (['mistakes', 'saved', 'plan', 'settings'].includes(d.nbSub)) ui.nbSub = d.nbSub;
    } catch { /* ignore */ }
  }

  function abortSpeechRec() {
    if (activeSpeechRec) {
      const rec = activeSpeechRec;
      activeSpeechRec = null;
      try { rec.abort(); } catch { /* ignore */ }
    }
  }

  function todayStr() {
    const d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function ensureDailyDate() {
    const t = todayStr();
    if (state.dailyDoneDate !== t) {
      state.dailyDoneDate = t;
      state.dailyChecks = [];
      saveState();
    }
  }

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  const URDU_RUN_RE = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF\u200C\u200D]+(?:[\s/]+[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF\u200C\u200D]+)*/g;

  function isoUrdu(str) {
    return esc(str).replace(URDU_RUN_RE, (m) => `<bdi dir="rtl" lang="ur" translate="no" class="ur-inline notranslate">${m}</bdi>`);
  }

  function normSearchUrdu(s) {
    return String(s || '')
      .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
      .replace(/[يى]/g, 'ی')
      .replace(/ك/g, 'ک')
      .replace(/[أإآٱ]/g, 'ا')
      .replace(/[ةۀھه]/g, 'ہ')
      .toLowerCase();
  }

  function canSpeakOption(text) {
    const map = window.URDU_AUDIO_MAP;
    if (!map) return false;
    const raw = String(text || '').trim();
    const norm = raw.replace(/[۔؟!،,.]/g, '').replace(/\s+/g, ' ');
    return Boolean(map[raw] || map[norm]);
  }

  function renderBadgeHtml(badge, isHero) {
    const raw = String(badge || '');
    if (raw.includes(' / ') && raw.length > 9) {
      const parts = raw.split(' / ').map(s => s.trim());
      const style = isHero ? ' style="min-height:62px;min-width:86px;"' : '';
      return `<div class="module-badge is-stacked notranslate" lang="ur" dir="rtl" translate="no"${style}>${parts.map(p => `<span>${esc(p)}</span>`).join('')}</div>`;
    }
    const style = isHero ? ' style="min-height:62px;min-width:78px;font-size:calc(1.9rem * var(--urdu-scale))"' : '';
    return `<div class="module-badge notranslate" lang="ur" dir="rtl" translate="no"${style}>${esc(raw)}</div>`;
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = String(msg || '');
    el.classList.add('is-shown');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.classList.remove('is-shown');
      el.textContent = '';
    }, 4200);
  }

  function applyThemePrefs() {
    const r = document.documentElement;
    state.urduScale = clampScale(state.urduScale);
    const isDark = state.theme === 'dark';
    r.setAttribute('data-theme', isDark ? 'dark' : 'paper');
    r.removeAttribute('data-script');
    r.style.setProperty('--urdu-scale', String(state.urduScale));
    const mc = document.querySelector('meta[name="theme-color"]');
    if (mc) mc.setAttribute('content', isDark ? '#121817' : '#FAF7F2');
    const ti = document.getElementById('themeIcon');
    if (ti) ti.textContent = isDark ? '☀' : '☾';
    const tb = document.getElementById('themeToggleBtn');
    if (tb) tb.setAttribute('aria-pressed', isDark ? 'true' : 'false');
    const sb = document.getElementById('slowToggleBtn');
    if (sb) sb.setAttribute('aria-pressed', state.slowAudio ? 'true' : 'false');
    if (window.UrduAudio) window.UrduAudio.setSlow(state.slowAudio);
  }

  function updateBadges() {
    const b = document.getElementById('mistakesBadge');
    const count = (state.mistakes || []).length;
    if (b) {
      b.textContent = String(count);
      b.hidden = count === 0;
    }
    const nbLabel = count > 0 ? 'Notebook, ' + count + ' mistakes to review' : 'Notebook';
    document.querySelectorAll('[data-tab="notebook"]').forEach((btn) => {
      btn.setAttribute('aria-label', nbLabel);
    });
  }

  function markLessonDone(id) {
    if (!state.completedLessons.includes(id)) {
      state.completedLessons.push(id);
      saveState();
    }
  }

  function addMistake(right, roman, en, why) {
    if (!right) return;
    const exists = state.mistakes.find(m => m.right === right);
    if (!exists) {
      state.mistakes.unshift({ right, roman: roman || '', en: en || '', why: why || '', clears: 0 });
      saveState();
    }
  }

  function toggleSavedWord(wordObj) {
    const idx = state.savedWords.findIndex(w => w.ur === wordObj.ur);
    if (idx >= 0) {
      state.savedWords.splice(idx, 1);
      showToast('Removed from Notebook');
    } else {
      state.savedWords.unshift({
        ur: wordObj.ur,
        roman: wordObj.roman || wordObj.r || '',
        en: wordObj.en || wordObj.meaning || wordObj.e || ''
      });
      showToast('Saved to Notebook');
    }
    saveState();
  }

  function isWordSaved(ur) {
    return state.savedWords.some(w => w.ur === ur);
  }

  function initBuildRound(idx) {
    const item = PRAC.SENTENCE_BUILD[idx % PRAC.SENTENCE_BUILD.length];
    ui.buildIdx = idx % PRAC.SENTENCE_BUILD.length;
    ui.buildPicked = [];
    ui.buildResult = null;
    const all = item.tiles.concat(item.extra || []).map((t, i) => ({ id: i, text: t }));
    // Deterministic Fisher-Yates shuffle
    for (let i = all.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = all[i]; all[i] = all[j]; all[j] = tmp;
    }
    ui.buildPool = all;
  }

  function setRoute(tab, sub, item, opts) {
    if (window.UrduAudio) window.UrduAudio.stopAutoPlay();
    abortSpeechRec();
    const nextSub = sub || 'home';
    const nextItem = item || null;
    const changed = route.tab !== tab || route.sub !== nextSub || route.item !== nextItem;
    route = { tab, sub: nextSub, item: nextItem };
    if (changed && !(opts && opts.fromPop) && window.history && typeof window.history.pushState === 'function') {
      try { window.history.pushState({ tab, sub: nextSub, item: nextItem }, ''); } catch { /* ignore */ }
    }
    document.querySelectorAll('.nav-link, .bnav-btn').forEach(btn => {
      const active = btn.dataset.tab === tab;
      btn.classList.toggle('is-active', active);
      if (active) btn.setAttribute('aria-current', 'page');
      else btn.removeAttribute('aria-current');
    });
    saveDraft();
    render();
    window.scrollTo(0, 0);
  }

  function speakBtn(ur, label) {
    return `<button type="button" class="pill-btn" data-speak="${esc(ur)}">${label || 'Listen'}</button>`;
  }

  /* ======================== RENDERERS ======================== */

  function render() {
    const main = document.getElementById('appMain');
    if (!main) return;

    if (route.tab === 'learn') {
      if (route.sub === 'confusing-detail') renderConfusingDetail(main, route.item);
      else if (route.sub === 'alphabet') renderAlphabetView(main);
      else if (route.sub === 'combos') renderCombosView(main);
      else if (route.sub === 'families') renderFamiliesView(main);
      else if (route.sub === 'slips') renderSlipsView(main);
      else if (route.sub === 'vocab') renderVocabView(main);
      else renderLearnHome(main);
    } else if (route.tab === 'practice') {
      renderPracticeView(main);
    } else if (route.tab === 'read') {
      renderReadTypeView(main);
    } else if (route.tab === 'notebook') {
      renderNotebookView(main);
    }
  }

  /* ---------- TAB 1: LEARN HOME ---------- */
  function renderLearnHome(main) {
    ensureDailyDate();
    const totalLessons = CORE.CONFUSING_LESSONS.length + 5; // 8 confusing + 5 core skills
    const doneCount = state.completedLessons.length;
    const pct = Math.min(100, Math.round((doneCount / totalLessons) * 100));

    main.innerHTML = `
      <section class="hero-card">
        <div class="hero-top">
          <div>
            <div class="hero-kicker">Simple Urdu Reading &amp; Phone Writing</div>
            <h1 class="page-title">Read smoothly. Type with confidence.</h1>
            <p class="page-sub">Master the tricky Urdu letters <span class="ur-nowrap">(<bdi dir="rtl" lang="ur" translate="no" class="ur-inline notranslate">ن ں ی ے ہ ھ و ء</bdi>)</span>, recognize common words at a glance, and type naturally on your phone.</p>
          </div>
          <div class="row-gap hero-cta-row">
            <button type="button" class="btn-primary" id="startNextBtn">Start Learning</button>
            <button type="button" class="btn-secondary" id="openLevelCheckBtn" aria-expanded="${ui.showLevelModal ? 'true' : 'false'}">${state.levelChecked ? 'Change Level' : '10-Sec Level Check'}</button>
          </div>
        </div>
        <div class="progress-track" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100" aria-label="Course progress">
          <div class="progress-fill" style="width:${pct}%"></div>
        </div>
        <div class="row-between mt-12">
          <span class="section-meta">${doneCount} of ${totalLessons} lessons completed (${pct}%)</span>
          <span class="section-meta">Tap any Urdu word anywhere to hear it</span>
        </div>
      </section>

      ${ui.showLevelModal ? renderLevelCheckCard() : ''}

      <div class="section-head">
        <h2 class="section-title">1. Master the Confusing Letters</h2>
        <span class="section-meta">Start here for cleaner spelling</span>
      </div>
      <div class="grid-2">
        ${CORE.CONFUSING_LESSONS.map(l => {
          const done = state.completedLessons.includes('conf_' + l.id);
          return `
            <button type="button" class="module-tile ${done ? 'is-done' : ''}" data-open-conf="${l.id}">
              ${renderBadgeHtml(l.badge, false)}
              <div class="module-body">
                <div class="module-title">${isoUrdu(l.title)} ${done ? '<span class="done-chip">Done</span>' : ''}</div>
                <div class="module-sub">${isoUrdu(l.subtitle)}</div>
              </div>
            </button>
          `;
        }).join('')}
      </div>

      <div class="section-head">
        <h2 class="section-title">2. Build Fluency &amp; Vocabulary</h2>
        <span class="section-meta">Read in chunks, not single letters</span>
      </div>
      <div class="grid-2">
        <button type="button" class="module-tile ${state.completedLessons.includes('skill_alphabet') ? 'is-done' : ''}" data-open-sub="alphabet">
          <div class="module-badge" lang="ur" dir="rtl">ا ب پ</div>
          <div class="module-body">
            <div class="module-title">Alphabet &amp; How Letters Join ${state.completedLessons.includes('skill_alphabet') ? '<span class="done-chip">Done</span>' : ''}</div>
            <div class="module-sub">40 Urdu letter shapes, start/middle/end forms, and live word joiner.</div>
          </div>
        </button>

        <button type="button" class="module-tile ${state.completedLessons.includes('skill_combos') ? 'is-done' : ''}" data-open-sub="combos">
          <div class="module-badge" lang="ur" dir="rtl">بھ کھ</div>
          <div class="module-body">
            <div class="module-title">Breath Pairs &amp; Word Chunks ${state.completedLessons.includes('skill_combos') ? '<span class="done-chip">Done</span>' : ''}</div>
            <div class="module-sub">${isoUrdu('10 breath pairs with ھ plus high-frequency ی، ے، ں chunks.')}</div>
          </div>
        </button>

        <button type="button" class="module-tile ${state.completedLessons.includes('skill_families') ? 'is-done' : ''}" data-open-sub="families">
          <div class="module-badge" lang="ur" dir="rtl">میں نے</div>
          <div class="module-body">
            <div class="module-title">Glue Words &amp; Word Families ${state.completedLessons.includes('skill_families') ? '<span class="done-chip">Done</span>' : ''}</div>
            <div class="module-sub">${isoUrdu('ہے/ہیں/ہوں، کا/کی/کے and sets like اچھا، اچھی، اچھے.')}</div>
          </div>
        </button>

        <button type="button" class="module-tile ${state.completedLessons.includes('skill_slips') ? 'is-done' : ''}" data-open-sub="slips">
          <div class="module-badge" lang="ur" dir="rtl">گئی ✓</div>
          <div class="module-body">
            <div class="module-title">20 Common Phone Slips ${state.completedLessons.includes('skill_slips') ? '<span class="done-chip">Done</span>' : ''}</div>
            <div class="module-sub">${isoUrdu('Fix everyday typos like نہی، گئ، دعاوں، ھم، کہانا at a glance.')}</div>
          </div>
        </button>

        <button type="button" class="module-tile ${state.completedLessons.includes('skill_vocab') ? 'is-done' : ''}" data-open-sub="vocab">
          <div class="module-badge" lang="ur" dir="rtl">خیریت</div>
          <div class="module-body">
            <div class="module-title">Everyday &amp; Islamic Words ${state.completedLessons.includes('skill_vocab') ? '<span class="done-chip">Done</span>' : ''}</div>
            <div class="module-sub">7 real-life sets with 3-step flashcards and hands-free listening.</div>
          </div>
        </button>

        <button type="button" class="module-tile" data-jump-tab="read">
          <div class="module-badge" lang="ur" dir="rtl">پڑھیں</div>
          <div class="module-body">
            <div class="module-title">Read Passages &amp; Phone Typing</div>
            <div class="module-sub">Read aloud in word groups and practice typing with live feedback.</div>
          </div>
        </button>
      </div>
    `;

    main.querySelector('#startNextBtn').addEventListener('click', () => {
      if (state.levelChecked && state.recommendedStart === 'alphabet') {
        setRoute('learn', 'alphabet');
        return;
      }
      if (state.levelChecked && state.recommendedStart === 'read') {
        setRoute('read');
        return;
      }
      const nextConf = CORE.CONFUSING_LESSONS.find(l => !state.completedLessons.includes('conf_' + l.id));
      if (nextConf) setRoute('learn', 'confusing-detail', nextConf.id);
      else setRoute('read');
    });

    main.querySelector('#openLevelCheckBtn').addEventListener('click', () => {
      ui.showLevelModal = !ui.showLevelModal;
      render();
      if (ui.showLevelModal) {
        const lc = document.getElementById('levelCheckCard');
        if (lc) lc.focus();
      }
    });

    main.querySelectorAll('[data-open-conf]').forEach(btn => {
      btn.addEventListener('click', () => setRoute('learn', 'confusing-detail', btn.dataset.openConf));
    });
    main.querySelectorAll('[data-open-sub]').forEach(btn => {
      btn.addEventListener('click', () => setRoute('learn', btn.dataset.openSub));
    });
    main.querySelectorAll('[data-jump-tab]').forEach(btn => {
      btn.addEventListener('click', () => setRoute(btn.dataset.jumpTab));
    });

    bindLevelCheck(main);
  }

  function renderLevelCheckCard() {
    const readOpts = [
      ['A', 'I know individual letters, but joining them into words is slow.'],
      ['B', 'I can read simple words and sentences, but I stop often.'],
      ['C', 'I read paragraphs fine, mostly want faster reading & cleaner spelling.']
    ];
    const writeOpts = [
      ['A', 'I mostly write Roman Urdu on my phone.'],
      ['B', 'I type Urdu, but often mix up ن/ں، ی/ے، ہ/ھ.'],
      ['C', 'I write messages, just want to fix my recurring slips.']
    ];
    return `
      <section class="card mb-12" id="levelCheckCard" role="dialog" aria-labelledby="levelCheckTitle" tabindex="-1">
        <div class="row-between mb-12">
          <strong id="levelCheckTitle">Quick 2-Question Check</strong>
          <button type="button" class="pill-btn" id="closeLevelBtn">Close</button>
        </div>
        <div class="muted" style="font-size:0.86rem;margin-bottom:8px;">1. How is your Urdu reading right now?</div>
        <div class="chip-row">
          ${readOpts.map(([k, txt]) => `<button type="button" class="pill-btn ${ui.levelRead === k ? 'is-active' : ''}" aria-pressed="${ui.levelRead === k ? 'true' : 'false'}" data-lr="${k}">${txt}</button>`).join('')}
        </div>
        <div class="muted" style="font-size:0.86rem;margin-bottom:8px;">2. How is your Urdu typing on phone?</div>
        <div class="chip-row">
          ${writeOpts.map(([k, txt]) => `<button type="button" class="pill-btn ${ui.levelWrite === k ? 'is-active' : ''}" aria-pressed="${ui.levelWrite === k ? 'true' : 'false'}" data-lw="${k}">${isoUrdu(txt)}</button>`).join('')}
        </div>
        <button type="button" class="btn-primary" id="applyLevelBtn">Show My Best Starting Point</button>
      </section>
    `;
  }

  function bindLevelCheck(main) {
    const card = main.querySelector('#levelCheckCard');
    if (!card) return;
    const closeAndRestore = () => {
      ui.showLevelModal = false;
      render();
      const opener = document.getElementById('openLevelCheckBtn');
      if (opener) opener.focus();
    };
    card.querySelector('#closeLevelBtn').addEventListener('click', closeAndRestore);
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeAndRestore();
      }
    });
    card.querySelectorAll('[data-lr]').forEach(b => b.addEventListener('click', () => { ui.levelRead = b.dataset.lr; render(); }));
    card.querySelectorAll('[data-lw]').forEach(b => b.addEventListener('click', () => { ui.levelWrite = b.dataset.lw; render(); }));
    card.querySelector('#applyLevelBtn').addEventListener('click', () => {
      state.levelChecked = true;
      ui.showLevelModal = false;
      if (ui.levelRead === 'A') {
        state.recommendedStart = 'alphabet';
        saveState();
        showToast('Starting with Alphabet & How Letters Join');
        setRoute('learn', 'alphabet');
      } else if (ui.levelWrite === 'C' && ui.levelRead === 'C') {
        state.recommendedStart = 'read';
        saveState();
        showToast('Jumping into Reading Passages & Phone Typing');
        setRoute('read');
      } else {
        state.recommendedStart = 'confusing';
        saveState();
        showToast('Starting with Normal N (ن) vs Nose-N (ں)');
        setRoute('learn', 'confusing-detail', 'noon');
      }
    });
  }

  /* ---------- CONFUSING LETTER LESSON DETAIL ---------- */
  function renderConfusingDetail(main, id) {
    const lesson = CORE.CONFUSING_LESSONS.find(l => l.id === id) || CORE.CONFUSING_LESSONS[0];
    const idx = CORE.CONFUSING_LESSONS.findIndex(l => l.id === lesson.id);
    const nextLesson = CORE.CONFUSING_LESSONS[idx + 1];

    main.innerHTML = `
      <button type="button" class="back-btn" id="backHomeBtn">&larr; All Lessons</button>
      <section class="hero-card">
        <div class="row-between">
          <div>
            <div class="hero-kicker">Lesson ${idx + 1} of ${CORE.CONFUSING_LESSONS.length}</div>
            <h1 class="page-title">${isoUrdu(lesson.title)}</h1>
            <p class="page-sub">${isoUrdu(lesson.subtitle)}</p>
          </div>
          <div class="row-gap">
            ${lesson.cards[0] ? speakBtn(lesson.cards[0].ur, '▶ Hear Key Word') : ''}
            ${renderBadgeHtml(lesson.badge, true)}
          </div>
        </div>
        <div class="rule-box">
          <strong>Simple Rule</strong>
          ${isoUrdu(lesson.rule)}
        </div>
        <div class="tip-box">
          <strong>Phone Tip:</strong> ${isoUrdu(lesson.tip)}
        </div>
      </section>

      <div class="section-head">
        <h2 class="section-title">Tap Any Word to Hear It</h2>
        <span class="section-meta">${lesson.cards.length} key words</span>
      </div>
      <div class="word-grid">
        ${lesson.cards.map(c => `
          <button type="button" class="word-card" data-speak="${esc(c.ur)}">
            <span class="word-tag">${isoUrdu(c.tag)}</span>
            <span class="ur ur-lg" lang="ur" dir="rtl">${c.ur}</span>
            ${state.showRoman ? `<span class="word-roman">${esc(c.roman)}</span>` : ''}
            <span class="word-en">${esc(c.meaning)}</span>
            <span class="word-note">${isoUrdu(c.note)}</span>
          </button>
        `).join('')}
      </div>

      <div class="section-head">
        <h2 class="section-title">Compare Side by Side</h2>
      </div>
      ${lesson.pairs.map(p => `
        <div class="pair-row">
          <div class="pair-cols">
            <button type="button" class="pair-side" data-speak="${esc(p.left.ur)}">
              <div class="ur ur-md" lang="ur" dir="rtl">${p.left.ur}</div>
              ${state.showRoman ? `<div class="word-roman">${esc(p.left.roman)}</div>` : ''}
              <div class="word-en">${esc(p.left.meaning)}</div>
            </button>
            <div class="pair-vs">vs</div>
            <button type="button" class="pair-side" data-speak="${esc(p.right.ur)}">
              <div class="ur ur-md" lang="ur" dir="rtl">${p.right.ur}</div>
              ${state.showRoman ? `<div class="word-roman">${esc(p.right.roman)}</div>` : ''}
              <div class="word-en">${esc(p.right.meaning)}</div>
            </button>
          </div>
          <div class="pair-why">${isoUrdu(p.why)}</div>
        </div>
      `).join('')}

      <div class="section-head">
        <h2 class="section-title">Quick 3-Question Check</h2>
        <span class="section-meta">Instant feedback</span>
      </div>
      <div id="miniQuizBox"></div>

      <div class="row-between mt-16">
        <button type="button" class="btn-secondary" id="markDoneBtn">
          ${state.completedLessons.includes('conf_' + lesson.id) ? 'Completed ✓' : 'Mark Lesson Done'}
        </button>
        ${nextLesson
          ? `<button type="button" class="btn-primary" id="nextLessonBtn">Next: ${isoUrdu(nextLesson.title)} &rarr;</button>`
          : `<button type="button" class="btn-primary" id="goPracticeBtn">Try Full Spelling Test &rarr;</button>`}
      </div>
    `;

    const markBtn = main.querySelector('#markDoneBtn');
    function syncMarkDoneBtn() {
      if (markBtn && state.completedLessons.includes('conf_' + lesson.id)) {
        markBtn.textContent = 'Completed ✓';
      }
    }

    main.querySelector('#backHomeBtn').addEventListener('click', () => setRoute('learn', 'home'));
    markBtn.addEventListener('click', () => {
      markLessonDone('conf_' + lesson.id);
      if (window.UrduAudio) window.UrduAudio.sfxComplete();
      syncMarkDoneBtn();
      showToast('Lesson marked complete!');
    });
    const nextBtn = main.querySelector('#nextLessonBtn');
    if (nextBtn) nextBtn.addEventListener('click', () => {
      markLessonDone('conf_' + lesson.id);
      setRoute('learn', 'confusing-detail', nextLesson.id);
    });
    const pracBtn = main.querySelector('#goPracticeBtn');
    if (pracBtn) pracBtn.addEventListener('click', () => {
      markLessonDone('conf_' + lesson.id);
      setRoute('practice');
    });

    // Render 3-question mini quiz (state persisted in ui.miniQuizAnswered)
    const mqBox = main.querySelector('#miniQuizBox');
    if (!ui.miniQuizAnswered[lesson.id]) ui.miniQuizAnswered[lesson.id] = {};
    const mqAnswered = ui.miniQuizAnswered[lesson.id];

    function drawMiniQuiz() {
      mqBox.innerHTML = lesson.miniQuiz.map((item, qi) => {
        const picked = mqAnswered[qi];
        return `
          <div class="card mb-12">
            <div style="font-weight:650;margin-bottom:10px;">${qi + 1}. ${isoUrdu(item.q)}</div>
            <div class="quiz-options cols-2">
              ${item.options.map((opt, oi) => {
                const isUrduOpt = /[\u0600-\u06FF]/.test(String(opt || ''));
                let cls = isUrduOpt ? 'quiz-opt ur ur-md' : 'quiz-opt';
                const langAttr = isUrduOpt ? ' lang="ur" dir="rtl"' : '';
                if (picked !== undefined) {
                  if (oi === item.answer) cls += ' is-correct';
                  else if (oi === picked) cls += ' is-wrong';
                }
                const speakAttr = (picked !== undefined && canSpeakOption(opt))
                  ? `data-speak="${esc(opt)}" title="Tap to hear pronunciation"`
                  : '';
                return `<button type="button" class="${cls}"${langAttr} data-mq="${qi}" data-mo="${oi}" ${speakAttr}>${opt}</button>`;
              }).join('')}
            </div>
            ${picked !== undefined ? `
              <div class="feedback-banner ${picked === item.answer ? 'is-good' : 'is-bad'}" role="status" aria-live="polite" aria-atomic="true">
                <strong>${picked === item.answer ? 'Correct!' : 'Good catch:'}</strong> ${isoUrdu(item.why)}
              </div>
            ` : ''}
          </div>
        `;
      }).join('');

      mqBox.querySelectorAll('[data-mq]').forEach(btn => {
        btn.addEventListener('click', () => {
          const qi = Number(btn.dataset.mq);
          if (mqAnswered[qi] !== undefined) return;
          const oi = Number(btn.dataset.mo);
          const item = lesson.miniQuiz[qi];
          mqAnswered[qi] = oi;
          if (oi === item.answer) {
            if (window.UrduAudio) window.UrduAudio.sfxCorrect();
          } else {
            if (window.UrduAudio) window.UrduAudio.sfxWrong();
            addMistake(item.options[item.answer], '', item.q, item.why);
          }
          if (Object.keys(mqAnswered).length === lesson.miniQuiz.length) {
            markLessonDone('conf_' + lesson.id);
            syncMarkDoneBtn();
          }
          drawMiniQuiz();
        });
      });
    }
    drawMiniQuiz();
  }

  /* ---------- ALPHABET & LIVE WORD JOINER ---------- */
  function renderAlphabetView(main) {
    const sel = ui.selectedLetter || CORE.ALPHABET_FAMILIES[1].letters[0];
    const joinedWord = ui.joinerChars.join('');

    main.innerHTML = `
      <button type="button" class="back-btn" id="backHomeBtn">&larr; All Lessons</button>
      <section class="hero-card">
        <div class="hero-kicker">40 Urdu Letter Shapes</div>
        <h1 class="page-title">Alphabet &amp; How Letters Join</h1>
        <p class="page-sub">Letters read right-to-left. Dashed cards never connect to the letter after them (<bdi dir="rtl" lang="ur" class="ur-inline">ا آ د ڈ ذ ر ڑ ز ژ و</bdi>).</p>
      </section>

      <section class="card mb-12" id="letterInspector">
        <div class="row-between">
          <div>
            <div style="font-size:1.15rem;font-weight:700;">${esc(sel.name)} <span class="muted">(${esc(sel.sound)})</span></div>
            <div class="muted" style="font-size:0.86rem;">
              ${sel.breaks ? 'Break-after letter: connects before, never after.' : 'Friendly connector: joins smoothly on both sides.'}
            </div>
          </div>
          <div class="row-gap">
            ${speakBtn(sel.ch, 'Hear Letter')}
            ${speakBtn(sel.word, 'Hear ' + sel.wRoman)}
          </div>
        </div>

        <div class="forms-strip">
          <div class="form-cell"><div class="ur ur-lg form-glyph" lang="ur" dir="rtl">${sel.forms[0]}</div><div class="form-label">Alone</div></div>
          <div class="form-cell"><div class="ur ur-lg form-glyph" lang="ur" dir="rtl">${sel.forms[1]}</div><div class="form-label">Start</div></div>
          <div class="form-cell"><div class="ur ur-lg form-glyph" lang="ur" dir="rtl">${sel.forms[2]}</div><div class="form-label">Middle</div></div>
          <div class="form-cell"><div class="ur ur-lg form-glyph" lang="ur" dir="rtl">${sel.forms[3]}</div><div class="form-label">End</div></div>
        </div>

        <div class="row-between card-soft">
          <div>
            <span class="muted" style="font-size:0.8rem;">Example word:</span>
            <strong style="margin-left:6px;">${esc(sel.wRoman)}</strong>
            <span class="muted">(${esc(sel.wEn)})</span>
          </div>
          <button type="button" class="ur ur-md" lang="ur" dir="rtl" data-speak="${esc(sel.word)}" style="color:var(--primary)">${sel.word}</button>
        </div>
      </section>

      <section class="card mb-12">
        <div class="row-between">
          <div>
            <strong>Live Word Joiner</strong>
            <div class="muted" style="font-size:0.84rem;">Tap any demo or add letters below to watch them connect in Nastaliq.</div>
          </div>
          <div class="row-gap">
            ${speakBtn(joinedWord, 'Listen')}
            <button type="button" class="pill-btn" id="joinerBackBtn" aria-label="Remove last letter">⌫</button>
            <button type="button" class="pill-btn" id="joinerClearBtn">Clear</button>
          </div>
        </div>

        <div class="joiner-stage">
          <div class="joiner-pieces">
            ${ui.joinerChars.length
              ? ui.joinerChars.map(c => `<span class="joiner-piece ${CORE.NON_CONNECTORS.has(c) ? 'is-breaker' : ''}"><span class="ur ur-sm" lang="ur" dir="rtl">${c}</span>${CORE.NON_CONNECTORS.has(c) ? '<span class="muted" style="font-size:0.65rem">break</span>' : ''}</span>`).join('')
              : '<span class="muted">Tap letters from the grid below to build a word</span>'}
          </div>
          <div class="ur ur-xl" lang="ur" dir="rtl" style="color:var(--primary);min-height:66px;">${joinedWord || '...'}</div>
        </div>

        <div class="chip-row" style="margin-bottom:0">
          ${CORE.JOINER_DEMOS.map((d, i) => `
            <button type="button" class="pill-btn" data-demo="${i}">
              <bdi dir="rtl" lang="ur" class="ur-inline">${d.word}</bdi> ${esc(d.roman)}
            </button>
          `).join('')}
        </div>
      </section>

      ${CORE.ALPHABET_FAMILIES.map((fam, fi) => `
        <div class="family-block">
          <div class="family-head">
            <span class="family-name">${esc(fam.name)}</span>
            <span class="family-note">${isoUrdu(fam.note)}</span>
          </div>
          <div class="rtl-letter-row">
            ${fam.letters.map((lt, li) => `
              <button type="button" class="letter-tile ${lt.breaks ? 'is-breaker' : ''} ${sel.ch === lt.ch ? 'is-selected' : ''}" data-fi="${fi}" data-li="${li}">
                <span class="ur ur-lg" lang="ur" dir="rtl">${lt.ch}</span>
                <span class="letter-sound">${esc(lt.sound)}</span>
              </button>
            `).join('')}
          </div>
        </div>
      `).join('')}
    `;

    markLessonDone('skill_alphabet');
    main.querySelector('#backHomeBtn').addEventListener('click', () => setRoute('learn', 'home'));
    main.querySelector('#joinerClearBtn').addEventListener('click', () => { ui.joinerChars = []; render(); });
    main.querySelector('#joinerBackBtn').addEventListener('click', () => { ui.joinerChars.pop(); render(); });

    main.querySelectorAll('[data-demo]').forEach(btn => {
      btn.addEventListener('click', () => {
        const d = CORE.JOINER_DEMOS[Number(btn.dataset.demo)];
        ui.joinerChars = d.letters.slice();
        if (window.UrduAudio) window.UrduAudio.speak(d.word);
        showToast(d.note);
        render();
      });
    });

    main.querySelectorAll('[data-fi]').forEach(btn => {
      btn.addEventListener('click', () => {
        const lt = CORE.ALPHABET_FAMILIES[Number(btn.dataset.fi)].letters[Number(btn.dataset.li)];
        ui.selectedLetter = lt;
        if (ui.joinerChars.length < 10) ui.joinerChars.push(lt.ch);
        if (window.UrduAudio) window.UrduAudio.speak(lt.ch);
        render();
      });
    });
  }

  /* ---------- COMMON COMBINATIONS & BREATH PAIRS ---------- */
  function renderCombosView(main) {
    const group = CORE.COMBINATION_GROUPS.find(g => g.id === ui.comboGroup) || CORE.COMBINATION_GROUPS[0];
    markLessonDone('skill_combos');

    main.innerHTML = `
      <button type="button" class="back-btn" id="backHomeBtn">&larr; All Lessons</button>
      <section class="hero-card">
        <div class="hero-kicker">Read Faster in Visual Chunks</div>
        <h1 class="page-title">Breath Pairs &amp; Common Chunks</h1>
        <p class="page-sub">Stop sounding out one letter at a time. Recognize these everyday 2-letter shapes at a single glance.</p>
      </section>

      <div class="chip-row">
        ${CORE.COMBINATION_GROUPS.map(g => `
          <button type="button" class="pill-btn ${g.id === group.id ? 'is-active' : ''}" data-cg="${g.id}">${isoUrdu(g.title)}</button>
        `).join('')}
      </div>

      <p class="muted mb-12">${isoUrdu(group.subtitle)}</p>

      <div class="grid-2">
        ${group.items.map(it => `
          <div class="card">
            <div class="row-between mb-12">
              <span class="ur ur-lg" lang="ur" dir="rtl" style="color:var(--primary)">${it.combo}</span>
              <span class="word-tag">${esc(it.sound)}</span>
            </div>
            <div class="row-gap">
              ${it.words.map(w => `
                <button type="button" class="gloss-chip" data-speak="${esc(w.ur)}" style="flex:1;justify-content:space-between;">
                  <span style="text-align:left">
                    ${state.showRoman ? `<strong style="display:block;font-size:0.84rem;color:var(--primary)">${esc(w.r)}</strong>` : ''}
                    <span class="muted" style="font-size:0.78rem">${esc(w.e)}</span>
                  </span>
                  <span class="ur ur-md" lang="ur" dir="rtl">${w.ur}</span>
                </button>
              `).join('')}
            </div>
          </div>
        `).join('')}
      </div>
    `;

    main.querySelector('#backHomeBtn').addEventListener('click', () => setRoute('learn', 'home'));
    main.querySelectorAll('[data-cg]').forEach(btn => {
      btn.addEventListener('click', () => { ui.comboGroup = btn.dataset.cg; render(); });
    });
  }

  /* ---------- GLUE WORDS & WORD FAMILIES ---------- */
  function renderFamiliesView(main) {
    markLessonDone('skill_families');
    main.innerHTML = `
      <button type="button" class="back-btn" id="backHomeBtn">&larr; All Lessons</button>
      <section class="hero-card">
        <div class="hero-kicker">Everyday Building Blocks</div>
        <h1 class="page-title">Glue Words &amp; Word Families</h1>
        <p class="page-sub">Learn words in natural sets (<bdi dir="rtl" lang="ur" class="ur-inline">اچھا، اچھی، اچھے</bdi>) instead of memorizing dry grammar rules.</p>
      </section>

      <div class="section-head">
        <h2 class="section-title">Word Families (Read Aloud in Sets)</h2>
        <span class="section-meta">Tap any word to hear it</span>
      </div>
      <div class="grid-2">
        ${CORE.WORD_FAMILIES.map(f => `
          <div class="card">
            <div style="font-weight:700;margin-bottom:10px;">${esc(f.label)}</div>
            <div class="row-gap" style="direction:rtl;justify-content:flex-start;">
              ${f.forms.map(x => `
                <button type="button" class="word-card" style="flex:1;min-width:86px;padding:10px 6px;" data-speak="${esc(x.ur)}">
                  <span class="ur ur-md" lang="ur" dir="rtl">${x.ur}</span>
                  ${state.showRoman ? `<span class="word-roman" style="font-size:0.8rem">${esc(x.r)}</span>` : ''}
                  <span class="word-en" style="font-size:0.72rem">${esc(x.tag)}</span>
                </button>
              `).join('')}
            </div>
          </div>
        `).join('')}
      </div>

      <div class="section-head">
        <h2 class="section-title">18 Essential Glue Words</h2>
        <span class="section-meta">Used in nearly every Urdu sentence</span>
      </div>
      <div class="grid-2">
        ${CORE.GLUE_WORDS.map(w => `
          <div class="card row-between" style="align-items:flex-start;">
            <div>
              <div style="font-weight:700;">${state.showRoman ? esc(w.roman) + ' - ' : ''}${esc(w.en)}</div>
              <button type="button" class="ur ur-sm" lang="ur" dir="rtl" data-speak="${esc(w.ex)}" style="color:var(--primary);display:block;text-align:right;margin-top:4px;">${w.ex}</button>
              <div class="muted" style="font-size:0.8rem">${esc(w.exEn)}</div>
            </div>
            <button type="button" class="module-badge notranslate" lang="ur" dir="rtl" translate="no" style="min-width:64px;min-height:56px;" data-speak="${esc(w.ur)}">${w.ur}</button>
          </div>
        `).join('')}
      </div>
    `;
    main.querySelector('#backHomeBtn').addEventListener('click', () => setRoute('learn', 'home'));
  }

  /* ---------- 20 COMMON PHONE SLIPS ---------- */
  function renderSlipsView(main) {
    markLessonDone('skill_slips');
    main.innerHTML = `
      <button type="button" class="back-btn" id="backHomeBtn">&larr; All Lessons</button>
      <section class="hero-card">
        <div class="hero-kicker">Instant Spelling Upgrade</div>
        <h1 class="page-title">20 Common Phone Slips</h1>
        <p class="page-sub">Avoid these exact mobile-keyboard mistakes. Tap any green word to hear it or save it to your Notebook.</p>
      </section>

      <div class="grid-2">
        ${CORE.COMMON_SLIPS.map(s => `
          <div class="slip-card">
            <div class="slip-wrong"><span class="ur ur-md" lang="ur" dir="rtl">${s.wrong}</span></div>
            <div class="slip-arrow">&rarr;</div>
            <button type="button" class="slip-right" data-speak="${esc(s.right)}">
              <div class="ur ur-md" lang="ur" dir="rtl">${s.right}</div>
              ${state.showRoman ? `<div style="font-size:0.76rem;font-weight:600;">${esc(s.roman)} (${esc(s.en)})</div>` : ''}
            </button>
            <div class="slip-why row-between">
              <span>${isoUrdu(s.why)}</span>
              <button type="button" class="pill-btn" style="min-height:30px;padding:2px 10px;font-size:0.75rem" data-save-slip="${esc(s.right)}">
                ${isWordSaved(s.right) ? 'Saved ★' : 'Save'}
              </button>
            </div>
          </div>
        `).join('')}
      </div>
    `;

    main.querySelector('#backHomeBtn').addEventListener('click', () => setRoute('learn', 'home'));
    main.querySelectorAll('[data-save-slip]').forEach(btn => {
      btn.addEventListener('click', () => {
        const s = CORE.COMMON_SLIPS.find(x => x.right === btn.dataset.saveSlip);
        if (s) toggleSavedWord({ ur: s.right, roman: s.roman, en: s.en });
        render();
      });
    });
  }

  /* ---------- EVERYDAY VOCABULARY (3-STEP FLASHCARDS + AUTO-PLAY + SEARCH) ---------- */
  function renderVocabView(main) {
    markLessonDone('skill_vocab');
    const isPlayingAll = window.UrduAudio && window.UrduAudio.isAutoPlaying();

    main.innerHTML = `
      <button type="button" class="back-btn" id="backHomeBtn">&larr; All Lessons</button>
      <section class="hero-card">
        <div class="row-between">
          <div>
            <div class="hero-kicker">Everyday &amp; Islamic Words</div>
            <h1 class="page-title">Useful Vocabulary</h1>
            <p class="page-sub">Words you actually use in WhatsApp, family, and dua messages.</p>
          </div>
          <div class="row-gap">
            <button type="button" class="pill-btn ${ui.vocabMode === 'cards' ? 'is-active' : ''}" aria-pressed="${ui.vocabMode === 'cards' ? 'true' : 'false'}" data-vmode="cards">Flashcards</button>
            <button type="button" class="pill-btn ${ui.vocabMode === 'list' ? 'is-active' : ''}" aria-pressed="${ui.vocabMode === 'list' ? 'true' : 'false'}" data-vmode="list">Word List</button>
            <button type="button" class="pill-btn ${isPlayingAll ? 'is-active' : ''}" aria-pressed="${isPlayingAll ? 'true' : 'false'}" id="autoPlayBtn">${isPlayingAll ? 'Stop Listen' : 'Auto-Listen'}</button>
          </div>
        </div>
      </section>

      <input type="search" class="search-input" id="vocabSearch" aria-label="Search vocabulary in English, Roman Urdu, or Urdu" placeholder="Search English, Roman Urdu, or Urdu (e.g. prayer, khairiyat)..." value="${esc(ui.vocabSearch)}">
      <div id="vocabResults"></div>
    `;

    const resultsBox = main.querySelector('#vocabResults');
    const autoBtn = main.querySelector('#autoPlayBtn');

    function ensureVocabIndex() {
      PRAC.VOCAB_CATEGORIES.forEach((c) => {
        c.words.forEach((w) => {
          if (w._searchKey === undefined) {
            w._searchKey = normSearchUrdu(w.ur) + '\n' + normSearchUrdu(w.roman) + '\n' + normSearchUrdu(w.en);
          }
        });
      });
    }

    function getFilteredList() {
      const cat = PRAC.VOCAB_CATEGORIES.find(c => c.id === ui.vocabCat) || PRAC.VOCAB_CATEGORIES[0];
      const rawQuery = ui.vocabSearch.trim();
      if (rawQuery.length > 200) return { cat, query: rawQuery, list: [] };
      const query = normSearchUrdu(rawQuery);
      if (rawQuery) ensureVocabIndex();
      const list = rawQuery
        ? (query
            ? PRAC.VOCAB_CATEGORIES.flatMap(c => c.words).filter(w => w._searchKey.includes(query))
            : [])
        : cat.words;
      return { cat, query: rawQuery, list };
    }

    function syncHeaderBtns() {
      const playing = window.UrduAudio && window.UrduAudio.isAutoPlaying();
      main.querySelectorAll('[data-vmode]').forEach(b => {
        const act = b.dataset.vmode === ui.vocabMode;
        b.classList.toggle('is-active', act);
        b.setAttribute('aria-pressed', act ? 'true' : 'false');
      });
      if (autoBtn) {
        autoBtn.classList.toggle('is-active', Boolean(playing));
        autoBtn.setAttribute('aria-pressed', playing ? 'true' : 'false');
        autoBtn.textContent = playing ? 'Stop Listen' : 'Auto-Listen';
      }
    }

    function renderVocabResults() {
      const { cat, query, list } = getFilteredList();
      if (ui.vocabIdx >= list.length) ui.vocabIdx = 0;
      const cur = list[ui.vocabIdx];
      syncHeaderBtns();

      const emptyEcho = ui.vocabSearch.length > 120 ? ui.vocabSearch.slice(0, 120) + '...' : ui.vocabSearch;
      resultsBox.innerHTML = `
        ${!query ? `
          <div class="chip-row">
            ${PRAC.VOCAB_CATEGORIES.map(c => `
              <button type="button" class="pill-btn ${c.id === cat.id ? 'is-active' : ''}" data-vcat="${c.id}">
                ${esc(c.title)} <bdi dir="rtl" lang="ur" class="ur-inline" style="font-size:1.1em">${c.urdu}</bdi>
              </button>
            `).join('')}
          </div>
        ` : `<div class="muted mb-12">Found ${list.length} matching ${list.length === 1 ? 'word' : 'words'}</div>`}

        ${!list.length ? `<div class="card">No words matched "${esc(emptyEcho)}".</div>` : (
          ui.vocabMode === 'cards' ? `
            <div class="flashcard">
              <div class="row-between" style="width:100%">
                <span class="section-meta" role="status" aria-live="polite">${ui.vocabIdx + 1} / ${list.length}</span>
                <button type="button" class="pill-btn" id="starCardBtn" aria-pressed="${isWordSaved(cur.ur) ? 'true' : 'false'}" aria-label="${isWordSaved(cur.ur) ? 'Remove ' + esc(cur.roman) + ' from saved words' : 'Save ' + esc(cur.roman) + ' to notebook'}">${isWordSaved(cur.ur) ? 'Saved ★' : 'Save ☆'}</button>
              </div>
              <button type="button" class="ur ur-xl notranslate" lang="ur" dir="rtl" translate="no" data-speak="${esc(cur.ur)}" style="color:var(--primary)">${cur.ur}</button>
              <div class="row-gap">
                ${speakBtn(cur.ur, 'Listen')}
                ${ui.vocabStep < 2
                  ? `<button type="button" class="btn-primary" id="revealBtn">${ui.vocabStep === 0 ? 'Show Pronunciation' : 'Show Meaning &amp; Example'}</button>`
                  : `<button type="button" class="pill-btn" id="resetCardBtn">Hide Guide</button>`}
              </div>
              ${ui.vocabStep >= 1 ? `
                <div class="flashcard-reveal" aria-live="polite">
                  <div class="word-roman" style="font-size:1.05rem">${esc(cur.roman)}</div>
                  ${ui.vocabStep >= 2 ? `
                    <div style="font-weight:650;margin-top:4px;">${esc(cur.en)}</div>
                    <button type="button" class="ur ur-md notranslate" lang="ur" dir="rtl" translate="no" data-speak="${esc(cur.ex)}" style="color:var(--primary);margin-top:8px;">${cur.ex}</button>
                    <div class="muted" style="font-size:0.84rem">${esc(cur.exEn)}</div>
                  ` : ''}
                </div>
              ` : '<div class="muted" style="font-size:0.85rem">Try reading it aloud first, then reveal!</div>'}
            </div>
            <div class="row-between mt-16">
              <button type="button" class="btn-secondary" id="prevCardBtn">&larr; Previous</button>
              <button type="button" class="btn-primary" id="nextCardBtn">Next Word &rarr;</button>
            </div>
          ` : `
            <div class="grid-2">
              ${list.map(w => `
                <div class="card">
                  <div class="row-between">
                    <div>
                      ${state.showRoman ? `<div class="word-roman">${esc(w.roman)}</div>` : ''}
                      <div style="font-weight:700;">${esc(w.en)}</div>
                    </div>
                    <button type="button" class="ur ur-lg notranslate" lang="ur" dir="rtl" translate="no" data-speak="${esc(w.ur)}" style="color:var(--primary)">${w.ur}</button>
                  </div>
                  <div class="row-between mt-12" style="border-top:1px solid var(--border);padding-top:10px;">
                    <button type="button" class="ur ur-sm notranslate" lang="ur" dir="rtl" translate="no" data-speak="${esc(w.ex)}" style="text-align:right">${w.ex}</button>
                    <button type="button" class="pill-btn" style="min-height:40px;font-size:0.82rem" data-save-w="${esc(w.ur)}" aria-pressed="${isWordSaved(w.ur) ? 'true' : 'false'}" aria-label="${isWordSaved(w.ur) ? 'Remove ' + esc(w.roman || w.ur) : 'Save ' + esc(w.roman || w.ur)}">${isWordSaved(w.ur) ? '★' : '☆'}</button>
                  </div>
                </div>
              `).join('')}
            </div>
          `
        )}
      `;

      resultsBox.querySelectorAll('[data-vcat]').forEach(b => b.addEventListener('click', () => {
        if (window.UrduAudio) window.UrduAudio.stopAutoPlay();
        ui.vocabCat = b.dataset.vcat; ui.vocabIdx = 0; ui.vocabStep = 0; renderVocabResults();
      }));
      const revBtn = resultsBox.querySelector('#revealBtn');
      if (revBtn) revBtn.addEventListener('click', () => { ui.vocabStep = Math.min(2, ui.vocabStep + 1); renderVocabResults(); });
      const rstBtn = resultsBox.querySelector('#resetCardBtn');
      if (rstBtn) rstBtn.addEventListener('click', () => { ui.vocabStep = 0; renderVocabResults(); });
      const prevBtn = resultsBox.querySelector('#prevCardBtn');
      if (prevBtn) prevBtn.addEventListener('click', () => { ui.vocabIdx = (ui.vocabIdx - 1 + list.length) % list.length; ui.vocabStep = 0; renderVocabResults(); });
      const nextBtn = resultsBox.querySelector('#nextCardBtn');
      if (nextBtn) nextBtn.addEventListener('click', () => { ui.vocabIdx = (ui.vocabIdx + 1) % list.length; ui.vocabStep = 0; renderVocabResults(); });
      const starBtn = resultsBox.querySelector('#starCardBtn');
      if (starBtn && cur) starBtn.addEventListener('click', () => { toggleSavedWord(cur); renderVocabResults(); });
      resultsBox.querySelectorAll('[data-save-w]').forEach(b => {
        b.addEventListener('click', () => {
          const w = list.find(x => x.ur === b.dataset.saveW);
          if (w) toggleSavedWord(w);
          renderVocabResults();
        });
      });
    }

    main.querySelector('#backHomeBtn').addEventListener('click', () => setRoute('learn', 'home'));
    main.querySelector('#vocabSearch').addEventListener('input', (e) => {
      if (window.UrduAudio && window.UrduAudio.isAutoPlaying()) window.UrduAudio.stopAutoPlay();
      ui.vocabSearch = e.target.value;
      ui.vocabIdx = 0;
      ui.vocabStep = 0;
      if (resultsBox.isConnected) renderVocabResults();
    });
    main.querySelectorAll('[data-vmode]').forEach(b => b.addEventListener('click', () => {
      ui.vocabMode = b.dataset.vmode;
      renderVocabResults();
    }));

    if (autoBtn) {
      autoBtn.addEventListener('click', () => {
        if (window.UrduAudio.isAutoPlaying()) {
          window.UrduAudio.stopAutoPlay();
          renderVocabResults();
        } else {
          const { list } = getFilteredList();
          if (!list.length) return;
          ui.vocabMode = 'cards';
          ui.vocabStep = 2;
          window.UrduAudio.startAutoPlay(list, (idx) => {
            ui.vocabIdx = idx;
            ui.vocabStep = 2;
            renderVocabResults();
          }, () => {
            showToast('Finished listening to this set!');
            renderVocabResults();
          }, 1500);
          renderVocabResults();
        }
      });
    }

    renderVocabResults();
  }

  /* ---------- TAB 2: PRACTICE (4 CLEAN DRILLS) ---------- */
  function renderPracticeView(main) {
    const modes = [
      ['spelling', 'Spelling Test'],
      ['listen', 'Listen & Pick'],
      ['build', 'Build Sentence'],
      ['trace', 'Trace Letters']
    ];

    main.innerHTML = `
      <section class="hero-card">
        <div class="hero-kicker">Interactive Practice</div>
        <h1 class="page-title">Train Your Eyes, Ears &amp; Hand</h1>
        <p class="page-sub">Short, clean drills with instant feedback. Any slip is saved automatically to your Notebook.</p>
        <div class="chip-row mt-12" style="margin-bottom:0">
          ${modes.map(([k, lbl]) => `
            <button type="button" class="pill-btn ${ui.pracMode === k ? 'is-active' : ''}" aria-pressed="${ui.pracMode === k ? 'true' : 'false'}" data-pmode="${k}">${lbl}</button>
          `).join('')}
        </div>
      </section>
      <div id="practiceBody"></div>
    `;

    main.querySelectorAll('[data-pmode]').forEach(b => {
      b.addEventListener('click', () => {
        ui.pracMode = b.dataset.pmode;
        if (ui.pracMode === 'build' && !ui.buildPool.length) initBuildRound(ui.buildIdx);
        render();
      });
    });

    const body = main.querySelector('#practiceBody');
    if (ui.pracMode === 'spelling') renderSpellingDrill(body);
    else if (ui.pracMode === 'listen') renderListenDrill(body);
    else if (ui.pracMode === 'build') renderBuildDrill(body);
    else renderTraceDrill(body);
  }

  function renderSpellingDrill(body) {
    const list = PRAC.SPELLING_QUIZ;
    if (ui.spellIdx >= list.length) {
      body.innerHTML = `
        <div class="card" style="text-align:center;padding:30px 20px;">
          <h2 style="margin:0 0 8px;">Spelling Test Complete!</h2>
          <p class="page-sub" style="margin:0 auto 18px;">You scored <strong>${ui.spellScore} / ${list.length}</strong>.</p>
          <div class="row-gap" style="justify-content:center;">
            <button type="button" class="btn-primary" id="restartSpellBtn">Practice Again</button>
            ${state.mistakes.length ? `<button type="button" class="btn-secondary" id="reviewMistakesSpellBtn">Review My Mistakes (${state.mistakes.length})</button>` : ''}
          </div>
        </div>
      `;
      body.querySelector('#restartSpellBtn').addEventListener('click', () => {
        ui.spellIdx = 0; ui.spellScore = 0; ui.spellAnswered = null; render();
      });
      const rmBtn = body.querySelector('#reviewMistakesSpellBtn');
      if (rmBtn) rmBtn.addEventListener('click', () => { ui.nbSub = 'mistakes'; setRoute('notebook'); });
      return;
    }

    const q = list[ui.spellIdx];
    const pct = Math.round(((ui.spellIdx) / list.length) * 100);
    body.innerHTML = `
      <div class="card">
        <div class="row-between">
          <span class="section-meta">Question ${ui.spellIdx + 1} of ${list.length}</span>
          <span class="section-meta">Score: ${ui.spellScore}</span>
        </div>
        <div class="progress-track mb-12" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100" aria-label="Spelling quiz progress"><div class="progress-fill" style="width:${pct}%"></div></div>
        <h2 style="font-size:1.12rem;margin:14px 0 10px;">${isoUrdu(q.q)}</h2>
        <div class="quiz-options">
          ${q.options.map((opt, oi) => {
            let cls = 'quiz-opt ur ur-lg notranslate';
            if (ui.spellAnswered !== null) {
              if (oi === q.answer) cls += ' is-correct';
              else if (oi === ui.spellAnswered) cls += ' is-wrong';
            }
            const speakAttr = (ui.spellAnswered !== null && canSpeakOption(opt, oi === q.answer))
              ? `data-speak="${esc(opt)}" title="Tap to hear pronunciation"`
              : '';
            return `<button type="button" class="${cls}" lang="ur" dir="rtl" translate="no" data-so="${oi}" ${speakAttr}>${opt}</button>`;
          }).join('')}
        </div>
        ${ui.spellAnswered !== null ? `
          <div class="feedback-banner ${ui.spellAnswered === q.answer ? 'is-good' : 'is-bad'}" role="status" aria-live="polite" aria-atomic="true">
            <strong>${ui.spellAnswered === q.answer ? 'Correct!' : 'Added to My Mistakes:'}</strong> ${isoUrdu(q.why)}
          </div>
          <div class="row-between mt-12">
            ${speakBtn(q.options[q.answer], 'Hear Right Answer')}
            <button type="button" class="btn-primary" id="nextSpellBtn">Next Question &rarr;</button>
          </div>
        ` : ''}
      </div>
    `;

    body.querySelectorAll('[data-so]').forEach(b => {
      b.addEventListener('click', () => {
        if (ui.spellAnswered !== null) return; // post-answer tap plays distractor audio via data-speak
        const oi = Number(b.dataset.so);
        ui.spellAnswered = oi;
        if (oi === q.answer) {
          ui.spellScore++;
          if (window.UrduAudio) window.UrduAudio.sfxCorrect();
        } else {
          if (window.UrduAudio) window.UrduAudio.sfxWrong();
          addMistake(q.options[q.answer], '', q.q, q.why);
        }
        render();
      });
    });

    const nb = body.querySelector('#nextSpellBtn');
    if (nb) nb.addEventListener('click', () => {
      ui.spellIdx++;
      ui.spellAnswered = null;
      if (ui.spellIdx >= list.length && window.UrduAudio) window.UrduAudio.sfxComplete();
      render();
    });
  }

  function renderListenDrill(body) {
    const list = PRAC.LISTEN_QUIZ;
    if (ui.listenIdx >= list.length) {
      body.innerHTML = `
        <div class="card" style="text-align:center;padding:30px 20px;">
          <h2 style="margin:0 0 8px;">Listening Practice Complete!</h2>
          <p class="page-sub" style="margin:0 auto 18px;">You got <strong>${ui.listenScore} / ${list.length}</strong> right.</p>
          <div class="row-gap" style="justify-content:center;">
            <button type="button" class="btn-primary" id="restartListenBtn">Play Again</button>
            ${state.mistakes.length ? `<button type="button" class="btn-secondary" id="reviewMistakesListenBtn">Review My Mistakes (${state.mistakes.length})</button>` : ''}
          </div>
        </div>
      `;
      body.querySelector('#restartListenBtn').addEventListener('click', () => {
        ui.listenIdx = 0; ui.listenScore = 0; ui.listenAnswered = null; render();
      });
      const rmBtn = body.querySelector('#reviewMistakesListenBtn');
      if (rmBtn) rmBtn.addEventListener('click', () => { ui.nbSub = 'mistakes'; setRoute('notebook'); });
      return;
    }

    const item = list[ui.listenIdx];
    body.innerHTML = `
      <div class="card" style="text-align:center;">
        <div class="row-between mb-12">
          <span class="section-meta">Clip ${ui.listenIdx + 1} of ${list.length}</span>
          <span class="section-meta">Score: ${ui.listenScore}</span>
        </div>
        <div style="margin:10px 0 16px;">
          <button type="button" class="btn-primary" id="playListenBtn" style="min-height:54px;padding:12px 28px;font-size:1rem;">
            ▶ Listen to Urdu Word
          </button>
          <div class="muted mt-12" style="font-size:0.86rem;">Meaning hint: <strong>${esc(item.en)}</strong></div>
        </div>
        <div class="quiz-options cols-2">
          ${item.options.map((opt, oi) => {
            let cls = 'quiz-opt ur ur-lg';
            if (ui.listenAnswered !== null) {
              if (oi === item.answer) cls += ' is-correct';
              else if (oi === ui.listenAnswered) cls += ' is-wrong';
            }
            const speakAttr = (ui.listenAnswered !== null && canSpeakOption(opt, oi === item.answer))
              ? `data-speak="${esc(opt)}" title="Tap to hear pronunciation"`
              : '';
            return `<button type="button" class="${cls}" lang="ur" dir="rtl" data-lo="${oi}" ${speakAttr}>${opt}</button>`;
          }).join('')}
        </div>
        ${ui.listenAnswered !== null ? `
          <div class="feedback-banner ${ui.listenAnswered === item.answer ? 'is-good' : 'is-bad'}" role="status" aria-live="polite" aria-atomic="true" style="text-align:left;">
            <strong>${ui.listenAnswered === item.answer ? 'Spot on!' : 'Listen closely:'}</strong>
            <bdi dir="rtl" lang="ur" class="ur-inline">${item.options[item.answer]}</bdi> (${esc(item.roman)} - ${esc(item.en)})
          </div>
          <div style="text-align:right">
            <button type="button" class="btn-primary" id="nextListenBtn">Next Clip &rarr;</button>
          </div>
        ` : ''}
      </div>
    `;

    body.querySelector('#playListenBtn').addEventListener('click', (e) => {
      if (window.UrduAudio) window.UrduAudio.speak(item.audioText, { el: e.currentTarget });
    });

    body.querySelectorAll('[data-lo]').forEach(b => {
      b.addEventListener('click', () => {
        if (ui.listenAnswered !== null) return; // post-answer tap plays distractor audio via data-speak
        const oi = Number(b.dataset.lo);
        ui.listenAnswered = oi;
        if (oi === item.answer) {
          ui.listenScore++;
          if (window.UrduAudio) window.UrduAudio.sfxCorrect();
        } else {
          if (window.UrduAudio) window.UrduAudio.sfxWrong();
          addMistake(item.options[item.answer], item.roman, item.en, 'Confused in listening drill.');
        }
        render();
      });
    });

    const nb = body.querySelector('#nextListenBtn');
    if (nb) nb.addEventListener('click', () => {
      ui.listenIdx++;
      ui.listenAnswered = null;
      render();
      if (ui.listenIdx < list.length && window.UrduAudio) {
        setTimeout(() => window.UrduAudio.speak(list[ui.listenIdx].audioText), 180);
      }
    });
  }

  function renderBuildDrill(body) {
    if (!ui.buildPool.length) initBuildRound(ui.buildIdx);
    const item = PRAC.SENTENCE_BUILD[ui.buildIdx];
    const target = item.tiles.join(' ');
    const usedIds = new Set(ui.buildPicked.map(p => p.id));

    body.innerHTML = `
      <div class="card">
        <div class="row-between mb-12">
          <span class="section-meta">Sentence ${ui.buildIdx + 1} of ${PRAC.SENTENCE_BUILD.length}</span>
          ${speakBtn(target, 'Hear Target')}
        </div>
        <div style="font-size:1.15rem;font-weight:700;">"${esc(item.en)}"</div>
        ${state.showRoman ? `<div class="word-roman" style="margin-top:2px;">${esc(item.roman)}</div>` : ''}

        <div class="tile-tray" aria-label="Your Urdu sentence">
          ${ui.buildPicked.length
            ? ui.buildPicked.map((p, pi) => `<button type="button" class="word-tile ur ur-md" lang="ur" dir="rtl" data-unpick="${pi}">${p.text}</button>`).join('')
            : '<span class="muted" style="direction:ltr;font-size:0.86rem;">Tap Urdu words below in right-to-left order...</span>'}
        </div>

        <div class="row-gap" style="direction:rtl;justify-content:center;margin:14px 0;">
          ${ui.buildPool.map(p => `
            <button type="button" class="word-tile ur ur-md" lang="ur" dir="rtl" data-pick="${p.id}" ${usedIds.has(p.id) ? 'disabled style="opacity:0.35"' : ''}>${p.text}</button>
          `).join('')}
        </div>

        ${ui.buildResult ? `
          <div class="feedback-banner ${ui.buildResult === 'ok' ? 'is-good' : 'is-bad'}" role="status" aria-live="polite" aria-atomic="true">
            ${ui.buildResult === 'ok'
              ? '<strong>Beautiful!</strong> That reads naturally in Urdu.'
              : `<strong>Almost!</strong> Right order: <bdi dir="rtl" lang="ur" class="ur-inline">${target}</bdi>`}
          </div>
        ` : ''}

        <div class="row-between mt-12">
          <button type="button" class="btn-secondary" id="clearBuildBtn">Clear</button>
          <div class="row-gap">
            <button type="button" class="btn-primary" id="checkBuildBtn">Check Sentence</button>
            ${ui.buildResult ? `<button type="button" class="btn-primary" id="nextBuildBtn">Next &rarr;</button>` : ''}
          </div>
        </div>
      </div>
    `;

    body.querySelectorAll('[data-pick]').forEach(b => {
      b.addEventListener('click', () => {
        const id = Number(b.dataset.pick);
        const obj = ui.buildPool.find(x => x.id === id);
        if (obj) {
          ui.buildPicked.push(obj);
          ui.buildResult = null;
          if (window.UrduAudio) window.UrduAudio.sfxTap();
          render();
        }
      });
    });

    body.querySelectorAll('[data-unpick]').forEach(b => {
      b.addEventListener('click', () => {
        ui.buildPicked.splice(Number(b.dataset.unpick), 1);
        ui.buildResult = null;
        render();
      });
    });

    body.querySelector('#clearBuildBtn').addEventListener('click', () => {
      ui.buildPicked = []; ui.buildResult = null; render();
    });

    body.querySelector('#checkBuildBtn').addEventListener('click', () => {
      const built = ui.buildPicked.map(p => p.text).join(' ');
      if (built === target) {
        ui.buildResult = 'ok';
        if (window.UrduAudio) {
          window.UrduAudio.sfxCorrect();
          setTimeout(() => window.UrduAudio.speak(target), 260);
        }
      } else {
        ui.buildResult = 'bad';
        if (window.UrduAudio) window.UrduAudio.sfxWrong();
      }
      render();
    });

    const nb = body.querySelector('#nextBuildBtn');
    if (nb) nb.addEventListener('click', () => {
      initBuildRound(ui.buildIdx + 1);
      render();
    });
  }

  function renderTraceDrill(body) {
    const letters = CORE.TRACE_LETTERS;
    const cur = letters[ui.traceIdx % letters.length];

    body.innerHTML = `
      <div class="card">
        <div class="rtl-letter-row mb-12" style="justify-content:center;">
          ${letters.map((lt, i) => `
            <button type="button" class="pill-btn ${i === ui.traceIdx ? 'is-active' : ''}" data-tidx="${i}" style="min-width:50px;">
              <span class="ur ur-sm" lang="ur" dir="rtl">${lt.ch}</span>
              ${state.tracedLetters.includes(lt.ch) ? '✓' : ''}
            </button>
          `).join('')}
        </div>
        <div id="traceMount"></div>
      </div>
    `;

    body.querySelectorAll('[data-tidx]').forEach(b => {
      b.addEventListener('click', () => { ui.traceIdx = Number(b.dataset.tidx); render(); });
    });

    const mount = body.querySelector('#traceMount');
    window.UrduTrace.mountTracePad(mount, cur, (res) => {
      if (res.passed && !state.tracedLetters.includes(cur.ch)) {
        state.tracedLetters.push(cur.ch);
        saveState();
        const pill = body.querySelector(`[data-tidx="${ui.traceIdx}"]`);
        if (pill && !pill.textContent.includes('✓')) pill.insertAdjacentText('beforeend', ' ✓');
      }
    });
  }

  /* ---------- TAB 3: READ SMOOTHLY & PHONE TYPING LAB ---------- */
  function renderReadTypeView(main) {
    main.innerHTML = `
      <section class="hero-card">
        <div class="row-between">
          <div>
            <div class="hero-kicker">Real-World Fluency</div>
            <h1 class="page-title">Read Aloud &amp; Type on Phone</h1>
            <p class="page-sub">Practice reading everyday messages in smooth word groups, then type them accurately with instant letter-by-letter feedback.</p>
          </div>
          <div class="row-gap">
            <button type="button" class="pill-btn ${ui.readSub === 'read' ? 'is-active' : ''}" aria-pressed="${ui.readSub === 'read' ? 'true' : 'false'}" data-rsub="read">Read Passages</button>
            <button type="button" class="pill-btn ${ui.readSub === 'type' ? 'is-active' : ''}" aria-pressed="${ui.readSub === 'type' ? 'true' : 'false'}" data-rsub="type">Phone Typing Practice</button>
          </div>
        </div>
      </section>
      <div id="readTypeBody"></div>
    `;

    main.querySelectorAll('[data-rsub]').forEach(b => {
      b.addEventListener('click', () => { ui.readSub = b.dataset.rsub; render(); });
    });

    const body = main.querySelector('#readTypeBody');
    if (ui.readSub === 'read') renderReadingPassages(body);
    else renderTypingLab(body);
  }

  function renderReadingPassages(body) {
    const list = PRAC.READING_PASSAGES;
    const p = list[ui.passageIdx % list.length];

    body.innerHTML = `
      <div class="chip-row">
        ${list.map((item, i) => `
          <button type="button" class="pill-btn ${i === ui.passageIdx ? 'is-active' : ''}" aria-pressed="${i === ui.passageIdx ? 'true' : 'false'}" data-pidx="${i}">
            ${i + 1}. ${esc(item.title)} <span style="opacity:0.7;font-size:0.75rem">(${esc(item.level)})</span>${state.completedPassages.includes(item.id) ? ' ✓' : ''}
          </button>
        `).join('')}
      </div>

      <section class="card">
        <div class="row-between">
          <div>
            <span class="word-tag">${esc(p.level)}</span>
            <h2 style="margin:6px 0 2px;font-size:1.15rem;">${esc(p.title)}</h2>
            <div class="muted" style="font-size:0.85rem;">Read aloud first in smooth word groups, then reveal the guide.</div>
          </div>
          <div class="row-gap">
            ${speakBtn(p.ur, '▶ Listen')}
            <button type="button" class="pill-btn ${ui.passageGroups ? 'is-active' : ''}" aria-pressed="${ui.passageGroups ? 'true' : 'false'}" id="toggleGroupsBtn">
              ${ui.passageGroups ? 'Word Groups: On' : 'Show Word Groups'}
            </button>
          </div>
        </div>

        <div class="passage-text notranslate" lang="ur" dir="rtl" translate="no">
          ${ui.passageGroups
            ? p.chunks.map((c, ci) => `<button type="button" class="chunk-pill chunk-c${ci % 5} ur ur-lg notranslate" lang="ur" dir="rtl" translate="no" data-speak="${esc(c.ur)}" title="Tap to hear this group">${c.ur}</button>`).join(' ')
            : `<div class="ur ur-lg notranslate" lang="ur" dir="rtl" translate="no">${p.ur}</div>`}
        </div>

        <div class="row-between">
          <button type="button" class="btn-primary" id="toggleGuideBtn" aria-expanded="${ui.passageGuide ? 'true' : 'false'}">${ui.passageGuide ? 'Hide Reading Guide' : 'See Reading Guide'}</button>
          <button type="button" class="btn-secondary" id="typeThisBtn">Practice Typing This &rarr;</button>
        </div>

        ${ui.passageGuide ? `
          <div class="mt-16">
            ${state.showRoman ? `<div class="word-roman" style="font-size:0.98rem;margin-bottom:6px;">${esc(p.roman)}</div>` : ''}
            <div style="font-size:0.96rem;margin-bottom:10px;"><strong>Meaning:</strong> ${esc(p.en)}</div>
            <div class="tip-box"><strong>Watch for:</strong> ${isoUrdu(p.tip)}</div>
            <div class="muted" style="font-size:0.82rem;margin:12px 0 6px;">Tap any key word to hear it:</div>
            <div class="gloss-list">
              ${p.words.map(w => `
                <button type="button" class="gloss-chip" data-speak="${esc(w.ur)}">
                  <span class="ur ur-sm notranslate" lang="ur" dir="rtl" translate="no" style="color:var(--primary)">${w.ur}</span>
                  <span style="font-size:0.8rem">${state.showRoman ? `<strong>${esc(w.r)}</strong> - ` : ''}${isoUrdu(w.e)}</span>
                </button>
              `).join('')}
            </div>
          </div>
        ` : ''}
      </section>
    `;

    body.querySelectorAll('[data-pidx]').forEach(b => {
      b.addEventListener('click', () => {
        ui.passageIdx = Number(b.dataset.pidx);
        ui.passageGuide = false;
        render();
      });
    });
    body.querySelector('#toggleGroupsBtn').addEventListener('click', () => {
      ui.passageGroups = !ui.passageGroups;
      render();
    });
    body.querySelector('#toggleGuideBtn').addEventListener('click', () => {
      ui.passageGuide = !ui.passageGuide;
      if (ui.passageGuide && !state.completedPassages.includes(p.id)) {
        state.completedPassages.push(p.id);
        saveState();
      }
      render();
    });
    body.querySelector('#typeThisBtn').addEventListener('click', () => {
      ui.pinnedPassage = p;
      ui.pinnedResult = null;
      ui.pinnedShowUrdu = false;
      ui.readSub = 'type';
      ui.typeSub = 'free';
      ui.freeInput = '';
      showToast('Passage pinned as target in Typing Practice!');
      render();
    });
  }

  function renderTypingLab(body) {
    const items = PRAC.DICTATION_ITEMS;
    const d = items[ui.dictIdx % items.length];

    body.innerHTML = `
      <div class="chip-row">
        <button type="button" class="pill-btn ${ui.typeSub === 'dictation' ? 'is-active' : ''}" aria-pressed="${ui.typeSub === 'dictation' ? 'true' : 'false'}" data-tsub="dictation">Listen &amp; Type (Dictation)</button>
        <button type="button" class="pill-btn ${ui.typeSub === 'free' ? 'is-active' : ''}" aria-pressed="${ui.typeSub === 'free' ? 'true' : 'false'}" data-tsub="free">Free Scratchpad &amp; Slip Checker</button>
      </div>

      ${ui.typeSub === 'dictation' ? `
        <section class="card typing-card">
          <div class="row-between mb-12">
            <span class="word-tag">${esc(d.level)} · ${ui.dictIdx + 1} / ${items.length}</span>
            <div class="row-gap">
              ${speakBtn(d.ur, '▶ Listen')}
              <button type="button" class="pill-btn ${ui.showDictHint ? 'is-active' : ''}" aria-pressed="${ui.showDictHint ? 'true' : 'false'}" id="hintDictBtn">${ui.showDictHint ? 'Hide Hint' : 'Show Hint'}</button>
            </div>
          </div>

          <div style="font-size:1.05rem;font-weight:700;margin-bottom:4px;">Type in Urdu: "${esc(d.en)}"</div>
          ${state.showRoman ? `<div class="word-roman mb-12">${esc(d.roman)}</div>` : ''}
          ${ui.showDictHint ? `<div class="tip-box" role="status" aria-live="polite"><strong>Hint:</strong> ${isoUrdu(d.hint)}</div>` : ''}

          <textarea class="urdu-input" id="dictInput" lang="ur" dir="rtl" rows="2" aria-label="Type the Urdu dictation answer" placeholder="یہاں اردو لکھیں...">${esc(ui.dictInput)}</textarea>

          <div class="row-between mt-12">
            <button type="button" class="btn-secondary" id="prevDictBtn">&larr; Prev</button>
            <div class="row-gap">
              <button type="button" class="btn-primary" id="checkDictBtn">Check Spelling</button>
              <button type="button" class="btn-secondary" id="nextDictBtn">Next &rarr;</button>
            </div>
          </div>

          <div id="dictResultBox" role="status" aria-live="polite" aria-atomic="true">${ui.dictResult ? renderDictFeedback(d, ui.dictResult) : ''}</div>
          <div id="dictKbMount"></div>
        </section>
      ` : `
        <section class="card typing-card">
          <div class="row-between mb-12">
            <div>
              <strong>Free Urdu Scratchpad</strong>
              <div class="muted" style="font-size:0.84rem;">Type your own message using the keyboard below (or your phone’s Gboard Urdu). Common slips are caught live!</div>
            </div>
            <div class="row-gap">
              <button type="button" class="pill-btn" id="micFreeBtn">Speak (Urdu)</button>
              <button type="button" class="pill-btn" id="hearFreeBtn">Listen</button>
              <button type="button" class="pill-btn" id="copyFreeBtn">Copy</button>
            </div>
          </div>

          ${ui.pinnedPassage ? `
            <div class="target-banner">
              <div class="row-between">
                <div>
                  <span class="word-tag">Target Passage</span>
                  <strong style="margin-left:6px;">${esc(ui.pinnedPassage.title)}</strong>
                </div>
                <div class="row-gap">
                  ${speakBtn(ui.pinnedPassage.ur, '▶ Listen')}
                  <button type="button" class="pill-btn" id="togglePinnedUrduBtn" aria-pressed="${ui.pinnedShowUrdu ? 'true' : 'false'}">${ui.pinnedShowUrdu ? 'Hide Urdu' : 'Peek Urdu'}</button>
                  <button type="button" class="pill-btn" id="clearPinnedBtn">Clear Target</button>
                </div>
              </div>
              <div style="font-size:0.9rem;margin-top:6px;">${esc(ui.pinnedPassage.en)}</div>
              ${state.showRoman ? `<div class="word-roman" style="font-size:0.84rem;margin-top:2px;">${esc(ui.pinnedPassage.roman)}</div>` : ''}
              ${ui.pinnedShowUrdu ? `<div class="ur ur-md notranslate" lang="ur" dir="rtl" translate="no" style="color:var(--primary);margin-top:6px;text-align:right;">${ui.pinnedPassage.ur}</div>` : ''}
              <div class="row-gap mt-12">
                <button type="button" class="btn-primary" id="checkPinnedBtn">Check Spelling</button>
              </div>
              <div id="pinnedResultBox" role="status" aria-live="polite" aria-atomic="true">${ui.pinnedResult ? renderDictFeedback({ ur: ui.pinnedPassage.ur, hint: ui.pinnedPassage.tip }, ui.pinnedResult) : ''}</div>
            </div>
          ` : ''}

          <textarea class="urdu-input" id="freeInput" lang="ur" dir="rtl" rows="3" aria-label="Free Urdu typing scratchpad" placeholder="اپنا اردو پیغام یہاں لکھیں...">${esc(ui.freeInput)}</textarea>
          <div id="liveSlipsBox" class="mt-12" role="status" aria-live="polite"></div>
          <div id="freeKbMount"></div>
        </section>
      `}
    `;

    body.querySelectorAll('[data-tsub]').forEach(b => {
      b.addEventListener('click', () => { abortSpeechRec(); ui.typeSub = b.dataset.tsub; saveDraft(); render(); });
    });

    if (ui.typeSub === 'dictation') {
      const inp = body.querySelector('#dictInput');
      const dictResBox = body.querySelector('#dictResultBox');
      inp.addEventListener('input', () => {
        ui.dictInput = inp.value;
        ui.dictResult = null;
        if (dictResBox) dictResBox.innerHTML = '';
        saveDraft();
      });

      body.querySelector('#hintDictBtn').addEventListener('click', () => {
        ui.showDictHint = !ui.showDictHint;
        render();
      });
      body.querySelector('#prevDictBtn').addEventListener('click', () => {
        ui.dictIdx = (ui.dictIdx - 1 + items.length) % items.length;
        ui.dictInput = ''; ui.dictResult = null; ui.showDictHint = false; saveDraft(); render();
      });
      body.querySelector('#nextDictBtn').addEventListener('click', () => {
        ui.dictIdx = (ui.dictIdx + 1) % items.length;
        ui.dictInput = ''; ui.dictResult = null; ui.showDictHint = false; saveDraft(); render();
      });

      body.querySelector('#checkDictBtn').addEventListener('click', () => {
        if (!ui.dictInput.trim()) {
          showToast('Type your Urdu answer first.');
          return;
        }
        const res = window.UrduKeyboard.compareUrdu(ui.dictInput, d.ur);
        ui.dictResult = res;
        if (res.exact) {
          if (window.UrduAudio) window.UrduAudio.sfxCorrect();
        } else {
          if (window.UrduAudio) window.UrduAudio.sfxWrong();
          addMistake(d.ur, d.roman, d.en, res.tips[0] || d.hint);
        }
        render();
        const box = document.getElementById('dictResultBox');
        if (box && box.scrollIntoView) box.scrollIntoView({ block: 'nearest' });
      });

      window.UrduKeyboard.renderKeyboard(body.querySelector('#dictKbMount'), (key) => {
        if (key === '__CLEAR__') ui.dictInput = '';
        else if (key === '__BACK__') ui.dictInput = Array.from(ui.dictInput).slice(0, -1).join('');
        else ui.dictInput += key;
        ui.dictResult = null;
        if (dictResBox) dictResBox.innerHTML = '';
        inp.value = ui.dictInput;
        saveDraft();
      }, { hideHints: !state.showKbHints });
    } else {
      const inp = body.querySelector('#freeInput');
      const slipBox = body.querySelector('#liveSlipsBox');
      const pinnedResBox = body.querySelector('#pinnedResultBox');

      if (ui.pinnedPassage) {
        const chkBtn = body.querySelector('#checkPinnedBtn');
        const clrBtn = body.querySelector('#clearPinnedBtn');
        const peekBtn = body.querySelector('#togglePinnedUrduBtn');
        if (chkBtn) chkBtn.addEventListener('click', () => {
          if (!ui.freeInput.trim()) {
            showToast('Type your Urdu answer first.');
            return;
          }
          const res = window.UrduKeyboard.compareUrdu(ui.freeInput, ui.pinnedPassage.ur);
          ui.pinnedResult = res;
          if (res.exact) {
            if (window.UrduAudio) window.UrduAudio.sfxCorrect();
          } else {
            if (window.UrduAudio) window.UrduAudio.sfxWrong();
            addMistake(ui.pinnedPassage.ur, ui.pinnedPassage.roman, ui.pinnedPassage.en, res.tips[0] || ui.pinnedPassage.tip);
          }
          if (pinnedResBox) {
            pinnedResBox.innerHTML = renderDictFeedback({ ur: ui.pinnedPassage.ur, hint: ui.pinnedPassage.tip }, res);
            if (pinnedResBox.scrollIntoView) pinnedResBox.scrollIntoView({ block: 'nearest' });
          }
        });
        if (clrBtn) clrBtn.addEventListener('click', () => {
          ui.pinnedPassage = null;
          ui.pinnedResult = null;
          ui.pinnedShowUrdu = false;
          render();
        });
        if (peekBtn) peekBtn.addEventListener('click', () => {
          ui.pinnedShowUrdu = !ui.pinnedShowUrdu;
          render();
        });
      }

      function updateSlips() {
        const found = window.UrduKeyboard.scanSlips(ui.freeInput);
        if (!found.length) {
          slipBox.innerHTML = ui.freeInput.trim()
            ? '<div class="feedback-banner is-good" style="margin:0">Looking clean! No common phone slips spotted.</div>'
            : '';
          return;
        }
        slipBox.innerHTML = found.map(s => `
          <div class="feedback-banner is-bad row-between" style="margin-bottom:6px;">
            <span>Caught <bdi dir="rtl" lang="ur" translate="no" class="ur-inline notranslate"><strong>${esc(s.wrong)}</strong></bdi> &rarr; should be <bdi dir="rtl" lang="ur" translate="no" class="ur-inline notranslate"><strong>${esc(s.right)}</strong></bdi> (${isoUrdu(s.why)})</span>
            <button type="button" class="pill-btn" data-fix-wrong="${esc(s.wrong)}" data-fix-right="${esc(s.right)}">Fix</button>
          </div>
        `).join('');
        slipBox.querySelectorAll('[data-fix-wrong]').forEach(b => {
          b.addEventListener('click', () => {
            ui.freeInput = window.UrduKeyboard.replaceWholeUrdu(ui.freeInput, b.dataset.fixWrong, b.dataset.fixRight);
            inp.value = ui.freeInput;
            ui.pinnedResult = null;
            if (pinnedResBox) pinnedResBox.innerHTML = '';
            if (window.UrduAudio) window.UrduAudio.sfxCorrect();
            saveDraft();
            updateSlips();
          });
        });
      }
      updateSlips();

      inp.addEventListener('input', () => {
        ui.freeInput = inp.value;
        ui.pinnedResult = null;
        if (pinnedResBox) pinnedResBox.innerHTML = '';
        saveDraft();
        updateSlips();
      });
      body.querySelector('#hearFreeBtn').addEventListener('click', () => {
        if (ui.freeInput.trim()) window.UrduAudio.speak(ui.freeInput.trim());
      });
      body.querySelector('#copyFreeBtn').addEventListener('click', () => {
        if (!ui.freeInput.trim()) return;
        if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
          navigator.clipboard.writeText(ui.freeInput).then(() => showToast('Copied Urdu text!')).catch(() => showToast('Copy not supported here'));
        } else {
          try {
            inp.select();
            document.execCommand('copy');
            showToast('Copied Urdu text!');
          } catch {
            showToast('Copy requires a secure browser context.');
          }
        }
      });
      body.querySelector('#micFreeBtn').addEventListener('click', () => {
        const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SR) { showToast('Voice typing works in supported browsers (such as Chrome).'); return; }
        abortSpeechRec();
        try {
          const rec = new SR();
          activeSpeechRec = rec;
          rec.lang = 'ur-PK';
          rec.interimResults = false;
          showToast('Listening in Urdu...');
          rec.onresult = (ev) => {
            if (activeSpeechRec !== rec) return;
            const spoken = ev.results[0][0].transcript;
            ui.freeInput = (ui.freeInput ? ui.freeInput + ' ' : '') + spoken;
            saveDraft();
            if (inp.isConnected) {
              inp.value = ui.freeInput;
              updateSlips();
            }
            showToast('Heard Urdu! Compare your spelling.');
          };
          rec.onend = () => { if (activeSpeechRec === rec) activeSpeechRec = null; };
          rec.onerror = () => {
            if (activeSpeechRec === rec) activeSpeechRec = null;
            showToast('Could not access microphone.');
          };
          rec.start();
        } catch {
          activeSpeechRec = null;
          showToast('Voice typing is unavailable on this browser.');
        }
      });

      window.UrduKeyboard.renderKeyboard(body.querySelector('#freeKbMount'), (key) => {
        if (key === '__CLEAR__') ui.freeInput = '';
        else if (key === '__BACK__') ui.freeInput = Array.from(ui.freeInput).slice(0, -1).join('');
        else ui.freeInput += key;
        inp.value = ui.freeInput;
        ui.pinnedResult = null;
        if (pinnedResBox) pinnedResBox.innerHTML = '';
        saveDraft();
        updateSlips();
      }, { hideHints: !state.showKbHints });
    }
  }

  function renderDictFeedback(d, res) {
    if (res.exact) {
      return `
        <div class="feedback-banner is-good mt-12">
          <strong>Exact match!</strong> <bdi dir="rtl" lang="ur" class="ur-inline">${esc(d.ur)}</bdi> is 100% right.
        </div>
      `;
    }
    return `
      <div class="feedback-banner is-bad mt-12">
        <div class="row-between">
          <div><strong>Expected spelling:</strong> <span class="ur ur-md" lang="ur" dir="rtl" style="color:var(--ink)">${esc(d.ur)}</span></div>
          <span class="section-meta" style="color:inherit;font-weight:700;">${res.score}% match</span>
        </div>
        <div class="diff-chars">
          ${res.diffs.map(c => {
            if (c.type === 'extra') {
              return `<span class="diff-ch extra" title="Extra character">${c.got === ' ' ? '␣' : esc(c.got)}</span>`;
            }
            const cls = c.ok ? 'ok' : 'miss';
            const title = c.type === 'wrong' ? `Typed: ${c.got}` : (c.type === 'miss' ? 'Missing' : '');
            return `<span class="diff-ch ${cls}"${title ? ` title="${esc(title)}"` : ''}>${c.expected === ' ' ? '␣' : esc(c.expected)}</span>`;
          }).join('')}
        </div>
        ${res.tips.length
          ? res.tips.map(t => `<div style="margin-top:4px;">• ${isoUrdu(t)}</div>`).join('')
          : `<div style="margin-top:4px;">Tip: ${isoUrdu(d.hint)}</div>`}
      </div>
    `;
  }

  /* ---------- TAB 4: NOTEBOOK (MISTAKES, SAVED WORDS, 30-DAY PLAN, SETTINGS) ---------- */
  function renderNotebookView(main) {
    ensureDailyDate();
    const tabs = [
      ['mistakes', `My Mistakes (${state.mistakes.length})`],
      ['saved', `Saved Words (${state.savedWords.length})`],
      ['plan', '30-Day Routine'],
      ['settings', 'Settings']
    ];

    main.innerHTML = `
      <section class="hero-card">
        <div class="hero-kicker">Your Personal Companion</div>
        <h1 class="page-title">My Urdu Notebook</h1>
        <p class="page-sub">Everything is saved privately on your device. No account needed.</p>
        <div class="chip-row mt-12" style="margin-bottom:0">
          ${tabs.map(([k, lbl]) => `
            <button type="button" class="pill-btn ${ui.nbSub === k ? 'is-active' : ''}" aria-pressed="${ui.nbSub === k ? 'true' : 'false'}" data-nb="${k}">${lbl}</button>
          `).join('')}
        </div>
      </section>
      <div id="nbBody"></div>
    `;

    main.querySelectorAll('[data-nb]').forEach(b => {
      b.addEventListener('click', () => { ui.nbSub = b.dataset.nb; render(); });
    });

    const body = main.querySelector('#nbBody');

    if (ui.nbSub === 'mistakes') {
      if (!state.mistakes.length) {
        body.innerHTML = `
          <div class="card" style="text-align:center;padding:28px 20px;">
            <h2 style="margin:0 0 6px;">Clean Slate!</h2>
            <p class="muted" style="margin:0 0 16px;">Any word you miss in Spelling Test, Listening, or Typing automatically appears here so you can master it.</p>
            <button type="button" class="btn-primary" id="goSpellFromNb">Take Quick Spelling Test</button>
          </div>
        `;
        body.querySelector('#goSpellFromNb').addEventListener('click', () => { ui.pracMode = 'spelling'; setRoute('practice'); });
      } else {
        body.innerHTML = state.mistakes.map((m, i) => `
          <div class="card mb-12">
            <div class="row-between">
              <div>
                <div class="ur ur-lg mistake-word" lang="ur" dir="rtl" style="color:var(--primary)">${esc(m.right)}</div>
                ${m.roman ? `<div class="word-roman">${esc(m.roman)}</div>` : ''}
                ${m.en ? `<div style="font-size:0.88rem">${isoUrdu(m.en)}</div>` : ''}
                ${m.why ? `<div class="muted" style="font-size:0.83rem;margin-top:4px;">${isoUrdu(m.why)}</div>` : ''}
              </div>
              <div class="row-gap">
                ${speakBtn(m.right, 'Listen')}
                <button type="button" class="btn-primary" data-clear-step="${i}">
                  Practiced (${Number(m.clears) || 0}/3)
                </button>
              </div>
            </div>
          </div>
        `).join('');

        body.querySelectorAll('[data-clear-step]').forEach(b => {
          b.addEventListener('click', () => {
            const idx = Number(b.dataset.clearStep);
            const m = state.mistakes[idx];
            if (!m) return;
            m.clears = (Number(m.clears) || 0) + 1;
            if (m.clears >= 3) {
              state.mistakes.splice(idx, 1);
              if (window.UrduAudio) window.UrduAudio.sfxComplete();
              showToast('Mastered and cleared from Mistakes!');
            } else {
              if (window.UrduAudio) window.UrduAudio.sfxCorrect();
              showToast(`Great! ${3 - m.clears} more review(s) to clear.`);
            }
            saveState({ overwrite: true });
            render();
          });
        });
      }
    } else if (ui.nbSub === 'saved') {
      if (!state.savedWords.length) {
        body.innerHTML = `
          <div class="card" style="text-align:center;padding:28px 20px;">
            <h2 style="margin:0 0 6px;">No Saved Words Yet</h2>
            <p class="muted" style="margin:0 0 16px;">Star any word in Vocabulary or Common Slips to build your personal quick-reference list.</p>
            <button type="button" class="btn-primary" id="goVocabFromNb">Browse Everyday Words</button>
          </div>
        `;
        body.querySelector('#goVocabFromNb').addEventListener('click', () => setRoute('learn', 'vocab'));
      } else {
        body.innerHTML = `
          <div class="grid-2">
            ${state.savedWords.map((w, i) => `
              <div class="card row-between">
                <div>
                  ${w.roman ? `<div class="word-roman">${esc(w.roman)}</div>` : ''}
                  <div style="font-weight:650">${esc(w.en)}</div>
                </div>
                <div class="row-gap">
                  <button type="button" class="ur ur-lg notranslate" lang="ur" dir="rtl" translate="no" data-speak="${esc(w.ur)}" style="color:var(--primary)">${esc(w.ur)}</button>
                  <button type="button" class="pill-btn" data-rm-saved="${i}" aria-label="Remove ${esc(w.roman || w.ur)}">✕</button>
                </div>
              </div>
            `).join('')}
          </div>
        `;
        body.querySelectorAll('[data-rm-saved]').forEach(b => {
          b.addEventListener('click', () => {
            state.savedWords.splice(Number(b.dataset.rmSaved), 1);
            saveState({ overwrite: true });
            render();
          });
        });
      }
    } else if (ui.nbSub === 'plan') {
      const done = state.dailyChecks.length;
      body.innerHTML = `
        <section class="card mb-12">
          <div class="row-between mb-12">
            <strong>Today’s 30-Minute Habit</strong>
            <span class="done-chip">${done} / ${PRAC.PLAN_30_DAYS.dailyRoutine.length} done today</span>
          </div>
          ${PRAC.PLAN_30_DAYS.dailyRoutine.map(step => {
            const checked = state.dailyChecks.includes(step.id);
            return `
              <button type="button" class="check-row ${checked ? 'is-checked' : ''}" role="checkbox" aria-checked="${checked ? 'true' : 'false'}" data-dcheck="${step.id}">
                <span class="check-box">${checked ? '✓' : ''}</span>
                <div>
                  <div class="check-title" style="font-weight:650;">${esc(step.title)} <span class="muted">(${step.mins} min)</span></div>
                  <div class="muted" style="font-size:0.84rem">${isoUrdu(step.desc)}</div>
                </div>
              </button>
            `;
          }).join('')}
        </section>

        <section class="card">
          <strong style="display:block;margin-bottom:12px;">4-Week Path to Fluency</strong>
          <div class="grid-2">
            ${PRAC.PLAN_30_DAYS.stages.map((st, si) => `
              <button type="button" class="card-soft stage-card" data-stage-idx="${si}">
                <div class="row-between">
                  <span class="word-tag">${esc(st.days)}</span>
                  <span class="muted" style="font-size:0.78rem;font-weight:600;">Open &rarr;</span>
                </div>
                <div style="font-weight:700;margin:6px 0 4px;">${esc(st.title)}</div>
                <div class="muted" style="font-size:0.86rem">${isoUrdu(st.focus)}</div>
              </button>
            `).join('')}
          </div>
        </section>
      `;
      body.querySelectorAll('[data-stage-idx]').forEach(b => {
        b.addEventListener('click', () => {
          const idx = Number(b.dataset.stageIdx);
          if (idx === 0) setRoute('learn', 'home');
          else if (idx === 1) setRoute('learn', 'combos');
          else if (idx === 2) { ui.readSub = 'read'; setRoute('read'); }
          else { ui.readSub = 'type'; setRoute('read'); }
        });
      });
      body.querySelectorAll('[data-dcheck]').forEach(b => {
        b.addEventListener('click', () => {
          const id = b.dataset.dcheck;
          const idx = state.dailyChecks.indexOf(id);
          if (idx >= 0) state.dailyChecks.splice(idx, 1);
          else {
            state.dailyChecks.push(id);
            if (window.UrduAudio) window.UrduAudio.sfxCorrect();
          }
          saveState();
          render();
        });
      });
    } else {
      body.innerHTML = `
        <section class="card">
          <div class="setting-row">
            <div>
              <strong>Urdu Text Size</strong>
              <div class="ur ur-md" lang="ur" dir="rtl" style="color:var(--primary)">میری اردو بہتر ہو رہی ہے</div>
            </div>
            <div class="row-gap">
              <button type="button" class="pill-btn" id="fsDownBtn" aria-label="Decrease Urdu text size" title="Decrease Urdu text size">A-</button>
              <span style="min-width:44px;text-align:center;font-weight:600;">${Math.round(state.urduScale * 100)}%</span>
              <button type="button" class="pill-btn" id="fsUpBtn" aria-label="Increase Urdu text size" title="Increase Urdu text size">A+</button>
            </div>
          </div>

          <div class="setting-row">
            <div>
              <strong>Show Roman Pronunciation</strong>
              <div class="muted" style="font-size:0.84rem;">Turn off once you want pure Urdu reading practice.</div>
            </div>
            <button type="button" class="pill-btn ${state.showRoman ? 'is-active' : ''}" aria-pressed="${state.showRoman ? 'true' : 'false'}" id="toggleRomanBtn">${state.showRoman ? 'On' : 'Off'}</button>
          </div>

          <div class="setting-row">
            <div>
              <strong>Keyboard Sound Hints</strong>
              <div class="muted" style="font-size:0.84rem;">Show tiny English hints (n, n~, ee, ay) on Urdu keys.</div>
            </div>
            <button type="button" class="pill-btn ${state.showKbHints ? 'is-active' : ''}" aria-pressed="${state.showKbHints ? 'true' : 'false'}" id="toggleKbHintsBtn">${state.showKbHints ? 'On' : 'Off'}</button>
          </div>

          <div class="setting-row">
            <div>
              <strong>Paper Theme</strong>
              <div class="muted" style="font-size:0.84rem;">Warm paper light mode or gentle night mode.</div>
            </div>
            <div class="row-gap">
              <button type="button" class="pill-btn ${state.theme === 'paper' ? 'is-active' : ''}" aria-pressed="${state.theme === 'paper' ? 'true' : 'false'}" data-set-theme="paper">Paper</button>
              <button type="button" class="pill-btn ${state.theme === 'dark' ? 'is-active' : ''}" aria-pressed="${state.theme === 'dark' ? 'true' : 'false'}" data-set-theme="dark">Dark</button>
            </div>
          </div>

          <div class="setting-row">
            <div>
              <strong>Reset Saved Progress</strong>
              <div class="muted" style="font-size:0.84rem;">Clears completed lessons, mistakes, and saved words on this device.</div>
            </div>
            <button type="button" class="pill-btn" id="resetAllBtn" style="color:var(--bad);border-color:var(--bad)">Reset</button>
          </div>

          <div class="mt-12 muted" style="font-size:0.82rem;">
            Aasaan Urdu · 100% Free, Ad-Free &amp; Offline-Ready · <a href="./privacy.html" style="color:var(--primary)">Privacy</a>
          </div>
        </section>
      `;

      body.querySelectorAll('[data-set-theme]').forEach(b => b.addEventListener('click', () => {
        state.theme = b.dataset.setTheme; saveState(); applyThemePrefs(); render();
      }));
      body.querySelector('#fsDownBtn').addEventListener('click', () => {
        state.urduScale = clampScale(state.urduScale - 0.1);
        saveState(); applyThemePrefs(); render();
        const el = document.getElementById('fsDownBtn');
        if (el) el.focus();
      });
      body.querySelector('#fsUpBtn').addEventListener('click', () => {
        state.urduScale = clampScale(state.urduScale + 0.1);
        saveState(); applyThemePrefs(); render();
        const el = document.getElementById('fsUpBtn');
        if (el) el.focus();
      });
      body.querySelector('#toggleRomanBtn').addEventListener('click', () => {
        state.showRoman = !state.showRoman; saveState(); render();
      });
      body.querySelector('#toggleKbHintsBtn').addEventListener('click', () => {
        state.showKbHints = !state.showKbHints; saveState(); render();
      });
      body.querySelector('#resetAllBtn').addEventListener('click', () => {
        if (confirm('Reset all saved progress and words on this device?')) {
          try { localStorage.removeItem(STORAGE_KEY); sessionStorage.removeItem(DRAFT_KEY); } catch { /* ignore */ }
          state = createDefaultState();
          ui.miniQuizAnswered = {};
          ui.spellIdx = 0; ui.spellScore = 0; ui.spellAnswered = null;
          ui.listenIdx = 0; ui.listenScore = 0; ui.listenAnswered = null;
          ui.dictInput = ''; ui.dictResult = null; ui.freeInput = '';
          saveState({ overwrite: true }); applyThemePrefs(); render();
          showToast('Progress cleared');
        }
      });
    }
  }

  /* ======================== GLOBAL EVENT WIRING ======================== */

  function init() {
    restoreDraft();
    applyThemePrefs();
    updateBadges();
    initBuildRound(0);

    // Delegate tap-to-speak anywhere in the app
    document.addEventListener('click', (e) => {
      const sp = e.target.closest('[data-speak]');
      if (sp && window.UrduAudio) {
        window.UrduAudio.speak(sp.dataset.speak, { el: sp });
      }
    });

    document.querySelectorAll('.nav-link, .bnav-btn').forEach(btn => {
      btn.addEventListener('click', () => setRoute(btn.dataset.tab));
    });

    document.getElementById('brandBtn').addEventListener('click', () => setRoute('learn', 'home'));

    document.getElementById('themeToggleBtn').addEventListener('click', () => {
      state.theme = state.theme === 'dark' ? 'paper' : 'dark';
      saveState();
      applyThemePrefs();
      if (route.tab === 'notebook') render();
    });

    document.getElementById('slowToggleBtn').addEventListener('click', () => {
      state.slowAudio = !state.slowAudio;
      saveState();
      applyThemePrefs();
      showToast(state.slowAudio ? 'Slow Urdu voice (0.75x) ON' : 'Normal Urdu voice ON');
    });

    // Cross-tab storage sync + background lifecycle hygiene
    window.addEventListener('storage', (e) => {
      if (e.key === STORAGE_KEY) {
        state = loadState();
        applyThemePrefs();
        updateBadges();
        render();
      }
    });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        abortSpeechRec();
        saveDraft();
      }
    });
    window.addEventListener('pagehide', () => {
      abortSpeechRec();
      saveDraft();
    });

    // Register Service Worker for 100% offline PWA support
    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }

    // Seed initial history entry for clean LIFO back navigation without sticking reloads on old sub-views
    if (window.history && typeof window.history.replaceState === 'function') {
      try { window.history.replaceState({ tab: route.tab, sub: route.sub, item: route.item }, ''); } catch { /* ignore */ }
    }
    window.addEventListener('popstate', (e) => {
      if (e.state && e.state.tab) {
        setRoute(e.state.tab, e.state.sub, e.state.item, { fromPop: true });
      }
    });

    try {
      render();
    } catch {
      state = createDefaultState();
      applyThemePrefs();
      render();
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
