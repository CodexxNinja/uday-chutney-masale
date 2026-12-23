// js/products.js
// Loads product catalog from data/products.json and renders interactive product cards.

let PRODUCT_DATA = null;
let CATEGORY_CACHE = [];

async function loadProductData() {
  if (PRODUCT_DATA) return PRODUCT_DATA;
  const res = await fetch(`data/products.json?v=${Date.now()}`, { cache: 'no-store' });
  PRODUCT_DATA = await res.json();
  CATEGORY_CACHE = PRODUCT_DATA.categories || [];
  return PRODUCT_DATA;
}

async function getAllProducts() {
  const data = await loadProductData();
  return data.products;
}

async function getFeaturedProducts() {
  const products = await getAllProducts();
  return products.filter(p => p.featured);
}

async function getCategories() {
  const data = await loadProductData();
  return data.categories;
}

async function getProductById(id) {
  const products = await getAllProducts();
  return products.find(p => p.id === id);
}

function getCategoryDisplayName(categoryId) {
  const found = CATEGORY_CACHE.find(c => c.id === categoryId);
  return found ? found.name : categoryId;
}

function getDisplayPrice(product) {
  const confirmed = product.variants.filter(v => v.priceConfirmed && v.price != null);
  if (confirmed.length === 0) return null;
  return Math.min(...confirmed.map(v => v.price));
}

function formatVariantPrice(variant) {
  return (variant && variant.priceConfirmed && variant.price != null)
    ? `₹${variant.price}`
    : 'Price on request';
}

function productCardHTML(product) {
  const defaultVariant = product.variants[0];
  const priceLabel = formatVariantPrice(defaultVariant);

  return `
    <article class="product-card" data-product-id="${product.id}" data-selected-variant="0">
      <a href="/product?id=${product.id}" class="product-card-image">
        <img src="${product.image}" alt="${product.name}" loading="lazy" />
        ${product.badge ? `<span class="product-card-badge">${product.badge}</span>` : ''}
      </a>
      <div class="product-card-body">
        <span class="product-card-category">${getCategoryDisplayName(product.category)}</span>
        <a href="/product?id=${product.id}" class="product-card-name">${product.name}</a>
        <p class="product-card-desc">${product.shortDescription}</p>

        <div class="product-card-variants" role="group" aria-label="Select weight">
          ${product.variants.map((v, idx) => `
            <button type="button"
                    class="card-variant-pill ${idx === 0 ? 'active' : ''}"
                    onclick="selectCardVariant(this, '${product.id}', ${idx})">
              ${v.weight}
            </button>
          `).join('')}
        </div>

        <div class="product-card-footer">
          <span class="product-card-price" id="card-price-${product.id}">${priceLabel}</span>
          <div class="product-card-actions">
            <a href="/product?id=${product.id}" class="btn btn-outline btn-sm">Details</a>
            <button type="button" class="btn btn-primary btn-sm" onclick="quickAddToCart('${product.id}')">Add</button>
          </div>
        </div>
      </div>
    </article>
  `;
}

async function selectCardVariant(btn, productId, variantIndex) {
  const card = btn.closest('.product-card');
  if (!card) return;
  card.dataset.selectedVariant = String(variantIndex);

  card.querySelectorAll('.card-variant-pill').forEach(p => p.classList.remove('active'));
  btn.classList.add('active');

  const product = await getProductById(productId);
  if (!product) return;
  const variant = product.variants[variantIndex];
  const priceEl = document.getElementById(`card-price-${productId}`);
  if (priceEl && variant) {
    priceEl.textContent = formatVariantPrice(variant);
  }
}

async function quickAddToCart(productId) {
  const product = await getProductById(productId);
  if (!product) return;

  const card = document.querySelector(`.product-card[data-product-id="${productId}"]`);
  const variantIdx = card ? parseInt(card.dataset.selectedVariant || '0', 10) : 0;
  const variant = product.variants[variantIdx] || product.variants[0];

  addToCart(product, variant, 1);
  showToast(`${product.name} (${variant.weight}) added to basket`);
}

function showToast(message) {
  let toast = document.querySelector('.toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.className = 'toast';
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toast._hideTimer);
  toast._hideTimer = setTimeout(() => toast.classList.remove('show'), 2400);
}

function getUrlParam(name) {
  const params = new URLSearchParams(window.location.search);
  return params.get(name);
}
