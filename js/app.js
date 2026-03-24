/* ===================================================================
   CryptoLearn — app.js
   Tab switching · Accordion · Scroll animations · Bar charts
   =================================================================== */

// ── TAB SWITCHING ────────────────────────────────────────────────────
const tabBtns  = document.querySelectorAll('.tab-btn');
const tabPanes = document.querySelectorAll('.tab-pane');

tabBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    const id = btn.dataset.tab;
    tabBtns.forEach(b  => { b.classList.remove('active'); b.setAttribute('aria-selected', 'false'); });
    tabPanes.forEach(p => p.classList.remove('active'));
    btn.classList.add('active');
    btn.setAttribute('aria-selected', 'true');
    const pane = document.getElementById('tab-' + id);
    pane.classList.add('active');
    // Re-trigger scroll animations for items now visible
    pane.querySelectorAll('.anim-pending').forEach(el => {
      fadeObserver.observe(el);
    });
  });
});

// ── ACCORDION ────────────────────────────────────────────────────────
function openItem(item) {
  const panel   = item.querySelector('.acc-panel');
  const trigger = item.querySelector('.acc-trigger');
  item.classList.add('open');
  trigger.setAttribute('aria-expanded', 'true');
  panel.style.maxHeight = panel.scrollHeight + 'px';
  // After the height transition, remove the constraint so nested
  // content (e.g. expanding sub-items) is never clipped.
  panel.addEventListener('transitionend', function once() {
    if (item.classList.contains('open')) panel.style.maxHeight = 'none';
    panel.removeEventListener('transitionend', once);
  });
}

function closeItem(item) {
  const panel   = item.querySelector('.acc-panel');
  const trigger = item.querySelector('.acc-trigger');
  // Pin current height first so the CSS transition has something to animate from
  panel.style.maxHeight = panel.scrollHeight + 'px';
  requestAnimationFrame(() => requestAnimationFrame(() => {
    item.classList.remove('open');
    trigger.setAttribute('aria-expanded', 'false');
    panel.style.maxHeight = '0';
  }));
}

document.querySelectorAll('.acc-trigger').forEach(trigger => {
  trigger.addEventListener('click', () => {
    const item  = trigger.closest('.acc-item');
    const group = item.closest('.acc-group');
    const isOpen = item.classList.contains('open');
    // Close all siblings first
    group.querySelectorAll('.acc-item.open').forEach(open => {
      if (open !== item) closeItem(open);
    });
    isOpen ? closeItem(item) : openItem(item);
  });
});

// Open the first item in every accordion group on page load
document.querySelectorAll('.acc-group').forEach(group => {
  const first = group.querySelector('.acc-item');
  if (first) openItem(first);
});

// ── SCROLL-TRIGGERED BAR CHART ANIMATION ─────────────────────────────
const barObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    entry.target.querySelectorAll('.bc-fill').forEach((bar, i) => {
      setTimeout(() => { bar.style.width = bar.dataset.w; }, i * 130);
    });
    barObserver.unobserve(entry.target);
  });
}, { threshold: 0.25 });

function initBars() {
  document.querySelectorAll('.bar-chart').forEach(chart => {
    chart.querySelectorAll('.bc-fill').forEach(bar => { bar.style.width = '0'; });
    barObserver.observe(chart);
  });
}

// ── SCROLL-TRIGGERED FADE-IN ──────────────────────────────────────────
const fadeObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    entry.target.classList.remove('anim-pending');
    entry.target.style.opacity    = '1';
    entry.target.style.transform  = 'translateY(0)';
    fadeObserver.unobserve(entry.target);
  });
}, { threshold: 0.08 });

function initFade() {
  document.querySelectorAll('.diagram, .stat-row, .card-grid, .card-grid-2, .card-grid-3, .timeline, .bar-chart, .acy-grid').forEach(el => {
    el.classList.add('anim-pending');
    el.style.opacity   = '0';
    el.style.transform = 'translateY(14px)';
    el.style.transition = 'opacity 0.55s ease, transform 0.55s ease';
    fadeObserver.observe(el);
  });
}

// ── SVG CHAIN ANIMATION ───────────────────────────────────────────────
// Animate the dashed chain arrows when the blockchain diagram enters view
const chainObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    entry.target.querySelectorAll('.chain-arrow').forEach((el, i) => {
      el.style.strokeDashoffset = el.getTotalLength ? String(el.getTotalLength()) : '80';
      el.style.transition = `stroke-dashoffset 0.8s ease ${i * 0.3 + 0.2}s`;
      requestAnimationFrame(() => { el.style.strokeDashoffset = '0'; });
    });
    chainObserver.unobserve(entry.target);
  });
}, { threshold: 0.3 });

function initChain() {
  document.querySelectorAll('.diagram svg').forEach(svg => chainObserver.observe(svg));
}

// ── INIT ──────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  initBars();
  initFade();
  initChain();
});
