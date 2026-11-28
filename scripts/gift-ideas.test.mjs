import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const { GIFT_IDEAS, IDEA_CATEGORIES, IDEA_MAX, IDEA_MIN } = await import(
  '../apps/web/src/features/gift-ideas/catalog.ts'
);
const i18n = readFileSync(new URL('../packages/shared/src/i18n-data.ts', import.meta.url), 'utf8');
const component = readFileSync(
  new URL('../apps/web/src/features/gift-ideas/GiftIdeasFilter.tsx', import.meta.url),
  'utf8',
);
const marketing = readFileSync(
  new URL('../apps/web/src/widgets/MarketingSections.tsx', import.meta.url),
  'utf8',
);
const home = readFileSync(new URL('../apps/web/src/pages/HomePage.tsx', import.meta.url), 'utf8');
const dashboard = readFileSync(
  new URL('../apps/web/src/widgets/RoomDashboard.tsx', import.meta.url),
  'utf8',
);
const css = readFileSync(
  new URL('../apps/web/src/app/styles/global.css', import.meta.url),
  'utf8',
);

function keyCount(key) {
  return i18n.split(`'${key}':`).length - 1;
}

test('idea catalog is deterministic and has no invalid ranges', () => {
  assert.equal(new Set(GIFT_IDEAS.map((idea) => idea.id)).size, GIFT_IDEAS.length);
  for (const idea of GIFT_IDEAS) {
    assert.ok(idea.min >= IDEA_MIN, `${idea.id}: negative minimum`);
    assert.ok(idea.max <= IDEA_MAX, `${idea.id}: range outside catalog limits`);
    assert.ok(idea.min < idea.max, `${idea.id}: empty price range`);
    assert.ok(idea.categories.length > 0, `${idea.id}: no category`);
    for (const category of idea.categories) {
      assert.ok(IDEA_CATEGORIES.includes(category), `${idea.id}: unknown category ${category}`);
    }
    assert.equal(keyCount(`filter.idea.${idea.id}.title`), 2);
    assert.equal(keyCount(`filter.idea.${idea.id}.text`), 2);
  }
});

test('filter controls are translated in both locales', () => {
  const controls = [
    'filter.budget',
    'filter.from',
    'filter.to',
    'filter.reset',
    'filter.categoryLabel',
    'filter.count',
    'filter.price',
    'filter.empty',
    'filter.note',
    'filter.roomTitle',
    'filter.roomSub',
    'filter.roomNote',
    ...IDEA_CATEGORIES.map((category) => `filter.category.${category}`),
  ];
  for (const key of controls) assert.equal(keyCount(key), 2, `${key} must have RU and EN`);
});

test('filter uses accessible fieldsets, pressed chips and a live count', () => {
  assert.match(component, /<fieldset className="ideas-filter__budget">/);
  assert.match(component, /<fieldset className="ideas-filter__categories">/);
  assert.match(component, /aria-pressed=\{selected\.includes\(category\)\}/);
  assert.match(component, /role="status"/);
  assert.match(css, /\.ideas-filter__chip\[aria-pressed='true'\]/);
  const filterCss = css.match(/\/\* Подбор идей[\s\S]*?(?=\.card__scene \{)/)?.[0] ?? '';
  assert.ok(filterCss, 'filter styles are missing');
  assert.doesNotMatch(filterCss, /!important/);
});

test('filter is wired into both the storefront and the room', () => {
  assert.match(marketing, /<GiftIdeasFilter limit=\{3\} \/>/);
  assert.match(dashboard, /<GiftIdeasFilter\s+compact/);
  assert.match(dashboard, /initialMin=\{room\.budgetMin\}/);
  assert.match(dashboard, /initialMax=\{room\.budgetMax\}/);
});

test('storefront filter is outside the collapsed disclosure', () => {
  const collapsed = home.match(/<details[\s\S]*?<\/details>/)?.[0] ?? '';
  assert.ok(collapsed, 'home disclosure is missing');
  assert.doesNotMatch(collapsed, /IdeasSection/);
  assert.match(home, /<\/details>\s*<\/section>\s*<IdeasSection \/>/);
});

test('storefront filter is compact, themed and has no decorative art', () => {
  const ideas = marketing.match(/export function IdeasSection\([\s\S]*?\n\}/)?.[0] ?? '';
  assert.ok(ideas, 'IdeasSection is missing');
  assert.match(ideas, /section--compact section--ideas/);
  assert.match(ideas, /<GiftIdeasFilter limit=\{3\} \/>/);
  assert.doesNotMatch(ideas, /section-art|<Scene/);
  const storefrontCss = css.match(/\/\* Витрина: фильтр[\s\S]*?(?=\.section-art \{)/)?.[0] ?? '';
  assert.ok(storefrontCss, 'storefront filter styles are missing');
  assert.match(storefrontCss, /\.section--ideas \{[^}]*background: transparent;/);
  assert.match(storefrontCss, /\.section--ideas \.ideas-filter__controls[\s\S]*?background: var\(--santa-surface\)/);
  assert.match(storefrontCss, /\.section--ideas \.ideas-filter__idea[\s\S]*?background: var\(--santa-surface\)/);
  assert.match(storefrontCss, /-webkit-line-clamp: 1/);
  assert.match(storefrontCss, /\.ideas-filter__more/);
  assert.match(component, /filter\.showMore/);
  assert.match(component, /filter\.showLess/);
  assert.equal(keyCount('filter.showMore'), 2);
  assert.equal(keyCount('filter.showLess'), 2);
});

test('idea filter never reads recipient data', () => {
  assert.doesNotMatch(component, /recipient|wishlist|assignment/i);
});
