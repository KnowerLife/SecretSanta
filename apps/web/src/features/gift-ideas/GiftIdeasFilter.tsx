import { useId, useState } from 'react';
import { useI18n } from '../../app/providers/i18n.tsx';
import {
  GIFT_IDEAS,
  IDEA_CATEGORIES,
  IDEA_MAX,
  IDEA_MIN,
  type IdeaCategory,
} from './catalog.ts';

type Props = {
  initialMin?: number;
  initialMax?: number;
  compact?: boolean;
  noteKey?: string;
  /** Сколько идей показать сразу; остальные — по кнопке «Показать ещё». */
  limit?: number;
};

function amount(value: string): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? Math.round(parsed) : 0;
}

/** Фильтр по бюджету и категории. Не работает с реальными пожеланиями участников. */
export function GiftIdeasFilter({
  initialMin = IDEA_MIN,
  initialMax = IDEA_MAX,
  compact = false,
  noteKey = 'filter.note',
  limit,
}: Props) {
  const { t } = useI18n();
  const id = useId();
  const resultsId = `${id}-results`;
  const minId = `${id}-min`;
  const maxId = `${id}-max`;

  const [min, setMin] = useState(String(initialMin || IDEA_MIN));
  const [max, setMax] = useState(String(initialMax || IDEA_MAX));
  const [selected, setSelected] = useState<readonly IdeaCategory[]>([]);
  const [expanded, setExpanded] = useState(false);

  const from = amount(min);
  const to = amount(max);
  const visible = GIFT_IDEAS.filter(
    (idea) =>
      idea.max >= from &&
      idea.min <= to &&
      (selected.length === 0 || idea.categories.some((category) => selected.includes(category))),
  );
  const hasMore = limit != null && visible.length > limit;
  const shown = hasMore && !expanded ? visible.slice(0, limit) : visible;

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
    setExpanded(false);
  };

  return (
    <div className={`ideas-filter${compact ? ' ideas-filter--compact' : ''}`}>
      <div className="ideas-filter__controls">
        <fieldset className="ideas-filter__budget">
          <legend>{t('filter.budget')}</legend>
          <div className="ideas-filter__range">
            <label>
              <span>{t('filter.from')}</span>
              <input
                id={minId}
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
                id={maxId}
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
          {t('filter.count', { n: visible.length })}
        </p>
        <p className="ideas-filter__note">{t(noteKey)}</p>
      </div>

      {shown.length > 0 ? (
        <ul className="ideas-filter__results" id={resultsId}>
          {shown.map((idea) => (
            <li className="card card__body ideas-filter__idea" key={idea.id} data-idea={idea.id}>
              <h3>{t(`filter.idea.${idea.id}.title`)}</h3>
              <p title={t(`filter.idea.${idea.id}.text`)}>{t(`filter.idea.${idea.id}.text`)}</p>
              <p className="ideas-filter__price">
                {t('filter.price', { min: idea.min, max: idea.max })}
              </p>
              <ul className="ideas-filter__tags" aria-label={t('filter.tagsAria')}>
                {idea.categories.map((category) => (
                  <li key={category}>{t(`filter.category.${category}`)}</li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      ) : (
        <div className="empty-state ideas-filter__empty" id={resultsId}>
          <p>{t('filter.empty')}</p>
        </div>
      )}

      {hasMore && (
        <button
          type="button"
          className="ideas-filter__more"
          aria-controls={resultsId}
          onClick={() => setExpanded((current) => !current)}
        >
          {expanded
            ? t('filter.showLess')
            : t('filter.showMore', { n: visible.length - (limit ?? visible.length) })}
        </button>
      )}
    </div>
  );
}
