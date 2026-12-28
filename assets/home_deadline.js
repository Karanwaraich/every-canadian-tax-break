/* Keep the dated checklist usable without JavaScript. Retire the promotion
   in the reader's own time zone, including tabs left open over New Year. */
(() => {
  'use strict';
  const banner = document.getElementById('year-end');
  if (!banner) return;
  const rollover = new Date(2027, 0, 1).getTime();
  let timer;
  function update() {
    clearTimeout(timer);
    const remaining = rollover - Date.now();
    banner.hidden = remaining <= 0;
    if (remaining > 0) timer = setTimeout(update, Math.min(remaining, 86400000));
  }
  update();
  window.addEventListener('pageshow', update);
  document.addEventListener('visibilitychange', update);
})();
