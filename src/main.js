import './style.css';
import { initBottleScene } from './bottle.js';
import gsap from 'gsap';

/* ============================================================
   INIT
   ============================================================ */
document.addEventListener('DOMContentLoaded', () => {
  const canvas = document.getElementById('bottle-canvas');
  const { bottle } = initBottleScene(canvas);

  animateEntrance(bottle);
  setupNav();
  setupCart();
  setupExplore();
  setupFeatureCards();
});

/* ============================================================
   ENTRANCE ANIMATIONS
   ============================================================ */
function animateEntrance(bottle) {
  gsap.set('#hero-badge',      { opacity: 0, y: 16 });
  gsap.set('.headline span',   { opacity: 0, y: 40 });
  gsap.set('#hero-right',      { opacity: 0, x: 24 });

  const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
  tl.to('#hero-badge',    { opacity: 1, y: 0, duration: 0.6, delay: 0.25 })
    .to('.headline span', { opacity: 1, y: 0, duration: 0.7, stagger: 0.13 }, '-=0.35')
    .to('#hero-right',    { opacity: 1, x: 0, duration: 0.8 }, '-=0.55');

  if (bottle) {
    bottle.scale.set(0.01, 0.01, 0.01);
    tl.to(bottle.scale, { x: 1, y: 1, z: 1, duration: 1.15, ease: 'elastic.out(1, 0.55)' }, '-=0.9');
  }
}

/* ============================================================
   NAVIGATION
   ============================================================ */
function setupNav() {
  const navbar = document.getElementById('navbar');
  const links  = document.querySelectorAll('.nav-link');

  /* Scroll shadow */
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 30);
  }, { passive: true });

  /* Active link highlight */
  links.forEach(link => {
    link.addEventListener('click', e => {
      e.preventDefault();
      links.forEach(l => l.classList.remove('active'));
      link.classList.add('active');

      // Smooth-scroll to section if href points to an id
      const target = link.getAttribute('href');
      if (target && target !== '#') {
        const section = document.querySelector(target);
        if (section) section.scrollIntoView({ behavior: 'smooth' });
        else if (target === '#home' || target === '#') window.scrollTo({ top: 0, behavior: 'smooth' });
      }

      // Ripple
      ripple(link, e);
    });
  });
}

/* ============================================================
   CART
   ============================================================ */
function setupCart() {
  const overlay     = document.getElementById('modal-overlay');
  const cartBtn     = document.getElementById('cart-btn');
  const closeBtn    = document.getElementById('modal-close');
  const emptyEl     = document.getElementById('cart-empty');
  const itemRow     = document.getElementById('cart-item-row');
  const footer      = document.getElementById('modal-footer');
  const qtyMinus    = document.getElementById('qty-minus');
  const qtyPlus     = document.getElementById('qty-plus');
  const qtyVal      = document.getElementById('qty-val');
  const removeBtn   = document.getElementById('remove-item');
  const totalEl     = document.getElementById('cart-total');
  const checkoutBtn = document.getElementById('checkout-btn');

  if (!overlay || !cartBtn) return;

  let count = 0, qty = 1;
  const PRICE = 24.99;

  function refresh() {
    const has = count > 0;
    emptyEl.style.display  = has ? 'none'  : 'block';
    itemRow.style.display  = has ? 'block' : 'none';
    footer.style.display   = has ? 'flex'  : 'none';
    qtyVal.textContent     = qty;
    totalEl.textContent    = `$${(PRICE * qty).toFixed(2)}`;
  }

  const open  = () => { overlay.classList.add('open');    document.body.style.overflow = 'hidden'; };
  const close = () => { overlay.classList.remove('open'); document.body.style.overflow = '';       };

  cartBtn.addEventListener('click',    open);
  closeBtn.addEventListener('click',   close);
  overlay.addEventListener('click',   e => { if (e.target === overlay) close(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });

  qtyMinus.addEventListener('click',  () => { if (qty > 1) { qty--; refresh(); } });
  qtyPlus.addEventListener('click',   () => { qty++; refresh(); });
  removeBtn.addEventListener('click', () => { count = 0; qty = 1; refresh(); toast('Item removed'); });

  checkoutBtn.addEventListener('click', () => {
    close(); toast('Checkout coming soon!');
    setTimeout(() => { count = 0; qty = 1; refresh(); }, 400);
  });

  // Exposed globally so any button can add to cart
  window.addToCart = () => {
    if (count === 0) { count = 1; qty = 1; } else { qty++; }
    refresh();
    toast('Added to cart! 🛒');

    // Animate cart button
    gsap.fromTo('#cart-btn', { scale: 1 }, { scale: 1.12, yoyo: true, repeat: 1, duration: 0.15 });
  };
}

/* ============================================================
   EXPLORE MORE
   ============================================================ */
function setupExplore() {
  const btn = document.getElementById('explore-btn');
  if (!btn) return;

  btn.addEventListener('click', () => {
    document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' });
    gsap.fromTo(btn, { scale: 1 }, { scale: 0.94, yoyo: true, repeat: 1, duration: 0.13 });
  });

  btn.addEventListener('mouseenter', () => gsap.to(btn.querySelector('svg'), { x: 3, y: -3, duration: 0.22 }));
  btn.addEventListener('mouseleave', () => gsap.to(btn.querySelector('svg'), { x: 0, y: 0,  duration: 0.22 }));
}

/* ============================================================
   FEATURE CARDS — scroll reveal
   ============================================================ */
function setupFeatureCards() {
  const cards = document.querySelectorAll('.feat-card');
  const io = new IntersectionObserver(entries => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        gsap.to(entry.target, { opacity: 1, y: 0, duration: 0.65, delay: i * 0.12, ease: 'power3.out' });
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.05 });

  cards.forEach(c => io.observe(c));

  // Hover lift
  cards.forEach(c => {
    c.addEventListener('mouseenter', () => gsap.to(c, { y: -6, duration: 0.25 }));
    c.addEventListener('mouseleave', () => gsap.to(c, { y:  0, duration: 0.25 }));
  });
}

/* ============================================================
   TOAST
   ============================================================ */
function toast(msg) {
  const el = document.getElementById('toast');
  const tx = document.getElementById('toast-msg');
  if (!el || !tx) return;
  tx.textContent = msg;
  el.classList.add('show');
  setTimeout(() => el.classList.remove('show'), 2600);
}

/* ============================================================
   RIPPLE
   ============================================================ */
function ripple(el, e) {
  const r   = document.createElement('span');
  const rect = el.getBoundingClientRect();
  const size = Math.max(rect.width, rect.height);
  r.style.cssText = `
    position:absolute; border-radius:50%; pointer-events:none;
    width:${size}px; height:${size}px;
    left:${e.clientX - rect.left - size/2}px;
    top:${e.clientY  - rect.top  - size/2}px;
    background:rgba(255,255,255,0.25);
    transform:scale(0); animation:ripple .55s ease-out forwards;
  `;
  el.style.position = 'relative'; el.style.overflow = 'hidden';
  el.appendChild(r);
  r.addEventListener('animationend', () => r.remove());
}

// Inject ripple keyframe once
const s = document.createElement('style');
s.textContent = `@keyframes ripple { to { transform:scale(3.5); opacity:0; } }`;
document.head.appendChild(s);
