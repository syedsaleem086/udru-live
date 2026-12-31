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
      { ch: 'ژ', hint: 'zh' }, { ch: 'خ', hint: 'kh' }, { ch: 'ح', hint: 'H' },
      { ch: 'ص', hint: 'S' }, { ch: 'ض', hint: 'Z' }, { ch: 'غ', hint: 'gh' },
      { ch: 'ظ', hint: 'Z.' }, { ch: 'ذ', hint: 'z.' }, { ch: 'ث', hint: 's.' },
      { ch: 'ۃ', hint: 't:' }, { ch: '\u0670', display: '◌ٰ', hint: 'aa' }
    ]
  ];

  // Clean normalization for comparing typed Urdu against target (ignores punctuation/extra spaces)
  function cleanUrdu(str) {
    return String(str || '')
      .trim()
      .replace(/[۔؟!،,.]/g, '')
      .replace(/\s+/g, ' ');
  }

  function escapeRegExp(str) {
    return String(str || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  function replaceWholeUrdu(text, wrong, right) {
    if (!wrong) return String(text || '');
    const re = new RegExp('(^|[\\s۔؟!،,.])' + escapeRegExp(wrong) + '(?=$|[\\s۔؟!،,.])', 'g');
    return String(text || '').replace(re, '$1' + right);
  }

  function countChar(str, ch) {
    let n = 0;
    for (const c of str) if (c === ch) n++;
    return n;
  }

  // LCS-aligned character diff that pinpoints exact letter slips without index-shift collapse
  function compareUrdu(typedRaw, targetRaw) {
    const typed = cleanUrdu(typedRaw);
    const target = cleanUrdu(targetRaw);

    if (typed === target) {
      return { exact: true, score: 100, diffs: [], tips: [] };
    }

    const tChars = Array.from(target);
    const uChars = Array.from(typed);
    let m = tChars.length;
    let n = uChars.length;

    // Guard DP memory budget on huge pasted inputs (Android Go OOM protection)
    if (m * n > 250000) {
      const cap = 450;
      tChars.length = Math.min(m, cap);
      uChars.length = Math.min(n, cap);
      m = tChars.length;
      n = uChars.length;
    }

    // Suffix LCS DP table using typed Uint32Array rows
    const dp = Array.from({ length: m + 1 }, () => new Uint32Array(n + 1));
    for (let i = m - 1; i >= 0; i--) {
      for (let j = n - 1; j >= 0; j--) {
        if (tChars[i] === uChars[j]) {
          dp[i][j] = dp[i + 1][j + 1] + 1;
        } else {
          dp[i][j] = dp[i + 1][j] >= dp[i][j + 1] ? dp[i + 1][j] : dp[i][j + 1];
        }
      }
    }

    // Reconstruct aligned diffs (ok, wrong, miss, extra)
    const diffs = [];
    let i = 0;
    let j = 0;
    while (i < m || j < n) {
      if (i < m && j < n && tChars[i] === uChars[j]) {
        diffs.push({ type: 'ok', expected: tChars[i], got: uChars[j], ok: true });
        i++;
        j++;
      } else {
        const missBuf = [];
        const extraBuf = [];
        while (i < m || j < n) {
          if (i < m && j < n && tChars[i] === uChars[j]) break;
          if (i < m && (j === n || dp[i + 1][j] >= dp[i][j + 1])) {
            missBuf.push(tChars[i++]);
          } else {
            extraBuf.push(uChars[j++]);
          }
        }
        const pairLen = Math.min(missBuf.length, extraBuf.length);
        for (let k = 0; k < pairLen; k++) {
          diffs.push({ type: 'wrong', expected: missBuf[k], got: extraBuf[k], ok: false });
        }
        for (let k = pairLen; k < missBuf.length; k++) {
          diffs.push({ type: 'miss', expected: missBuf[k], got: '', ok: false });
        }
        for (let k = pairLen; k < extraBuf.length; k++) {
          diffs.push({ type: 'extra', expected: '', got: extraBuf[k], ok: false });
        }
      }
    }

    const tips = [];
    const hasPair = (exp, got) => diffs.some(d => d.type === 'wrong' && d.expected === exp && d.got === got);
    const hasMiss = (exp) => diffs.some(d => d.type === 'miss' && d.expected === exp);

    // 1. Arabic keyboard character traps (ي / ك / ه)
    if (typed.includes('\u064A')) {
      tips.push('Detected Arabic ي instead of Urdu Choti Ye (ی) - use the Urdu keyboard.');
    }
    if (typed.includes('\u0643')) {
      tips.push('Detected Arabic ك instead of Urdu Kaaf (ک) - use the Urdu keyboard.');
    }
    if (typed.includes('\u0647')) {
      tips.push('Detected Arabic ه instead of Urdu Gol Haa (ہ) - use the Urdu keyboard.');
    }

    // 2. Normal ہ vs breath ھ (diff-pair & count aware for multi-word sentences)
    const usedBreathForNormal = hasPair('ہ', 'ھ') || countChar(typed, 'ھ') > countChar(target, 'ھ');
    const missedBreath = hasPair('ھ', 'ہ') || hasMiss('ھ') || countChar(typed, 'ھ') < countChar(target, 'ھ');
    if (usedBreathForNormal && missedBreath) {
      tips.push('Swapped normal ہ and breath ھ: use ھ only right after a consonant (گھر، کھانا) and normal ہ otherwise (ہوں، ہم، ہمیشہ).');
    } else if (usedBreathForNormal) {
      tips.push('Used breath ھ where normal ہ belongs (e.g., ہم، ہمیشہ، ہوں).');
    } else if (missedBreath) {
      tips.push('Needs breath ھ after the consonant (e.g., کھانا، گھر، بھی، اچھے).');
    }

    // 3. Normal ن vs dotless Nose-N ں (diff-pair & count aware)
    const usedNoonForGhunna = hasPair('ں', 'ن') || (hasMiss('ں') && countChar(typed, 'ں') < countChar(target, 'ں'));
    const usedGhunnaForNoon = hasPair('ن', 'ں');
    if (usedNoonForGhunna) {
      tips.push('End with dotless Nose-N (ں), not normal ن (e.g., ہوں، ہیں، میں، لوگوں).');
    } else if (usedGhunnaForNoon) {
      tips.push('Use normal dotted Noon (ن), not dotless ں.');
    }

    // 4. Missing final ی after Hamza ئ (e.g., گئ -> گئی, ہوئ -> ہوئی)
    let missedYeAfterHamza = false;
    let lastTargetCh = '';
    for (const d of diffs) {
      if (d.type === 'miss' && d.expected === 'ی' && lastTargetCh === 'ئ') {
        missedYeAfterHamza = true;
        break;
      }
      if (d.expected) lastTargetCh = d.expected;
    }
    if (missedYeAfterHamza) {
      tips.push('Do not drop the final Choti Ye (ی) after Hamza (ئ) - write گئی، ہوئی، آئی.');
    }

    // 5. Choti Ye ی vs Bari Ye ے (strictly actual ی<->ے substitutions, zero false positives)
    if (hasPair('ی', 'ے') || hasPair('ے', 'ی')) {
      tips.push('Double-check Choti Ye (ی "ee") vs Bari Ye (ے "ay").');
    }

    // 6. Hamza ئ and Waaw-Hamza ؤ
    if (countChar(target, 'ئ') > countChar(typed, 'ئ')) {
      tips.push('Needs Hamza (ئ) to bridge the vowels (e.g., گئی، دعائیں، ہوئی).');
    }
    if (countChar(target, 'ؤ') > countChar(typed, 'ؤ')) {
      tips.push('Needs Waaw-Hamza (ؤ) as in دعاؤں.');
    }

    // 7. Alif Madd آ vs plain ا
    if (hasPair('آ', 'ا') || countChar(target, 'آ') > countChar(typed, 'آ')) {
      tips.push('Long "aa" at the start needs Alif Madd (آ), not plain ا.');
    } else if (hasPair('ا', 'آ')) {
      tips.push('Use plain Alif (ا) for a short start, not Alif Madd (آ).');
    }

    const matched = diffs.filter(d => d.type === 'ok').length;
    const score = Math.round((matched / Math.max(1, m, n)) * 100);

    return { exact: false, score, diffs, tips: tips.slice(0, 3) };
  }

  // Live Spelling Helper for Free Scratchpad: scans typed words against COMMON_SLIPS + Arabic ي/ك/ه
  function scanSlips(text) {
    const slips = (window.URDU_CORE && window.URDU_CORE.COMMON_SLIPS) || [];
    const found = [];
    const seenWrong = new Set();
    const raw = String(text || '');

    for (const s of slips) {
      // Match whole word or exact phrase
      const re = new RegExp('(^|[\\s۔؟!،,.])' + escapeRegExp(s.wrong) + '($|[\\s۔؟!،,.])');
      if (re.test(raw) && !seenWrong.has(s.wrong)) {
        found.push(s);
        seenWrong.add(s.wrong);
      }
    }

    // Detect any word using Arabic ي (U+064A), ك (U+0643), or ه (U+0647)
    const words = raw.split(/[\s۔؟!،,.]+/).filter(Boolean);
    for (const w of words) {
      if (seenWrong.has(w)) continue;
      const hasArYe = w.includes('\u064A');
      const hasArKaf = w.includes('\u0643');
      const hasArHe = w.includes('\u0647');
      if (hasArYe || hasArKaf || hasArHe) {
        const right = w
          .replace(/\u064A/g, 'ی')
          .replace(/\u0643/g, 'ک')
          .replace(/\u0647/g, 'ہ');
        const notes = [];
        if (hasArYe) notes.push('Arabic ي -> Urdu ی');
        if (hasArKaf) notes.push('Arabic ك -> Urdu ک');
        if (hasArHe) notes.push('Arabic ه -> Urdu ہ');
        found.push({
          wrong: w,
          right,
          why: 'Use Urdu keyboard letters (' + notes.join(', ') + ').'
        });
        seenWrong.add(w);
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
    wrap.setAttribute('role', 'group');
    wrap.setAttribute('aria-label', 'Urdu on-screen keyboard');

    const allBtns = [];

    ROWS.forEach((row, rIdx) => {
      const rowEl = document.createElement('div');
      rowEl.className = 'ukb-row' + (rIdx === 3 ? ' ukb-row-extra' : '');
      row.forEach(k => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'ukb-key' + (TRICKY_SET.has(k.ch) ? ' ukb-key-tricky' : '');
        const glyph = k.display || k.ch;
        btn.innerHTML = `<span class="ukb-ch notranslate" translate="no">${glyph}</span>${showHints ? `<span class="ukb-hint">${k.hint}</span>` : ''}`;
        btn.setAttribute('aria-label', k.ch + ' ' + k.hint);
        btn.tabIndex = allBtns.length === 0 ? 0 : -1;
        btn.addEventListener('mousedown', (e) => e.preventDefault());
        btn.addEventListener('click', (e) => {
          if (window.UrduAudio) window.UrduAudio.sfxTap();
          onKey(k.ch, { fromKeyboard: e.detail === 0 });
        });
        allBtns.push(btn);
        rowEl.appendChild(btn);
      });
      wrap.appendChild(rowEl);
    });

    // Bottom action row: Clear, Space, Punctuation (، ؟ ۔), Backspace
    const actRow = document.createElement('div');
    actRow.className = 'ukb-row ukb-row-actions';

    const mkAct = (label, cls, action, ariaLabel) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'ukb-key ukb-action ' + cls;
      b.textContent = label;
      b.setAttribute('aria-label', ariaLabel || label);
      b.tabIndex = -1;
      b.addEventListener('mousedown', (e) => e.preventDefault());
      b.addEventListener('click', (e) => {
        if (window.UrduAudio) window.UrduAudio.sfxTap();
        onKey(action, { fromKeyboard: e.detail === 0 });
      });
      allBtns.push(b);
      return b;
    };

    actRow.appendChild(mkAct('Clear', 'ukb-clear', '__CLEAR__', 'Clear typed text'));
    actRow.appendChild(mkAct('Space', 'ukb-space', ' ', 'Space'));
    actRow.appendChild(mkAct('،', 'ukb-punct', '،', 'Urdu comma'));
    actRow.appendChild(mkAct('؟', 'ukb-punct', '؟', 'Urdu question mark'));
    actRow.appendChild(mkAct('۔', 'ukb-punct', '۔', 'Urdu full stop'));
    actRow.appendChild(mkAct('⌫', 'ukb-back', '__BACK__', 'Backspace'));
    wrap.appendChild(actRow);

    // Roving tabindex arrow-key navigation across virtual keyboard buttons
    wrap.addEventListener('keydown', (e) => {
      const curIdx = allBtns.indexOf(document.activeElement);
      if (curIdx < 0) return;
      let nextIdx = -1;
      if (e.key === 'ArrowRight') nextIdx = (curIdx + 1) % allBtns.length;
      else if (e.key === 'ArrowLeft') nextIdx = (curIdx - 1 + allBtns.length) % allBtns.length;
      else if (e.key === 'ArrowDown') nextIdx = Math.min(allBtns.length - 1, curIdx + 10);
      else if (e.key === 'ArrowUp') nextIdx = Math.max(0, curIdx - 10);
      else if (e.key === 'Home') nextIdx = 0;
      else if (e.key === 'End') nextIdx = allBtns.length - 1;
      if (nextIdx >= 0 && nextIdx !== curIdx) {
        e.preventDefault();
        allBtns[curIdx].tabIndex = -1;
        allBtns[nextIdx].tabIndex = 0;
        allBtns[nextIdx].focus();
      }
    });

    container.appendChild(wrap);
  }

  window.UrduKeyboard = {
    renderKeyboard,
    compareUrdu,
    cleanUrdu,
    scanSlips,
    replaceWholeUrdu,
    ROWS
  };
})();
