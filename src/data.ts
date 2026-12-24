import rawCatalog from './generated/catalog.json';
import rawDocs from './generated/docs.json';
import rawFeed from './generated/feed.json';
import type {
  CardRecord,
  CatalogData,
  DocsData,
  ElementId,
  FeedData,
  FeedPost,
  SetId,
  SetMetadata,
} from './types';

export const catalog = rawCatalog as CatalogData;
export const docs = rawDocs as DocsData;
export const feed = rawFeed as FeedData;

export function getFeedPost(slug: string): FeedPost | undefined {
  return feed.posts.find((p) => p.slug === slug);
}

export const ELEMENT_INFO: Record<
  ElementId,
  { name: string; symbol: string; color: string }
> = {
  air: { name: 'Air', symbol: '🜁', color: '#c99700' },
  fire: { name: 'Fire', symbol: '🜂', color: '#c93b2b' },
  water: { name: 'Water', symbol: '🜄', color: '#1f6aa5' },
  earth: { name: 'Earth', symbol: '🜃', color: '#2b7a4b' },
  life: { name: 'Life', symbol: '🌎', color: '#2b7a4b' },
  gnosis: { name: 'Gnosis', symbol: '✦', color: '#7c4dff' },
  grace: { name: 'Grace', symbol: '⚜', color: '#2a9d8f' },
  wrath: { name: 'Wrath', symbol: '⚔', color: '#b83227' },
  valorous: { name: 'Valorous', symbol: '✠', color: '#c99700' },
  dolorous: { name: 'Dolorous', symbol: '☾', color: '#5b37c9' },
  optimates: { name: 'Optimates', symbol: '⚖', color: '#6b2d5c' },
  populares: { name: 'Populares', symbol: '⚑', color: '#b83227' },
  logos: { name: 'Logos', symbol: 'Φ', color: '#c87d4b' },
  thymos: { name: 'Thymos', symbol: 'Λ', color: '#9e2a2b' },
  pathos: { name: 'Pathos', symbol: 'Ψ', color: '#7a3b4e' },
  court: { name: 'Abbasid Court', symbol: '۞', color: '#1d3b6b' },
  jinn: { name: 'Smokeless Fire', symbol: '✹', color: '#115c63' },
  voyagers: { name: 'Voyagers & Merchants', symbol: '⎈', color: '#184b7a' },
  thieves: { name: 'Bazaar & Forty Thieves', symbol: '⚷', color: '#7c2520' },
  cursed: { name: 'Maghrebi & Cursed Realms', symbol: '◈', color: '#3c2159' },
  neutral: { name: 'Neutral', symbol: '◇', color: '#6b7280' },
};

export function formatCardNumber(
  card: Pick<CardRecord, 'setCode' | 'cardNumber'>
): string {
  return `${card.setCode}${String(card.cardNumber).padStart(3, '0')}`;
}

export function getSetById(setId: string): SetMetadata | undefined {
  return catalog.sets.find((s) => s.id === setId);
}

export function getCardsBySet(setId: SetId | 'all'): CardRecord[] {
  if (setId === 'all') return catalog.cards;
  return catalog.cards.filter((c) => c.set === setId);
}

export function getCard(setId: string, slug: string): CardRecord | undefined {
  return catalog.cards.find((c) => c.set === setId && c.slug === slug);
}

export function getRandomCard(setId?: SetId): CardRecord {
  const pool = setId ? getCardsBySet(setId) : catalog.cards;
  const withImg = pool.filter((c) => c.hasImage);
  const list = withImg.length > 0 ? withImg : pool;
  return list[Math.floor(Math.random() * list.length)];
}

/**
 * Supports plain text search plus filter tokens:
 * e:air, element:fire, t:creature, type:artifact, set:gods, c:2
 */
export function matchesSearch(card: CardRecord, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;

  const tokens = q.match(/(?:[^\s"]+|"[^"]*")+/g) || [];
  const haystack = [
    formatCardNumber(card),
    card.name,
    card.type,
    card.subtype || '',
    card.element,
    card.category,
    card.cost,
    card.combat || '',
    ...card.rulesText,
    card.flavorText || '',
  ]
    .join(' ')
    .toLowerCase();

  for (const raw of tokens) {
    const token = raw.replace(/^"|"$/g, '');
    const colonIdx = token.indexOf(':');
    if (colonIdx > 0) {
      const key = token.slice(0, colonIdx);
      const val = token.slice(colonIdx + 1);
      if (!val) continue;
      if (key === 'e' || key === 'el' || key === 'element' || key === 'c') {
        if (!card.element.toLowerCase().includes(val)) return false;
        continue;
      }
      if (key === 't' || key === 'type') {
        const typeStr = `${card.type} ${card.subtype || ''} ${card.category}`.toLowerCase();
        if (!typeStr.includes(val)) return false;
        continue;
      }
      if (key === 's' || key === 'set') {
        if (card.set !== val && card.setCode.toLowerCase() !== val) return false;
        continue;
      }
      if (key === 'mv' || key === 'cost') {
        if (String(card.costValue) !== val && !card.cost.toLowerCase().includes(val)) {
          return false;
        }
        continue;
      }
    }
    if (!haystack.includes(token)) return false;
  }
  return true;
}

export function getFeaturedCards(): CardRecord[] {
  const preferredSlugs = [
    'combat-altair',
    'fish-stroller',
    'singularity-grey-goo',
  ];
  const picks: CardRecord[] = [];
  for (const slug of preferredSlugs) {
    const match = catalog.cards.find(
      (c) => c.set === 'alchemy' && c.slug === slug && c.hasImage
    );
    if (match) picks.push(match);
  }
  if (picks.length === 3) return picks;

  for (const el of ['air', 'water', 'fire'] as ElementId[]) {
    if (picks.some((c) => c.element === el)) continue;
    const candidate = catalog.cards.find(
      (c) => c.set === 'alchemy' && c.element === el && c.hasImage
    );
    if (candidate) picks.push(candidate);
  }
  return picks;
}
