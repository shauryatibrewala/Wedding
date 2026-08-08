/* ===================================================================
   Shaurya & Shruti — Wedding Dashboard
   All data below comes from the Taj The Trees, Mumbai event contract.
   Edit the arrays at the top of this file to update dates/amounts/guests.
   =================================================================== */

// ---- Edit me: wedding date/time (used by the countdown) ----
const WEDDING_DATE = new Date('2027-01-30T12:00:00+05:30');

// ---- Edit me: the day's schedule ----
const SCHEDULE = [
  {
    time: '09:00 – 23:00',
    title: 'Sangeet Dinner',
    venue: 'Ballroom',
    setup: 'Casual seating',
    guests: 350,
    price: 'INR 4,800 + GST / person · Buffet dinner'
  },
  {
    time: '12:00 – 15:00',
    title: 'Wedding Lunch',
    venue: 'Ballroom',
    setup: 'Casual seating',
    guests: 150,
    price: 'INR 4,200 + GST / person · Buffet lunch'
  },
  {
    time: '16:00 – 17:00',
    title: 'Hitea',
    venue: 'Ballroom',
    setup: 'Casual seating',
    guests: 200,
    price: 'INR 1,500 + GST / person · Buffet'
  },
  {
    time: '19:00 – 23:00',
    title: 'Dinner Buffet',
    venue: 'Ballroom',
    setup: 'Casual seating',
    guests: 400,
    price: 'INR 4,800 + GST / person · Buffet dinner'
  }
];

// ---- Edit me: payment installments ----
const INSTALLMENTS = [
  { id: 'inst-1', label: 'Advance received', amount: 200000, due: '2026-07-03', paidByDefault: true },
  { id: 'inst-2', label: 'Balance as per 25%', amount: 1472650, due: '2026-07-16', paidByDefault: false },
  { id: 'inst-3', label: '25% of total estimate', amount: 1672650, due: '2026-09-30', paidByDefault: false },
  { id: 'inst-4', label: '25% of total estimate', amount: 1672650, due: '2027-01-15', paidByDefault: false },
  { id: 'inst-5', label: '25% of total estimate', amount: 1672650, due: '2027-03-15', paidByDefault: false }
];

const TOTAL_ESTIMATE = 6690600;

// ===================================================================
// Countdown
// ===================================================================
function updateCountdown() {
  const now = new Date();
  let diff = WEDDING_DATE - now;
  if (diff < 0) diff = 0;

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const mins = Math.floor((diff / (1000 * 60)) % 60);
  const secs = Math.floor((diff / 1000) % 60);

  const pad = n => String(n).padStart(2, '0');
  document.getElementById('cd-days').textContent = pad(days);
  document.getElementById('cd-hours').textContent = pad(hours);
  document.getElementById('cd-mins').textContent = pad(mins);
  document.getElementById('cd-secs').textContent = pad(secs);
}
updateCountdown();
setInterval(updateCountdown, 1000);

// ===================================================================
// Schedule / timeline
// ===================================================================
function renderSchedule() {
  const list = document.getElementById('timeline');
  list.innerHTML = SCHEDULE.map(item => `
    <li class="timeline-item">
      <div class="timeline-time">${item.time}</div>
      <h3 class="timeline-title">${item.title}</h3>
      <div class="timeline-meta">
        <strong>${item.venue}</strong> · ${item.setup} · ${item.guests} guests<br>
        ${item.price}
      </div>
    </li>
  `).join('');
}
renderSchedule();

// ===================================================================
// Payment ledger (persisted to localStorage)
// ===================================================================
const LEDGER_KEY = 'wedding-dashboard:ledger-paid';

function loadPaidMap() {
  try {
    const raw = localStorage.getItem(LEDGER_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) { /* ignore corrupt storage */ }
  const initial = {};
  INSTALLMENTS.forEach(i => { initial[i.id] = !!i.paidByDefault; });
  return initial;
}

function savePaidMap(map) {
  localStorage.setItem(LEDGER_KEY, JSON.stringify(map));
}

function formatINR(n) {
  return '₹' + n.toLocaleString('en-IN');
}

function formatDate(iso) {
  const d = new Date(iso + 'T00:00:00');
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

let paidMap = loadPaidMap();

function statusFor(inst) {
  if (paidMap[inst.id]) return 'paid';
  const due = new Date(inst.due + 'T00:00:00');
  return due < new Date() ? 'overdue' : 'due';
}

function renderLedger() {
  const body = document.getElementById('ledger-body');
  body.innerHTML = INSTALLMENTS.map((inst, idx) => {
    const status = statusFor(inst);
    const label = status === 'paid' ? 'Paid' : status === 'overdue' ? 'Overdue' : 'Due';
    return `
      <tr>
        <td>${idx + 1}</td>
        <td>${inst.label}</td>
        <td>${formatINR(inst.amount)}</td>
        <td>${formatDate(inst.due)}</td>
        <td><button class="status-pill" data-status="${status}" data-id="${inst.id}">${label}</button></td>
      </tr>
    `;
  }).join('');

  body.querySelectorAll('.status-pill').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.id;
      paidMap[id] = !paidMap[id];
      savePaidMap(paidMap);
      renderLedger();
      renderProgress();
    });
  });
}

function renderProgress() {
  const paidTotal = INSTALLMENTS.reduce((sum, i) => sum + (paidMap[i.id] ? i.amount : 0), 0);
  const pct = Math.round((paidTotal / TOTAL_ESTIMATE) * 100);
  document.getElementById('progress-fill').style.width = pct + '%';
  document.getElementById('progress-paid').textContent = formatINR(paidTotal) + ' paid';
  document.getElementById('progress-pct').textContent = pct + '%';
}

renderLedger();
renderProgress();

// ===================================================================
// Guest list / RSVP (persisted to localStorage)
// ===================================================================
const GUEST_KEY = 'wedding-dashboard:guests';

function loadGuests() {
  try {
    const raw = localStorage.getItem(GUEST_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) { /* ignore corrupt storage */ }
  return [];
}

function saveGuests(guests) {
  localStorage.setItem(GUEST_KEY, JSON.stringify(guests));
}

let guests = loadGuests();

function renderGuestStats() {
  const total = guests.length;
  const yes = guests.filter(g => g.rsvp === 'yes').length;
  const no = guests.filter(g => g.rsvp === 'no').length;
  const pending = guests.filter(g => g.rsvp === 'pending').length;

  const stats = [
    { n: total, l: 'Total' },
    { n: yes, l: 'Attending' },
    { n: pending, l: 'Pending' },
    { n: no, l: 'Not attending' }
  ];

  document.getElementById('guest-stats').innerHTML = stats.map(s => `
    <div class="guest-stat"><span class="n">${s.n}</span><span class="l">${s.l}</span></div>
  `).join('');
}

function renderGuestTable() {
  const body = document.getElementById('guest-body');
  const empty = document.getElementById('guest-empty');

  if (guests.length === 0) {
    body.innerHTML = '';
    empty.hidden = false;
  } else {
    empty.hidden = true;
    body.innerHTML = guests.map(g => `
      <tr>
        <td>${escapeHTML(g.name)}</td>
        <td>${escapeHTML(g.side)}</td>
        <td><span class="rsvp-badge ${g.rsvp}">${rsvpLabel(g.rsvp)}</span></td>
        <td><button class="guest-remove" data-id="${g.id}" aria-label="Remove ${escapeHTML(g.name)}">✕</button></td>
      </tr>
    `).join('');

    body.querySelectorAll('.guest-remove').forEach(btn => {
      btn.addEventListener('click', () => {
        guests = guests.filter(g => g.id !== btn.dataset.id);
        saveGuests(guests);
        renderGuestTable();
        renderGuestStats();
      });
    });
  }
}

function rsvpLabel(rsvp) {
  if (rsvp === 'yes') return 'Attending';
  if (rsvp === 'no') return 'Not attending';
  return 'Pending';
}

function escapeHTML(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

document.getElementById('guest-form').addEventListener('submit', e => {
  e.preventDefault();
  const nameInput = document.getElementById('guest-name');
  const sideInput = document.getElementById('guest-side');
  const rsvpInput = document.getElementById('guest-rsvp');

  const name = nameInput.value.trim();
  if (!name) return;

  guests.push({
    id: 'g-' + Date.now() + '-' + Math.random().toString(36).slice(2, 7),
    name,
    side: sideInput.value,
    rsvp: rsvpInput.value
  });
  saveGuests(guests);
  renderGuestTable();
  renderGuestStats();

  nameInput.value = '';
  rsvpInput.value = 'pending';
  nameInput.focus();
});

renderGuestStats();
renderGuestTable();
