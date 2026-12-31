(function () {
  try {
    var raw = localStorage.getItem('aasaan_urdu_v1');
    var st = raw ? JSON.parse(raw) : {};
    var th = st && (st.theme === 'dark' || st.theme === 'paper')
      ? st.theme
      : (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'paper');
    var fs = Number(st && st.urduScale);
    if (!Number.isFinite(fs) || fs <= 0) fs = 1;
    document.documentElement.setAttribute('data-theme', th);
    document.documentElement.style.setProperty('--urdu-scale', String(Math.min(1.35, Math.max(0.85, fs))));
    var mc = document.querySelector('meta[name="theme-color"]');
    if (mc) mc.setAttribute('content', th === 'dark' ? '#121817' : '#FAF7F2');
  } catch {
    document.documentElement.setAttribute('data-theme', 'paper');
  }
})();
