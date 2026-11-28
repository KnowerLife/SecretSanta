/**
 * Иллюстративный каталог идей подарков.
 *
 * Цены и категории здесь демонстрационные: они не читаются из вишлистов
 * участников и не раскрывают получателя. Один и тот же каталог используется
 * на витрине и в комнате, где диапазон по умолчанию берётся из бюджета комнаты.
 */

export const IDEA_CATEGORIES = ['friend', 'family', 'team'] as const;
export type IdeaCategory = (typeof IDEA_CATEGORIES)[number];

export interface GiftIdea {
  id: 'mug' | 'board' | 'coffee' | 'plaid' | 'care' | 'sweet';
  min: number;
  max: number;
  categories: readonly IdeaCategory[];
}

export const IDEA_MIN = 0;
export const IDEA_MAX = 6000;

export const GIFT_IDEAS = [
  { id: 'mug', min: 800, max: 2500, categories: ['friend', 'family'] },
  { id: 'board', min: 1500, max: 5000, categories: ['friend', 'team'] },
  { id: 'coffee', min: 1000, max: 3000, categories: ['friend', 'team'] },
  { id: 'plaid', min: 2500, max: 6000, categories: ['family'] },
  { id: 'care', min: 1200, max: 4000, categories: ['family', 'friend'] },
  { id: 'sweet', min: 700, max: 2000, categories: ['team', 'family'] },
] as const satisfies readonly GiftIdea[];
