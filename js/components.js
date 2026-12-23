// js/components.js
// Shared Announcement Bar, Navbar, Slide-Over Cart Drawer, Search Modal, Footer, and WhatsApp Float.

function getActivePage() {
  const path = window.location.pathname.replace(/\/+$/, '').split('/').pop() || 'home';
  return path.replace('.html', '');
}

function renderHeader() {
  const header = document.getElementById('site-header');
  if (!header) return;

  const active = getActivePage();
  const cartCount = getCartCount();

  header.innerHTML = `
    <header class="navbar" id="main-navbar">
      <div class="container navbar-inner">
        <a href="/home" class="navbar-brand" aria-label="${BUSINESS.name} Home">
          <div class="navbar-logo-ring">
            <img src="images/logo/uday-logo.jpg?v=2" alt="${BUSINESS.name} logo" />
          </div>
          <span class="navbar-brand-text">${BUSINESS.shortName}</span>
        </a>

        <nav class="navbar-links" id="navbar-links">
          <a href="/home" class="${active === 'home' || active === 'index' || active === '' ? 'active' : ''}">Home</a>
          <a href="/shop" class="${active === 'shop' ? 'active' : ''}">Shop</a>
          <a href="/our-story" class="${active === 'our-story' || active === 'about' ? 'active' : ''}">Our Story</a>
          <a href="/contact" class="${active === 'contact' ? 'active' : ''}">Contact</a>
        </nav>

        <div class="navbar-actions">
          <button type="button" class="nav-action-btn" id="open-search-btn" aria-label="Search products">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
            <span class="nav-action-label">Search</span>
          </button>

          <button type="button" class="nav-action-btn" id="open-cart-btn" aria-label="Open basket">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path>
              <line x1="3" y1="6" x2="21" y2="6"></line>
              <path d="M16 10a4 4 0 0 1-8 0"></path>
            </svg>
            <span class="nav-action-label">Basket</span>
            <span class="cart-badge-inline" id="cart-badge">(${cartCount})</span>
          </button>

          <button class="navbar-hamburger" id="navbar-hamburger" aria-label="Open menu">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="3" y1="6" x2="21" y2="6"></line>
              <line x1="3" y1="12" x2="21" y2="12"></line>
              <line x1="3" y1="18" x2="21" y2="18"></line>
            </svg>
          </button>
        </div>
      </div>
    </header>
  `;

  const hamburger = document.getElementById('navbar-hamburger');
  const links = document.getElementById('navbar-links');
  hamburger.addEventListener('click', () => links.classList.toggle('open'));

  document.getElementById('open-cart-btn').addEventListener('click', openCartDrawer);
  document.getElementById('open-search-btn').addEventListener('click', openSearchModal);

  window.addEventListener('scroll', () => {
    const navEl = document.getElementById('main-navbar');
    if (!navEl) return;
    navEl.classList.toggle('scrolled', window.scrollY > 12);
  });
}

function renderCartDrawerAndSearch() {
  if (document.getElementById('cart-drawer')) return;

  const overlayHTML = `
    <div class="drawer-backdrop" id="drawer-backdrop"></div>

    <aside class="cart-drawer" id="cart-drawer" aria-label="Shopping Basket">
      <div class="cart-drawer-header">
        <h3>Your Basket</h3>
        <button type="button" class="drawer-close-btn" id="close-cart-btn" aria-label="Close basket">&times;</button>
      </div>
      <div class="cart-drawer-body" id="cart-drawer-body"></div>
      <div class="cart-drawer-footer" id="cart-drawer-footer"></div>
    </aside>

    <div class="search-modal" id="search-modal" role="dialog" aria-label="Search Products">
      <div class="container">
        <div class="search-modal-bar">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#5E0B2B" stroke-width="2">
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
          <input type="text" id="global-search-input" placeholder="Search chutneys, masalas, chilli powder..." />
          <button type="button" class="drawer-close-btn" style="color:#5E0B2B;" id="close-search-btn" aria-label="Close search">&times;</button>
        </div>
        <div class="search-modal-results" id="global-search-results"></div>
      </div>
    </div>
  `;

  document.body.insertAdjacentHTML('beforeend', overlayHTML);

  document.getElementById('drawer-backdrop').addEventListener('click', () => {
    closeCartDrawer();
    closeSearchModal();
  });
  document.getElementById('close-cart-btn').addEventListener('click', closeCartDrawer);
  document.getElementById('close-search-btn').addEventListener('click', closeSearchModal);

  document.getElementById('global-search-input').addEventListener('input', handleGlobalSearch);

  window.addEventListener('uday:cart-updated', renderCartDrawerContents);
}

function openCartDrawer() {
  closeSearchModal();
  renderCartDrawerContents();
  document.getElementById('drawer-backdrop').classList.add('open');
  document.getElementById('cart-drawer').classList.add('open');
}

function closeCartDrawer() {
  document.getElementById('drawer-backdrop')?.classList.remove('open');
  document.getElementById('cart-drawer')?.classList.remove('open');
}

async function renderCartDrawerContents() {
  const body = document.getElementById('cart-drawer-body');
  const footer = document.getElementById('cart-drawer-footer');
  if (!body || !footer) return;

  const cart = getCart();
  if (cart.length === 0) {
    body.innerHTML = `
      <div class="drawer-empty">
        <p style="margin-bottom:16px;">Your basket is currently empty.</p>
        <a href="/shop" class="btn btn-primary btn-sm">Explore Flavours</a>
      </div>
    `;
    footer.innerHTML = '';
    return;
  }

  const allProducts = await getAllProducts();
  const { total, grandTotal } = getCartSubtotal();

  body.innerHTML = cart.map(item => {
    const product = allProducts.find(p => p.id === item.productId);
    const variants = product ? product.variants : [{ weight: item.weight, price: item.price, priceConfirmed: item.price != null }];

    return `
      <div class="drawer-item">
        <img src="${item.image}" alt="${item.name}" />
        <div>
          <a href="/product?id=${item.productId}" class="drawer-item-name">${item.name}</a>
          <select class="drawer-item-variant-select" onchange="onDrawerVariantChange('${item.lineId}', '${item.productId}', this.value)">
            ${variants.map(v => `
              <option value="${v.weight}" ${v.weight === item.weight ? 'selected' : ''}>
                ${v.weight} (${v.priceConfirmed && v.price != null ? '₹' + v.price : 'TBD'})
              </option>
            `).join('')}
          </select>
          <div class="drawer-item-price">${item.price != null ? `₹${item.price * item.quantity}` : 'Price on request'}</div>
        </div>
        <div class="drawer-item-controls">
          <button type="button" class="drawer-remove-btn" onclick="animatedRemoveFromDrawer(this, '${item.lineId}')" aria-label="Remove item">Remove</button>
          <div class="qty-stepper">
            <button type="button" onclick="updateCartItemQuantity('${item.lineId}', ${item.quantity - 1})" aria-label="Decrease">−</button>
            <span>${item.quantity}</span>
            <button type="button" onclick="updateCartItemQuantity('${item.lineId}', ${item.quantity + 1})" aria-label="Increase">+</button>
          </div>
        </div>
      </div>
    `;
  }).join('');

  const quickWaUrl = buildWhatsAppLink(formatWhatsAppOrderMessage(cart));

  footer.innerHTML = `
    <div class="drawer-summary-row">
      <span>Subtotal</span>
      <span>₹${total}</span>
    </div>
    <div class="drawer-summary-row">
      <span>Delivery</span>
      <span>Confirmed on WhatsApp</span>
    </div>
    <div class="drawer-summary-total">
      <span>Grand Total</span>
      <span>₹${grandTotal}</span>
    </div>
    <div style="display:flex; flex-direction:column; gap:10px;">
      <a href="/basket" class="btn btn-primary btn-block">Proceed to Checkout</a>
      <a href="${quickWaUrl}" target="_blank" rel="noopener" class="btn btn-whatsapp btn-block">Quick Order on WhatsApp</a>
    </div>
  `;
}

async function onDrawerVariantChange(oldLineId, productId, newWeight) {
  const product = await getProductById(productId);
  if (!product) return;
  const newVariant = product.variants.find(v => v.weight === newWeight);
  if (newVariant) {
    updateCartItemVariant(oldLineId, product, newVariant);
  }
}

async function openSearchModal() {
  closeCartDrawer();
  document.getElementById('drawer-backdrop').classList.add('open');
  document.getElementById('search-modal').classList.add('open');
  const input = document.getElementById('global-search-input');
  input.focus();
  await handleGlobalSearch();
}

function closeSearchModal() {
  document.getElementById('drawer-backdrop')?.classList.remove('open');
  document.getElementById('search-modal')?.classList.remove('open');
}

async function handleGlobalSearch() {
  const query = (document.getElementById('global-search-input')?.value || '').trim().toLowerCase();
  const container = document.getElementById('global-search-results');
  if (!container) return;

  const products = await getAllProducts();
  const matches = products.filter(p =>
    !query ||
    p.name.toLowerCase().includes(query) ||
    p.shortDescription.toLowerCase().includes(query) ||
    p.category.toLowerCase().includes(query)
  );

  if (matches.length === 0) {
    container.innerHTML = `<p style="color:var(--text-muted); padding:12px 0;">No products found matching "${query}".</p>`;
    return;
  }

  container.innerHTML = matches.map(p => {
    const price = getDisplayPrice(p);
    return `
      <a href="/product?id=${p.id}" class="search-result-card">
        <img src="${p.image}" alt="${p.name}" />
        <div>
          <strong style="display:block; font-size:0.9rem; color:var(--text-dark);">${p.name}</strong>
          <span style="font-size:0.82rem; color:var(--bg-burgundy); font-weight:700;">From ${price != null ? '₹' + price : 'On Request'}</span>
        </div>
      </a>
    `;
  }).join('');
}

function renderFooter() {
  const footer = document.getElementById('site-footer');
  if (!footer) return;

  footer.innerHTML = `
    <footer class="site-footer">
      <div class="container">
        <div class="footer-inner">
          <div class="footer-brand">
            <div class="footer-logo-wrap">
              <img src="images/logo/uday-logo.jpg?v=2" alt="${BUSINESS.name} logo" class="footer-logo" />
              <div>
                <h3>${BUSINESS.name}</h3>
                <span style="font-size:0.75rem; color:var(--accent-gold);">${BUSINESS.tagline}</span>
              </div>
            </div>
            <p>Handcrafted Kolhapuri chutneys and traditional spice blends made for authentic everyday Indian cooking.</p>
          </div>

          <div class="footer-col">
            <h4>Shop</h4>
            <a href="/shop">All Products</a>
            <a href="/shop?category=chutney-masalas">Chutney Masalas</a>
            <a href="/shop?category=everyday-masalas">Everyday Masalas</a>
            <a href="/shop?category=chilli-powder">Chilli Powder</a>
          </div>

          <div class="footer-col">
            <h4>Brand</h4>
            <a href="/home">Home</a>
            <a href="/our-story">Our Story</a>
            <a href="/contact">Contact Us</a>
            <a href="/basket">Basket &amp; Checkout</a>
          </div>

          <div class="footer-col">
            <h4>Reach Us</h4>
            <a href="tel:${BUSINESS.phone}">${BUSINESS.phone}</a>
            <a href="${buildWhatsAppLink('Hello! I would like to inquire about ' + BUSINESS.name + ' products.')}" target="_blank" rel="noopener">Order on WhatsApp</a>
            <p>${BUSINESS.address}</p>
            <p>${BUSINESS.hours}</p>
          </div>
        </div>

        <div class="footer-bottom">
          <span>&copy; 2027 ${BUSINESS.name}. All Rights Reserved.</span>
          <span>created by @paradkarvarad</span>
        </div>
      </div>
      <div class="announcement-bar announcement-bar-bottom">${BUSINESS.announcement}</div>
    </footer>
  `;
}

function animatedRemoveFromDrawer(btn, lineId) {
  const row = btn.closest('.drawer-item');
  if (row) {
    row.classList.add('removing-item');
    setTimeout(() => removeCartItem(lineId), 260);
  } else {
    removeCartItem(lineId);
  }
}

function renderCartFloat() {
  if (document.getElementById('cart-float-btn')) return;
  const count = getCartCount();
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.id = 'cart-float-btn';
  btn.className = 'cart-float';
  btn.setAttribute('aria-label', 'Open Basket');
  btn.innerHTML = `
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path>
      <line x1="3" y1="6" x2="21" y2="6"></line>
      <path d="M16 10a4 4 0 0 1-8 0"></path>
    </svg>
    <span class="cart-float-badge" id="float-cart-badge">${count}</span>
  `;
  btn.addEventListener('click', openCartDrawer);
  document.body.appendChild(btn);
}

function renderWhatsAppFloat() {
  const el = document.createElement('a');
  el.href = buildWhatsAppLink(`Hello ${BUSINESS.name}! I would like to know more about your products.`);
  el.target = '_blank';
  el.rel = 'noopener';
  el.className = 'whatsapp-float';
  el.setAttribute('aria-label', 'Chat on WhatsApp');
  el.innerHTML = `
    <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor">
      <path d="M17.6 6.32A7.85 7.85 0 0 0 12.05 4a7.94 7.94 0 0 0-6.87 11.87L4 20l4.24-1.11a7.9 7.9 0 0 0 3.8 1H12a7.94 7.94 0 0 0 5.6-13.57zm-5.55 12.2a6.6 6.6 0 0 1-3.36-.92l-.24-.14-2.5.66.67-2.44-.16-.25a6.62 6.62 0 1 1 5.59 3.09zm3.63-4.96c-.2-.1-1.17-.58-1.35-.64s-.32-.1-.45.1-.5.64-.62.77-.23.15-.43.05a5.4 5.4 0 0 1-2.7-2.36c-.2-.35.2-.32.58-1.08a.36.36 0 0 0 0-.35c0-.1-.45-1.08-.62-1.48s-.33-.33-.45-.34h-.39a.74.74 0 0 0-.54.25 2.27 2.27 0 0 0-.7 1.68 3.94 3.94 0 0 0 .82 2.1 9 9 0 0 0 3.46 3.06c.48.2.86.33 1.15.42a2.76 2.76 0 0 0 1.27.08 2.09 2.09 0 0 0 1.37-.96 1.7 1.7 0 0 0 .12-.96c-.05-.1-.18-.15-.38-.25z"/>
    </svg>
  `;
  document.body.appendChild(el);
}

function renderLightbox() {
  if (document.getElementById('lightbox-modal')) return;
  document.body.insertAdjacentHTML('beforeend', `
    <div class="lightbox-modal" id="lightbox-modal" role="dialog" aria-label="Advertisement Preview">
      <div class="lightbox-content">
        <button type="button" class="lightbox-close" id="lightbox-close" aria-label="Close preview">&times;</button>
        <img id="lightbox-img" src="" alt="Uday Masale Advertisement" />
      </div>
    </div>
  `);
  const modal = document.getElementById('lightbox-modal');
  document.getElementById('lightbox-close').addEventListener('click', () => modal.classList.remove('open'));
  modal.addEventListener('click', (e) => {
    if (e.target === modal) modal.classList.remove('open');
  });
}

function openBannerLightbox(src, altText = 'Uday Masale Banner') {
  renderLightbox();
  const img = document.getElementById('lightbox-img');
  img.src = src;
  img.alt = altText;
  document.getElementById('lightbox-modal').classList.add('open');
}

document.addEventListener('DOMContentLoaded', () => {
  renderHeader();
  renderCartDrawerAndSearch();
  renderFooter();
  renderCartFloat();
  renderWhatsAppFloat();
  renderLightbox();
});
