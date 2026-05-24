const token = localStorage.getItem('token');
const name = localStorage.getItem('name');

if (!token) window.location.href = '/login';

document.getElementById('welcomeUser').textContent = `👋 ${name}`;
document.getElementById('logoutBtn').addEventListener('click', () => {
  localStorage.clear();
  window.location.href = '/';
});

async function loadOrders() {
  try {
    const res = await fetch('/api/orders', {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const orders = await res.json();
    renderOrders(orders);
    updateCartCount();
  } 
  catch (err) {
    document.getElementById('ordersList').innerHTML = '<p class="loading">Failed to load orders.</p>';
  }
}

function renderOrders(orders) {
  const list = document.getElementById('ordersList');
  if (orders.length === 0) {
    list.innerHTML = '<div class="empty-state"><p>No orders yet.</p><a href="/" class="btn" style="margin-top:1rem">Start Shopping</a></div>';
    return;
  }

  list.innerHTML = orders.map(order => `
    <div class="order-card">
      <div class="order-header">
        <div>
          <p class="order-id">Order #${order.id}</p>
          <p class="order-date">${new Date(order.created_at).toLocaleDateString()}</p>
        </div>
        <div style="display:flex; align-items:center; gap:1rem">
          <span class="order-status status-${order.status}">${order.status}</span>
          <span class="order-total">$${parseFloat(order.total_amount).toFixed(2)}</span>
        </div>
      </div>
      <div class="order-items-list">
        ${order.items.map(item => `
          <div class="order-item-row">
            <span>${item.name} x${item.quantity}</span>
            <span>$${(item.price * item.quantity).toFixed(2)}</span>
          </div>
        `).join('')}
      </div>
    </div>
  `).join('');
}

async function updateCartCount() {
  try {
    const res = await fetch('/api/cart', {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const items = await res.json();
    document.getElementById('cartCount').textContent = items.length;
  } 
  catch (err) {
    console.error(err);
  }
}

loadOrders();