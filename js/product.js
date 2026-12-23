// js/product.js
// Logic for product.html: loads product by ?id=, handles weight variants, qty, cart, and WhatsApp order.

let CURRENT_PRODUCT = null;
let SELECTED_VARIANT_INDEX = 0;
let SELECTED_QUANTITY = 1;

async function initProductPage() {
  const productId = getUrlParam('id');
  await loadProductData();

  if (!productId) {
    showProductNotFound();
    return;
  }

  const product = await getProductById(productId);
  if (!product) {
    showProductNotFound();
    return;
  }

  CURRENT_PRODUCT = product;
  SELECTED_VARIANT_INDEX = 0;
  SELECTED_QUANTITY = 1;

  document.title = `${product.name} | ${BUSINESS.name}`;
  document.getElementById('product-page-title').textContent = `${product.name} | ${BUSINESS.name}`;
  document.getElementById('product-page-description').setAttribute('content', product.shortDescription);

  renderBreadcrumb(product);
  renderProductDetail(product);
  renderRelatedProducts(product);
}

function showProductNotFound() {
  window.location.replace('/home');
}

function renderBreadcrumb(product) {
  const el = document.getElementById('product-breadcrumb');
  el.innerHTML = `
    <a href="/home">Home</a> <span>/</span>
    <a href="/shop">Shop</a> <span>/</span>
    <a href="/shop?category=${product.category}">${getCategoryDisplayName(product.category)}</a> <span>/</span>
    <span style="color:var(--text-dark); font-weight:600;">${product.name}</span>
  `;
}

function renderProductDetail(product) {
  const wrap = document.getElementById('product-detail-wrap');
  const variant = product.variants[SELECTED_VARIANT_INDEX];
  const unitPrice = (variant.priceConfirmed && variant.price != null) ? variant.price : null;
  const priceLabel = unitPrice != null ? `₹${unitPrice}` : 'Price on request';
  const totalLabel = unitPrice != null ? `₹${unitPrice * SELECTED_QUANTITY}` : 'Price on request';

  wrap.innerHTML = `
    <div class="product-detail">
      <div class="product-detail-image">
        <img src="${product.image}" alt="${product.name}" />
      </div>

      <div class="product-detail-info">
        <span class="product-card-category">${getCategoryDisplayName(product.category)}</span>
        <h1>${product.name}</h1>
        <p class="product-detail-desc">${product.shortDescription}</p>

        <div class="product-detail-price" id="product-detail-price">
          ${priceLabel}
          <span style="font-size:0.88rem; font-weight:500; color:var(--text-muted); margin-left:8px;">(${variant.weight})</span>
        </div>

        <div class="variant-selector">
          <span class="variant-label">Select Pack Weight</span>
          <div class="variant-options">
            ${product.variants.map((v, i) => `
              <button type="button"
                      class="variant-btn ${i === SELECTED_VARIANT_INDEX ? 'active' : ''}"
                      data-index="${i}">
                ${v.weight} — ${v.priceConfirmed && v.price != null ? '₹' + v.price : 'TBD'}
              </button>
            `).join('')}
          </div>
        </div>

        <div class="quantity-selector">
          <span class="variant-label">Quantity</span>
          <div style="display:flex; align-items:center; gap:16px;">
            <div class="qty-stepper">
              <button type="button" id="qty-decrease" aria-label="Decrease quantity">−</button>
              <span id="qty-display">${SELECTED_QUANTITY}</span>
              <button type="button" id="qty-increase" aria-label="Increase quantity">+</button>
            </div>
            <span style="font-size:0.9rem; color:var(--text-muted);">Line Total: <strong style="color:var(--bg-burgundy);" id="line-total-display">${totalLabel}</strong></span>
          </div>
        </div>

        <div class="product-detail-actions">
          <button type="button" class="btn btn-primary btn-lg" id="product-add-to-cart">Add to Basket</button>
          <a href="#" class="btn btn-whatsapp btn-lg" id="product-whatsapp-order" target="_blank" rel="noopener">Order on WhatsApp</a>
        </div>

        <div class="product-detail-tabs">
          <div class="tab-buttons">
            <button type="button" class="tab-btn active" data-tab="description">Description</button>
          </div>
          <div class="tab-panel active" id="tab-description">
            <p>${product.description}</p>
          </div>
        </div>
      </div>
    </div>
  `;

  attachProductDetailEvents(product);
}

function attachProductDetailEvents(product) {
  document.querySelectorAll('.variant-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      SELECTED_VARIANT_INDEX = parseInt(btn.dataset.index, 10);
      renderProductDetail(product);
    });
  });

  const updateQtyUI = () => {
    document.getElementById('qty-display').textContent = SELECTED_QUANTITY;
    const variant = product.variants[SELECTED_VARIANT_INDEX];
    const lineTotalEl = document.getElementById('line-total-display');
    if (lineTotalEl) {
      lineTotalEl.textContent = (variant.priceConfirmed && variant.price != null)
        ? `₹${variant.price * SELECTED_QUANTITY}`
        : 'Price on request';
    }
    updateSingleWhatsAppLink(product);
  };

  document.getElementById('qty-decrease')?.addEventListener('click', () => {
    if (SELECTED_QUANTITY > 1) {
      SELECTED_QUANTITY--;
      updateQtyUI();
    }
  });

  document.getElementById('qty-increase')?.addEventListener('click', () => {
    SELECTED_QUANTITY++;
    updateQtyUI();
  });

  document.getElementById('product-add-to-cart').addEventListener('click', () => {
    const variant = product.variants[SELECTED_VARIANT_INDEX];
    addToCart(product, variant, SELECTED_QUANTITY);
    showToast(`${product.name} (${variant.weight}) added to basket`);
  });

  updateSingleWhatsAppLink(product);
}

function updateSingleWhatsAppLink(product) {
  const variant = product.variants[SELECTED_VARIANT_INDEX];
  const singleCart = [{
    name: product.name,
    weight: variant.weight,
    quantity: SELECTED_QUANTITY,
    price: variant.priceConfirmed ? variant.price : null
  }];
  document.getElementById('product-whatsapp-order').href = buildWhatsAppLink(formatWhatsAppOrderMessage(singleCart));
}

async function renderRelatedProducts(current) {
  const all = await getAllProducts();
  const related = all.filter(p => p.id !== current.id && p.available).slice(0, 3);
  if (related.length === 0) return;

  document.getElementById('related-products-section').style.display = 'block';
  document.getElementById('related-products-grid').innerHTML = related.map(productCardHTML).join('');
}

document.addEventListener('DOMContentLoaded', initProductPage);
