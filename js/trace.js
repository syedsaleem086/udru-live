/* Aasaan Urdu - Guided Stroke Tracing Pad (High-DPI, O(1) Ink, Per-Stroke Coverage, Keyboard Accessible) */
(function () {
  const MAX_POINTS = 1200;

  function mountTracePad(container, letterObj, onResult) {
    container.innerHTML = '';
    let hideGuide = false;
    let drawing = false;
    let drawnPoints = [];
    let strokes = [];
    let activeStroke = null;
    let lastPt = null;
    let strokeCount = 0;
    let hasPassed = false;
    let kbStrokeIdx = 0;
    let cachedRect = null;
    let inkColor = '#0F6E5C';

    const wrap = document.createElement('div');
    wrap.className = 'trace-wrap';

    const head = document.createElement('div');
    head.className = 'trace-head';
    head.innerHTML = `
      <div>
        <div class="trace-title"><bdi dir="rtl" lang="ur" translate="no" class="ur-inline notranslate">${letterObj.ch}</bdi> ${letterObj.name}</div>
        <div class="trace-hint">${letterObj.hint}</div>
      </div>
      <div class="trace-actions">
        <button type="button" class="pill-btn" data-act="listen" aria-label="Listen to ${letterObj.name}">Listen</button>
        <button type="button" class="pill-btn" data-act="eye" aria-pressed="false">Hide Guide</button>
        <button type="button" class="pill-btn" data-act="clear" aria-label="Clear trace pad">Clear</button>
      </div>
    `;
    wrap.appendChild(head);

    const stage = document.createElement('div');
    stage.className = 'trace-stage';

    const svgNS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('viewBox', '0 0 200 200');
    svg.setAttribute('class', 'trace-svg');
    svg.setAttribute('aria-hidden', 'true');
    svg.innerHTML = `
      <line x1="16" y1="138" x2="184" y2="138" class="trace-baseline" />
      <line x1="100" y1="16" x2="100" y2="184" class="trace-crosshair" />
    `;

    const wm = document.createElement('div');
    wm.className = 'trace-watermark notranslate';
    wm.setAttribute('aria-hidden', 'true');
    wm.setAttribute('translate', 'no');
    wm.textContent = letterObj.ch;
    stage.appendChild(wm);

    const pathEls = [];
    letterObj.strokes.forEach((st, idx) => {
      const p = document.createElementNS(svgNS, 'path');
      p.setAttribute('d', st.d);
      p.setAttribute('class', 'trace-guide-path');
      svg.appendChild(p);
      pathEls.push(p);

      const c = document.createElementNS(svgNS, 'circle');
      c.setAttribute('cx', st.start[0]);
      c.setAttribute('cy', st.start[1]);
      c.setAttribute('r', '8.5');
      c.setAttribute('class', 'trace-start-dot');
      svg.appendChild(c);

      const t = document.createElementNS(svgNS, 'text');
      t.setAttribute('x', st.start[0]);
      t.setAttribute('y', st.start[1] + 3.5);
      t.setAttribute('text-anchor', 'middle');
      t.setAttribute('class', 'trace-start-num');
      t.textContent = String(idx + 1);
      svg.appendChild(t);
    });
    stage.appendChild(svg);

    const canvas = document.createElement('canvas');
    canvas.className = 'trace-canvas';
    canvas.setAttribute('tabindex', '0');
    canvas.setAttribute('role', 'img');
    canvas.setAttribute(
      'aria-label',
      'Trace pad for ' + letterObj.name + '. Draw with finger or mouse, or press Enter to trace each guided stroke with keyboard.'
    );
    stage.appendChild(canvas);

    const ctx = canvas.getContext('2d');

    const status = document.createElement('div');
    status.className = 'trace-status';
    status.setAttribute('role', 'status');
    status.setAttribute('aria-live', 'polite');
    status.setAttribute('aria-atomic', 'true');
    status.textContent = 'Start at numbered dot (1) and follow the dashed line.';

    wrap.appendChild(stage);
    wrap.appendChild(status);
    container.appendChild(wrap);

    // Pre-sample per-stroke guide target points once in 400x400 logical space
    const strokeTargets = [];
    const allTargets = [];
    pathEls.forEach((p) => {
      const pts = [];
      try {
        const len = p.getTotalLength();
        const steps = Math.max(8, Math.round(len / 8));
        for (let i = 0; i <= steps; i++) {
          const pt = p.getPointAtLength((i / steps) * len);
          const scaled = { x: pt.x * 2, y: pt.y * 2 };
          pts.push(scaled);
          allTargets.push(scaled);
        }
      } catch {
        // Fallback if SVG geometry unavailable
      }
      strokeTargets.push(pts);
    });

    function resolveInkColor() {
      if (window.matchMedia && window.matchMedia('(forced-colors: active)').matches) {
        return 'CanvasText';
      }
      const primary = getComputedStyle(document.documentElement).getPropertyValue('--primary').trim();
      return primary || '#0F6E5C';
    }

    function applyCtxStyle() {
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.lineWidth = 14;
      ctx.strokeStyle = inkColor;
    }

    function replayStrokes() {
      ctx.clearRect(0, 0, 400, 400);
      applyCtxStyle();
      for (let i = 0; i < strokes.length; i++) {
        const s = strokes[i];
        if (!s.length) continue;
        ctx.beginPath();
        ctx.moveTo(s[0].x, s[0].y);
        if (s.length === 1) {
          ctx.lineTo(s[0].x + 0.5, s[0].y + 0.5);
        } else {
          for (let j = 1; j < s.length; j++) ctx.lineTo(s[j].x, s[j].y);
        }
        ctx.stroke();
      }
    }

    function resizeCanvas() {
      const rect = stage.getBoundingClientRect();
      const cssSize = Math.max(240, Math.round(rect.width || 320));
      const dpr = Math.min(window.devicePixelRatio || 1, 3);
      const px = Math.round(cssSize * dpr);
      if (canvas.width !== px || canvas.height !== px) {
        canvas.width = px;
        canvas.height = px;
      }
      if (typeof ctx.setTransform === 'function') {
        ctx.setTransform(px / 400, 0, 0, px / 400, 0, 0);
      } else if (typeof ctx.scale === 'function') {
        ctx.scale(px / 400, px / 400);
      }
      cachedRect = canvas.getBoundingClientRect();
      inkColor = resolveInkColor();
      replayStrokes();
    }

    function resetPad(msg) {
      ctx.clearRect(0, 0, 400, 400);
      drawnPoints = [];
      strokes = [];
      activeStroke = null;
      strokeCount = 0;
      hasPassed = false;
      kbStrokeIdx = 0;
      status.className = 'trace-status';
      status.textContent = msg;
    }

    function getPt(ev) {
      const rect = (cachedRect && cachedRect.width > 0 && cachedRect.height > 0)
        ? cachedRect
        : canvas.getBoundingClientRect();
      const w = rect.width || 320;
      const h = rect.height || 320;
      const clientX = ev.touches ? ev.touches[0].clientX : ev.clientX;
      const clientY = ev.touches ? ev.touches[0].clientY : ev.clientY;
      return {
        x: ((clientX - rect.left) / w) * 400,
        y: ((clientY - rect.top) / h) * 400
      };
    }

    function pushPoint(pt) {
      if (drawnPoints.length < MAX_POINTS) drawnPoints.push(pt);
    }

    function checkCoverage() {
      if (hasPassed || !allTargets.length || !drawnPoints.length) return;

      const tol = 46;
      const tolSq = tol * tol;
      const offTolSq = (tol * 1.45) * (tol * 1.45);
      let hitSample = 0;
      const totalSample = allTargets.length;
      let allStrokesCovered = strokeCount >= letterObj.strokes.length;

      for (let s = 0; s < strokeTargets.length; s++) {
        const targets = strokeTargets[s];
        let sHit = 0;
        for (let i = 0; i < targets.length; i++) {
          const tp = targets[i];
          for (let j = 0; j < drawnPoints.length; j++) {
            const dx = drawnPoints[j].x - tp.x;
            const dy = drawnPoints[j].y - tp.y;
            if (dx * dx + dy * dy <= tolSq) {
              sHit++;
              break;
            }
          }
        }
        hitSample += sHit;
        if (strokeTargets.length > 1 && targets.length && (sHit / targets.length) < 0.45) {
          allStrokesCovered = false;
        }
      }

      let offPath = 0;
      for (let j = 0; j < drawnPoints.length; j++) {
        const dp = drawnPoints[j];
        let near = false;
        for (let i = 0; i < allTargets.length; i++) {
          const dx = dp.x - allTargets[i].x;
          const dy = dp.y - allTargets[i].y;
          if (dx * dx + dy * dy <= offTolSq) {
            near = true;
            break;
          }
        }
        if (!near) offPath++;
      }

      const coverage = Math.round((hitSample / Math.max(1, totalSample)) * 100);
      const precision = Math.round(((drawnPoints.length - offPath) / Math.max(1, drawnPoints.length)) * 100);

      let passed = false;
      if (allStrokesCovered) {
        if (coverage >= 68 && precision >= 55) {
          passed = true;
        }
      }

      if (passed) {
        hasPassed = true;
        status.className = 'trace-status is-good';
        status.textContent = hideGuide
          ? 'Great memory! Clean stroke without the guide.'
          : 'Well done! Now try tapping "Hide Guide" and writing from memory.';
        if (window.UrduAudio) window.UrduAudio.sfxCorrect();
        if (onResult) onResult({ passed: true, coverage, fromMemory: hideGuide });
      } else if (strokeCount >= letterObj.strokes.length) {
        status.className = 'trace-status is-hint';
        status.textContent = letterObj.strokes.length > 1
          ? 'Almost there - trace every numbered stroke (including any dot), or tap Clear to retry.'
          : 'Almost there - follow closer to the dashed line from dot 1, or tap Clear to retry.';
      }
    }

    function startDraw(ev) {
      ev.preventDefault();
      if (canvas.setPointerCapture && ev.pointerId !== undefined) {
        try { canvas.setPointerCapture(ev.pointerId); } catch { /* ignore */ }
      }
      cachedRect = canvas.getBoundingClientRect();
      inkColor = resolveInkColor();
      applyCtxStyle();
      drawing = true;
      strokeCount++;
      const pt = getPt(ev);
      lastPt = pt;
      activeStroke = [pt];
      strokes.push(activeStroke);
      pushPoint(pt);
      ctx.beginPath();
      ctx.moveTo(pt.x, pt.y);
      ctx.lineTo(pt.x + 0.5, pt.y + 0.5);
      ctx.stroke();
    }

    function moveDraw(ev) {
      if (!drawing || !lastPt) return;
      ev.preventDefault();
      const pt = getPt(ev);
      const dx = pt.x - lastPt.x;
      const dy = pt.y - lastPt.y;
      const distSq = dx * dx + dy * dy;
      if (distSq < 4) return;

      const dist = Math.sqrt(distSq);
      if (dist > 10) {
        const steps = Math.ceil(dist / 10);
        for (let i = 1; i < steps; i++) {
          const t = i / steps;
          pushPoint({ x: lastPt.x + dx * t, y: lastPt.y + dy * t });
        }
      }
      pushPoint(pt);
      if (activeStroke && activeStroke.length < 400) activeStroke.push(pt);

      // O(1) incremental segment draw
      ctx.beginPath();
      ctx.moveTo(lastPt.x, lastPt.y);
      ctx.lineTo(pt.x, pt.y);
      ctx.stroke();
      lastPt = pt;
    }

    function endDraw(ev) {
      if (!drawing) return;
      if (canvas.releasePointerCapture && ev && ev.pointerId !== undefined) {
        try {
          if (canvas.hasPointerCapture && canvas.hasPointerCapture(ev.pointerId)) {
            canvas.releasePointerCapture(ev.pointerId);
          }
        } catch { /* ignore */ }
      }
      drawing = false;
      lastPt = null;
      activeStroke = null;
      checkCoverage();
    }

    // Keyboard-accessible stroke-by-stroke tracing
    canvas.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (kbStrokeIdx >= strokeTargets.length) {
          resetPad('Cleared. Press Enter to trace stroke 1 again.');
          return;
        }
        const pts = strokeTargets[kbStrokeIdx];
        inkColor = resolveInkColor();
        applyCtxStyle();
        if (pts && pts.length) {
          const copy = pts.slice();
          strokes.push(copy);
          ctx.beginPath();
          ctx.moveTo(copy[0].x, copy[0].y);
          for (let i = 1; i < copy.length; i++) ctx.lineTo(copy[i].x, copy[i].y);
          ctx.stroke();
          copy.forEach(pushPoint);
          strokeCount++;
          kbStrokeIdx++;
          if (kbStrokeIdx < strokeTargets.length) {
            status.className = 'trace-status';
            status.textContent = 'Traced stroke ' + kbStrokeIdx + ' of ' + strokeTargets.length + '. Press Enter for the next stroke.';
          }
          checkCoverage();
        }
      } else if (e.key === 'Backspace' || e.key === 'Delete') {
        e.preventDefault();
        resetPad('Cleared. Start at numbered dot (1).');
      }
    });

    canvas.addEventListener('pointerdown', startDraw);
    canvas.addEventListener('pointermove', moveDraw);
    canvas.addEventListener('pointerup', endDraw);
    canvas.addEventListener('pointercancel', endDraw);

    head.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-act]');
      if (!btn) return;
      const act = btn.dataset.act;
      if (act === 'listen' && window.UrduAudio) {
        window.UrduAudio.speak(letterObj.ch, { el: btn });
      } else if (act === 'eye') {
        hideGuide = !hideGuide;
        stage.classList.toggle('is-memory', hideGuide);
        btn.textContent = hideGuide ? 'Show Guide' : 'Hide Guide';
        btn.setAttribute('aria-pressed', hideGuide ? 'true' : 'false');
        resetPad(
          hideGuide
            ? 'Memory mode: write ' + letterObj.name + ' without the guide!'
            : 'Start at numbered dot (1) and follow the dashed line.'
        );
      } else if (act === 'clear') {
        resetPad('Cleared. Start at numbered dot (1).');
      }
    });

    const onResize = () => {
      if (!canvas.isConnected) {
        window.removeEventListener('resize', onResize);
        return;
      }
      resizeCanvas();
    };
    window.addEventListener('resize', onResize);
    resizeCanvas();
  }

  window.UrduTrace = { mountTracePad };
})();
