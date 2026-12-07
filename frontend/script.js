const API = "http://127.0.0.1:8000";
let currentUser = null;

function show(id) {
  document.querySelectorAll('.card').forEach(c => c.classList.add('hidden'));
  document.getElementById(id).classList.remove('hidden');
}

function msgFor(card, text, ok) {
  let id = card === 'signup' ? 'msg' : card === 'login' ? 'msg2' : 'msg3';
  const el = document.getElementById(id);
  el.textContent = text;
  el.className = ok ? 'msg ok' : 'msg err';
  setTimeout(() => { el.style.display = 'none'; el.className = 'msg'; }, 5000);
}

async function signup() {
  const name = document.getElementById('su-name').value;
  const email = document.getElementById('su-email').value;
  const password = document.getElementById('su-pass').value;
  if (!name || !email || !password) return msgFor('signup', 'Fill all fields', false);
  try {
    const res = await fetch(`${API}/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password })
    });
    const data = await res.json();
    if (!res.ok) return msgFor('signup', data.detail || 'Signup failed', false);
    msgFor('signup', 'Account created! Please login', true);
    setTimeout(() => show('login-card'), 1000);
  } catch (e) {
    msgFor('signup', 'Cannot connect to backend. Is uvicorn running?', false);
  }
}

async function login() {
  const email = document.getElementById('li-email').value;
  const password = document.getElementById('li-pass').value;
  if (!email || !password) return msgFor('login', 'Fill all fields', false);
  try {
    const res = await fetch(`${API}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();
    if (!res.ok) return msgFor('login', data.detail || 'Login failed', false);

    currentUser = data.user || data;
    if (!currentUser.id && data.user_id) currentUser.id = data.user_id;
    if (!currentUser.id) {
      const r2 = await fetch(`${API}/users`);
      const users = await r2.json();
      const found = users.find(u => u.email === email);
      if (found) currentUser = found;
    }

    document.getElementById('user-info').innerHTML =
      `<b>${currentUser.name || 'User'}</b><br>${currentUser.email || email}<br><small>ID: ${currentUser.id}</small>`;
    show('dash-card');
  } catch (e) {
    msgFor('login', 'Cannot connect to backend', false);
  }
}

async function updatePassword() {
  const current_password = document.getElementById('up-current').value;
  const new_password = document.getElementById('up-new').value;
  if (!current_password || !new_password) return msgFor('dash', 'Fill both passwords', false);
  if (!currentUser || !currentUser.id) return msgFor('dash', 'No user id - please login again', false);
  try {
    const res = await fetch(`${API}/users/${currentUser.id}/password`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ current_password, new_password })
    });
    const data = await res.json();
    if (!res.ok) return msgFor('dash', data.detail || 'Update failed', false);
    msgFor('dash', 'Password updated successfully!', true);
    document.getElementById('up-current').value = '';
    document.getElementById('up-new').value = '';
  } catch (e) {
    msgFor('dash', 'Cannot connect to backend', false);
  }
}

function logout() {
  currentUser = null;
  show('login-card');
}