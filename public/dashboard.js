const user = getUser();
if (!user) window.location.href = '/login.html';

renderHeader(user);
document.getElementById('welcome').textContent = `Welcome, ${user.name} (${user.role})`;

const tabsEl = document.getElementById('tabs');
const panelsEl = document.getElementById('panels');

function setupTabs(tabs) {
  tabsEl.innerHTML = tabs.map((t, i) =>
    `<button class="tab-btn ${i === 0 ? 'active' : ''}" data-tab="${t.id}">${t.label}</button>`
  ).join('');
  panelsEl.innerHTML = tabs.map((t, i) =>
    `<div class="panel ${i === 0 ? 'active' : ''}" id="panel-${t.id}"></div>`
  ).join('');
  tabsEl.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      tabsEl.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      panelsEl.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById(`panel-${btn.dataset.tab}`).classList.add('active');
    });
  });
  tabs.forEach(t => t.render());
}

async function renderMyListings() {
  const panel = document.getElementById('panel-listings');
  panel.innerHTML = `
    <h3>Add a new listing</h3>
    <form id="listing-form" style="max-width:480px;margin-bottom:32px;">
      <div class="field"><label>Crop name</label><input id="l-crop" required></div>
      <div class="field"><label>Category</label><select id="l-category" required><option value="">Select category</option></select></div>      <div class="field"><label>Price (₵ per unit)</label><input id="l-price" type="number" step="0.01" min="0" required></div>
      <div class="field"><label>Quantity available</label><input id="l-qty" type="number" min="0" required></div>
      <div class="field"><label>Location</label><input id="l-location" required></div>
      <div class="field"><label>Image URL (optional)</label><input id="l-image"></div>
      <button class="btn btn-primary" type="submit">Add listing</button>
    </form>
    <h3>My listings</h3>
    <div id="my-listings-table">Loading…</div>
  `;
  document.getElementById('l-category').insertAdjacentHTML('beforeend', categoryOptions());

  document.getElementById('listing-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      await api('/listings', {
        method: 'POST',
        body: JSON.stringify({
          cropName: document.getElementById('l-crop').value,
          category: document.getElementById('l-category').value,
          price: parseFloat(document.getElementById('l-price').value),
          quantity: parseInt(document.getElementById('l-qty').value, 10),
          location: document.getElementById('l-location').value,
          imageUrl: document.getElementById('l-image').value,
        }),
      });
      e.target.reset();
      loadMyListings();
    } catch (err) {
      alert(err.message);
    }
  });

  loadMyListings();
}

async function loadMyListings() {
  const el = document.getElementById('my-listings-table');
  try {
    const listings = await api('/listings/mine');
    if (!listings.length) {
      el.innerHTML = '<div class="empty-state">You haven\'t listed any produce yet.</div>';
      return;
    }
    el.innerHTML = `
      <table>
        <thead><tr><th>Crop</th><th>Category</th><th>Price</th><th>Qty</th><th>Location</th><th></th></tr></thead>
        <tbody>
          ${listings.map(l => `
            <tr>
              <td>${l.cropName}</td>
              <td>${l.category}</td>
              <td>₵${l.price.toFixed(2)}</td>
              <td>${l.quantity}</td>
              <td>${l.location}</td>
              <td><button class="btn btn-danger" onclick="deleteListing('${l._id}')">Delete</button></td>
            </tr>
          `).join('')}
        </tbody>
      </table>`;
  } catch (err) {
    el.innerHTML = `<div class="msg msg-error">${err.message}</div>`;
  }
}

async function deleteListing(id) {
  if (!confirm('Delete this listing?')) return;
  try {
    await api(`/listings/${id}`, { method: 'DELETE' });
    loadMyListings();
  } catch (err) {
    alert(err.message);
  }
}

async function renderReceivedOrders() {
  const panel = document.getElementById('panel-orders-received');
  panel.innerHTML = 'Loading…';
  try {
    const orders = await api('/orders/received');
    if (!orders.length) {
      panel.innerHTML = '<div class="empty-state">No orders yet.</div>';
      return;
    }
    panel.innerHTML = `
      <table>
        <thead><tr><th>Crop</th><th>Buyer</th><th>Qty</th><th>Total</th><th>Status</th></tr></thead>
        <tbody>
          ${orders.map(o => `
            <tr>
              <td>${o.listingId?.cropName || '—'}</td>
              <td>${o.buyerId?.name || '—'}</td>
              <td>${o.quantityOrdered}</td>
              <td>₵${o.totalPrice.toFixed(2)}</td>
              <td>${o.status}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>`;
  } catch (err) {
    panel.innerHTML = `<div class="msg msg-error">${err.message}</div>`;
  }
}

async function renderMyOrders() {
  const panel = document.getElementById('panel-my-orders');
  panel.innerHTML = 'Loading…';
  try {
    const orders = await api('/orders/mine');
    if (!orders.length) {
      panel.innerHTML = '<div class="empty-state">You haven\'t placed any orders yet. <a href="/index.html">Browse produce</a>.</div>';
      return;
    }
    panel.innerHTML = `
      <table>
        <thead><tr><th>Crop</th><th>Qty</th><th>Total</th><th>Status</th></tr></thead>
        <tbody>
          ${orders.map(o => `
            <tr>
              <td>${o.listingId?.cropName || '—'}</td>
              <td>${o.quantityOrdered}</td>
              <td>₵${o.totalPrice.toFixed(2)}</td>
              <td>${o.status}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>`;
  } catch (err) {
    panel.innerHTML = `<div class="msg msg-error">${err.message}</div>`;
  }
}

async function renderAdminUsers() {
  const panel = document.getElementById('panel-users');
  panel.innerHTML = 'Loading…';
  try {
    const users = await api('/admin/users');
    if (!users.length) {
      panel.innerHTML = '<div class="empty-state">No users found.</div>';
      return;
    }
    panel.innerHTML = `
      <table>
        <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Joined</th><th></th></tr></thead>
        <tbody>
          ${users.map(u => `
            <tr>
              <td>${u.name}</td>
              <td>${u.email}</td>
              <td>${u.role}</td>
              <td>${new Date(u.createdAt).toLocaleDateString()}</td>
              <td>${u.role === 'admin' ? '' : `<button class="btn btn-danger" onclick="removeUser('${u._id}')">Remove</button>`}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>`;
  } catch (err) {
    panel.innerHTML = `<div class="msg msg-error">${err.message}</div>`;
  }
}

async function removeUser(id) {
  if (!confirm('Remove this user? This cannot be undone.')) return;
  try {
    await api(`/admin/users/${id}`, { method: 'DELETE' });
    renderAdminUsers();
  } catch (err) {
    alert(err.message);
  }
}

async function renderAdminListings() {
  const panel = document.getElementById('panel-listings-admin');
  panel.innerHTML = 'Loading…';
  try {
    const listings = await api('/admin/listings');
    if (!listings.length) {
      panel.innerHTML = '<div class="empty-state">No listings on the platform yet.</div>';
      return;
    }
    panel.innerHTML = `
      <table>
        <thead><tr><th>Crop</th><th>Farmer</th><th>Price</th><th>Qty</th><th>Location</th><th></th></tr></thead>
        <tbody>
          ${listings.map(l => `
            <tr>
              <td>${l.cropName}</td>
              <td>${l.farmerId?.name || '—'}</td>
              <td>₵${l.price.toFixed(2)}</td>
              <td>${l.quantity}</td>
              <td>${l.location}</td>
              <td><button class="btn btn-danger" onclick="removeAdminListing('${l._id}')">Remove</button></td>
            </tr>
          `).join('')}
        </tbody>
      </table>`;
  } catch (err) {
    panel.innerHTML = `<div class="msg msg-error">${err.message}</div>`;
  }
}

async function removeAdminListing(id) {
  if (!confirm('Remove this listing?')) return;
  try {
    await api(`/admin/listings/${id}`, { method: 'DELETE' });
    renderAdminListings();
  } catch (err) {
    alert(err.message);
  }
}

if (user.role === 'farmer') {
  setupTabs([
    { id: 'listings', label: 'My Listings', render: renderMyListings },
    { id: 'orders-received', label: 'Orders Received', render: renderReceivedOrders },
  ]);
} else if (user.role === 'buyer') {
  setupTabs([
    { id: 'my-orders', label: 'My Orders', render: renderMyOrders },
  ]);
} else if (user.role === 'admin') {
  setupTabs([
    { id: 'users', label: 'Users', render: renderAdminUsers },
    { id: 'listings-admin', label: 'All Listings', render: renderAdminListings },
  ]);
}