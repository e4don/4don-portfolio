// Validate the generated catalog without modifying repository files.
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
const langs = ['de', 'en'];
const kinds = ['project', 'experiment', 'tool', 'article'];
const chapterTypes = ['text', 'list', 'steps', 'checklist'];
const read = async (path) => JSON.parse(await fs.readFile(path, 'utf8'));
const structures = new Map();

for (const lang of langs) {
  const dir = `content/${lang}/projects`;
  const cards = await read(`content/${lang}/projects.cards.json`);
  const sourceNames = (await fs.readdir(dir)).filter((name) =>
    name.endsWith('.json') && !name.startsWith('_') && !name.endsWith('.schema.json'));
  const listed = new Set();
  for (const card of cards) {
    assert(!listed.has(card.slug), `Duplicate card: ${lang}/${card.slug}`);
    listed.add(card.slug);
    assert(kinds.includes(card.kind), `Invalid generated kind: ${lang}/${card.slug}`);
    assert.equal(card.visibility, 'public');
    assert.equal(card.url, `projects/project.html?slug=${encodeURIComponent(card.slug)}`);
  }
  for (const name of sourceNames) {
    const slug = name.slice(0, -5);
    assert(/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug), `Invalid slug: ${slug}`);
    const data = await read(`${dir}/${name}`);
    assert(data.card && data.meta && Array.isArray(data.sections), `Invalid source: ${lang}/${name}`);
    const visibility = data.card.visibility ?? 'public';
    const kind = data.card.kind ?? 'project';
    assert(['public', 'private'].includes(visibility));
    assert(kinds.includes(kind));
    assert.equal(listed.has(slug), visibility === 'public', `Stale visibility: ${lang}/${slug}`);
    const card = cards.find((entry) => entry.slug === slug);
    if (card) {
      assert.equal(card.kind, kind);
      for (const key of ['title', 'date', 'description', 'image']) {
        assert.equal(card[key], data.card[key].trim(), `Stale ${key}: ${lang}/${slug}`);
      }
      for (const key of ['imageAlt', 'imageCaption']) {
        assert.equal(card[key], data.card[key]?.trim(), `Stale ${key}: ${lang}/${slug}`);
      }
      await fs.access(card.image);
      if (card.imageCaption) {
        assert.equal(data.meta.cover.caption, card.imageCaption, `Cover caption differs: ${lang}/${slug}`);
        assert.equal(data.meta.cover.src, '../' + card.image, `Cover image differs: ${lang}/${slug}`);
      }
    }
    const ids = [];
    const structure = data.sections.map((section) => {
      assert.equal(section.type, 'section');
      assert(section.id && Array.isArray(section.chapters));
      ids.push(section.id);
      return [section.id, ...section.chapters.map((chapter) => {
        assert(chapter.id && chapterTypes.includes(chapter.type));
        ids.push(`${section.id}-${chapter.id}`);
        return [chapter.id, chapter.type];
      })];
    });
    assert.equal(new Set(ids).size, ids.length, `Duplicate anchor: ${lang}/${slug}`);
    const value = { kind, visibility, structure };
    if (lang === 'de') structures.set(slug, value);
    else {
      assert.deepEqual(value, structures.get(slug), `Language structure differs: ${slug}`);
      structures.delete(slug);
    }
  }
  for (const slug of listed) assert(sourceNames.includes(`${slug}.json`), `Missing source: ${lang}/${slug}`);
}
assert.equal(structures.size, 0, 'Missing English source files');
console.log('Content check passed for German and English.');

// Shared interface dictionaries must contain the same leaf keys.
function leafKeys(value, prefix = '') {
  return Object.entries(value).flatMap(([key, item]) => {
    const path = prefix ? prefix + '.' + key : key;
    if (typeof item === 'string') return [path];
    assert(item && typeof item === 'object' && !Array.isArray(item), 'Invalid translation: ' + path);
    return leafKeys(item, path);
  }).sort();
}
const dictionaryKeys = leafKeys(await read('assets/i18n/de.json'));
assert.deepEqual(dictionaryKeys, leafKeys(await read('assets/i18n/en.json')), 'Interface dictionary keys differ');
const pages = ['index.html', 'projects.html', 'projects/project.html', 'about.html',
  'contact.html', 'legal/impressum.html', 'legal/datenschutz.html', 'assets/js/main.js'];
for (const page of pages) {
  const source = await fs.readFile(page, 'utf8');
  for (const match of source.matchAll(/data-i18n="([^"]+)"/g)) {
    assert(dictionaryKeys.includes(match[1]), `Missing translation: ${page}: ${match[1]}`);
  }
}
console.log(`Interface translation check passed (${dictionaryKeys.length} keys per language).`);

// The home page references public project cards rather than duplicating their metadata.
const homeDe = await read('content/de/home.json');
const homeEn = await read('content/en/home.json');
function homeKeys(value, prefix = '') {
  return Object.entries(value).flatMap(([key, item]) => {
    const path = prefix ? prefix + '.' + key : key;
    if (typeof item === 'string') {
      assert(item.trim(), 'Empty home string: ' + path);
      return [path];
    }
    if (Array.isArray(item)) return [path];
    assert(item && typeof item === 'object', 'Invalid home field: ' + path);
    return homeKeys(item, path);
  }).sort();
}
assert.deepEqual(homeKeys(homeDe), homeKeys(homeEn), 'Home locale keys differ');
assert.deepEqual(homeDe.projects.featuredSlugs, homeEn.projects.featuredSlugs, 'Home project selection differs');
for (const lang of langs) {
  const home = lang === 'de' ? homeDe : homeEn;
  const cards = await read(`content/${lang}/projects.cards.json`);
  const slugs = home.projects.featuredSlugs;
  assert.equal(new Set(slugs).size, slugs.length, 'Duplicate featured project');
  for (const slug of slugs) {
    assert(cards.some(card => card.slug === slug && card.visibility === 'public' && card.kind === 'project'),
      'Featured project is missing or not public: ' + slug);
  }
}
console.log('Home content check passed: aligned locales and public catalog references.');
