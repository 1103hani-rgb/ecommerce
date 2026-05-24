const token = localStorage.getItem('token');
const name = localStorage.getItem('name');
const role = localStorage.getItem('role');

if (!token || role !== 'admin') window.location.href = '/';

document.getElementById('welcomeUser').textContent = `👋 ${name}`;
document.getElementById('logoutBtn').addEventListener('click', () => {
  localStorage.clear();
  window.location.href = '/';
});

document.getElementById('productsTab').addEventListener('click', () => {
  document.getElementById('adminProducts').classList.remove('hidden');
  document.getElementById('adminOrders').classList.add('hidden');
  document.getElementById('productsTab').classList.add('active');
  document.getElementById('ordersTab').classList.remove('active');
});
document.getElementById('ordersTab').addEventListener('click', () => {
  document.getElementById('adminOrders').classList.remove('hidden');
  document.getElementById('adminProducts').classList.add('hidden');
  document.getElementById('ordersTab').classList.add('active');
  document.getElementById('productsTab').classList.remove('active');
  loadAllOrders();
});

document.getElementById('addProductForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const message = document.getElementById('productMessage');
  const product = {
    name: document.getElementById('productName').value,
    description: document.getElementById('productDescription').value,
    price: document.getElementById('productPrice').value,
    stock: document.getElementById('productStock').value,
    category: document.getElementById('productCategory').value,
    image_url: document.getElementById('productImage').value
  };
  try {
    const res = await fetch('/api/products', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(product)
    });
    const data = await res.json();
    if (res.ok) {
      message.textContent = '✓ Product added successfully!';
      message.className = 'form-message success';
      document.getElementById('addProductForm').reset();
      loadProducts();
    } 
    else {
      message.textContent = data.message;
      message.className = 'form-message error';
    }
  } 
  catch (err) {
    message.textContent = 'Something went wrong.';
    message.className = 'form-message error';
  }
});

async function loadProducts() {
  try {
    const res = await fetch('/api/products');
    const products = await res.json();
    renderProducts(products);
  } 
  catch (err) {
    document.getElementById('adminProducts').innerHTML = '<p class="loading">Failed to load products.</p>';
  }
}

function renderProducts(products) {
  const div = document.getElementById('adminProducts');
  if (products.length === 0) {
    div.innerHTML = '<div class="empty-state"><p>No products yet.</p></div>';
    return;
  }
  div.innerHTML = `
    <table class="admin-table">
      <thead>
        <tr>
          <th>ID</th>
          <th>Name</th>
          <th>Category</th>
          <th>Price</th>
          <th>Stock</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        ${products.map(p => `
          <tr>
            <td>#${p.id}</td>
            <td>${p.name}</td>
            <td>${p.category}</td>
            <td>$${parseFloat(p.price).toFixed(2)}</td>
            <td>${p.stock}</td>
            <td style="display:flex; gap:0.5rem">
              <button class="btn-danger" onclick="deleteProduct(${p.id})">Delete</button>
            </td>
          </tr>
        `).join('')}
      </tbody>
    </table>
  `;
}

async function deleteProduct(id) {
  if (!confirm('Are you sure you want to delete this product?')) return;
  try {
    await fetch(`/api/products/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    loadProducts();
  } 
  catch (err) {
    console.error(err);
  }
}

async function loadAllOrders() {
  try {
    const res = await fetch('/api/orders/all', {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const orders = await res.json();
    renderAllOrders(orders);
  } 
  catch (err) {
    document.getElementById('adminOrders').innerHTML = '<p class="loading">Failed to load orders.</p>';
  }
}

function renderAllOrders(orders) {
  const div = document.getElementById('adminOrders');
  if (orders.length === 0) {
    div.innerHTML = '<div class="empty-state"><p>No orders yet.</p></div>';
    return;
  }
  div.innerHTML = `
    <table class="admin-table">
      <thead>
        <tr>
          <th>Order ID</th>
          <th>Customer</th>
          <th>Email</th>
          <th>Total</th>
          <th>Status</th>
          <th>Date</th>
        </tr>
      </thead>
      <tbody>
        ${orders.map(o => `
          <tr>
            <td>#${o.id}</td>
            <td>${o.customer_name}</td>
            <td>${o.email}</td>
            <td>$${parseFloat(o.total_amount).toFixed(2)}</td>
            <td>
              <select class="status-select" onchange="updateOrderStatus(${o.id}, this.value)">
                <option value="pending" ${o.status === 'pending' ? 'selected' : ''}>Pending</option>
                <option value="processing" ${o.status === 'processing' ? 'selected' : ''}>Processing</option>
                <option value="shipped" ${o.status === 'shipped' ? 'selected' : ''}>Shipped</option>
                <option value="delivered" ${o.status === 'delivered' ? 'selected' : ''}>Delivered</option>
              </select>
            </td>
            <td>${new Date(o.created_at).toLocaleDateString()}</td>
          </tr>
        `).join('')}
      </tbody>
    </table>
  `;
}

async function updateOrderStatus(id, status) {
  try {
    await fetch(`/api/orders/${id}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ status })
    });
  } 
  catch (err) {
    console.error(err);
  }
}

loadProducts();