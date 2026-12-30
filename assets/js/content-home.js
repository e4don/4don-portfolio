/* Digital Lab home — localized editorial content and selected public catalog entries. */
(function () {
  const iconBySlug = {
    '4don-portfolio': 'fa-code',
    'rmv-morning-display': 'fa-map-marked-alt',
    'pi-hole-setup': 'fa-network-wired',
  };

  async function loadJson(path) {
    const response = await fetch(path, { cache: 'no-store' });
    if (!response.ok) throw new Error(`Failed to load ${path} (${response.status})`);
    return response.json();
  }

  function setText(id, value, arrow = false) {
    const el = document.getElementById(id);
    if (!el || typeof value !== 'string') return;
    el.textContent = value;
    if (arrow) {
      const symbol = document.createElement('span');
      symbol.setAttribute('aria-hidden', 'true');
      symbol.textContent = ' →';
      el.append(symbol);
    }
  }

  function setMeta(name, value) {
    if (!value) return;
    document.querySelectorAll(`meta[name="${name}"], meta[property="${name}"]`)
      .forEach((el) => el.setAttribute('content', value));
  }

  function renderHome(data) {
    const title = `4DON — ${data.meta.title}`;
    document.title = title;
    setMeta('og:title', title);
    setMeta('twitter:title', title);
    ['description', 'og:description', 'twitter:description'].forEach(
      (key) => setMeta(key, data.meta.description)
    );

    const { hero, projects, person } = data;
    setText('lab-label', hero.label);
    setText('lab-headline-main', hero.headline);
    setText('lab-headline-accent', hero.accent);
    setText('lab-intro', hero.text);
    setText('lab-projects-cta', hero.projectsCta, true);
    setText('lab-about-cta', hero.aboutCta);
    document.getElementById('lab-hero-image').alt = hero.imageAlt;
    setText('lab-projects-title', projects.title);
    setText('lab-projects-intro', projects.intro);
    setText('lab-all-projects', projects.allCta, true);
    setText('lab-person-title', person.title);
    setText('lab-person-role', person.role);
    setText('lab-person-text', person.text);
    setText('lab-person-cta', person.aboutCta, true);
    setText('lab-contact-cta', person.contactCta, true);
  }

  function renderProjects(settings, catalog, lang) {
    const grid = document.getElementById('lab-project-grid');
    const cards = new Map((Array.isArray(catalog) ? catalog : [])
      .filter((card) => card.visibility === 'public' && card.kind === 'project')
      .map((card) => [card.slug, card]));

    const selected = settings.featuredSlugs.map((slug) => cards.get(slug)).filter(Boolean);
    const fragment = document.createDocumentFragment();

    // Render catalog titles/descriptions via textContent; do not copy private screenshots or links.
    for (const card of selected) {
      const article = document.createElement('article');
      article.className = 'lab-project-card';
      const icon = document.createElement('span');
      icon.className = 'icon solid lab-project-card__icon ' + (iconBySlug[card.slug] || 'fa-code');
      icon.setAttribute('aria-hidden', 'true');
      const heading = document.createElement('h3');
      heading.textContent = card.title;
      const description = document.createElement('p');
      description.textContent = card.description;
      const tags = document.createElement('ul');
      tags.className = 'lab-project-card__tags';
      for (const tag of (Array.isArray(card.tags) ? card.tags.slice(0, 3) : [])) {
        const li = document.createElement('li');
        li.textContent = tag;
        tags.append(li);
      }

      const link = document.createElement('a');
      link.className = 'lab-text-link lab-project-card__link';
      const href = new URL('projects/project.html', document.baseURI);
      href.searchParams.set('slug', card.slug);
      href.searchParams.set('lang', lang);
      link.href = href.href;
      link.textContent = settings.cardCta + ' →';
      link.setAttribute('aria-label', settings.cardCta + ': ' + card.title);
      article.append(icon, heading, description, tags, link);
      fragment.append(article);
    }

    // Catalog failures must not leave the landing page without a working link.
    if (!selected.length) {
      const link = document.createElement('a');
      link.href = 'projects.html';
      link.textContent = settings.fallback;
      fragment.append(link);
    }
    grid.replaceChildren(fragment);
  }

  let renderRequest = 0;
  async function update(lang) {
    const request = ++renderRequest;
    try {
      const [home, catalog] = await Promise.all([
        loadJson(`content/${lang}/home.json`),
        loadJson(`content/${lang}/projects.cards.json`).catch((error) => {
          console.error('[content-home] catalog unavailable:', error);
          return [];
        }),
      ]);
      if (request !== renderRequest) return;
      renderHome(home);
      renderProjects(home.projects, catalog, lang);
    } catch (error) {
      if (request === renderRequest) console.error('[content-home] render failed:', error);
    }
  }

  window.i18n?.onChange?.(update);
  const initialLang = window.i18n?.getLang?.();
  if (initialLang) update(initialLang);
})();
