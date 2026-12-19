const API_BASE = window.DEAR_THINGS_API_URL || '';

const fallbackProducts = [{
  _id: 'paarth-1', name: 'Paarth: Words by Krishna', price: 249,
  category: 'Paarth', description: 'A Geeta jar with 69+ shlok slips across seven moods.',
  badge: 'Bestseller', image: 'assets/paarth.jpg'
}];

const moods = {
  Sad: 'A soft reminder for the heart: this moment is difficult, not the end of your story.',
  Love: 'What you give with love has already found its way to the right person.',
  Anger: 'Pause before the answer. A calmer mind can hold a stronger truth.',
  Anxious: 'You do not need to solve the whole path today. Take the next gentle step.',
  Confusion: 'When every path feels uncertain, listen for the choice that brings you peace.',
  Happy: 'Let joy be noticed. Gratitude turns a bright moment into a beautiful memory.',
  Peace: 'Within you is the stillness that no storm can disturb.'
};

async function getProducts() {
  try {
    const res = await fetch(`${API_BASE}/api/products`);
    if (!res.ok) throw new Error('API unavailable');
    const data = await res.json();
    if (Array.isArray(data) && data.length) return data;
  } catch (_) {}
  const stored = localStorage.getItem('dearThingsProducts');
  if (stored) {
    try { return JSON.parse(stored); } catch (_) {}
  }
  localStorage.setItem('dearThingsProducts', JSON.stringify(fallbackProducts));
  return fallbackProducts;
}

function productCard(product) {
  const category = product.category || 'Magnetic';
  const image = resolveProductImage(product.image);
  const description = product.description || 'Thoughtfully made by Dear Things.';
  return `<article class="product-card" data-category="${category}">
    <div class="product-image-wrap">
      <img src="${image}" alt="${product.name}" onerror="this.onerror=null;this.src='${resolveProductImage('assets/paarth.jpg')}'">
      ${product.badge ? `<span class="product-badge">${product.badge}</span>` : ''}
    </div>
    <div class="product-card-body">
      <h3>${product.name}</h3>
      <p>${description}</p>
      <div class="product-card-row"><strong>₹${product.price}</strong><button class="order-btn" data-name="${product.name}" aria-label="Order ${product.name} on Instagram"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.5" cy="6.5" r="1.2" fill="currentColor"/></svg><span>Order on Instagram</span></button></div>
    </div>
  </article>`;
}

function resolveProductImage(image) {
  if (!image) return 'assets/paarth.jpg';
  if (image.startsWith('/')) return `${API_BASE}${image}`;
  return image;
}

async function renderProducts(filter = 'all') {
  const grid = document.getElementById('productGrid');
  if (!grid) return;
  const products = await getProducts();
  const visible = filter === 'all' ? products : products.filter(p => (p.category || '').toLowerCase() === filter.toLowerCase());
  grid.innerHTML = visible.length ? visible.map(productCard).join('') : '<p>No products in this collection yet.</p>';
  document.querySelectorAll('.order-btn').forEach(button => button.addEventListener('click', () => {
    window.open('https://instagram.com/dear_things_', '_blank', 'noopener,noreferrer');
  }));
}

function initializeNavigation() {
  const menu = document.getElementById('menuBtn');
  const links = document.getElementById('navLinks');
  menu?.addEventListener('click', () => {
    const open = links.classList.toggle('active');
    menu.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  document.querySelectorAll('.nav-links a').forEach(link => link.addEventListener('click', () => {
    links.classList.remove('active');
    menu?.setAttribute('aria-expanded', 'false');
  }));
  window.addEventListener('scroll', () => document.getElementById('header')?.classList.toggle('scrolled', window.scrollY > 20));
}

function initializeFilters() {
  document.querySelectorAll('#filters button').forEach(button => button.addEventListener('click', () => {
    document.querySelectorAll('#filters button').forEach(item => item.classList.remove('active'));
    button.classList.add('active');
    renderProducts(button.dataset.filter);
  }));
  document.querySelectorAll('[data-category]').forEach(link => link.addEventListener('click', () => {
    const category = link.dataset.category;
    const filter = document.querySelector(`#filters [data-filter="${category}"]`);
    if (filter) setTimeout(() => filter.click(), 350);
  }));
  const filters = document.getElementById('filters');
  const categories = ['Paarth', 'Art', 'Home', 'Accessories']; // Example categories, replace with dynamic ones if needed
  filters.innerHTML='<button class="active" data-filter="all">All</button>'+categories.map(category=>`<button data-filter="${category}">${category}</button>`).join('');
}

function initializeNewsletter() {
  document.getElementById('newsletter')?.addEventListener('submit', event => {
    event.preventDefault();
    const toast = document.getElementById('toast');
    toast.textContent = 'Thank you — you are on the Dear Things list ♡';
    toast.classList.add('show');
    event.currentTarget.reset();
    setTimeout(() => toast.classList.remove('show'), 3000);
  });
}

async function initializeHeroProduct() {
  const products = await getProducts();
  const first = products[0];
  if (!first) return;
  const heroImage = document.getElementById('heroProductImage');
  const heroPrice = document.getElementById('heroPrice');
  const heroCaption = document.querySelector('.hero-card-caption span');
  if (heroImage) {
    heroImage.src = resolveProductImage(first.image);
    heroImage.onerror = () => { heroImage.onerror = null; heroImage.src = resolveProductImage('assets/paarth.jpg'); };
  }
  if (heroCaption) heroCaption.textContent = first.name;
  if (heroPrice) heroPrice.textContent = `₹${first.price}`;
}

function applyBrandUpdates() {
  document.querySelectorAll('img[src="assets/logo.jpeg"]').forEach(img => img.src = 'assets/logo.png');
  document.querySelectorAll('a[href="#categories"], a[href="#paarth"]').forEach(link => link.remove());
  const footerNews = document.querySelector('.footer-news');
  if (footerNews && !footerNews.dataset.brandContacts) {
    footerNews.dataset.brandContacts = 'true';
    footerNews.insertAdjacentHTML('beforeend', '<p><a href="mailto:dearthingsofficial@gmail.com">dearthingsofficial@gmail.com</a><br><a href="https://instagram.com/dear_things_" target="_blank" rel="noopener"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M16.862 4.487a3.001 3.001 0 00-4.243 0l-1.414 1.414a3.001 3.001 0 000 4.243l1.414 1.414a3.001 3.001 0 004.243 0l1.414-1.414a3.001 3.001 0 000-4.243l-1.414-1.414zM12 8.586l-1.414 1.414a1 1 0 000 1.414L12 12l1.414-1.414a1 1 0 000-1.414L12 8.586zM12 15.414l-1.414-1.414a1 1 0 000-1.414L12 12l1.414 1.414a1 1 0 000 1.414L12 15.414z"/></svg></a></p>');
  }
}

function initializeTheme() {
  const toggle = document.getElementById('themeToggle');
  if (!toggle) return;
  const saved = localStorage.getItem('dearThingsTheme');
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const initial = saved || (prefersDark ? 'dark' : 'light');
  document.documentElement.dataset.theme = initial;
  toggle.setAttribute('aria-checked', initial === 'dark' ? 'true' : 'false');
  toggle.setAttribute('aria-label', initial === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
  toggle.classList.toggle('active', initial === 'dark');
  toggle.addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    localStorage.setItem('dearThingsTheme', next);
    toggle.classList.toggle('active', next === 'dark');
    toggle.setAttribute('aria-checked', next === 'dark' ? 'true' : 'false');
    toggle.setAttribute('aria-label', next === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initializeNavigation(); initializeFilters(); initializeNewsletter();
  renderProducts(); initializeHeroProduct(); applyBrandUpdates(); initializeTheme();
});
