/**
 * CampusFind — Navigation Bar Builder
 */

const NAV_LINKS = {
  guest: [
    { href: '/', label: 'Home', icon: '🏠' },
    { href: '/browse.html', label: 'Browse', icon: '🔍' },
    { href: '/login.html', label: 'Login', icon: '🔐', class: 'btn-primary' },
    { href: '/register.html', label: 'Register', icon: '📝', class: 'btn-secondary' },
  ],
  user: [
    { href: '/', label: 'Home', icon: '🏠' },
    { href: '/browse.html?type=lost', label: 'Browse Lost', icon: '📋' },
    { href: '/browse.html?type=found', label: 'Browse Found', icon: '📦' },
    { href: '/report-lost.html', label: 'Report Lost', icon: '➕', class: 'btn-primary' },
    { href: '/report-found.html', label: 'Report Found', icon: '📍', class: 'btn-secondary' },
    { href: '/my-reports.html', label: 'My Reports', icon: '📂' },
    { href: '/my-claims.html', label: 'My Claims', icon: '📋' },
    { href: '/matches.html', label: 'Matches', icon: '🔗' },
    { href: '/notifications.html', label: 'Notifications', icon: '🔔' },
  ],
  admin: [
    { href: '/', label: 'Home', icon: '🏠' },
    { href: '/browse.html?type=lost', label: 'Browse Lost', icon: '📋' },
    { href: '/browse.html?type=found', label: 'Browse Found', icon: '📦' },
    { href: '/admin-claims.html', label: 'Claim Review', icon: '⚖️', class: 'btn-primary' },
    { href: '/my-reports.html', label: 'My Reports', icon: '📂' },
    { href: '/my-claims.html', label: 'My Claims', icon: '📋' },
    { href: '/matches.html', label: 'Matches', icon: '🔗' },
    { href: '/notifications.html', label: 'Notifications', icon: '🔔' },
    { href: '/admin.html', label: 'Dashboard', icon: '⚙️', class: 'btn-secondary' },
  ],
};

// These four links are grouped under one "My Activity" dropdown (desktop)
// and one "My Activity" heading (phone menu).
const ACTIVITY_HREFS = ['/my-reports.html', '/my-claims.html', '/matches.html', '/notifications.html'];

function isActivityLink(link) {
  return ACTIVITY_HREFS.includes(link.href);
}

// One normal navbar link (used in the top bar and the phone menu).
// badgeId is only used for Notifications, which shows an unread count.
function navLinkHtml(link, badgeId) {
  const classes = ['navbar-link'];
  if (link.class) classes.push(link.class);
  const badge = link.href === '/notifications.html' && badgeId
    ? `<span class="notification-badge" id="${badgeId}" hidden>0</span>`
    : '';
  return `<li><a href="${link.href}" class="${classes.join(' ')}"><span aria-hidden="true">${link.icon}</span> ${escapeHtml(link.label)}${badge}</a></li>`;
}

// The "My Activity" dropdown: one button that opens a list of the four links.
// The unread count shows on the button and again next to Notifications.
function buildActivityDropdown(activityLinks) {
  if (!activityLinks.length) return '';
  const items = activityLinks.map(link => {
    const badge = link.href === '/notifications.html'
      ? '<span class="notification-badge" id="nav-notif-badge-item" hidden>0</span>'
      : '';
    return `<li><a href="${link.href}" class="navbar-activity-item"><span aria-hidden="true">${link.icon}</span> ${escapeHtml(link.label)}${badge}</a></li>`;
  }).join('');
  return `
    <li class="navbar-activity">
      <button class="navbar-link navbar-activity-btn" type="button" aria-expanded="false" aria-haspopup="true" aria-controls="activity-menu">
        <span aria-hidden="true">🗂️</span> My Activity<span class="notification-badge" id="nav-notif-badge" hidden>0</span>
        <svg class="navbar-activity-caret" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true" focusable="false"><polyline points="6 9 12 15 18 9"></polyline></svg>
      </button>
      <ul class="navbar-activity-menu" id="activity-menu">${items}</ul>
    </li>
  `;
}

function escapeHtml(text) {
  return String(text ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function getInitials(name) {
  if (!name) return '?';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
}

function getUserRole(user) {
  if (!user) return 'guest';
  if (user.role === 'admin') return 'admin';
  return 'user';
}

function buildUserDropdown(initials, userName) {
  return `
    <button class="navbar-user-btn" aria-expanded="false" type="button">
      <span class="navbar-user-avatar" aria-hidden="true">${initials}</span>
      <span>${userName}</span>
      <svg class="navbar-user-caret" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true" focusable="false"><polyline points="6 9 12 15 18 9"></polyline></svg>
    </button>
    <ul class="navbar-user-dropdown">
      <li><a href="/profile.html" class="navbar-user-dropdown-item"><span aria-hidden="true">👤</span> Profile</a></li>
      <li class="navbar-user-dropdown-divider" role="separator"></li>
      <li><button class="navbar-user-dropdown-item logout-btn" type="button"><span aria-hidden="true">🚪</span> Logout</button></li>
    </ul>
  `;
}

function buildNavHTML(role, user) {
  const links = NAV_LINKS[role] || NAV_LINKS.guest;

  // The four "activity" links are grouped; every other link stays in the top bar.
  const activityLinks = links.filter(isActivityLink);

  // Desktop: the dropdown takes the place of the first activity link.
  let activityPlaced = false;
  const desktopLinks = links.map(link => {
    if (isActivityLink(link)) {
      if (activityPlaced) return '';
      activityPlaced = true;
      return buildActivityDropdown(activityLinks);
    }
    return navLinkHtml(link);
  }).join('');

  // Phone menu: the normal links first, then the activity links under a heading.
  const mobileMainLinks = links.filter(link => !isActivityLink(link)).map(link => navLinkHtml(link)).join('');
  const mobileActivityGroup = activityLinks.length ? `
    <li class="navbar-mobile-group">
      <p class="navbar-mobile-heading" id="mobile-activity-heading">My Activity</p>
      <ul class="navbar-mobile-sublist" aria-labelledby="mobile-activity-heading">
        ${activityLinks.map(link => navLinkHtml(link, 'mobile-notif-badge')).join('')}
      </ul>
    </li>` : '';
  const mobileLinks = mobileMainLinks + mobileActivityGroup;

  const userSectionDesktop = user ? `
    <div class="navbar-user desktop-only">
      ${buildUserDropdown(getInitials(user.full_name), escapeHtml(user.full_name))}
    </div>
  ` : '';

  const userSectionMobile = user ? `
    <div class="navbar-user mobile-only" style="padding: var(--space-md) var(--space-lg); border-top: 1px solid var(--border-light);">
      <div style="display: flex; align-items: center; gap: var(--space-sm); margin-bottom: var(--space-sm);">
        <span class="navbar-user-avatar" aria-hidden="true">${getInitials(user.full_name)}</span>
        <strong>${escapeHtml(user.full_name)}</strong>
      </div>
      <ul style="list-style: none; display: flex; flex-direction: column; gap: var(--space-xs);">
        <li><a href="/profile.html" class="navbar-link"><span aria-hidden="true">👤</span> Profile</a></li>
        <li><button class="navbar-link logout-btn" type="button" style="background: none; border: none; width: 100%; text-align: left; cursor: pointer; font: inherit;"><span aria-hidden="true">🚪</span> Logout</button></li>
      </ul>
    </div>
  ` : '';

  return `
    <nav class="navbar" aria-label="Main Navigation">
      <div class="container navbar-container">
        <a href="/" class="navbar-brand">
          <span class="navbar-brand-icon" aria-hidden="true">CF</span>
          <span>CampusFind</span>
        </a>

        <ul class="navbar-menu desktop-only">
          ${desktopLinks}
        </ul>

        <div style="display: flex; align-items: center; gap: var(--space-sm);">
          ${userSectionDesktop}
          <button class="navbar-toggle mobile-only" aria-expanded="false" aria-controls="mobile-menu" aria-label="Toggle navigation menu" type="button">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>
          </button>
        </div>
      </div>

      <div id="mobile-menu" class="navbar-mobile-menu">
        <ul class="navbar-menu">
          ${mobileLinks}
        </ul>
        ${userSectionMobile}
      </div>
    </nav>
  `;
}

function closeActivityMenu() {
  const menu = document.getElementById('activity-menu');
  const btn = document.querySelector('.navbar-activity-btn');
  if (menu) menu.classList.remove('show');
  if (btn) btn.setAttribute('aria-expanded', 'false');
}

// Registered only once, because initNav() can run again from refreshNav().
let activityCloseListenersAdded = false;
function setupActivityCloseListeners() {
  if (activityCloseListenersAdded) return;
  activityCloseListenersAdded = true;

  // Click anywhere outside the dropdown closes it
  document.addEventListener('click', (e) => {
    const wrapper = document.querySelector('.navbar-activity');
    if (wrapper && !wrapper.contains(e.target)) closeActivityMenu();
  });

  // Escape closes it and puts the focus back on the button
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    const menu = document.getElementById('activity-menu');
    if (menu && menu.classList.contains('show')) {
      closeActivityMenu();
      const btn = document.querySelector('.navbar-activity-btn');
      if (btn) btn.focus();
    }
  });
}

let notifInterval = null;

async function updateNotificationBadge() {
  try {
    const res = await api.get('/notifications');
    if (!res.error && typeof res.unread_count === 'number') {
      const count = res.unread_count;
      ['nav-notif-badge', 'nav-notif-badge-item', 'mobile-notif-badge'].forEach(id => {
        const badge = document.getElementById(id);
        if (badge) {
          if (count > 0) {
            badge.textContent = count > 99 ? '99+' : count;
            badge.hidden = false;
          } else {
            badge.hidden = true;
          }
        }
      });
    }
  } catch (err) {}
}

async function initNav() {
  const navContainer = document.getElementById('main-nav');
  if (!navContainer) return;

  let currentUser = null;
  try {
    const userRes = await api.getCurrentUser();
    if (userRes && !userRes.error) {
      currentUser = userRes.user;
    }
  } catch (err) {}

  const role = getUserRole(currentUser);
  navContainer.innerHTML = buildNavHTML(role, currentUser);

  if (currentUser) {
    updateNotificationBadge();
    if (notifInterval) clearInterval(notifInterval);
    notifInterval = setInterval(updateNotificationBadge, 30000);
  }

  const toggleBtn = document.querySelector('.navbar-toggle');
  const mobileMenu = document.getElementById('mobile-menu');

  if (toggleBtn && mobileMenu) {
    toggleBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const isOpen = mobileMenu.classList.toggle('open');
      toggleBtn.setAttribute('aria-expanded', isOpen);
    });

    mobileMenu.querySelectorAll('.navbar-link, .btn').forEach(link => {
      link.addEventListener('click', () => {
        mobileMenu.classList.remove('open');
        toggleBtn.setAttribute('aria-expanded', 'false');
      });
    });

    document.addEventListener('click', (e) => {
      if (mobileMenu.classList.contains('open') &&
        !mobileMenu.contains(e.target) &&
        !toggleBtn.contains(e.target)) {
        mobileMenu.classList.remove('open');
        toggleBtn.setAttribute('aria-expanded', 'false');
      }
    });
  }

  const userMenus = document.querySelectorAll('.navbar-user');

  userMenus.forEach(menu => {
    const btn = menu.querySelector('.navbar-user-btn');
    const dropdown = menu.querySelector('.navbar-user-dropdown');
    if (!btn || !dropdown) return;

    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      closeActivityMenu();
      const isOpen = dropdown.classList.toggle('show');
      btn.setAttribute('aria-expanded', isOpen);
    });
  });

  document.addEventListener('click', (e) => {
    userMenus.forEach(menu => {
      const btn = menu.querySelector('.navbar-user-btn');
      const dropdown = menu.querySelector('.navbar-user-dropdown');
      if (dropdown && dropdown.classList.contains('show') && !menu.contains(e.target)) {
        dropdown.classList.remove('show');
        if (btn) btn.setAttribute('aria-expanded', 'false');
      }
    });
  });

  // "My Activity" dropdown (desktop)
  const activityBtn = document.querySelector('.navbar-activity-btn');
  const activityMenu = document.getElementById('activity-menu');
  if (activityBtn && activityMenu) {
    activityBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      // Close the user menu first so only one dropdown is open at a time
      document.querySelectorAll('.navbar-user-dropdown.show').forEach(d => {
        d.classList.remove('show');
        const userBtn = d.parentElement.querySelector('.navbar-user-btn');
        if (userBtn) userBtn.setAttribute('aria-expanded', 'false');
      });
      const isOpen = activityMenu.classList.toggle('show');
      activityBtn.setAttribute('aria-expanded', isOpen);
    });
  }
  setupActivityCloseListeners();

  document.querySelectorAll('.logout-btn').forEach(btn => {
    btn.addEventListener('click', async (e) => {
      e.preventDefault();
      try {
        if (notifInterval) clearInterval(notifInterval);
        await api.logout();
        window.location.href = '/login.html';
      } catch (err) {
        alert('Logout failed. Please try again.');
      }
    });
  });

  highlightActiveLink();
}

function markActive(link) {
  link.classList.add('active');
  link.setAttribute('aria-current', 'page');
}

function highlightActiveLink() {
  const currentPath = window.location.pathname;
  const currentSearch = window.location.search;

  document.querySelectorAll('.navbar-link, .navbar-activity-item').forEach(link => {
    const href = link.getAttribute('href');
    if (!href || href === '#') return;

    if (href === '/') {
      if (currentPath === '/' || currentPath === '/index.html') markActive(link);
      return;
    }

    if (href.includes('browse.html')) {
      if (currentPath.includes('browse.html')) {
        const linkType = new URL(href, window.location.origin).searchParams.get('type');
        const currentType = new URLSearchParams(currentSearch).get('type');
        if (linkType === currentType) markActive(link);
      }
      return;
    }

    if (currentPath === href.split('?')[0]) {
      markActive(link);
    }
  });

  // If the current page is inside "My Activity", highlight the dropdown button too
  const activeItem = document.querySelector('.navbar-activity-item.active');
  const activityBtn = document.querySelector('.navbar-activity-btn');
  if (activeItem && activityBtn) activityBtn.classList.add('active');
}

function refreshNav() {
  return initNav();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initNav);
} else {
  initNav();
}

window.Nav = { initNav, refreshNav };