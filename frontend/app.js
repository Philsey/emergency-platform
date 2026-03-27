const AUTH_URL = 'http://127.0.0.1:8001';
const INCIDENT_URL = 'http://127.0.0.1:8002';
const DISPATCH_URL = 'http://127.0.0.1:8003';
const ANALYTICS_URL = 'http://127.0.0.1:8004';

let token = localStorage.getItem('token') || null;
let map = null;
let markers = [];

// ─── AUTH ───────────────────────────────────────────────
async function login() {
  const email = document.getElementById('login-email').value;
  const password = document.getElementById('login-password').value;

  try {
    const res = await fetch(`${AUTH_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.detail || 'Login failed');
    token = data.access_token;
    localStorage.setItem('token', token);
    showApp();
  } catch (err) {
    showAlert('login-alert', err.message, 'error');
  }
}

function logout() {
  token = null;
  localStorage.removeItem('token');
  document.getElementById('main-app').classList.add('hidden');
  document.getElementById('login-page').classList.remove('hidden');
}

function showApp() {
  document.getElementById('login-page').classList.add('hidden');
  document.getElementById('main-app').classList.remove('hidden');
  loadIncidents();
}

// ─── TABS ────────────────────────────────────────────────
function showTab(name) {
  document.querySelectorAll('.page').forEach(p => p.classList.add('hidden'));
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  document.getElementById(`tab-${name}`).classList.remove('hidden');
  event.target.classList.add('active');

  if (name === 'incidents') loadIncidents();
  if (name === 'dispatch') loadDispatch();
  if (name === 'tracking') loadTracking();
  if (name === 'analytics') loadAnalytics();
}

// ─── INCIDENTS ───────────────────────────────────────────
async function loadIncidents() {
  try {
    const res = await fetch(`${INCIDENT_URL}/incidents/open`);
    const data = await res.json();
    const tbody = document.getElementById('incidents-table-body');
    if (data.length === 0) {
      tbody.innerHTML = '<tr><td colspan="5" style="text-align:center; color:#888;">No open incidents</td></tr>';
      return;
    }
    tbody.innerHTML = data.map(i => `
      <tr>
        <td>${i.citizen_name}</td>
        <td>${i.incident_type}</td>
        <td>${i.assigned_unit || 'Unassigned'}</td>
        <td><span class="badge badge-${i.status}">${i.status}</span></td>
        <td>${new Date(i.timestamp).toLocaleString()}</td>
      </tr>
    `).join('');
  } catch (err) {
    document.getElementById('incidents-table-body').innerHTML = `<tr><td colspan="5" style="color:red;">${err.message}</td></tr>`;
  }
}

// ─── REPORT INCIDENT ─────────────────────────────────────
async function reportIncident() {
  const citizen_name = document.getElementById('citizen-name').value;
  const incident_type = document.getElementById('incident-type').value;
  const latitude = parseFloat(document.getElementById('incident-lat').value);
  const longitude = parseFloat(document.getElementById('incident-lng').value);
  const notes = document.getElementById('incident-notes').value;

  if (!citizen_name || !latitude || !longitude) {
    showAlert('report-alert', 'Please fill in all required fields', 'error');
    return;
  }

  try {
    const res = await fetch(`${INCIDENT_URL}/incidents`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ citizen_name, incident_type, latitude, longitude, notes, created_by: 'admin' })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.detail || 'Failed to report incident');
    showAlert('report-alert', `Incident reported successfully. Assigned to: ${data.assigned_unit || 'No unit available'}`, 'success');
    document.getElementById('citizen-name').value = '';
    document.getElementById('incident-notes').value = '';
    document.getElementById('incident-lat').value = '';
    document.getElementById('incident-lng').value = '';
  } catch (err) {
    showAlert('report-alert', err.message, 'error');
  }
}

// ─── DISPATCH ────────────────────────────────────────────
async function loadDispatch() {
  try {
    const res = await fetch(`${DISPATCH_URL}/vehicles`);
    const data = await res.json();
    const tbody = document.getElementById('dispatch-table-body');
    if (data.length === 0) {
      tbody.innerHTML = '<tr><td colspan="5" style="text-align:center; color:#888;">No vehicles registered</td></tr>';
      return;
    }
    tbody.innerHTML = data.map(v => `
      <tr>
        <td>${v.unit_id}</td>
        <td>${v.unit_type}</td>
        <td>${v.incident_id || 'None'}</td>
        <td><span class="badge badge-${v.status}">${v.status}</span></td>
        <td>${new Date(v.last_updated).toLocaleString()}</td>
      </tr>
    `).join('');
  } catch (err) {
    document.getElementById('dispatch-table-body').innerHTML = `<tr><td colspan="5" style="color:red;">${err.message}</td></tr>`;
  }
}

// ─── TRACKING ────────────────────────────────────────────
async function loadTracking() {
  if (!map) {
    map = L.map('map').setView([5.6037, -0.1870], 12);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: 'OpenStreetMap'
    }).addTo(map);
  }

  markers.forEach(m => map.removeLayer(m));
  markers = [];

  try {
    const res = await fetch(`${DISPATCH_URL}/vehicles`);
    const vehicles = await res.json();

    if (vehicles.length === 0) {
      return;
    }

    vehicles.forEach(v => {
      if (v.latitude && v.longitude) {
        const color = v.unit_type === 'ambulance' ? '🚑' : v.unit_type === 'police_vehicle' ? '🚔' : '🚒';
        const marker = L.marker([v.latitude, v.longitude])
          .addTo(map)
          .bindPopup(`<b>${color} ${v.unit_id}</b><br>Type: ${v.unit_type}<br>Status: ${v.status}`);
        markers.push(marker);
      }
    });
  } catch (err) {
    console.error(err);
  }
}

// ─── ANALYTICS ───────────────────────────────────────────
async function loadAnalytics() {
  try {
    const [r1, r2, r3] = await Promise.all([
      fetch(`${ANALYTICS_URL}/analytics/response-times`).then(r => r.json()),
      fetch(`${ANALYTICS_URL}/analytics/resource-utilization`).then(r => r.json()),
      fetch(`${ANALYTICS_URL}/analytics/incidents-by-region`).then(r => r.json()),
    ]);

    document.getElementById('stat-total').textContent = r1.total_open_incidents ?? '-';
    document.getElementById('stat-dispatched').textContent = r1.dispatched ?? '-';
    document.getElementById('stat-inprogress').textContent = r1.in_progress ?? '-';

    document.getElementById('stat-total-vehicles').textContent = r2.total_vehicles ?? '-';
    document.getElementById('stat-available').textContent = r2.available ?? '-';
    document.getElementById('stat-deployed').textContent = r2.deployed ?? '-';

    const byType = r3.incidents_by_type || {};
    const tbody = document.getElementById('incidents-by-type-body');
    const entries = Object.entries(byType);
    if (entries.length === 0) {
      tbody.innerHTML = '<tr><td colspan="2" style="text-align:center; color:#888;">No data</td></tr>';
    } else {
      tbody.innerHTML = entries.map(([type, count]) => `
        <tr><td>${type}</td><td>${count}</td></tr>
      `).join('');
    }
  } catch (err) {
    showAlert('analytics-alert', err.message, 'error');
  }
}

// ─── UTILS ───────────────────────────────────────────────
function showAlert(id, message, type) {
  const el = document.getElementById(id);
  el.innerHTML = `<div class="alert alert-${type}">${message}</div>`;
  setTimeout(() => el.innerHTML = '', 4000);
}

// Auto login if token exists
window.onload = () => {
  if (token) showApp();
};