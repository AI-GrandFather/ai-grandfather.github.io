(() => {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const top = $('.top'), moved = () => top.classList.toggle('moved', scrollY > 8);
  addEventListener('scroll', moved, { passive: true }); moved();

  // Product window: seven tabs that move on by themselves until someone picks one.
  const tabs = $$('[role=tab]'), list = $('.list'), stage = $('.stage'), tour = $('#tour');
  let now = 0, run = !calm, seen = false, over = false, wait = 0;
  const show = (i, focus) => {
    now = (i + tabs.length) % tabs.length; wait = 0;
    tabs.forEach((t, k) => {
      const on = k === now; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).classList.toggle('on', on);
    });
    const t = tabs[now]; if (focus) t.focus({ preventScroll: true });
    list.scrollTo({ left: t.offsetLeft - list.offsetLeft - 40, behavior: calm ? 'auto' : 'smooth' });
  };
  const play = on => { run = on; wait = 0; tour.textContent = on ? 'Pause' : 'Play'; };
  tabs.forEach((t, i) => t.addEventListener('click', () => { play(false); show(i); }));
  list.addEventListener('keydown', e => {
    const to = { ArrowDown: now + 1, ArrowRight: now + 1, ArrowUp: now - 1, ArrowLeft: now - 1, Home: 0, End: tabs.length - 1 }[e.key];
    if (to !== undefined) { e.preventDefault(); play(false); show(to, true); }
  });
  tour.hidden = calm; tour.addEventListener('click', () => play(!run));
  stage.addEventListener('pointerenter', e => { over = e.pointerType === 'mouse'; }); stage.addEventListener('pointerleave', () => { over = false; });
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; }, { threshold: .3 }).observe(stage);
  setInterval(() => { if (run && seen && !over && !document.hidden && ++wait >= 6) show(now + 1); }, 1000);

  const cmp = $('#compare'), range = cmp.querySelector('input');
  range.addEventListener('input', () => { play(false); cmp.style.setProperty('--x', range.value + '%'); });

  if (!calm) {
    const v = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) e.target.play().catch(() => {}); else e.target.pause(); }), { threshold: .2 });
    $$('video').forEach(x => v.observe(x));
  }
  // The form writes the email in the visitor's own mail app. Nothing is stored here.
  $('#ask').addEventListener('submit', e => {
    e.preventDefault(); const f = new FormData(e.target), v = k => (f.get(k) || '').trim();
    const from = v('Company') ? v('Name') + ', ' + v('Company') : v('Name');
    location.href = 'mailto:athar@atharbuilds.com?subject=' + encodeURIComponent('Project enquiry from ' + from) + '&body=' + encodeURIComponent('Hi Athar,\n\n' + v('Job') + '\n\n' + from);
  });

  const copy = $('#copy');
  if (navigator.clipboard) { copy.hidden = false; copy.addEventListener('click', () => navigator.clipboard.writeText('athar@atharbuilds.com').then(() => { copy.textContent = 'Copied'; setTimeout(() => { copy.textContent = 'Copy address'; }, 2000); })); }
})();
