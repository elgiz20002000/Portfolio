// Motion after metic.studio: headings come into focus letter by letter,
// and work cards stack, the covered one stepping back.
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const seen = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      e.target.classList.add('is-in');
      seen.unobserve(e.target);
    }
  }, { threshold: 0.2 });

  for (const el of document.querySelectorAll('[data-letters]')) {
    const text = el.textContent;
    let i = 0;
    el.setAttribute('aria-label', text);
    el.textContent = '';
    text.split(' ').forEach((word, w) => {
      if (w) el.append(' ');
      const box = document.createElement('span');
      box.className = 'word';
      box.setAttribute('aria-hidden', 'true');
      for (const char of word) {
        const c = document.createElement('span');
        c.className = 'char';
        c.style.setProperty('--i', i++);
        c.textContent = char;
        box.append(c);
      }
      el.append(box);
    });
    seen.observe(el);
  }
  for (const el of document.querySelectorAll('[data-rise]')) {
    el.classList.add('rise');
    seen.observe(el);
  }

  const cards = [...document.querySelectorAll('.stack .card')];
  let tops = [];
  let queued = false;

  function update() {
    queued = false;
    cards.forEach((card, i) => {
      const next = cards[i + 1];
      if (!next || !tops.length) return;
      // 0 while the next card is below this one, 1 when it has landed on it
      const gap = next.getBoundingClientRect().top - tops[i + 1];
      const p = Math.min(1, Math.max(0, 1 - gap / card.offsetHeight));
      card.style.transform = `scale(${1 - p * 0.05})`;
      card.style.filter = `brightness(${1 - p * 0.18}) saturate(${1 - p * 0.3})`;
    });
  }

  function layout() {
    // stack only when every card fits on screen, otherwise text would be hidden
    const fits = cards.every((c, i) => c.offsetHeight + 24 + i * 20 < innerHeight);
    tops = fits ? cards.map((_, i) => 24 + i * 20) : [];
    cards.forEach((card, i) => {
      card.style.position = fits ? 'sticky' : '';
      card.style.top = fits ? `${tops[i]}px` : '';
      card.style.transform = card.style.filter = '';
    });
    update();
  }

  addEventListener('scroll', () => {
    if (!queued) { queued = true; requestAnimationFrame(update); }
  }, { passive: true });
  addEventListener('resize', layout);
  addEventListener('load', layout);
  layout();
})();
