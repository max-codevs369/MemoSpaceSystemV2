(function () {
  var KEY = 'memospace:theme';
  var root = document.documentElement;
  var mq = window.matchMedia('(prefers-color-scheme: dark)');

  function read() {
    try {
      var value = localStorage.getItem(KEY);
      return value === 'light' || value === 'dark' ? value : 'system';
    } catch (e) {
      return 'system';
    }
  }

  var COLORS = { light: '#f4efe4', dark: '#1a1815' };
  var pending = 0;

  function apply(pref, instant) {
    var resolved = pref === 'system' ? (mq.matches ? 'dark' : 'light') : pref;
    if (instant && root.getAttribute('data-bs-theme') !== resolved) {
      root.classList.add('ms-instant');
      if (pending) cancelAnimationFrame(pending);
      pending = requestAnimationFrame(function () {
        pending = requestAnimationFrame(function () {
          pending = 0;
          root.classList.remove('ms-instant');
        });
      });
    }
    root.setAttribute('data-bs-theme', resolved);
    root.setAttribute('data-theme-pref', pref);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', COLORS[resolved]);
  }

  function write(pref) {
    try {
      if (pref === 'system') localStorage.removeItem(KEY);
      else localStorage.setItem(KEY, pref);
    } catch (e) {}
    apply(pref, true);
    document.dispatchEvent(new CustomEvent('memospace:themechange', { detail: pref }));
  }

  function onSystemChange() {
    if (read() === 'system') apply('system', true);
  }

  apply(read());
  if (mq.addEventListener) mq.addEventListener('change', onSystemChange);
  else if (mq.addListener) mq.addListener(onSystemChange);

  window.addEventListener('storage', function (event) {
    if (event.key === KEY) apply(read(), true);
  });

  window.MemoTheme = { get: read, set: write };
})();
