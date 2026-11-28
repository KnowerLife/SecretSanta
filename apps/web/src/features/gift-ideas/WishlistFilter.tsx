import { useId, useState } from 'react';
import type { WishlistItemView } from '@secret-santa/shared/contracts';
import { useI18n } from '../../app/providers/i18n.tsx';
import { IDEA_CATEGORIES, IDEA_MAX, IDEA_MIN, type IdeaCategory } from './catalog.ts';

type Props = {
  items: WishlistItemView[];
  initialMin?: number;
  initialMax?: number;
};

function amount(value: string): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? Math.round(parsed) : 0;
}

/**
 * Фильтр реальных пожеланий получателя. Элементы без цены остаются видимыми,
 * чтобы старые записи не исчезали после миграции.
 */
export function WishlistFilter({ items, initialMin = IDEA_MIN, initialMax = IDEA_MAX }: Props) {
  const { t } = useI18n();
  const id = useId();
  const resultsId = `${id}-results`;
  const [min, setMin] = useState(String(initialMin || IDEA_MIN));
  const [max, setMax] = useState(String(initialMax || IDEA_MAX));
  const [selected, setSelected] = useState<readonly IdeaCategory[]>([]);

  const from = amount(min);
  const to = amount(max);
  const visible = items.filter(
    (item) =>
      (item.price == null || (item.price >= from && item.price <= to)) &&
      (selected.length === 0 || (item.category != null && selected.includes(item.category as IdeaCategory))),
  );

  const toggle = (category: IdeaCategory) => {
    setSelected((current) =>
      current.includes(category)
        ? current.filter((item) => item !== category)
        : [...current, category],
    );
  };

  const reset = () => {
    setMin(String(initialMin || IDEA_MIN));
    setMax(String(initialMax || IDEA_MAX));
    setSelected([]);
  };

  return (
    <div className="ideas-filter ideas-filter--compact ideas-filter--wishes">
      <div className="ideas-filter__controls">
        <fieldset className="ideas-filter__budget">
          <legend>{t('filter.budget')}</legend>
          <div className="ideas-filter__range">
            <label>
              <span>{t('filter.from')}</span>
              <input
                type="number"
                inputMode="numeric"
                min="0"
                max="100000"
                value={min}
                aria-controls={resultsId}
                onChange={(event) => setMin(event.target.value)}
              />
            </label>
            <label>
              <span>{t('filter.to')}</span>
              <input
                type="number"
                inputMode="numeric"
                min="0"
                max="100000"
                value={max}
                aria-controls={resultsId}
                onChange={(event) => setMax(event.target.value)}
              />
            </label>
          </div>
        </fieldset>

        <fieldset className="ideas-filter__categories">
          <legend>{t('filter.categoryLabel')}</legend>
          <div className="ideas-filter__chips">
            {IDEA_CATEGORIES.map((category) => (
              <button
                key={category}
                type="button"
                className="ideas-filter__chip"
                aria-pressed={selected.includes(category)}
                aria-controls={resultsId}
                onClick={() => toggle(category)}
              >
                {t(`filter.category.${category}`)}
              </button>
            ))}
          </div>
        </fieldset>

        <button className="ideas-filter__reset" type="button" onClick={reset}>
          {t('filter.reset')}
        </button>
      </div>

      <div className="ideas-filter__summary">
        <p className="ideas-filter__status" role="status">
          {t('dash.wishFilterCount', { n: visible.length })}
        </p>
        <p className="ideas-filter__note">{t('dash.wishFilterNote')}</p>
      </div>

      {visible.length > 0 ? (
        <ul className="list ideas-filter__results" id={resultsId}>
          {visible.map((item) => (
            <li key={item.id}>
              <span>{item.text}</span>
              <span className="wish-item__meta">
                {item.price != null && (
                  <span className="wish-item__badge">{t('dash.wishMetaPrice', { n: item.price })}</span>
                )}
                {item.category != null && (
                  <span className="wish-item__badge">{t(`filter.category.${item.category}`)}</span>
                )}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <div className="empty-state ideas-filter__empty" id={resultsId}>
          <p>{t('dash.wishFilterNone')}</p>
        </div>
      )}
    </div>
  );
}
