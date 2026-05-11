const cardsRoot = document.getElementById('siteCards');
const recentContainer = document.getElementById('recentList');
const recentSection = document.getElementById('recent');
const statsEl = document.getElementById('stats');
const searchInput = document.getElementById('siteSearch');
const chipsRoot = document.getElementById('categoryChips');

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

function createCard(site, index, isCompact = false) {
  const card = document.createElement('article');
  card.className = 'card';

  const title = document.createElement('h2');
  title.textContent = site.title;

  const category = document.createElement('p');
  category.textContent = site.category;
  category.style.color = '#a5f3fc';
  category.style.fontWeight = '600';
  category.style.fontSize = '0.82rem';
  category.style.margin = '8px 0 0';
  category.textContent = `Category: ${site.category}`;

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
  quick.addEventListener('click', (ev) => {
    ev.preventDefault();
    trackRecent(site.title, index);
  });

  footer.append(link, quick);
  card.append(title, category, desc, footer);
  return card;
}

function renderSites(sites, query = '') {
  const lowered = query.trim().toLowerCase();
  cardsRoot.textContent = '';

  const visible = sites.filter((site) => {
    if (!lowered) return true;
    return `${site.title} ${site.url} ${site.description} ${site.category}`.toLowerCase().includes(lowered);
  });

  visible.forEach((site, index) => {
    cardsRoot.append(createCard(site, index));
  });

  statsEl.textContent = `${visible.length} visible · ${sites.length} total`;
}

let activeCategory = 'All';

function renderCategoryChips(sites) {
  const categories = Array.from(new Set(sites.map((site) => site.category))).sort();
  categories.unshift('All');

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

    if (category === 'All') {
      renderSites(allSites, searchInput.value);
    } else {
      renderSites(allSites.filter((site) => site.category === category), searchInput.value);
      }
    });

    chipsRoot.append(btn);
  });
}

function trackRecent(title, idx) {
  const key = 'western-portal-modern-recent';
  const raw = localStorage.getItem(key);
  const existing = raw ? JSON.parse(raw) : [];

  const next = [title, ...existing.filter((item) => item !== title)].slice(0, 4);
  localStorage.setItem(key, JSON.stringify(next));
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
  recentSites.forEach((site, idx) => {
    recentContainer.append(createCard(site, idx));
  });
}

async function loadSites() {
  try {
    const response = await fetch('sites.json');
    if (!response.ok) {
      throw new Error('data fetch failed');
    }
    const sites = await response.json();
    if (!Array.isArray(sites) || sites.length === 0) {
      throw new Error('no sites found');
    }
    return sites;
  } catch {
    return FALLBACK_SITES;
  }
}

let allSites = [];

searchInput.addEventListener('input', () => {
  if (activeCategory === 'All') {
    renderSites(allSites, searchInput.value);
    return;
  }

  renderSites(
    allSites.filter((site) => site.category === activeCategory),
    searchInput.value
  );
});

loadSites().then((sites) => {
  allSites = sites;
  renderCategoryChips(allSites);
  renderSites(allSites);

  const raw = localStorage.getItem('western-portal-modern-recent');
  const parsed = raw ? JSON.parse(raw) : [];
  renderRecent(Array.isArray(parsed) ? parsed : []);
});
