// Vintage Cafe - HTML, CSS, JS only

const STORAGE_KEYS = { MENU: 'vintageCafe_menu', SALES: 'vintageCafe_sales', ADMIN: 'vintageCafe_admin' };
const U = 'https://images.unsplash.com/photo-';

let menuItems = [];
let cartItems = [];
let lastBill = null;

function loadFromStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return Array.isArray(fallback) && !Array.isArray(parsed) ? fallback : parsed ?? fallback;
  } catch {
    return fallback;
  }
}

function saveToStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (_) {}
}

function generateId() {
  return 'id-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

function formatCurrency(value) {
  return '₹' + Number(value || 0).toFixed(0);
}

function formatDateTime(dt) {
  return new Date(dt).toLocaleString();
}

function getSeedMenu() {
  return [
    { name: 'Coffee', price: 40, imageUrl: U + '1511920170033-f8396924c348?auto=format&fit=crop&w=400&q=80' },
    { name: 'Chocolate coffee', price: 25, imageUrl: U + '1544785349-2910c43b2e8e?auto=format&fit=crop&w=400&q=80' },
    { name: 'Black coffee', price: 60, imageUrl: 'assets/black-coffee.png' },
    { name: 'Brownie', price: 100, imageUrl: U + '1564355808527-05e9c2e79ae2?auto=format&fit=crop&w=400&q=80' },
    { name: 'Cappuccino', price: 150, imageUrl: U + '1512568400610-62da28bc8a13?auto=format&fit=crop&w=400&q=80' },
    { name: 'Ice cream', price: 50, imageUrl: 'assets/ice-cream.png' },
    { name: 'Cake', price: 50, imageUrl:'assets/cake.png'},
    { name: 'Ice coffee', price: 110, imageUrl: U + '1534778101976-62847782c3b0?auto=format&fit=crop&w=400&q=80' },
  ].map((item) => ({
    id: generateId(),
    name: item.name,
    price: item.price,
    imageUrl: item.imageUrl,
    isActive: true,
  }));
}

function ensureMenuLoaded() {
  const stored = loadFromStorage(STORAGE_KEYS.MENU, []);
  if (!stored || stored.length === 0) {
    menuItems = getSeedMenu();
    saveToStorage(STORAGE_KEYS.MENU, menuItems);
  } else {
    menuItems = stored;
  }
}

function isAdmin() {
  return sessionStorage.getItem(STORAGE_KEYS.ADMIN) === '1';
}

function setAdmin(on) {
  if (on) sessionStorage.setItem(STORAGE_KEYS.ADMIN, '1');
  else sessionStorage.removeItem(STORAGE_KEYS.ADMIN);
  document.querySelectorAll('.admin-only').forEach((el) => {
    el.style.display = on ? '' : 'none';
  });
  const btn = document.getElementById('admin-toggle');
  if (btn) btn.textContent = on ? 'Exit Admin' : 'Admin';
}

function setupNavigation() {
  document.querySelectorAll('.nav-link').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-section');
      if (!target) return;
      document.querySelectorAll('.section').forEach((sec) => {
        sec.classList.toggle('visible', sec.id === target);
      });
      document.querySelectorAll('.nav-link').forEach((b) => b.classList.toggle('active', b === btn));
    });
  });
  document.getElementById('admin-toggle').addEventListener('click', () => {
    setAdmin(!isAdmin());
  });
}

function renderMenu() {
  const container = document.getElementById('menu-list');
  container.innerHTML = '';
  const activeItems = menuItems.filter((m) => m.isActive);
  const placeholder = U + '1495474472287-4d71bcdd2085?auto=format&fit=crop&w=400&q=60';
  activeItems.forEach((item) => {
    const card = document.createElement('article');
    card.className = 'menu-card';
    card.style.cursor = 'pointer';
    const img = document.createElement('img');
    img.src = item.imageUrl || placeholder;
    img.alt = item.name;
    img.onerror = () => { img.src = placeholder; };
    const body = document.createElement('div');
    body.className = 'menu-card-body';
    const title = document.createElement('div');
    title.className = 'menu-card-title';
    title.textContent = item.name;
    const price = document.createElement('div');
    price.className = 'menu-card-price';
    price.textContent = formatCurrency(item.price);
    body.appendChild(title);
    body.appendChild(price);
    card.appendChild(img);
    card.appendChild(body);
    card.addEventListener('click', () => addToCart(item.id));
    container.appendChild(card);
  });
}

function addToCart(itemId) {
  const item = menuItems.find((m) => m.id === itemId && m.isActive);
  if (!item) return;
  const existing = cartItems.find((c) => c.itemId === itemId);
  if (existing) existing.qty += 1;
  else cartItems.push({ itemId, name: item.name, price: item.price, qty: 1 });
  renderCart();
  document.getElementById('cart-message').textContent = '';
}

function updateCartQty(itemId, delta) {
  const item = cartItems.find((c) => c.itemId === itemId);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) cartItems = cartItems.filter((c) => c.itemId !== itemId);
  renderCart();
}

function clearCart() {
  cartItems = [];
  renderCart();
  document.getElementById('cart-message').textContent = 'Cart cleared.';
}

function getCartTotals() {
  const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.qty, 0);
  return { subtotal, total: subtotal };
}

function renderCart() {
  const list = document.getElementById('cart-items');
  list.innerHTML = '';
  if (cartItems.length === 0) {
    list.innerHTML = '<p style="padding:0.5rem;">Cart is empty. Add items from the Menu.</p>';
  } else {
    cartItems.forEach((item) => {
      const row = document.createElement('div');
      row.className = 'cart-item';
      row.innerHTML = `
        <div class="cart-item-main">
          <span class="cart-item-name">${item.name}</span>
          <span class="cart-item-price">${formatCurrency(item.price)} × ${item.qty}</span>
        </div>
        <div class="cart-item-actions">
          <button class="qty-btn" data-action="minus" data-id="${item.itemId}">−</button>
          <span class="qty-value">${item.qty}</span>
          <button class="qty-btn" data-action="plus" data-id="${item.itemId}">+</button>
        </div>
      `;
      list.appendChild(row);
    });
    list.querySelectorAll('.qty-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        const delta = btn.getAttribute('data-action') === 'plus' ? 1 : -1;
        updateCartQty(id, delta);
      });
    });
  }
  const totals = getCartTotals();
  document.getElementById('cart-total').textContent = formatCurrency(totals.total);
}

function payNow() {
  if (cartItems.length === 0) {
    const msg = document.getElementById('cart-message');
    msg.textContent = 'Cart is empty. Add items before paying.';
    msg.className = 'message error';
    return;
  }
  const totals = getCartTotals();
  const now = new Date();
  const sale = {
    id: generateId(),
    date: now.toISOString(),
    items: cartItems.map((c) => ({ name: c.name, price: c.price, qty: c.qty })),
    total: totals.total,
  };
  const sales = loadFromStorage(STORAGE_KEYS.SALES, []);
  sales.push(sale);
  saveToStorage(STORAGE_KEYS.SALES, sales);
  lastBill = sale;
  renderBill(sale);
  populatePrintBill(sale);
  document.getElementById('btn-print-bill').disabled = false;
  document.getElementById('cart-message').textContent = 'Payment recorded. You can print the bill.';
  document.getElementById('cart-message').className = 'message success';
  cartItems = [];
  renderCart();
}

function renderBill(sale) {
  const container = document.getElementById('bill-details');
  container.innerHTML = '';
  const p1 = document.createElement('p');
  p1.textContent = `Bill ID: ${sale.id}`;
  const p2 = document.createElement('p');
  p2.textContent = `Date: ${formatDateTime(sale.date)}`;
  const table = document.createElement('table');
  table.innerHTML = `
    <thead><tr><th>Item</th><th>Qty</th><th>Price</th><th>Amount</th></tr></thead>
    <tbody></tbody>
    <tfoot><tr><td colspan="3" style="text-align:right;font-weight:600;">Total</td><td style="font-weight:600;">${formatCurrency(sale.total)}</td></tr></tfoot>
  `;
  const tbody = table.querySelector('tbody');
  sale.items.forEach((it) => {
    const amount = it.price * it.qty;
    tbody.innerHTML += `<tr><td>${it.name}</td><td>${it.qty}</td><td>${formatCurrency(it.price)}</td><td>${formatCurrency(amount)}</td></tr>`;
  });
  container.appendChild(p1);
  container.appendChild(p2);
  container.appendChild(table);
}

function populatePrintBill(sale) {
  document.getElementById('print-bill-date').textContent = 'Date: ' + formatDateTime(sale.date);
  const tbody = document.getElementById('print-bill-items');
  tbody.innerHTML = '';
  sale.items.forEach((it) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${it.name}</td><td>${it.qty}</td><td>${formatCurrency(it.price)}</td><td>${formatCurrency(it.price * it.qty)}</td>`;
    tbody.appendChild(tr);
  });
  document.getElementById('print-bill-total').textContent = 'Total Amount: ' + formatCurrency(sale.total);
}

function printBill() {
  if (!lastBill) return;
  window.print();
}

function renderManageTable() {
  const tbody = document.querySelector('#manage-table tbody');
  tbody.innerHTML = '';
  menuItems.forEach((item) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${item.name}</td>
      <td>${formatCurrency(item.price)}</td>
      <td>${item.isActive ? 'Yes' : 'No'}</td>
      <td><button class="btn tertiary btn-edit" data-id="${item.id}">Edit</button></td>
    `;
    tbody.appendChild(tr);
  });
  tbody.querySelectorAll('.btn-edit').forEach((btn) => {
    btn.addEventListener('click', () => loadMenuItemIntoForm(btn.getAttribute('data-id')));
  });
}

function loadMenuItemIntoForm(id) {
  const item = menuItems.find((m) => m.id === id);
  if (!item) return;
  document.getElementById('menu-id').value = item.id;
  document.getElementById('menu-name').value = item.name;
  document.getElementById('menu-price').value = item.price;
  document.getElementById('menu-image').value = item.imageUrl || '';
  document.getElementById('menu-active').checked = !!item.isActive;
  document.getElementById('btn-add-update').textContent = 'Update Item';
  document.getElementById('btn-delete-item').disabled = false;
  setMenuFormMessage('');
}

function clearMenuForm() {
  document.getElementById('menu-id').value = '';
  document.getElementById('menu-name').value = '';
  document.getElementById('menu-price').value = '';
  document.getElementById('menu-image').value = '';
  document.getElementById('menu-active').checked = true;
  document.getElementById('btn-add-update').textContent = 'Add Item';
  document.getElementById('btn-delete-item').disabled = true;
  setMenuFormMessage('');
}

function setMenuFormMessage(text, type) {
  const msg = document.getElementById('menu-form-message');
  msg.textContent = text || '';
  msg.className = 'message' + (type ? ' ' + type : '');
}

function handleMenuFormSubmit(e) {
  e.preventDefault();
  const id = document.getElementById('menu-id').value.trim();
  const name = document.getElementById('menu-name').value.trim();
  const priceStr = document.getElementById('menu-price').value.trim();
  const imageUrl = document.getElementById('menu-image').value.trim();
  const isActive = document.getElementById('menu-active').checked;
  const price = Number(priceStr);
  if (!name || !priceStr || Number.isNaN(price) || price < 0) {
    setMenuFormMessage('Enter a valid name and non-negative price.', 'error');
    return;
  }
  if (id) {
    const idx = menuItems.findIndex((m) => m.id === id);
    if (idx !== -1) menuItems[idx] = { ...menuItems[idx], name, price, imageUrl, isActive };
    setMenuFormMessage('Item updated.', 'success');
  } else {
    menuItems.push({ id: generateId(), name, price, imageUrl, isActive });
    setMenuFormMessage('Item added.', 'success');
  }
  saveToStorage(STORAGE_KEYS.MENU, menuItems);
  renderMenu();
  renderManageTable();
  clearMenuForm();
}

function handleDeleteMenuItem() {
  const id = document.getElementById('menu-id').value.trim();
  if (!id) return;
  menuItems = menuItems.filter((m) => m.id !== id);
  saveToStorage(STORAGE_KEYS.MENU, menuItems);
  renderMenu();
  renderManageTable();
  clearMenuForm();
  setMenuFormMessage('Item deleted.', 'success');
}

function setupReports() {
  const input = document.getElementById('report-month');
  if (!input) return;
  const now = new Date();
  input.value = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  input.addEventListener('change', renderReports);
  renderReports();
}

function renderReports() {
  const monthInput = document.getElementById('report-month');
  const value = monthInput.value;
  const [yearStr, monthStr] = value ? value.split('-') : [];
  const year = Number(yearStr);
  const month = Number(monthStr);
  const sales = loadFromStorage(STORAGE_KEYS.SALES, []);
  const filtered = value && year && month
    ? sales.filter((s) => {
        const d = new Date(s.date);
        return d.getFullYear() === year && d.getMonth() + 1 === month;
      })
    : [];
  document.getElementById('report-bill-count').textContent = String(filtered.length);
  const totalSales = filtered.reduce((sum, s) => sum + Number(s.total || 0), 0);
  document.getElementById('report-total-sales').textContent = formatCurrency(totalSales);
  const tbody = document.querySelector('#report-items-table tbody');
  tbody.innerHTML = '';
  const aggregates = new Map();
  filtered.forEach((sale) => {
    (sale.items || []).forEach((it) => {
      const key = it.name;
      const cur = aggregates.get(key) || { qty: 0, amount: 0 };
      cur.qty += Number(it.qty || 0);
      cur.amount += Number(it.qty || 0) * Number(it.price || 0);
      aggregates.set(key, cur);
    });
  });
  aggregates.forEach((agg, name) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${name}</td><td>${agg.qty}</td><td>${formatCurrency(agg.amount)}</td>`;
    tbody.appendChild(tr);
  });
  document.getElementById('report-message').textContent = filtered.length === 0 ? 'No sales for this month.' : '';
}

function init() {
  ensureMenuLoaded();
  setAdmin(isAdmin());
  setupNavigation();
  renderMenu();
  renderCart();
  renderManageTable();
  setupReports();
  document.getElementById('btn-clear-cart').addEventListener('click', clearCart);
  document.getElementById('btn-pay').addEventListener('click', payNow);
  document.getElementById('btn-print-bill').addEventListener('click', printBill);
  document.getElementById('menu-form').addEventListener('submit', handleMenuFormSubmit);
  document.getElementById('btn-clear-form').addEventListener('click', clearMenuForm);
  document.getElementById('btn-delete-item').addEventListener('click', handleDeleteMenuItem);
  document.getElementById('google-pay-qr').onerror = function () {
    this.style.display = 'none';
    this.nextElementSibling && (this.nextElementSibling.textContent = 'QR image not found. Add assets/google-pay-qr.png');
  };
}

document.addEventListener('DOMContentLoaded', init);
