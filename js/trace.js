/* Aasaan Urdu - Guided Stroke Tracing Pad (Start Dot, Arrow, Memory Eye Toggle, Real Coverage Check) */
(function () {
  'use strict';

  function mountTracePad(container, letterObj, onResult) {
    container.innerHTML = '';
    let hideGuide = false;
    let drawing = false;
    let drawnPoints = [];
    let lastPt = null;
    let strokeCount = 0;

    const wrap = document.createElement('div');
    wrap.className = 'trace-wrap';

    // Top instruction bar
    const head = document.createElement('div');
    head.className = 'trace-head';
    head.innerHTML = `
      <div>
        <div class="trace-title"><bdi dir="rtl" lang="ur" class="ur-inline">${letterObj.ch}</bdi> ${letterObj.name}</div>
        <div class="trace-hint">${letterObj.hint}</div>
      </div>
      <div class="trace-actions">
        <button type="button" class="pill-btn" data-act="listen" aria-label="Listen">Listen</button>
        <button type="button" class="pill-btn" data-act="eye" aria-label="Hide or show guide">Hide Guide</button>
        <button type="button" class="pill-btn" data-act="clear" aria-label="Clear canvas">Clear</button>
      </div>
    `;
    wrap.appendChild(head);

    // Drawing stage (280x280 crisp coordinate system)
    const stage = document.createElement('div');
    stage.className = 'trace-stage';

    const svgNS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('viewBox', '0 0 200 200');
    svg.setAttribute('class', 'trace-svg');

    // Subtle baseline & guide lines
    svg.innerHTML = `
      <line x1="16" y1="138" x2="184" y2="138" class="trace-baseline" />
      <line x1="100" y1="16" x2="100" y2="184" class="trace-crosshair" />
    `;

    // Faint Nastaliq watermark behind guide strokes
    const wm = document.createElement('div');
    wm.className = 'trace-watermark';
    wm.textContent = letterObj.ch;
    stage.appendChild(wm);

    // Render numbered dashed stroke paths + green start dot
    const pathEls = [];
    letterObj.strokes.forEach((st, idx) => {
      const p = document.createElementNS(svgNS, 'path');
      p.setAttribute('d', st.d);
      p.setAttribute('class', 'trace-guide-path');
      svg.appendChild(p);
      pathEls.push(p);

      // Start green dot with stroke number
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
    canvas.width = 400;
    canvas.height = 400;
    canvas.className = 'trace-canvas';
    stage.appendChild(canvas);

    const ctx = canvas.getContext('2d');
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 14;
    ctx.strokeStyle = '#0F6E5C';

    const status = document.createElement('div');
    status.className = 'trace-status';
    status.textContent = 'Start at the green dot (1) and follow the dashed line.';

    wrap.appendChild(stage);
    wrap.appendChild(status);
    container.appendChild(wrap);

    function getPt(ev) {
      const rect = canvas.getBoundingClientRect();
      const clientX = ev.touches ? ev.touches[0].clientX : ev.clientX;
      const clientY = ev.touches ? ev.touches[0].clientY : ev.clientY;
      return {
        x: ((clientX - rect.left) / rect.width) * 400,
        y: ((clientY - rect.top) / rect.height) * 400
      };
    }

    function checkCoverage() {
      // Sample points along each SVG guide path (scaled x2 to canvas 400x400)
      let totalSample = 0;
      let hitSample = 0;
      let offPath = 0;

      const targets = [];
      pathEls.forEach(p => {
        const len = p.getTotalLength();
        const steps = Math.max(8, Math.round(len / 8));
        for (let i = 0; i <= steps; i++) {
          const pt = p.getPointAtLength((i / steps) * len);
          targets.push({ x: pt.x * 2, y: pt.y * 2 });
        }
      });

      totalSample = targets.length;
      const tol = 46; // generous finger-friendly tolerance in 400x400 space
      targets.forEach(tp => {
        const near = drawnPoints.some(dp => Math.hypot(dp.x - tp.x, dp.y - tp.y) <= tol);
        if (near) hitSample++;
      });

      drawnPoints.forEach(dp => {
        const near = targets.some(tp => Math.hypot(dp.x - tp.x, dp.y - tp.y) <= tol * 1.45);
        if (!near) offPath++;
      });

      const coverage = Math.round((hitSample / Math.max(1, totalSample)) * 100);
      const precision = Math.round(((drawnPoints.length - offPath) / Math.max(1, drawnPoints.length)) * 100);

      if (coverage >= 68 && precision >= 55) {
        status.className = 'trace-status is-good';
        status.textContent = hideGuide
          ? 'Great memory! Clean stroke without the guide.'
          : 'Well done! Now try tapping "Hide Guide" and writing from memory.';
        if (window.UrduAudio) window.UrduAudio.sfxCorrect();
        if (onResult) onResult({ passed: true, coverage, fromMemory: hideGuide });
      } else if (strokeCount >= letterObj.strokes.length) {
        status.className = 'trace-status is-hint';
        status.textContent = 'Almost there - follow closer to the dashed line from dot 1, or tap Clear to retry.';
      }
    }

    function startDraw(ev) {
      ev.preventDefault();
      if (canvas.setPointerCapture && ev.pointerId !== undefined) {
        try { canvas.setPointerCapture(ev.pointerId); } catch (_) {}
      }
      const primary = getComputedStyle(document.documentElement).getPropertyValue('--primary').trim();
      ctx.strokeStyle = primary || '#0F6E5C';
      drawing = true;
      strokeCount++;
      const pt = getPt(ev);
      lastPt = pt;
      drawnPoints.push(pt);
      ctx.beginPath();
      ctx.moveTo(pt.x, pt.y);
      ctx.lineTo(pt.x + 0.5, pt.y + 0.5);
      ctx.stroke();
    }

    function moveDraw(ev) {
      if (!drawing) return;
      ev.preventDefault();
      const pt = getPt(ev);
      if (lastPt) {
        const dist = Math.hypot(pt.x - lastPt.x, pt.y - lastPt.y);
        if (dist > 10) {
          const steps = Math.ceil(dist / 10);
          for (let i = 1; i < steps; i++) {
            const t = i / steps;
            drawnPoints.push({
              x: lastPt.x + (pt.x - lastPt.x) * t,
              y: lastPt.y + (pt.y - lastPt.y) * t
            });
          }
        }
      }
      lastPt = pt;
      drawnPoints.push(pt);
      ctx.lineTo(pt.x, pt.y);
      ctx.stroke();
    }

    function endDraw(ev) {
      if (!drawing) return;
      if (canvas.releasePointerCapture && ev && ev.pointerId !== undefined) {
        try {
          if (canvas.hasPointerCapture && canvas.hasPointerCapture(ev.pointerId)) {
            canvas.releasePointerCapture(ev.pointerId);
          }
        } catch (_) {}
      }
      drawing = false;
      lastPt = null;
      ctx.closePath();
      checkCoverage();
    }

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
        status.className = 'trace-status';
        status.textContent = hideGuide
          ? 'Memory mode: write ' + letterObj.name + ' without the guide!'
          : 'Start at the green dot (1) and follow the dashed line.';
      } else if (act === 'clear') {
        ctx.clearRect(0, 0, 400, 400);
        drawnPoints = [];
        strokeCount = 0;
        status.className = 'trace-status';
        status.textContent = 'Cleared. Start at the green dot (1).';
      }
    });
  }

  window.UrduTrace = { mountTracePad };
})();
