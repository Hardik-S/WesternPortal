const cardsRoot = document.getElementById('siteCards');
const recentContainer = document.getElementById('recentList');
const recentSection = document.getElementById('recent');
const usageSection = document.getElementById('usage');
const usageContainer = document.getElementById('usageList');
const statsEl = document.getElementById('stats');
const searchInput = document.getElementById('siteSearch');
const chipsRoot = document.getElementById('categoryChips');
const sortOrderSelect = document.getElementById('sortOrder');
const clearSearchBtn = document.getElementById('clearSearch');
const clearRecentBtn = document.getElementById('clearRecent');
const clearUsageBtn = document.getElementById('clearUsage');
const actionMessageEl = document.getElementById('actionMessage');

const RECENT_KEY = 'western-portal-modern-recent';
const USAGE_KEY = 'western-portal-modern-usage-counts';
const MAX_RECENT = 4;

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
let usageCounts = {};
let clearMessageTimeout;

function safeParseJson(raw, fallback = []) {
  try {
    const parsed = JSON.parse(raw);
    return parsed;
  } catch {
    return fallback;
  }
}

function safeParseObject(raw, fallback = {}) {
  const parsed = safeParseJson(raw, fallback);
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return fallback;
  }

  return parsed;
}

function safeParseArray(raw, fallback = []) {
  const parsed = safeParseJson(raw, fallback);
  return Array.isArray(parsed) ? parsed : fallback;
}

function normalizeSiteUrl(raw) {
  try {
    return new URL(raw);
  } catch {
    return null;
  }
}

function loadRecent() {
  const raw = localStorage.getItem(RECENT_KEY);
  if (!raw) {
    return [];
  }

  return safeParseArray(raw, [])
    .filter((entry) => typeof entry === 'string')
    .map((entry) => entry.trim())
    .filter(Boolean)
    .slice(0, MAX_RECENT);
}

function saveRecent(items) {
  localStorage.setItem(RECENT_KEY, JSON.stringify(items.slice(0, MAX_RECENT)));
}

function loadUsage() {
  const raw = localStorage.getItem(USAGE_KEY);
  if (!raw) {
    return {};
  }

  const parsed = safeParseObject(raw, {});
  const clean = {};

  Object.entries(parsed).forEach(([key, value]) => {
    const normalized = Number(value);
    if (typeof key === 'string' && Number.isFinite(normalized) && normalized > 0) {
      clean[key] = Math.trunc(normalized);
    }
  });

  return clean;
}

function saveUsage(map) {
  localStorage.setItem(USAGE_KEY, JSON.stringify(map));
}

function showActionMessage(message) {
  if (clearMessageTimeout) {
    clearTimeout(clearMessageTimeout);
  }

  actionMessageEl.textContent = message;
  clearMessageTimeout = setTimeout(() => {
    actionMessageEl.textContent = '';
  }, 1800);
}

function createButton(label, type = 'button', extraClass = 'muted-link') {
  if (type === 'a') {
    const link = document.createElement('a');
    link.textContent = label;
    link.className = extraClass;
    return link;
  }

  const button = document.createElement('button');
  button.type = type;
  button.textContent = label;
  button.className = extraClass;
  return button;
}

async function copyLink(url, label) {
  if (!url) {
    showActionMessage('No URL available to copy.');
    return;
  }

  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(url);
      showActionMessage(`Copied ${label} link.`);
      return;
    }

    const temp = document.createElement('textarea');
    temp.value = url;
    document.body.append(temp);
    temp.select();
    const ok = document.execCommand('copy');
    temp.remove();
    if (!ok) {
      throw new Error('legacy copy blocked');
    }

    showActionMessage(`Copied ${label} link.`);
  } catch {
    showActionMessage('Copy blocked in this browser; open link manually.');
  }
}

function trackRecent(title) {
  const existing = loadRecent();
  const next = [title, ...existing.filter((entry) => entry !== title)];
  saveRecent(next);
  renderRecent(next);
}

function trackUsage(title) {
  const current = loadUsage();
  current[title] = (Number(current[title]) || 0) + 1;
  usageCounts = current;
  saveUsage(current);
  renderUsageCardsFromCounts(current);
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

  const launchCount = usageCounts[site.title] || 0;
  const usagePill = document.createElement('p');
  usagePill.className = 'muted-note';
  usagePill.textContent = `Opened ${launchCount} time${launchCount === 1 ? '' : 's'}.`;

  const footer = document.createElement('footer');
  footer.className = 'card-actions';

  const link = createButton('Open', 'a', 'btn');
  link.href = site.url;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.setAttribute('aria-label', `Open ${site.title}`);
  link.addEventListener('click', () => {
    trackUsage(site.title);
    trackRecent(site.title);
    renderSites(searchInput.value);
  });

  const quick = createButton(`Mark ${site.title} as used`, 'button', 'muted-link');
  quick.setAttribute('aria-label', `Mark ${site.title} as used`);
  quick.addEventListener('click', (ev) => {
    ev.preventDefault();
    trackRecent(site.title);
    renderSites(searchInput.value);
    showActionMessage(`Marked ${site.title} as used.`);
  });

  const copy = createButton('Copy link', 'button', 'muted-link');
  copy.setAttribute('aria-label', `Copy ${site.title} URL`);
  copy.addEventListener('click', (ev) => {
    ev.preventDefault();
    copyLink(site.url, site.title);
  });

  footer.append(link, quick, copy);
  card.append(title, category, desc, usagePill, footer);
  return card;
}

function renderUsageCardsFromCounts(counts) {
  const ranked = Object.entries(counts)
    .map(([title, count]) => {
      const site = allSites.find((item) => item.title === title);
      return site ? { ...site, count } : null;
    })
    .filter(Boolean)
    .sort((a, b) => b.count - a.count || a.title.localeCompare(b.title))
    .slice(0, 3);

  if (!ranked.length) {
    usageSection.hidden = true;
    usageContainer.textContent = '';
    clearUsageBtn.hidden = true;
    return;
  }

  usageSection.hidden = false;
  usageContainer.textContent = '';
  clearUsageBtn.hidden = false;

  ranked.forEach((site) => {
    const card = document.createElement('article');
    card.className = 'card';

    const title = document.createElement('h2');
    title.textContent = site.title;

    const count = document.createElement('p');
    count.textContent = `${site.count} launch${site.count === 1 ? '' : 'es'} in total`;

    const footer = document.createElement('footer');
    footer.className = 'card-actions';

    const open = createButton('Open', 'a', 'btn');
    open.href = site.url;
    open.target = '_blank';
    open.rel = 'noopener noreferrer';
    open.setAttribute('aria-label', `Open ${site.title}`);
    open.addEventListener('click', () => {
      trackUsage(site.title);
      trackRecent(site.title);
      renderSites(searchInput.value);
    });

    const copy = createButton('Copy link', 'button', 'muted-link');
    copy.setAttribute('aria-label', `Copy ${site.title} URL`);
    copy.addEventListener('click', (ev) => {
      ev.preventDefault();
      copyLink(site.url, site.title);
    });

    footer.append(open, copy);
    card.append(title, count, footer);
    usageContainer.append(card);
  });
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
    return next;
  }

  if (mode === 'category') {
    next.sort((a, b) => {
      const categorySort = a.category.localeCompare(b.category);
      return categorySort !== 0 ? categorySort : a.title.localeCompare(b.title);
    });
    return next;
  }

  if (mode === 'usage') {
    next.sort((a, b) => {
      const aCount = usageCounts[a.title] || 0;
      const bCount = usageCounts[b.title] || 0;
      if (bCount !== aCount) {
        return bCount - aCount;
      }
      return a.title.localeCompare(b.title);
    });
    return next;
  }

  next.sort((a, b) => a.title.localeCompare(b.title));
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

    const safeUrl = normalizeSiteUrl(site.url);
    const normalizedUrl = safeUrl ? safeUrl.toString() : site.url;
    return `${site.title} ${normalizedUrl} ${site.description} ${site.category}`.toLowerCase().includes(lowered);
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
  renderUsageCardsFromCounts(usageCounts);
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

function syncControls() {
  const recent = loadRecent();
  clearRecentBtn.hidden = recent.length === 0;
  renderRecent(recent);
  usageCounts = loadUsage();
  renderUsageCardsFromCounts(usageCounts);
  clearUsageBtn.hidden = Object.keys(usageCounts).length === 0;
  renderSites(searchInput.value);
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
    syncControls();
    showActionMessage('Recent launch list cleared.');
  });

  clearUsageBtn.addEventListener('click', () => {
    localStorage.removeItem(USAGE_KEY);
    usageCounts = {};
    syncControls();
    showActionMessage('Usage counters cleared.');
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
  usageCounts = loadUsage();
  renderCategoryChips(allSites);
  syncControls();
  renderSites(searchInput.value);
});