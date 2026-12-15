import { initialMembers, initialEvents, initialAnnouncements } from './data.js';

const STORAGE_KEY = 'ssu_orghub_midterm_v1';

const loadState = () => {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    return JSON.parse(saved);
  }
  return {
    members: initialMembers,
    events: initialEvents,
    announcements: initialAnnouncements,
  };
};

let state = loadState();

const saveState = () => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
};

const showFeedback = (message, type = 'success') => {
  const banner = document.getElementById('feedback-banner');
  banner.textContent = message;
  banner.className = `feedback-banner ${type}`;
  setTimeout(() => {
    banner.classList.add('hidden');
  }, 3500);
};

// Navigation & View Switching
const navLinks = document.querySelectorAll('.nav-link');
const views = document.querySelectorAll('.view');
const navToggle = document.getElementById('nav-toggle');
const primaryNav = document.getElementById('primary-nav');

const switchView = (viewName) => {
  views.forEach((v) => v.classList.toggle('active', v.id === `view-${viewName}`));
  navLinks.forEach((link) => link.classList.toggle('active', link.dataset.view === viewName));
  primaryNav.classList.remove('open');
  navToggle.setAttribute('aria-expanded', 'false');
};

navLinks.forEach((link) => {
  link.addEventListener('click', (e) => {
    e.preventDefault();
    switchView(link.dataset.view);
  });
});

navToggle.addEventListener('click', () => {
  const isOpen = primaryNav.classList.toggle('open');
  navToggle.setAttribute('aria-expanded', String(isOpen));
});

// Renderers
const renderDashboard = () => {
  document.getElementById('stat-members').textContent = state.members.length;
  document.getElementById('stat-events').textContent = state.events.length;
  document.getElementById('stat-announcements').textContent = state.announcements.length;

  const nextEvent = state.events[0];
  document.getElementById('dashboard-next-event').innerHTML = nextEvent
    ? `<strong>${nextEvent.title}</strong><p>${nextEvent.date} • ${nextEvent.location}</p>`
    : '<p>No upcoming events.</p>';

  const latestAnn = state.announcements[0];
  document.getElementById('dashboard-latest-announcement').innerHTML = latestAnn
    ? `<strong>${latestAnn.title}</strong><p>${latestAnn.body}</p>`
    : '<p>No announcements yet.</p>';
};

const renderMembers = () => {
  const query = document.getElementById('member-search').value.trim().toLowerCase();
  const committee = document.getElementById('committee-filter').value;
  const container = document.getElementById('members-list');

  const filtered = state.members.filter((m) => {
    const matchesQuery =
      m.fullName.toLowerCase().includes(query) ||
      m.studentId.toLowerCase().includes(query) ||
      m.committee.toLowerCase().includes(query);
    const matchesCommittee = committee === 'all' || m.committee === committee;
    return matchesQuery && matchesCommittee;
  });

  if (filtered.length === 0) {
    container.innerHTML = '<p>No matching members found.</p>';
    return;
  }

  container.innerHTML = filtered
    .map(
      (m) => `
      <article class="card">
        <span class="badge">${m.committee}</span>
        <h3>${m.fullName}</h3>
        <p><strong>ID:</strong> ${m.studentId}</p>
        <p><strong>Email:</strong> ${m.email}</p>
      </article>
    `
    )
    .join('');
};

const renderEvents = () => {
  const container = document.getElementById('events-list');
  container.innerHTML = state.events
    .map(
      (ev) => `
      <article class="card">
        <h3>${ev.title}</h3>
        <p><strong>Date:</strong> ${ev.date}</p>
        <p><strong>Location:</strong> ${ev.location}</p>
        <p><strong>RSVPs:</strong> ${ev.rsvpCount}</p>
        <button class="btn ${ev.joined ? 'btn-outline' : 'btn-primary'}" data-rsvp-id="${ev.id}">
          ${ev.joined ? 'Cancel RSVP' : 'RSVP Now'}
        </button>
      </article>
    `
    )
    .join('');

  container.querySelectorAll('[data-rsvp-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = state.events.find((e) => e.id === btn.dataset.rsvpId);
      if (!target) return;
      target.joined = !target.joined;
      target.rsvpCount += target.joined ? 1 : -1;
      saveState();
      renderEvents();
      showFeedback(target.joined ? `RSVP confirmed for ${target.title}.` : `RSVP cancelled.`);
    });
  });
};

const renderAnnouncements = () => {
  const container = document.getElementById('announcements-list');
  container.innerHTML = state.announcements
    .map(
      (a) => `
      <article class="card">
        <small>${a.date}</small>
        <h3>${a.title}</h3>
        <p>${a.body}</p>
      </article>
    `
    )
    .join('');
};

// Search & Filter Listeners
document.getElementById('member-search').addEventListener('input', renderMembers);
document.getElementById('committee-filter').addEventListener('change', renderMembers);

// Form Validation & Submission
const memberForm = document.getElementById('member-form');
memberForm.addEventListener('submit', (e) => {
  e.preventDefault();

  const fullName = memberForm.fullName.value.trim();
  const studentId = memberForm.studentId.value.trim();
  const email = memberForm.email.value.trim();
  const committee = memberForm.committee.value;

  const errors = {
    fullName: fullName.length < 3 ? 'Full name must be at least 3 characters.' : '',
    studentId: !/^\d{4}-\d{5}$/.test(studentId) ? 'Use format YYYY-NNNNN (e.g., 2024-00123).' : '',
    email: !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? 'Enter a valid email address.' : '',
    committee: !committee ? 'Please select a committee.' : '',
  };

  Object.entries(errors).forEach(([field, msg]) => {
    document.getElementById(`error-${field}`).textContent = msg;
  });

  if (Object.values(errors).some(Boolean)) {
    showFeedback('Please fix the highlighted form errors.', 'error');
    return;
  }

  state.members.unshift({
    id: `m-${Date.now()}`,
    fullName,
    studentId,
    email,
    committee,
  });

  saveState();
  memberForm.reset();
  renderDashboard();
  renderMembers();
  showFeedback(`${fullName} has been registered successfully!`);
  switchView('members');
});

// Initial Render
renderDashboard();
renderMembers();
renderEvents();
renderAnnouncements();
