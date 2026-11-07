/**
 * CampusFind — Navigation Bar Builder
 * Dynamically builds the navigation bar based on auth state and role.
 * Depends on api.js (it must be loaded first so the global `api` exists).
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
    { href: '/matches.html', label: 'Matches', icon: '🔗' },
    { href: '/notifications.html', label: 'Notifications', icon: '🔔' },
  ],
  admin: [
    { href: '/', label: 'Home', icon: '🏠' },
    { href: '/browse.html?type=lost', label: 'Browse Lost', icon: '📋' },
    { href: '/browse.html?type=found', label: 'Browse Found', icon: '📦' },
    { href: '/report-lost.html', label: 'Report Lost', icon: '➕', class: 'btn-primary' },
    { href: '/report-found.html', label: 'Report Found', icon: '📍', class: 'btn-secondary' },
    { href: '/my-reports.html', label: 'My Reports', icon: '📂' },
    { href: '/matches.html', label: 'Matches', icon: '🔗' },
    { href: '/notifications.html', label: 'Notifications', icon: '🔔' },
    { href: '/admin.html', label: 'Dashboard', icon: '⚙️', class: 'btn-secondary' },
  ],
};

function escapeHtml(text) {
  return String(text ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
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

  const desktopLinks = links.map(link => {
    const classes = ['navbar-link'];
    if (link.class) classes.push(link.class);
    if (link.href === '/notifications.html') {
      return `<li><a href="${link.href}" class="${classes.join(' ')}"><span aria-hidden="true">${link.icon}</span> ${link.label}<span id="nav-notif-badge" class="notification-badge" style="display: none;">0</span></a></li>`;
    }
    return `<li><a href="${link.href}" class="${classes.join(' ')}"><span aria-hidden="true">${link.icon}</span> ${link.label}</a></li>`;
  }).join('');

  const mobileList = role === 'guest' ? links.filter(link => !link.class) : links;

  const mobileLinks = mobileList.map(link => {
    const classes = ['navbar-link'];
    if (link.class && !['btn-primary', 'btn-secondary'].includes(link.class)) classes.push(link.class);
    if (link.href === '/notifications.html') {
      return `<li><a href="${link.href}" class="${classes.join(' ')}"><span aria-hidden="true">${link.icon}</span> ${link.label}<span id="mobile-nav-notif-badge" class="notification-badge" style="display: none;">0</span></a></li>`;
    }
    return `<li><a href="${link.href}" class="${classes.join(' ')}"><span aria-hidden="true">${link.icon}</span> ${link.label}</a></li>`;
  }).join('');

  let userSection = '';
  let mobileUserSection = '';

  if (role !== 'guest') {
    const initials = escapeHtml(getInitials(user?.full_name));
    const userName = escapeHtml(user?.full_name || 'User');

    userSection = `<li class="navbar-user">${buildUserDropdown(initials, userName)}</li>`;
    mobileUserSection = `<li class="navbar-user">${buildUserDropdown(initials, userName)}</li>`;
  } else {
    mobileUserSection = `
      <li class="navbar-mobile-auth">
        <a href="/login.html" class="btn btn-primary w-full"><span aria-hidden="true">🔐</span> Login</a>
        <a href="/register.html" class="btn btn-secondary w-full"><span aria-hidden="true">📝</span> Register</a>
      </li>
    `;
  }

  return `
    <nav class="navbar" aria-label="Main navigation">
      <div class="navbar-container">
        <a href="/" class="navbar-brand"><span class="navbar-brand-icon" aria-hidden="true">CF</span><span>CampusFind</span></a>
        <ul class="navbar-menu">${desktopLinks}${userSection}</ul>
        <button class="navbar-toggle" aria-label="Toggle navigation menu" aria-expanded="false" aria-controls="mobile-menu" type="button"><span class="navbar-toggle-line"></span><span class="navbar-toggle-line"></span><span class="navbar-toggle-line"></span></button>
      </div>
      <div class="navbar-mobile-menu" id="mobile-menu">
        <ul class="navbar-menu">${mobileLinks}${mobileUserSection}</ul>
      </div>
    </nav>
  `;
}

let notifInterval = null;

async function updateNotificationBadge() {
  try {
    const res = await api.get('/notifications');
    if (!res.error) {
      const count = res.unread_count || 0;
      const badges = [document.getElementById('nav-notif-badge'), document.getElementById('mobile-nav-notif-badge')];
      badges.forEach(badge => {
        if (badge) {
          if (count > 0) {
            badge.textContent = count > 99 ? '99+' : count;
            badge.style.display = 'inline-block';
          } else {
            badge.style.display = 'none';
          }
        }
      });
    }
  } catch (err) {
    // Suppress background poll errors
  }
}

async function initNav() {
  let navContainer = document.getElementById('main-nav');
  if (!navContainer) {
    navContainer = document.createElement('header');
    navContainer.id = 'main-nav';
    document.body.insertBefore(navContainer, document.body.firstChild);
  }

  let user = null;
  let role = 'guest';

  try {
    const response = await api.getCurrentUser();
    if (response && !response.error) {
      user = response.user || response;
      role = getUserRole(user);
    }
  } catch (err) {
    role = 'guest';
  }

  navContainer.innerHTML = buildNavHTML(role, user);
  setupNavListeners();

  if (role !== 'guest') {
    await updateNotificationBadge();
    if (notifInterval) clearInterval(notifInterval);
    notifInterval = setInterval(updateNotificationBadge, 30000);
  }

  return user;
}

function setupNavListeners() {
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

  document.querySelectorAll('.logout-btn').forEach(btn => {
    btn.addEventListener('click', async (e) => {
      e.preventDefault();
      try {
        if (notifInterval) clearInterval(notifInterval);
        await api.logout();
        window.location.href = '/login.html';
      } catch (err) {
        console.error('Logout failed:', err);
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

  document.querySelectorAll('.navbar-link').forEach(link => {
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
