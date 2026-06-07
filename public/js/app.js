// ─── Auth helpers ───────────────────────────────────────────────
function getToken() { return localStorage.getItem('token'); }
function getUser()  { return JSON.parse(localStorage.getItem('user') || 'null'); }
function logout()   { localStorage.clear(); window.location.href = '/login'; }

// ─── API helper ─────────────────────────────────────────────────
async function api(method, url, body = null) {
  const opts = {
    method,
    headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + getToken() }
  };
  if (body) opts.body = JSON.stringify(body);
  const res = await fetch(url, opts);
  return res.json();
}

// ─── Build navbar based on role ─────────────────────────────────
function buildNav() {
  const user = getUser();
  const nav = document.getElementById('navbar-links');
  if (!nav) return;

  if (!user) {
    nav.innerHTML = `
      <a href="/login" class="btn btn-outline-light btn-sm me-2">Login</a>
      <a href="/register" class="btn btn-warning btn-sm">Register</a>`;
    return;
  }

  let links = `<span class="navbar-text text-white me-3">Hi, ${user.name}</span>`;

  if (user.role === 'buyer') {
    links += `<a href="/buyer/cart" class="btn btn-outline-light btn-sm me-2">🛒 Cart</a>
              <a href="/buyer/orders" class="btn btn-outline-light btn-sm me-2">My Orders</a>`;
  }
  if (user.role === 'seller') {
    links += `<a href="/seller/dashboard" class="btn btn-outline-light btn-sm me-2">Seller Dashboard</a>`;
  }
  if (user.role === 'admin') {
    links += `<a href="/admin/dashboard" class="btn btn-danger btn-sm me-2">Admin Panel</a>`;
  }

  links += `<button onclick="logout()" class="btn btn-warning btn-sm">Logout</button>`;
  nav.innerHTML = links;
}

document.addEventListener('DOMContentLoaded', buildNav);
