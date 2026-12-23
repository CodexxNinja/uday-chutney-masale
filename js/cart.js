// js/cart.js
// Persistent shopping cart using browser localStorage.

const CART_STORAGE_KEY = 'udayCart';

function getCart() {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.error('Cart read error:', e);
    return [];
  }
}

function saveCart(cart) {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  } catch (e) {
    console.error('Cart save error:', e);
  }
  updateCartBadge();
  window.dispatchEvent(new CustomEvent('uday:cart-updated', { detail: { cart } }));
}

function getCartCount() {
  return getCart().reduce((sum, item) => sum + item.quantity, 0);
}

function getCartSubtotal() {
  const cart = getCart();
  const subtotal = cart.reduce((sum, item) => {
    return item.price != null ? sum + item.price * item.quantity : sum;
  }, 0);
  const hasUnpricedItems = cart.some(item => item.price == null);
  return {
    total: subtotal,
    grandTotal: subtotal,
    hasUnpricedItems
  };
}

function addToCart(product, variant, quantity = 1) {
  const cart = getCart();
  const lineId = `${product.id}__${variant.weight}`;
  const existing = cart.find(item => item.lineId === lineId);

  if (existing) {
    existing.quantity += quantity;
  } else {
    cart.push({
      lineId,
      productId: product.id,
      name: product.name,
      image: product.image,
      weight: variant.weight,
      price: variant.priceConfirmed ? variant.price : null,
      quantity
    });
  }
  saveCart(cart);
  triggerCartAnimation('add', quantity);
}

function updateCartItemQuantity(lineId, newQuantity) {
  let cart = getCart();
  const item = cart.find(i => i.lineId === lineId);
  const oldQty = item ? item.quantity : 0;

  if (newQuantity <= 0) {
    cart = cart.filter(i => i.lineId !== lineId);
    saveCart(cart);
    triggerCartAnimation('remove', oldQty || 1);
  } else {
    if (item) item.quantity = newQuantity;
    saveCart(cart);
    if (newQuantity > oldQty) triggerCartAnimation('add', newQuantity - oldQty);
    else if (newQuantity < oldQty) triggerCartAnimation('remove', oldQty - newQuantity);
  }
}

function updateCartItemVariant(oldLineId, product, newVariant) {
  let cart = getCart();
  const oldIndex = cart.findIndex(i => i.lineId === oldLineId);
  if (oldIndex === -1) return;

  const oldItem = cart[oldIndex];
  const newLineId = `${product.id}__${newVariant.weight}`;
  if (oldLineId === newLineId) return;

  const duplicate = cart.find(i => i.lineId === newLineId);
  if (duplicate) {
    duplicate.quantity += oldItem.quantity;
    cart.splice(oldIndex, 1);
  } else {
    cart[oldIndex] = {
      ...oldItem,
      lineId: newLineId,
      weight: newVariant.weight,
      price: newVariant.priceConfirmed ? newVariant.price : null
    };
  }
  saveCart(cart);
}

function removeCartItem(lineId) {
  const prev = getCart().find(item => item.lineId === lineId);
  const cart = getCart().filter(item => item.lineId !== lineId);
  saveCart(cart);
  triggerCartAnimation('remove', prev ? prev.quantity : 1);
}

function clearCart() {
  saveCart([]);
}

function updateCartBadge() {
  const count = getCartCount();
  const badge = document.getElementById('cart-badge');
  if (badge) {
    badge.textContent = `(${count})`;
    badge.classList.add('pulse');
    setTimeout(() => badge.classList.remove('pulse'), 300);
  }
  const floatBadge = document.getElementById('float-cart-badge');
  if (floatBadge) {
    floatBadge.textContent = String(count);
  }
}

function triggerCartAnimation(type, delta = 1) {
  const floatBtn = document.getElementById('cart-float-btn');
  if (!floatBtn) return;

  floatBtn.classList.remove('cart-pop', 'cart-remove-pop');
  void floatBtn.offsetWidth;
  floatBtn.classList.add(type === 'add' ? 'cart-pop' : 'cart-remove-pop');

  const indicator = document.createElement('span');
  indicator.className = `cart-float-delta ${type === 'add' ? 'is-add' : 'is-remove'}`;
  indicator.textContent = type === 'add' ? `+${delta}` : `−${delta}`;
  floatBtn.appendChild(indicator);
  setTimeout(() => indicator.remove(), 800);
}
