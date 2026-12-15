// Nav background on scroll
const nav = document.querySelector('.nav');
const onScroll = () => nav && nav.classList.toggle('scrolled', window.scrollY > 40);
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

// Reveal on scroll
const io = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  });
}, { threshold: 0.12 });
document.querySelectorAll('.reveal').forEach((el) => io.observe(el));

// Fallback: reveal anything already on screen (also covers embedded/iframe views)
const revealCheck = () => {
  document.querySelectorAll('.reveal:not(.in), .stagger:not(.in)').forEach((el) => {
    const r = el.getBoundingClientRect();
    if (r.top < window.innerHeight * 0.95 && r.bottom > 0) el.classList.add('in');
  });
};
['scroll', 'resize', 'load'].forEach((ev) => window.addEventListener(ev, revealCheck, { passive: true }));
setTimeout(revealCheck, 300);
setTimeout(() => document.querySelectorAll('.reveal:not(.in)').forEach((el) => el.classList.add('in')), 4000);

// Animated counters: <span class="count" data-to="17.2" data-dec="1" data-suffix="K">
const fmt = (n, dec) => n.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec });
const countIO = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (!e.isIntersecting) return;
    const el = e.target;
    const to = parseFloat(el.dataset.to);
    const dec = parseInt(el.dataset.dec || '0', 10);
    const suffix = el.dataset.suffix || '';
    const prefix = el.dataset.prefix || '';
    const t0 = performance.now();
    const dur = 1400;
    const tick = (t) => {
      const p = Math.min((t - t0) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = prefix + fmt(to * eased, dec) + suffix;
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    countIO.unobserve(el);
  });
}, { threshold: 0.5 });
document.querySelectorAll('.count').forEach((el) => countIO.observe(el));

// Rotating words in hero
const rot = document.querySelector('.rotator');
if (rot) {
  const words = rot.dataset.words.split('|');
  let i = 0;
  setInterval(() => {
    i = (i + 1) % words.length;
    rot.classList.add('out');
    setTimeout(() => { rot.textContent = words[i]; rot.classList.remove('out'); }, 220);
  }, 2200);
}

// Hover-to-play video previews on project cards
document.querySelectorAll('.card').forEach((card) => {
  const v = card.querySelector('video');
  if (!v) return;
  card.addEventListener('mouseenter', () => { v.play().catch(() => {}); });
  card.addEventListener('mouseleave', () => { v.pause(); });
});

// Tabs
document.querySelectorAll('[data-tabs]').forEach((group) => {
  const buttons = group.querySelectorAll('.tabs-nav button');
  const panels = group.querySelectorAll('.tab-panel');
  const select = (id) => {
    buttons.forEach((b) => b.setAttribute('aria-selected', b.dataset.tab === id));
    panels.forEach((p) => p.classList.toggle('active', p.id === id));
  };
  buttons.forEach((b) => b.addEventListener('click', () => select(b.dataset.tab)));
  // Calendar slots open the matching tab
  document.querySelectorAll('[data-open-tab]').forEach((a) => a.addEventListener('click', (ev) => {
    ev.preventDefault();
    select(a.dataset.openTab);
    group.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }));
});

// Year in footer
document.querySelectorAll('.year').forEach((el) => { el.textContent = new Date().getFullYear(); });

// Interactive poll mock
document.querySelectorAll('.poll').forEach((poll) => {
  poll.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => {
    if (poll.classList.contains('voted')) return;
    poll.classList.add('voted');
    poll.querySelectorAll('button').forEach((x) => { x.querySelector('i').style.width = x.dataset.pct + '%'; });
  }));
});

// Staggered metric groups
const stIO = new IntersectionObserver((entries) => {
  entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); stIO.unobserve(e.target); } });
}, { threshold: 0.25 });
document.querySelectorAll('.stagger').forEach((el) => stIO.observe(el));

// YouTube: load the player only when clicked
document.querySelectorAll('.yt-facade').forEach((box) => {
  box.addEventListener('click', () => {
    const id = box.dataset.yt;
    box.innerHTML = '<iframe src="https://www.youtube.com/embed/' + id + '?autoplay=1&rel=0" title="YouTube video" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>';
  }, { once: true });
});

// Salomon: the shoe stomps on the headline
document.querySelectorAll('.sal-stage').forEach((stage) => {
  let t;
  const play = () => {
    stage.classList.remove('play', 'impact');
    void stage.offsetWidth;
    stage.classList.add('play');
    clearTimeout(t);
    t = setTimeout(() => {
      stage.classList.add('impact');
    }, 1020);
  };
  const img = stage.querySelector('.sal-shoe');
  if (img.complete) setTimeout(play, 250); else img.addEventListener('load', () => setTimeout(play, 250));
  stage.addEventListener('click', play);
});
