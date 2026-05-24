const token = localStorage.getItem('token');
const name = localStorage.getItem('name');
const role = localStorage.getItem('role');

if (token) {
  document.getElementById('welcomeUser').textContent = `👋 ${name}`;
  document.getElementById('logoutBtn').style.display = 'block';
  document.getElementById('loginBtn').style.display = 'none';
  if (role === 'admin') {
    document.getElementById('adminLink').style.display = 'block';
  }
} 
document.getElementById('logoutBtn').addEventListener('click', () => {
  localStorage.clear();
  window.location.href = '/';
});

let allProducts = [];
let activeFilter = 'all';

async function loadProducts() {
  try {
    const res = await fetch('/api/products');
    allProducts = await res.json();
    renderProducts();
    updateCartCount();
  } 
  catch (err) {
    document.getElementById('productsGrid').innerHTML = '<p class="loading">Failed to load products.</p>';
  }
}

function renderProducts() {
  const grid = document.getElementById('productsGrid');
  const filtered = activeFilter === 'all'
    ? allProducts
    : allProducts.filter(p => p.category === activeFilter);
  if (filtered.length === 0) {
    grid.innerHTML = '<div class="empty-state"><p>No products found.</p></div>';
    return;
  }
  grid.innerHTML = filtered.map(product => `
    <div class="product-card">
      <div class="product-img">
        ${product.image_url
          ? `<img src="${product.image_url}" alt="${product.name}" />`
          : '🛍️'}
      </div>
      <div class="product-body">
        <p class="product-category">${product.category}</p>
        <h3 class="product-name">${product.name}</h3>
        <p class="product-desc">${product.description || ''}</p>
        <div class="product-footer">
          <span class="product-price">$${parseFloat(product.price).toFixed(2)}</span>
          <span class="product-stock">${product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}</span>
        </div>
        <button 
          class="btn btn-outline" 
          style="margin-top:1rem; width:100%"
          onclick="addToCart(${product.id})"
          ${product.stock === 0 ? 'disabled' : ''}
        >
          ${product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
        </button>
      </div>
    </div>
  `).join('');
}

async function addToCart(productId) {
  if (!token) {
    window.location.href = '/login';
    return;
  }
  try {
    const res = await fetch('/api/cart', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ product_id: productId, quantity: 1 })
    });
    const data = await res.json();
    if (res.ok) {
      updateCartCount();
      alert('Added to cart!');
    } else {
      alert(data.message);
    }
  } 
  catch (err) {
    console.error(err);
  }
}

async function updateCartCount() {
  if (!token) return;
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

document.getElementById('filterTabs').addEventListener('click', (e) => {
  const btn = e.target.closest('.filter-btn');
  if (!btn) return;
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  activeFilter = btn.dataset.filter;
  renderProducts();
});

loadProducts();