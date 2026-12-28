/* Aasaan Urdu - Interactive Urdu Phone Keyboard, Character Diff & Live Slip Checker */
(function () {
  'use strict';

  // Clean Phonetic-Friendly Mobile Urdu Layout (with the 8 tricky letters highlighted gently)
  const TRICKY_SET = new Set(['ن', 'ں', 'ی', 'ے', 'ہ', 'ھ', 'و', 'ء', 'ئ', 'ؤ', 'آ', 'ۃ']);

  const ROWS = [
    [
      { ch: 'ق', hint: 'q' }, { ch: 'و', hint: 'w/o' }, { ch: 'ع', hint: 'a' },
      { ch: 'ر', hint: 'r' }, { ch: 'ت', hint: 't' }, { ch: 'ے', hint: 'ay' },
      { ch: 'ء', hint: "'" }, { ch: 'ی', hint: 'ee' }, { ch: 'ہ', hint: 'h' },
      { ch: 'پ', hint: 'p' }
    ],
    [
      { ch: 'ا', hint: 'a' }, { ch: 'س', hint: 's' }, { ch: 'د', hint: 'd' },
      { ch: 'ف', hint: 'f' }, { ch: 'گ', hint: 'g' }, { ch: 'ھ', hint: '+h' },
      { ch: 'ج', hint: 'j' }, { ch: 'ک', hint: 'k' }, { ch: 'ل', hint: 'l' },
      { ch: 'آ', hint: 'aa' }
    ],
    [
      { ch: 'ز', hint: 'z' }, { ch: 'ش', hint: 'sh' }, { ch: 'چ', hint: 'ch' },
      { ch: 'ط', hint: 'T' }, { ch: 'ب', hint: 'b' }, { ch: 'ن', hint: 'n' },
      { ch: 'ں', hint: 'n~' }, { ch: 'م', hint: 'm' }, { ch: 'ئ', hint: 'i’' },
      { ch: 'ؤ', hint: 'o’' }
    ],
    [
      { ch: 'ٹ', hint: 'T.' }, { ch: 'ڈ', hint: 'D.' }, { ch: 'ڑ', hint: 'R.' },
      { ch: 'خ', hint: 'kh' }, { ch: 'ح', hint: 'H' }, { ch: 'ص', hint: 'S' },
      { ch: 'ض', hint: 'Z' }, { ch: 'غ', hint: 'gh' }, { ch: 'ظ', hint: 'Z.' },
      { ch: 'ذ', hint: 'z.' }, { ch: 'ث', hint: 's.' }, { ch: 'ۃ', hint: 't:' }
    ]
  ];

  // Clean normalization for comparing typed Urdu against target (ignores punctuation/extra spaces)
  function cleanUrdu(str) {
    return String(str || '')
      .trim()
      .replace(/[۔؟!،,.]/g, '')
      .replace(/\s+/g, ' ');
  }

  // Character-by-character comparison that pinpoints exact letter slips (ن vs ں, ہ vs ھ, ی vs ے)
  function compareUrdu(typedRaw, targetRaw) {
    const typed = cleanUrdu(typedRaw);
    const target = cleanUrdu(targetRaw);

    if (typed === target) {
      return { exact: true, score: 100, diffs: [], tips: [] };
    }

    const tChars = Array.from(target);
    const uChars = Array.from(typed);
    const tips = [];

    // Diagnose specific common Urdu phone traps cleanly
    if (typed.includes('ھ') && !target.includes('ھ')) {
      tips.push('Used breath ھ where normal ہ belongs (e.g., ہم، ہمیشہ، ہوں).');
    } else if (!typed.includes('ھ') && target.includes('ھ')) {
      tips.push('Needs breath ھ after the consonant (e.g., کھانا، گھر، بھی، اچھے).');
    }
    if (typed.includes('ه')) {
      tips.push('Detected Arabic ه instead of Urdu ہ (use Urdu keyboard ہ).');
    }
    if (typed.includes('ن') && !typed.includes('ں') && target.includes('ں')) {
      tips.push('End with dotless Nose-N (ں), not normal ن.');
    }
    if ((typed.includes('ی') && target.includes('ے')) || (typed.includes('ے') && target.includes('ی'))) {
      tips.push('Double-check Choti Ye (ی "ee") vs Bari Ye (ے "ay").');
    }
    if (target.includes('ئ') && !typed.includes('ئ')) {
      tips.push('Needs Hamza (ئ) to bridge the vowels (e.g., گئی، دعائیں، ہوئی).');
    }
    if (target.includes('ؤ') && !typed.includes('ؤ')) {
      tips.push('Needs Waaw-Hamza (ؤ) as in دعاؤں.');
    }
    if (target.includes('آ') && !typed.includes('آ')) {
      tips.push('Long "aa" at the start needs Alif Madd (آ), not plain ا.');
    }

    // Build visual character status against target
    const diffs = tChars.map((ch, i) => ({
      expected: ch,
      got: uChars[i] || '',
      ok: uChars[i] === ch
    }));

    const matched = diffs.filter(d => d.ok).length;
    const score = Math.round((matched / Math.max(1, tChars.length)) * 100);

    return { exact: false, score, diffs, tips: tips.slice(0, 2) };
  }

  // Live Spelling Helper for Free Scratchpad: scans typed words against COMMON_SLIPS
  function scanSlips(text) {
    const slips = (window.URDU_CORE && window.URDU_CORE.COMMON_SLIPS) || [];
    const found = [];
    const raw = String(text || '');
    for (const s of slips) {
      // Match whole word or exact phrase
      const re = new RegExp('(^|\\s)' + s.wrong.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '($|\\s|[۔؟!،])');
      if (re.test(raw)) {
        found.push(s);
      }
    }
    return found;
  }

  function renderKeyboard(container, onKey, opts) {
    const showHints = !(opts && opts.hideHints);
    container.innerHTML = '';
    const wrap = document.createElement('div');
    wrap.className = 'ukb-wrap';
    wrap.setAttribute('dir', 'ltr');

    ROWS.forEach((row, rIdx) => {
      const rowEl = document.createElement('div');
      rowEl.className = 'ukb-row' + (rIdx === 3 ? ' ukb-row-extra' : '');
      row.forEach(k => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'ukb-key' + (TRICKY_SET.has(k.ch) ? ' ukb-key-tricky' : '');
        btn.innerHTML = `<span class="ukb-ch">${k.ch}</span>${showHints ? `<span class="ukb-hint">${k.hint}</span>` : ''}`;
        btn.setAttribute('aria-label', k.ch + ' ' + k.hint);
        btn.addEventListener('click', () => {
          if (window.UrduAudio) window.UrduAudio.sfxTap();
          onKey(k.ch);
        });
        rowEl.appendChild(btn);
      });
      wrap.appendChild(rowEl);
    });

    // Bottom action row: Clear, Space, Backspace
    const actRow = document.createElement('div');
    actRow.className = 'ukb-row ukb-row-actions';

    const mkAct = (label, cls, action) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'ukb-key ukb-action ' + cls;
      b.textContent = label;
      b.addEventListener('click', () => {
        if (window.UrduAudio) window.UrduAudio.sfxTap();
        onKey(action);
      });
      return b;
    };

    actRow.appendChild(mkAct('Clear', 'ukb-clear', '__CLEAR__'));
    actRow.appendChild(mkAct('Space', 'ukb-space', ' '));
    actRow.appendChild(mkAct('؟', 'ukb-punct', '؟'));
    actRow.appendChild(mkAct('۔', 'ukb-punct', '۔'));
    actRow.appendChild(mkAct('⌫', 'ukb-back', '__BACK__'));
    wrap.appendChild(actRow);

    container.appendChild(wrap);
  }

  window.UrduKeyboard = {
    renderKeyboard,
    compareUrdu,
    cleanUrdu,
    scanSlips
  };
})();
