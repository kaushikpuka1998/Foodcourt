const API_BASE = '/api';
const state = {
  menu: [],
  filtered: [],
  cart: JSON.parse(localStorage.getItem('foodhub-cart') || '[]'),
  token: localStorage.getItem('foodhub-token') || '',
  user: JSON.parse(localStorage.getItem('foodhub-user') || 'null'),
  category: 'all',
  query: '',
  theme: localStorage.getItem('foodhub-theme') || 'light',
  orders: [],
  pricing: { taxRate: 0.08, deliveryFee: 3.99 },
  reviewTarget: null,
  lastOrderId: ''
};

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];
const focusableSelector = 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';
const modalStack = [];

function money(value) {
  return `$${Number(value || 0).toFixed(2)}`;
}

function saveCart() {
  localStorage.setItem('foodhub-cart', JSON.stringify(state.cart));
}

function saveSession() {
  localStorage.setItem('foodhub-token', state.token);
  localStorage.setItem('foodhub-user', JSON.stringify(state.user));
}

function setTheme(theme) {
  state.theme = theme;
  document.body.classList.toggle('dark', theme === 'dark');
  localStorage.setItem('foodhub-theme', theme);
}

function showToast(message) {
  let toast = $('.toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.className = 'toast';
    toast.setAttribute('aria-live', 'polite');
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add('active');
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove('active'), 2500);
}

function api(path, options = {}) {
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
  if (state.token) headers.Authorization = `Bearer ${state.token}`;
  return fetch(`${API_BASE}${path}`, { ...options, headers }).then(async (response) => {
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || 'Request failed');
    return data;
  });
}

function filterMenu() {
  const query = state.query.trim().toLowerCase();
  state.filtered = state.menu.filter((item) => {
    const categoryMatch = state.category === 'all' || item.category === state.category;
    const queryMatch = !query || `${item.name} ${item.description}`.toLowerCase().includes(query);
    return categoryMatch && queryMatch;
  });
}

function renderMenu() {
  filterMenu();
  const grid = $('#menu-grid');
  if (!state.filtered.length) {
    grid.innerHTML = '<div class="menu-card" style="grid-column: 1 / -1; padding: 32px; text-align: center;"><h3>No dishes found</h3><p>Try another search or category.</p></div>';
    return;
  }

  grid.innerHTML = state.filtered.map((item) => `
    <article class="menu-card">
      <div class="menu-card-media">
        <img src="${item.image}" alt="${item.name}" loading="lazy" />
        ${item.featured ? '<span class="menu-card-tag">Chef pick</span>' : ''}
      </div>
      <div class="menu-card-body">
        <div class="menu-card-top">
          <div>
            <h3 class="menu-card-title">${item.name}</h3>
            <div class="menu-card-meta">
              <span>★ ${item.rating || 4.5}</span>
              <span>${item.preparationTime || 15} min</span>
              ${item.calories ? `<span>${item.calories} cal</span>` : ''}
            </div>
          </div>
          <span class="menu-card-price">${money(item.price)}</span>
        </div>
        <p class="menu-card-desc">${item.description}</p>
        <div class="menu-card-actions">
          <button class="quantity-btn" type="button" onclick="quickAdd('${item._id}')">+1</button>
          <button class="add-btn" type="button" onclick="addToCart('${item._id}')">Add to cart</button>
        </div>
      </div>
    </article>
  `).join('');
}

function addToCart(id, quantity = 1) {
  const item = state.menu.find((entry) => entry._id === id);
  if (!item) return;
  const existing = state.cart.find((entry) => entry.menuItem === id);
  if (existing) existing.quantity += quantity;
  else state.cart.push({ menuItem: id, name: item.name, price: item.price, image: item.image, quantity });
  saveCart();
  renderCart();
  showToast(`${item.name} added to cart`);
}

function quickAdd(id) {
  addToCart(id, 1);
}
window.quickAdd = quickAdd;
window.addToCart = addToCart;

function updateQuantity(id, delta) {
  const item = state.cart.find((entry) => entry.menuItem === id);
  if (!item) return;
  item.quantity += delta;
  if (item.quantity <= 0) state.cart = state.cart.filter((entry) => entry.menuItem !== id);
  saveCart();
  renderCart();
}
window.updateQuantity = updateQuantity;

function subtotal() {
  return state.cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
}

function getTotals() {
  const sub = subtotal();
  const tax = Number((sub * state.pricing.taxRate).toFixed(2));
  const deliveryFee = Number(state.pricing.deliveryFee || 0);
  const total = Number((sub + tax + deliveryFee).toFixed(2));
  return { sub, tax, deliveryFee, total };
}

function renderCart() {
  const items = $('#cart-items');
  const empty = $('#cart-empty');
  const footer = $('#cart-footer');
  const count = state.cart.reduce((sum, item) => sum + item.quantity, 0);
  $('#cart-count').textContent = count;

  if (!state.cart.length) {
    items.innerHTML = '';
    empty.classList.remove('hidden');
    footer.classList.add('hidden');
  } else {
    empty.classList.add('hidden');
    footer.classList.remove('hidden');
    items.innerHTML = state.cart.map((item) => `
      <div class="cart-item">
        <div class="cart-item-thumb"><img src="${item.image}" alt="${item.name}" /></div>
        <div class="cart-item-main">
          <div class="cart-item-head">
            <h4 class="cart-item-title">${item.name}</h4>
            <strong>${money(item.price * item.quantity)}</strong>
          </div>
          <div class="cart-item-qty">
            <button class="qty-chip" type="button" onclick="updateQuantity('${item.menuItem}', -1)">−</button>
            <span>${item.quantity}</span>
            <button class="qty-chip" type="button" onclick="updateQuantity('${item.menuItem}', 1)">+</button>
            <button class="remove-btn" type="button" onclick="removeItem('${item.menuItem}')">×</button>
          </div>
        </div>
      </div>
    `).join('');
  }

  const { sub, tax, deliveryFee, total } = getTotals();
  $('#cart-subtotal').textContent = money(sub);
  $('#cart-tax').textContent = money(tax);
  $('#cart-delivery-fee').textContent = money(deliveryFee);
  $('#cart-total').textContent = money(total);
  $('#checkout-subtotal').textContent = money(sub);
  $('#checkout-tax').textContent = money(tax);
  $('#checkout-delivery-fee').textContent = money(deliveryFee);
  $('#checkout-total').textContent = money(total);
  $('#checkout-tax-label').textContent = `Tax (${Math.round(state.pricing.taxRate * 100)}%)`;
  $('#cart-history-btn').classList.toggle('hidden', !state.user);
}

function removeItem(id) {
  state.cart = state.cart.filter((entry) => entry.menuItem !== id);
  saveCart();
  renderCart();
}
window.removeItem = removeItem;

function toggleOverlay(id, show) {
  const element = $(id);
  if (!element) return;
  element.classList.toggle('active', show);
}

function getFocusable(container) {
  return [...container.querySelectorAll(focusableSelector)].filter((element) => !element.disabled && element.offsetParent !== null);
}

function openCart() {
  toggleOverlay('#cart-overlay', true);
  $('#cart-sidebar').classList.add('active');
  document.body.classList.add('modal-open');
}

function closeCart() {
  toggleOverlay('#cart-overlay', false);
  $('#cart-sidebar').classList.remove('active');
  if (!modalStack.length) document.body.classList.remove('modal-open');
}

function openModal(id, trigger) {
  const overlay = $(id);
  if (!overlay) return;
  toggleOverlay(id, true);
  document.body.classList.add('modal-open');
  modalStack.push({ id, trigger: trigger || document.activeElement });
  const focusable = getFocusable(overlay);
  if (focusable[0]) focusable[0].focus();
}

function closeModal(id) {
  const overlay = $(id);
  if (!overlay) return;
  toggleOverlay(id, false);
  const index = [...modalStack].reverse().findIndex((entry) => entry.id === id);
  if (index !== -1) {
    const actualIndex = modalStack.length - 1 - index;
    const [{ trigger }] = modalStack.splice(actualIndex, 1);
    if (trigger?.focus) trigger.focus();
  }
  if (!modalStack.length && !$('#cart-sidebar').classList.contains('active')) {
    document.body.classList.remove('modal-open');
  }
}

function clearFieldError(input) {
  const group = input?.closest('.form-group');
  if (!group) return;
  group.classList.remove('invalid');
  const error = group.querySelector('.form-error');
  if (error) error.textContent = '';
}

function setFieldError(input, message) {
  const group = input.closest('.form-group');
  if (!group) return;
  group.classList.add('invalid');
  let error = group.querySelector('.form-error');
  if (!error) {
    error = document.createElement('div');
    error.className = 'form-error';
    error.setAttribute('aria-live', 'polite');
    group.appendChild(error);
  }
  error.textContent = message;
}

function validateRequired(input, message) {
  clearFieldError(input);
  if (!input.value.trim()) {
    setFieldError(input, message);
    return false;
  }
  return true;
}

function validateEmail(input) {
  clearFieldError(input);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value.trim())) {
    setFieldError(input, 'Enter a valid email address');
    return false;
  }
  return true;
}

function validateMinLength(input, min, message) {
  clearFieldError(input);
  if (input.value.trim().length < min) {
    setFieldError(input, message);
    return false;
  }
  return true;
}

function setButtonLoading(button, loading, loadingText) {
  if (!button) return;
  if (!button.dataset.defaultLabel) button.dataset.defaultLabel = button.innerHTML;
  button.disabled = loading;
  button.setAttribute('aria-busy', loading ? 'true' : 'false');
  button.classList.toggle('btn-loading', loading);
  button.innerHTML = loading ? loadingText : button.dataset.defaultLabel;
}

function setSession(data) {
  state.token = data.token;
  state.user = data.user;
  saveSession();
  syncSessionUI();
}

function clearSession() {
  state.token = '';
  state.user = null;
  state.orders = [];
  saveSession();
  localStorage.removeItem('foodhub-token');
  localStorage.removeItem('foodhub-user');
  syncSessionUI();
}

function syncSessionUI() {
  const signedIn = Boolean(state.user);
  $('#auth-btn span').textContent = signedIn ? state.user.name.split(' ')[0] : 'Sign In';
  $('#logout-btn').classList.toggle('hidden', !signedIn);
  $('#orders-btn').classList.toggle('hidden', !signedIn);
  $('#cart-history-btn').classList.toggle('hidden', !signedIn);
}

function orderStatusLabel(status) {
  return status.replaceAll('_', ' ');
}

function renderOrders() {
  const list = $('#orders-list');
  const empty = $('#orders-empty');

  if (!state.orders.length) {
    list.innerHTML = '';
    empty.classList.remove('hidden');
    return;
  }

  empty.classList.add('hidden');
  list.innerHTML = state.orders.map((order) => `
    <article class="order-card">
      <div class="order-card-head">
        <div>
          <h3>Order #${order._id.slice(-6).toUpperCase()}</h3>
          <div class="order-card-meta">
            <span>${new Date(order.createdAt).toLocaleString()}</span>
            <span>${order.items.length} item${order.items.length > 1 ? 's' : ''}</span>
            <span>Total ${money(order.total)}</span>
          </div>
        </div>
        <span class="order-status-badge">${orderStatusLabel(order.status)}</span>
      </div>
      <div class="order-items">
        ${order.items.map((item) => `
          <div class="order-item">
            <div class="order-item-row">
              <h4>${item.name}</h4>
              <strong>${money(item.price * item.quantity)}</strong>
            </div>
            <div class="order-item-foot">
              <span>${item.quantity} × ${money(item.price)}</span>
              ${item.canReview ? `<button class="btn btn-outline" type="button" onclick="openReview('${order._id}', '${item.menuItem._id || item.menuItem}', '${item.name.replace(/'/g, "&#39;")}')">Leave review</button>` : '<span class="reviewed-chip">Review complete</span>'}
            </div>
          </div>
        `).join('')}
      </div>
      <div class="order-card-actions">
        <span>Deliver to ${order.deliveryAddress.street}, ${order.deliveryAddress.city}</span>
        ${order.canCancel ? `<button class="btn btn-outline" type="button" onclick="cancelOrder('${order._id}')">Cancel order</button>` : ''}
      </div>
    </article>
  `).join('');
}

async function loadPricing() {
  try {
    state.pricing = await api('/menu/config/pricing');
  } catch (error) {
    showToast('Using default pricing');
  } finally {
    renderCart();
  }
}

async function loadMenu() {
  $('#menu-loader').classList.add('active');
  try {
    state.menu = await api('/menu');
    renderMenu();
  } catch (error) {
    $('#menu-grid').innerHTML = `<div class="menu-card" style="grid-column: 1 / -1; padding: 32px; text-align: center;"><h3>Could not load menu</h3><p>${error.message}</p></div>`;
  } finally {
    $('#menu-loader').classList.remove('active');
  }
}

async function loadOrders(showLoader = false) {
  if (!state.user) return;
  if (showLoader) $('#orders-loader').classList.add('active');
  try {
    state.orders = await api('/orders');
    renderOrders();
  } catch (error) {
    $('#orders-list').innerHTML = `<div class="empty-panel"><h3>Could not load orders</h3><p>${error.message}</p></div>`;
  } finally {
    $('#orders-loader').classList.remove('active');
  }
}

function openOrdersModal(trigger) {
  if (!state.user) {
    openModal('#auth-modal', trigger);
    showToast('Sign in to view your orders');
    return;
  }
  openModal('#orders-modal', trigger);
  loadOrders(true);
}

async function register(event) {
  event.preventDefault();
  const name = $('#register-name');
  const email = $('#register-email');
  const phone = $('#register-phone');
  const password = $('#register-password');

  const valid = [
    validateMinLength(name, 2, 'Name must be at least 2 characters'),
    validateEmail(email),
    !phone.value.trim() || validateMinLength(phone, 7, 'Enter a valid phone number'),
    validateMinLength(password, 6, 'Password must be at least 6 characters')
  ].every(Boolean);

  if (!valid) return;

  const payload = {
    name: name.value.trim(),
    email: email.value.trim(),
    phone: phone.value.trim(),
    password: password.value
  };

  const button = $('#register-submit-btn');
  setButtonLoading(button, true, 'Creating account');
  try {
    const data = await api('/auth/register', { method: 'POST', body: JSON.stringify(payload) });
    setSession(data);
    closeModal('#auth-modal');
    showToast('Account created');
  } catch (error) {
    showToast(error.message);
  } finally {
    setButtonLoading(button, false);
  }
}

async function login(event) {
  event.preventDefault();
  const email = $('#login-email');
  const password = $('#login-password');
  const valid = [validateEmail(email), validateRequired(password, 'Password is required')].every(Boolean);
  if (!valid) return;

  const button = $('#login-submit-btn');
  setButtonLoading(button, true, 'Signing in');
  try {
    const data = await api('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: email.value.trim(), password: password.value })
    });
    setSession(data);
    closeModal('#auth-modal');
    showToast('Signed in');
  } catch (error) {
    showToast(error.message);
  } finally {
    setButtonLoading(button, false);
  }
}

function logout() {
  clearSession();
  closeModal('#orders-modal');
  showToast('Signed out');
}

async function checkout(event) {
  event.preventDefault();
  if (!state.token) {
    closeModal('#checkout-modal');
    openModal('#auth-modal', $('#auth-btn'));
    showToast('Sign in to place your order');
    return;
  }
  if (!state.cart.length) return;

  const street = $('#checkout-street');
  const city = $('#checkout-city');
  const zip = $('#checkout-zip');
  const phone = $('#checkout-phone');
  const notes = $('#checkout-notes');

  const valid = [
    validateMinLength(street, 4, 'Street address is required'),
    validateMinLength(city, 2, 'City is required'),
    validateMinLength(zip, 3, 'ZIP code is required'),
    validateMinLength(phone, 7, 'Phone number is required')
  ].every(Boolean);

  if (!valid) return;
  if (notes.value.trim().length > 300) {
    setFieldError(notes, 'Notes must be 300 characters or fewer');
    return;
  }

  const payload = {
    items: state.cart.map((item) => ({ menuItem: item.menuItem, quantity: item.quantity })),
    deliveryAddress: {
      street: street.value.trim(),
      city: city.value.trim(),
      zipCode: zip.value.trim(),
      phone: phone.value.trim()
    },
    paymentMethod: document.querySelector('input[name="payment"]:checked').value,
    notes: notes.value.trim()
  };

  const button = $('#checkout-submit-btn');
  setButtonLoading(button, true, 'Placing order');
  try {
    const order = await api('/orders', { method: 'POST', body: JSON.stringify(payload) });
    state.lastOrderId = order._id;
    state.cart = [];
    saveCart();
    renderCart();
    closeCart();
    closeModal('#checkout-modal');
    $('#order-number').textContent = order._id.slice(-6).toUpperCase();
    $('#success-view-orders').classList.toggle('hidden', !state.user);
    openModal('#success-modal', $('#checkout-btn'));
    showToast('Order placed');
    $('#checkout-form').reset();
    await loadOrders();
  } catch (error) {
    showToast(error.message);
  } finally {
    setButtonLoading(button, false);
  }
}

async function cancelOrder(orderId) {
  try {
    await api(`/orders/${orderId}/cancel`, { method: 'POST' });
    showToast('Order cancelled');
    await loadOrders();
  } catch (error) {
    showToast(error.message);
  }
}
window.cancelOrder = cancelOrder;

function openReview(orderId, menuItemId, itemName) {
  state.reviewTarget = { orderId, menuItemId };
  $('#review-comment').value = '';
  $('#review-rating').value = '';
  $('#review-modal .modal-title').textContent = `Rate ${itemName}`;
  openModal('#review-modal', document.activeElement);
}
window.openReview = openReview;

async function submitReview(event) {
  event.preventDefault();
  if (!state.reviewTarget) return;

  const rating = $('#review-rating');
  const comment = $('#review-comment');
  const valid = validateRequired(rating, 'Choose a rating');
  if (!valid) return;
  clearFieldError(comment);

  const button = $('#review-submit-btn');
  setButtonLoading(button, true, 'Submitting review');
  try {
    await api(`/reviews/orders/${state.reviewTarget.orderId}/items/${state.reviewTarget.menuItemId}`, {
      method: 'POST',
      body: JSON.stringify({ rating: Number(rating.value), comment: comment.value.trim() })
    });
    closeModal('#review-modal');
    showToast('Review submitted');
    await loadOrders();
  } catch (error) {
    showToast(error.message);
  } finally {
    setButtonLoading(button, false);
  }
}

function initTabs() {
  $$('.modal-tab, .auth-switch a').forEach((button) => {
    button.addEventListener('click', (event) => {
      event.preventDefault();
      const tab = button.dataset.tab;
      $$('.modal-tab').forEach((entry) => entry.classList.toggle('active', entry.dataset.tab === tab));
      $$('.auth-form').forEach((entry) => entry.classList.toggle('active', entry.id === `${tab}-form`));
    });
  });
}

function initFieldValidation() {
  $$('input, textarea, select').forEach((input) => {
    input.addEventListener('input', () => clearFieldError(input));
    input.addEventListener('blur', () => {
      if (input.hasAttribute('required')) validateRequired(input, 'This field is required');
    });
  });
}

function handleDocumentKeydown(event) {
  if (event.key === 'Escape') {
    const current = modalStack[modalStack.length - 1];
    if (current) closeModal(current.id);
    else if ($('#cart-sidebar').classList.contains('active')) closeCart();
  }

  const current = modalStack[modalStack.length - 1];
  if (event.key === 'Tab' && current) {
    const overlay = $(current.id);
    const focusable = getFocusable(overlay);
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }
}

function initEvents() {
  $('#theme-toggle').addEventListener('click', () => setTheme(state.theme === 'dark' ? 'light' : 'dark'));
  $('#cart-btn').addEventListener('click', openCart);
  $('#cart-close').addEventListener('click', closeCart);
  $('#cart-overlay').addEventListener('click', closeCart);
  $('#browse-menu-btn').addEventListener('click', closeCart);
  $('#orders-btn').addEventListener('click', (event) => openOrdersModal(event.currentTarget));
  $('#cart-history-btn').addEventListener('click', (event) => openOrdersModal(event.currentTarget));
  $('#success-view-orders').addEventListener('click', (event) => {
    closeModal('#success-modal');
    openOrdersModal(event.currentTarget);
  });
  $('#auth-btn').addEventListener('click', (event) => {
    if (state.user) openOrdersModal(event.currentTarget);
    else openModal('#auth-modal', event.currentTarget);
  });
  $('#logout-btn').addEventListener('click', logout);

  ['#auth-modal', '#checkout-modal', '#success-modal', '#orders-modal', '#review-modal'].forEach((id) => {
    $(id).addEventListener('click', (event) => {
      if (event.target === event.currentTarget) closeModal(id);
    });
  });

  $('#auth-modal-close').addEventListener('click', () => closeModal('#auth-modal'));
  $('#checkout-modal-close').addEventListener('click', () => closeModal('#checkout-modal'));
  $('#success-close').addEventListener('click', () => closeModal('#success-modal'));
  $('#orders-modal-close').addEventListener('click', () => closeModal('#orders-modal'));
  $('#review-modal-close').addEventListener('click', () => closeModal('#review-modal'));
  $('#checkout-btn').addEventListener('click', () => {
    if (!state.cart.length) return;
    openModal('#checkout-modal', $('#checkout-btn'));
  });

  $('#search-input').addEventListener('input', (event) => {
    state.query = event.target.value;
    renderMenu();
  });

  $$('#category-filters .category-btn').forEach((button) => {
    button.addEventListener('click', () => {
      $$('#category-filters .category-btn').forEach((entry) => entry.classList.remove('active'));
      button.classList.add('active');
      state.category = button.dataset.category;
      renderMenu();
    });
  });

  $('#login-form').addEventListener('submit', login);
  $('#register-form').addEventListener('submit', register);
  $('#checkout-form').addEventListener('submit', checkout);
  $('#review-form').addEventListener('submit', submitReview);
  document.addEventListener('keydown', handleDocumentKeydown);
}

async function boot() {
  setTheme(state.theme);
  syncSessionUI();
  initTabs();
  initFieldValidation();
  initEvents();
  renderCart();
  await Promise.all([loadPricing(), loadMenu()]);
  if (state.user) loadOrders();
  setTimeout(() => $('#loader').classList.add('hidden'), 700);
}

document.addEventListener('DOMContentLoaded', boot);
