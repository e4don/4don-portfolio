/* 4don - Projects Loader (v1.9 keys)
   Loads language-specific project card data and renders project cards
   using the HTML5 UP Massively layout.

   Data sources:
   - DE cards:  content/de/projects.cards.json
   - EN cards:  content/en/projects.cards.json

   This script is responsible ONLY for:
   - Loading the cards data (language-aware)
   - Rendering cards
   - Search + Tag filtering
   - URL sync (q + tag)
   - SPA-like back navigation restore (search/tag + scroll)
   - i18n-ready UI text via window.i18n.t()

   v1.9 i18n change:
   - Listing UI strings moved from projects.* to projects.list.*
*/

(function () {
  const grid = document.getElementById('projectsGrid');
  if (!grid) return;

  // UI controls (optional; script works even if some are missing)
  const searchEl = document.getElementById('projectSearch');
  const tagEl = document.getElementById('tagFilter');
  const resetEl = document.getElementById('resetFilters');
  const metaEl = document.getElementById('projectsMeta');

  // Fallback image for missing / 404 project images
  const FALLBACK_IMG = 'assets/images/projects/fallback.png';

  // =========================================================
  // SPA-like restore keys (sessionStorage)
  // =========================================================
  const KEY_STATE = 'projects.uiState'; // JSON: { q, tag }
  const KEY_SCROLL = 'projects.scrollY'; // number
  const KEY_ARMED = 'projects.restoreArmed'; // "1" => restore on next render

  // =========================================================
  // i18n helpers (safe fallback when i18n.js is not loaded)
  // =========================================================
  const tt = (key, fallback) => (window.i18n?.t ? window.i18n.t(key, fallback) : fallback);

  const format = (s, vars) =>
    String(s).replace(/\{(\w+)\}/g, (_, k) =>
      Object.prototype.hasOwnProperty.call(vars, k) ? String(vars[k]) : `{${k}}`
    );

  // Escape helper (XSS-safe for HTML string output)
  const esc = (s) =>
    String(s ?? '')
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#039;');

  // Normalize tags into a clean string array
  const normTags = (tags) => (Array.isArray(tags) ? tags.filter(Boolean).map(String) : []);

  // Date parser (accepts YYYY-MM or YYYY-MM-DD)
  const parseDate = (d) => {
    if (!d) return 0;
    const s = String(d).trim();
    const iso = /^\d{4}-\d{2}$/.test(s) ? `${s}-01` : s;
    const t = Date.parse(iso);
    return Number.isFinite(t) ? t : 0;
  };

  // =========================================================
  // Language-aware data URL
  // =========================================================
  function getProjectsDataUrl() {
    const lang = window.i18n?.getLang?.() || 'en';
    return `content/${lang}/projects.cards.json`;
  }

  // =========================================================
  // URL sync helpers (q + tag)
  // =========================================================
  function readUrlState() {
    try {
      const url = new URL(window.location.href);
      const q = url.searchParams.get('q') ?? '';
      const tag = url.searchParams.get('tag') ?? '__all__';
      return { q, tag };
    } catch (_) {
      return { q: '', tag: '__all__' };
    }
  }

  function writeUrlState({ q, tag }) {
    try {
      const url = new URL(window.location.href);

      // q
      const qq = String(q || '').trim();
      if (qq) url.searchParams.set('q', qq);
      else url.searchParams.delete('q');

      // tag
      const ttg = String(tag || '__all__');
      if (ttg && ttg !== '__all__') url.searchParams.set('tag', ttg);
      else url.searchParams.delete('tag');

      // keep lang param intact (handled by i18n.js)
      history.replaceState({}, '', url);
    } catch (_) {
      /* ignore */
    }
  }

  // =========================================================
  // Save / restore UI state (search + tag) and scroll position
  // =========================================================
  function saveUIState() {
    try {
      const state = {
        q: searchEl ? String(searchEl.value ?? '') : '',
        tag: tagEl ? String(tagEl.value ?? '__all__') : '__all__',
      };
      sessionStorage.setItem(KEY_STATE, JSON.stringify(state));
    } catch (_) {
      /* ignore */
    }
  }

  function restoreUIState() {
    // Must be called AFTER tag options are built
    try {
      const raw = sessionStorage.getItem(KEY_STATE);
      if (!raw) return;

      const state = JSON.parse(raw);

      // Restore search
      if (searchEl && typeof state.q === 'string') {
        searchEl.value = state.q;
      }

      // Restore tag only if option exists
      if (tagEl && typeof state.tag === 'string') {
        const hasOption = Array.from(tagEl.options).some((o) => o.value === state.tag);
        tagEl.value = hasOption ? state.tag : '__all__';
      }
    } catch (_) {
      /* ignore */
    }
  }

  function rememberProjectsScrollAndState() {
    // Called before navigating to a project detail page
    try {
      saveUIState();
      sessionStorage.setItem(KEY_SCROLL, String(window.scrollY || 0));
      sessionStorage.setItem(KEY_ARMED, '1');
    } catch (_) {
      /* ignore */
    }
  }

  // Global click capture:
  // Only links explicitly marked with data-project-link
  // will trigger state + scroll saving.
  document.addEventListener(
    'click',
    (e) => {
      const a = e.target.closest('a');
      if (!a) return;
      if (a.hasAttribute('data-project-link')) {
        rememberProjectsScrollAndState();
      }
    },
    true
  );

  // =========================================================
  // UI helpers
  // =========================================================
  function buildTagOptions(projects) {
    if (!tagEl) return;

    // Collect unique tags (case-insensitive, sorted)
    const set = new Set();
    projects.forEach((p) => normTags(p.tags).forEach((t) => set.add(String(t).trim())));

    const tags = Array.from(set).sort((a, b) => a.localeCompare(b, 'en', { sensitivity: 'base' }));

    // v1.9 i18n key: projects.list.allTags
    const allLabel = esc(tt('projects.list.allTags', 'All tags'));

    tagEl.innerHTML =
      `<option value="__all__">${allLabel}</option>` +
      tags
        .map((t) => {
          const label = esc(t);
          const value = esc(t.toLowerCase());
          return `<option value="${value}">${label}</option>`;
        })
        .join('');
  }

  function updateMeta(shown, total) {
    if (!metaEl) return;
    if (total === 0) {
      metaEl.textContent = '';
      return;
    }

    // v1.9 i18n key: projects.list.metaCount
    const tpl = tt('projects.list.metaCount', '{shown} of {total} projects');
    metaEl.textContent = format(tpl, { shown, total });
  }

  function matchesFilters(p) {
    const q = (searchEl?.value ?? '').trim().toLowerCase();
    const tag = tagEl?.value ?? '__all__';

    const title = String(p.title ?? '').toLowerCase();
    const desc = String(p.description ?? '').toLowerCase();

    const tags = normTags(p.tags);
    const tagsLower = tags.map((t) => t.toLowerCase());
    const tagsStr = tagsLower.join(' ');

    const tagOk = tag === '__all__' || tagsLower.includes(tag);
    const qOk = !q || title.includes(q) || desc.includes(q) || tagsStr.includes(q);

    return tagOk && qOk;
  }

  // Render the public catalog in the v2 editorial card layout.
  function render(projects) {
    if (!Array.isArray(projects) || projects.length === 0) {
      const emptyTitle = esc(tt('projects.list.emptyTitle', 'No projects found'));
      const emptyHint = esc(tt('projects.list.emptyHint', 'Reset the filters or try another search.'));
      grid.innerHTML = `<article class="catalog-message"><h2>${emptyTitle}</h2><p>${emptyHint}</p></article>`;
      return;
    }

    const lang = window.i18n?.getLang?.() || 'en';
    const openLabel = esc(tt('projects.list.open', 'View project'));
    const githubLabel = esc(tt('projects.list.github', 'GitHub'));
    const featuredLabel = esc(tt('projects.list.featured', 'Featured project'));

    grid.innerHTML = projects.map((project) => {
      const title = esc(project.title);
      const desc = esc(project.description || '');
      const date = String(project.date || '');
      const dateValue = parseDate(date);
      const dateLabel = dateValue
        ? new Intl.DateTimeFormat(lang, { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(dateValue)
        : date;
      const tags = normTags(project.tags).map(esc);
      const pinned = !!project.pinned;
      const slug = String(project.slug || '');
      const url = /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)
        ? `projects/project.html?slug=${encodeURIComponent(slug)}&lang=${encodeURIComponent(lang)}`
        : '';

      // Restrict media to repository assets and external repository links to GitHub.
      const rawImg = String(project.image || '');
      const img = /^assets\/images\/[a-zA-Z0-9_/-]+\.(png|jpe?g|webp)$/i.test(rawImg) ? rawImg : FALLBACK_IMG;
      const alt = esc(project.imageAlt || project.title);
      const caption = project.imageCaption
        ? `<figcaption class="catalog-card__caption">${esc(project.imageCaption)}</figcaption>`
        : '';
      let github = '';
      try {
        const candidate = new URL(project.github);
        if (candidate.protocol === 'https:' && candidate.hostname === 'github.com' &&
            !candidate.username && !candidate.password) github = esc(candidate.href);
      } catch (_) { /* Optional repository link. */ }

      const imgTag = `<img src="${esc(img)}" alt="${alt}" width="1200" height="675"
        ${pinned ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async"
        onerror="this.onerror=null;this.src='${esc(FALLBACK_IMG)}';" />`;
      const imageHtml = url
        ? `<a href="${esc(url)}" class="catalog-card__media" data-project-link="1" aria-label="${openLabel}: ${title}">${imgTag}</a>`
        : `<div class="catalog-card__media">${imgTag}</div>`;
      const tagList = tags.length
        ? `<ul class="catalog-card__tags">${tags.map(tag => `<li>${tag}</li>`).join('')}</ul>`
        : '';

      return `
        <article class="catalog-card${pinned ? ' catalog-card--featured' : ''}" data-project-slug="${esc(slug)}">
          <figure class="catalog-card__figure">${imageHtml}${caption}</figure>
          <div class="catalog-card__body">
            <div class="catalog-card__meta">
              ${pinned ? `<span class="catalog-card__featured-label">${featuredLabel}</span>` : ''}
              ${date ? `<time datetime="${esc(date)}">${esc(dateLabel)}</time>` : ''}
            </div>
            <h2>${url ? `<a href="${esc(url)}" data-project-link="1">${title}</a>` : title}</h2>
            <p>${desc}</p>
            ${tagList}
            <div class="catalog-card__actions">
              ${url ? `<a href="${esc(url)}" class="catalog-card__link catalog-card__open" data-project-link="1" aria-label="${openLabel}: ${title}">${openLabel} <span aria-hidden="true">→</span></a>` : ''}
              ${github ? `<a href="${github}" class="catalog-card__link" target="_blank" rel="noopener noreferrer">${githubLabel} <span aria-hidden="true">↗</span></a>` : ''}
            </div>
          </div>
        </article>`;
    }).join('');

    window.i18n?.apply?.(grid);
  }

  function restoreScrollIfArmed() {
    try {
      const armed = sessionStorage.getItem(KEY_ARMED) === '1';
      if (!armed) return;

      const y = parseInt(sessionStorage.getItem(KEY_SCROLL) || '0', 10);
      sessionStorage.removeItem(KEY_ARMED);

      if (Number.isFinite(y)) {
        setTimeout(() => window.scrollTo(0, y), 50);
      }
    } catch (_) {
      /* ignore */
    }
  }

  function applyAndRender(allProjects) {
    const filtered = allProjects.filter(matchesFilters);
    updateMeta(filtered.length, allProjects.length);
    render(filtered);

    // Keep UI state in sync
    saveUIState();

    // Keep the URL in sync (q + tag)
    writeUrlState({
      q: searchEl ? searchEl.value : '',
      tag: tagEl ? tagEl.value : '__all__',
    });

    restoreScrollIfArmed();
  }

  // =========================================================
  // Loading (language-aware) + event binding (only once)
  // =========================================================
  let allProjects = [];
  let eventsBound = false;

  function bindUIEventsOnce() {
    if (eventsBound) return;
    eventsBound = true;

    if (searchEl) searchEl.addEventListener('input', () => applyAndRender(allProjects));
    if (tagEl) tagEl.addEventListener('change', () => applyAndRender(allProjects));

    if (resetEl) {
      resetEl.addEventListener('click', () => {
        if (searchEl) searchEl.value = '';
        if (tagEl) tagEl.value = '__all__';

        try {
          sessionStorage.removeItem(KEY_STATE);
        } catch (_) {
          /* ignore */
        }

        applyAndRender(allProjects);
      });
    }

    window.addEventListener('popstate', () => {
      const st = readUrlState();

      if (searchEl) searchEl.value = st.q;

      if (tagEl) {
        const hasOption = Array.from(tagEl.options).some((o) => o.value === st.tag);
        tagEl.value = hasOption ? st.tag : '__all__';
      }

      applyAndRender(allProjects);
    });
  }

  let listRequest = 0;
  async function loadProjects() {
    const request = ++listRequest;

    try {
      const url = getProjectsDataUrl();
      const res = await fetch(url, { cache: 'no-store' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      const data = await res.json();
      if (request !== listRequest) return;
      const projects = (Array.isArray(data) ? data : data?.projects || []).filter(project => project.visibility === 'public');

      if (!Array.isArray(projects) || projects.length === 0) {
        allProjects = [];
        updateMeta(0, 0);

        const emptyTitle = esc(tt('projects.list.emptyTitle', 'No projects found'));
        const emptyHint = esc(
          tt('projects.list.emptyHint', 'Reset filters or check projects.json.')
        );

        grid.innerHTML = `
          <article class="catalog-message">
            <header><h2>${emptyTitle}</h2></header>
            <p>${emptyHint}</p>
          </article>`;
        return;
      }

      // Keep pinned entries first, then sort newest first.
      projects.sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned) || parseDate(b.date) - parseDate(a.date));
      allProjects = projects;

      // Build tag dropdown BEFORE restoring state
      buildTagOptions(allProjects);

      // 1) Apply URL state first (shareable links)
      const urlState = readUrlState();
      if (searchEl) searchEl.value = urlState.q;

      if (tagEl) {
        const hasOption = Array.from(tagEl.options).some((o) => o.value === urlState.tag);
        tagEl.value = hasOption ? urlState.tag : '__all__';
      }

      // 2) Then restore session state (SPA-like back), but only if armed
      try {
        const armed = sessionStorage.getItem(KEY_ARMED) === '1';
        // Explicit URL filters always take priority over a previously armed session.
        const params = new URLSearchParams(location.search);
        if (armed && !params.has('q') && !params.has('tag')) restoreUIState();
      } catch (_) {
        /* ignore */
      }


      applyAndRender(allProjects);
      bindUIEventsOnce();
    } catch (err) {
      if (request !== listRequest) return;
      allProjects = [];
      updateMeta(0, 0);

      // v1.9 i18n keys: projects.list.loadFailTitle / loadFailTip
      const failTitle = esc(tt('projects.list.loadFailTitle', 'Failed to load projects'));
      const failTip = esc(
        tt(
          'projects.list.loadFailTip',
          'Tip: Open the site via a local server (e.g. VS Code "Live Server").'
        )
      );

      grid.innerHTML = `
        <article class="catalog-message">
          <header><h2>${failTitle}</h2></header>
          <p>
            Error: <code>${esc(err.message)}</code><br />
            ${failTip}
          </p>
        </article>
      `;
    }
  }

  // Initial load
  loadProjects();

  // Reload cards data on language change
  window.i18n?.onChange?.(() => {
    loadProjects();
  });
})();
