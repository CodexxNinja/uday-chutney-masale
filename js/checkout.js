// js/checkout.js
// Logic for checkout.html: render cart, change weight/quantity, preview & open WhatsApp order.

let CHECKOUT_PRODUCTS = [];

async function initCheckoutPage() {
  CHECKOUT_PRODUCTS = await getAllProducts();
  renderCartItems();

  document.getElementById('checkout-form').addEventListener('submit', handleOrderSubmit);
  document.getElementById('checkout-form').addEventListener('input', updateWhatsAppPreview);
  window.addEventListener('uday:cart-updated', renderCartItems);
}

function renderCartItems() {
  const cart = getCart();
  const listEl = document.getElementById('cart-items-list');
  const layoutEl = document.getElementById('checkout-layout');
  const emptyEl = document.getElementById('checkout-empty-state');

  if (cart.length === 0) {
    layoutEl.style.display = 'none';
    emptyEl.style.display = 'block';
    return;
  }

  layoutEl.style.display = 'grid';
  emptyEl.style.display = 'none';

  listEl.innerHTML = cart.map(item => {
    const product = CHECKOUT_PRODUCTS.find(p => p.id === item.productId);
    const variants = product ? product.variants : [{ weight: item.weight, price: item.price, priceConfirmed: item.price != null }];
    const lineTotal = item.price != null ? `₹${item.price * item.quantity}` : 'Price to confirm';

    return `
      <div class="cart-item" data-line-id="${item.lineId}">
        <img src="${item.image}" alt="${item.name}" class="cart-item-image" />
        <div class="cart-item-info">
          <a href="/product?id=${item.productId}" class="cart-item-name">${item.name}</a>
          <select class="drawer-item-variant-select checkout-variant-select" data-product-id="${item.productId}">
            ${variants.map(v => `
              <option value="${v.weight}" ${v.weight === item.weight ? 'selected' : ''}>
                ${v.weight} (${v.priceConfirmed && v.price != null ? '₹' + v.price : 'TBD'})
              </option>
            `).join('')}
          </select>
          <span class="cart-item-price">${item.price != null ? `₹${item.price} each` : 'Price to confirm'} &bull; Line: <strong>${lineTotal}</strong></span>
        </div>
        <div class="qty-stepper cart-item-qty">
          <button type="button" class="cart-qty-decrease" aria-label="Decrease quantity">−</button>
          <span>${item.quantity}</span>
          <button type="button" class="cart-qty-increase" aria-label="Increase quantity">+</button>
        </div>
        <button type="button" class="cart-item-remove" aria-label="Remove item">✕</button>
      </div>
    `;
  }).join('');

  attachCartItemEvents();
  renderSubtotal();
  updateWhatsAppPreview();
}

function attachCartItemEvents() {
  document.querySelectorAll('.cart-item').forEach(itemEl => {
    const lineId = itemEl.dataset.lineId;
    const cart = getCart();
    const item = cart.find(i => i.lineId === lineId);
    if (!item) return;

    itemEl.querySelector('.cart-qty-decrease').addEventListener('click', () => {
      updateCartItemQuantity(lineId, item.quantity - 1);
    });
    itemEl.querySelector('.cart-qty-increase').addEventListener('click', () => {
      updateCartItemQuantity(lineId, item.quantity + 1);
    });
    itemEl.querySelector('.cart-item-remove').addEventListener('click', () => {
      itemEl.classList.add('removing-item');
      setTimeout(() => removeCartItem(lineId), 260);
    });
    itemEl.querySelector('.checkout-variant-select').addEventListener('change', (e) => {
      const product = CHECKOUT_PRODUCTS.find(p => p.id === item.productId);
      if (!product) return;
      const newVariant = product.variants.find(v => v.weight === e.target.value);
      if (newVariant) {
        updateCartItemVariant(lineId, product, newVariant);
      }
    });
  });
}

function renderSubtotal() {
  const { total, grandTotal, hasUnpricedItems } = getCartSubtotal();
  document.getElementById('cart-subtotal-amount').textContent = `₹${total}`;
  document.getElementById('cart-grandtotal-amount').textContent = `₹${grandTotal}`;
  document.getElementById('cart-unpriced-note').style.display = hasUnpricedItems ? 'block' : 'none';
}

function getCustomerFormValues() {
  return {
    name: document.getElementById('cf-name')?.value.trim() || '',
    phone: document.getElementById('cf-phone')?.value.trim() || '',
    address: document.getElementById('cf-address')?.value.trim() || '',
    area: document.getElementById('cf-area')?.value.trim() || '',
    city: document.getElementById('cf-city')?.value.trim() || '',
    pin: document.getElementById('cf-pin')?.value.trim() || '',
    notes: document.getElementById('cf-notes')?.value.trim() || ''
  };
}

function updateWhatsAppPreview() {
  const preview = document.getElementById('wa-preview-box');
  if (!preview) return;
  const cart = getCart();
  preview.textContent = formatWhatsAppOrderMessage(cart, getCustomerFormValues());
}

function handleOrderSubmit(e) {
  e.preventDefault();
  const cart = getCart();
  if (cart.length === 0) return;

  const message = formatWhatsAppOrderMessage(cart, getCustomerFormValues());
  const link = buildWhatsAppLink(message);
  window.open(link, '_blank', 'noopener');
}

document.addEventListener('DOMContentLoaded', initCheckoutPage);
