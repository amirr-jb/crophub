// Shared helpers used across all pages

const CROP_CATEGORIES = ['Vegetables', 'Fruits', 'Grains & Cereals', 'Tubers & Roots', 'Legumes', 'Spices & Herbs'];

function categoryOptions(selected = '') {
  return CROP_CATEGORIES.map(c => `<option value="${c}" ${c === selected ? 'selected' : ''}>${c}</option>`).join('');
}

function saveAuth(token, user) {
  localStorage.setItem('crophub_token', token);
  localStorage.setItem('crophub_user', JSON.stringify(user));
}

function getUser() {
  const raw = localStorage.getItem('crophub_user');
  return raw ? JSON.parse(raw) : null;
}

function getToken() {
  return localStorage.getItem('crophub_token');
}

function logout() {
  localStorage.removeItem('crophub_token');
  localStorage.removeItem('crophub_user');
  window.location.href = '/index.html';
}

async function api(path, options = {}) {
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`/api${path}`, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'Something went wrong');
  return data;
}

function renderHeader(activeUser) {
  const el = document.getElementById('site-header');
  if (!el) return;
  const links = activeUser
    ? `<a href="/dashboard.html">Dashboard</a><button class="btn btn-outline" onclick="logout()">Log out</button>`
    : `<a href="/login.html">Log in</a><a href="/register.html">Sign up</a>`;
  el.innerHTML = `
    <div class="container">
      <a class="brand" href="/index.html">🌾 CropHub</a>
      <nav>${links}</nav>
    </div>`;
}