const cardsRoot = document.getElementById('siteCards');
const recentContainer = document.getElementById('recentList');
const recentSection = document.getElementById('recent');
const statsEl = document.getElementById('stats');
const searchInput = document.getElementById('siteSearch');
const chipsRoot = document.getElementById('categoryChips');
const sortOrderSelect = document.getElementById('sortOrder');
const clearSearchBtn = document.getElementById('clearSearch');
const clearRecentBtn = document.getElementById('clearRecent');

const RECENT_KEY = 'western-portal-modern-recent';
const FALLBACK_SITES = [
  {
    title: 'Western University Home',
    url: 'https://www.uwo.ca/',
    category: 'Official',
    description: 'Official announcements, policies, and campus landing pages.'
  },
  {
    title: 'Student Services',
    url: 'https://student.uwo.ca/',
    category: 'Academics',
    description: 'Registration, academic records, and student support links.'
  },
  {
    title: 'OWL',
    url: 'https://owl.uwo.ca/portal',
    category: 'Academics',
    description: 'Digital learning portal for courses and course resources.'
  }
];

let allSites = [];
let activeCategory = 'All';

function safeParseArray(raw, fallback = []) {
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function loadRecent() {
  const raw = localStorage.getItem(RECENT_KEY);
  if (!raw) {
    return [];
  }

  const parsed = safeParseArray(raw, []);
  return parsed
    .filter((entry) => typeof entry === 'string')
    .map((entry) => entry.trim())
    .filter(Boolean);
}

function saveRecent(items) {
  localStorage.setItem(RECENT_KEY, JSON.stringify(items.slice(0, 4)));
}

function createCard(site) {
  const card = document.createElement('article');
  card.className = 'card';

  const title = document.createElement('h2');
  title.textContent = site.title;

  const category = document.createElement('p');
  category.textContent = `Category: ${site.category}`;
  category.style.color = '#a5f3fc';
  category.style.fontWeight = '600';
  category.style.fontSize = '0.82rem';
  category.style.margin = '8px 0 0';

  const desc = document.createElement('p');
  desc.textContent = site.description;

  const footer = document.createElement('footer');
  const link = document.createElement('a');
  link.className = 'btn';
  link.href = site.url;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.textContent = 'Open';

  const quick = document.createElement('button');
  quick.type = 'button';
  quick.className = 'muted-link';
  quick.textContent = 'Mark as used';
  quick.setAttribute('aria-label', `Mark ${site.title} as used`);
  quick.addEventListener('click', (ev) => {
    ev.preventDefault();
    trackRecent(site.title);
  });

  footer.append(link, quick);
  card.append(title, category, desc, footer);
  return card;
}

function renderEmptyState(message) {
  cardsRoot.textContent = '';
  const panel = document.createElement('div');
  panel.className = 'empty-state';
  panel.textContent = message;
  cardsRoot.append(panel);
}

function applySort(sites) {
  const mode = sortOrderSelect.value;
  const next = [...sites];

  if (mode === 'title-desc') {
    next.sort((a, b) => b.title.localeCompare(a.title));
  } else if (mode === 'category') {
    next.sort((a, b) => {
      const categorySort = a.category.localeCompare(b.category);
      return categorySort !== 0 ? categorySort : a.title.localeCompare(b.title);
    });
  } else {
    next.sort((a, b) => a.title.localeCompare(b.title));
  }

  return next;
}

function getMatches(sites, query) {
  const lowered = query.trim().toLowerCase();
  return sites.filter((site) => {
    if (activeCategory !== 'All' && site.category !== activeCategory) {
      return false;
    }

    if (!lowered) {
      return true;
    }

    return `${site.title} ${site.url} ${site.description} ${site.category}`.toLowerCase().includes(lowered);
  });
}

function renderSites(query = '') {
  const matches = applySort(getMatches(allSites, query));
  cardsRoot.textContent = '';

  if (matches.length === 0) {
    renderEmptyState('No destination matches your filters. Try clearing search or switching category.');
    statsEl.textContent = `0 visible · ${allSites.length} total`;
    return;
  }

  matches.forEach((site) => {
    cardsRoot.append(createCard(site));
  });

  statsEl.textContent = `${matches.length} visible · ${allSites.length} total`;
}

function renderCategoryChips(sites) {
  const categories = Array.from(new Set(sites.map((site) => site.category))).sort();
  categories.unshift('All');
  chipsRoot.textContent = '';

  categories.forEach((category) => {
    const btn = document.createElement('button');
    btn.className = 'chip';
    btn.type = 'button';
    btn.textContent = category;
    btn.setAttribute('aria-pressed', String(category === 'All'));

    btn.addEventListener('click', () => {
      chipsRoot.querySelectorAll('.chip').forEach((chip) => chip.setAttribute('aria-pressed', 'false'));
      btn.setAttribute('aria-pressed', 'true');
      activeCategory = category;
      renderSites(searchInput.value);
    });

    chipsRoot.append(btn);
  });
}

function trackRecent(title) {
  const existing = loadRecent();
  const next = [title, ...existing.filter((entry) => entry !== title)];
  saveRecent(next);
  renderRecent(next);
}

function renderRecent(items) {
  const recentSites = allSites.filter((site) => items.includes(site.title));
  if (recentSites.length === 0) {
    recentSection.hidden = true;
    return;
  }

  recentSection.hidden = false;
  recentContainer.textContent = '';
  recentSites.forEach((site) => {
    recentContainer.append(createCard(site));
  });
}

function syncClearRecentVisibility() {
  const recent = loadRecent();
  clearRecentBtn.hidden = recent.length === 0;
  renderRecent(recent);
}

function setupEvents() {
  searchInput.addEventListener('input', () => {
    renderSites(searchInput.value);
  });

  clearSearchBtn.addEventListener('click', () => {
    searchInput.value = '';
    renderSites('');
    searchInput.focus();
  });

  sortOrderSelect.addEventListener('change', () => {
    renderSites(searchInput.value);
  });

  clearRecentBtn.addEventListener('click', () => {
    localStorage.removeItem(RECENT_KEY);
    syncClearRecentVisibility();
    renderSites(searchInput.value);
  });
}

async function loadSites() {
  try {
    const response = await fetch('sites.json');
    if (!response.ok) {
      throw new Error('data fetch failed');
    }

    const raw = await response.text();
    const sites = safeParseArray(raw, []);
    if (sites.length === 0) {
      throw new Error('empty sites payload');
    }

    return sites;
  } catch {
    return FALLBACK_SITES;
  }
}

setupEvents();

loadSites().then((sites) => {
  allSites = sites;
  renderCategoryChips(allSites);
  renderSites(searchInput.value);
  syncClearRecentVisibility();
});
