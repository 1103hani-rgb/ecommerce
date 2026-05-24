const token = localStorage.getItem('token');
const name = localStorage.getItem('name');

if (!token) window.location.href = '/login';

document.getElementById('welcomeUser').textContent = `👋 ${name}`;
document.getElementById('logoutBtn').addEventListener('click', () => {
  localStorage.clear();
  window.location.href = '/';
});

async function loadCart() {
  try {
    const res = await fetch('/api/cart', {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const items = await res.json();
    renderCart(items);
    updateCartCount(items.length);
  } 
  catch (err) {
    document.getElementById('cartItems').innerHTML = '<p class="loading">Failed to load cart.</p>';
  }
}

function renderCart(items) {
  const cartDiv = document.getElementById('cartItems');

  if (items.length === 0) {
    cartDiv.innerHTML = '<div class="empty-state"><p>Your cart is empty.</p><a href="/" class="btn" style="margin-top:1rem">Shop Now</a></div>';
    document.getElementById('summaryItems').textContent = '0';
    document.getElementById('summaryTotal').textContent = '$0.00';
    return;
  }

  cartDiv.innerHTML = items.map(item => `
    <div class="cart-item" id="cartItem-${item.id}">
      <div class="cart-item-info">
        <h3>${item.name}</h3>
        <p>$${parseFloat(item.price).toFixed(2)} each</p>
      </div>
      <div class="cart-item-actions">
        <button class="qty-btn" onclick="updateQty(${item.id}, ${item.quantity - 1})">−</button>
        <span class="qty-display">${item.quantity}</span>
        <button class="qty-btn" onclick="updateQty(${item.id}, ${item.quantity + 1})">+</button>
        <strong>$${(item.price * item.quantity).toFixed(2)}</strong>
        <button class="btn-danger" onclick="removeItem(${item.id})">Remove</button>
      </div>
    </div>
  `).join('');

  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  document.getElementById('summaryItems').textContent = items.length;
  document.getElementById('summaryTotal').textContent = `$${total.toFixed(2)}`;
}

async function updateQty(id, quantity) {
  try {
    await fetch(`/api/cart/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ quantity })
    });
    loadCart();
  }
  catch (err) {
    console.error(err);
  }
}

async function removeItem(id) {
  try {
    await fetch(`/api/cart/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    loadCart();
  } 
  catch (err) {
    console.error(err);
  }
}

document.getElementById('checkoutBtn').addEventListener('click', async () => {
  const message = document.getElementById('checkoutMessage');
  try {
    const res = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const data = await res.json();
    if (res.ok) {
      message.textContent = '✓ Order placed successfully!';
      message.className = 'form-message success';
      setTimeout(() => window.location.href = '/orders', 1500);
    } 
    else {
      message.textContent = data.message;
      message.className = 'form-message error';
    }
  } 
  catch (err) {
    message.textContent = 'Something went wrong. Try again.';
    message.className = 'form-message error';
  }
});
function updateCartCount(count) {
  document.getElementById('cartCount').textContent = count;
}
loadCart();