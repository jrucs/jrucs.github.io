import { catalog, ELEMENT_INFO } from './data';
import type { CardRecord, ElementId, SetId } from './types';

export interface DeckEntry {
  cardId: string;
  quantity: number;
}

export interface Deck {
  id: string;
  name: string;
  set?: SetId;
  notes?: string;
  entries: DeckEntry[];
  updatedAt: string;
  isPreset?: boolean;
}

const STORAGE_KEY = 'jrucs-saved-decks-v1';

const CARD_BY_ID = new Map<string, CardRecord>();
for (const card of catalog.cards) {
  CARD_BY_ID.set(card.id, card);
}

export function getCardById(cardId: string): CardRecord | undefined {
  return CARD_BY_ID.get(cardId);
}

export function getDeckCardCount(deck: Pick<Deck, 'entries'>): number {
  return deck.entries.reduce((sum, e) => sum + e.quantity, 0);
}

/**
 * Expand a Deck into an array of individual CardRecord instances (for shuffling/playtesting).
 */
export function expandDeckCards(deck: Pick<Deck, 'entries'>): CardRecord[] {
  const list: CardRecord[] = [];
  for (const entry of deck.entries) {
    const card = CARD_BY_ID.get(entry.cardId);
    if (!card) continue;
    for (let i = 0; i < entry.quantity; i++) {
      list.push(card);
    }
  }
  return list;
}

/**
 * Build smart starter decks directly from catalog.json so every set/element is
 * immediately playable with zero setup.
 */
function buildStarterDeck(
  id: string,
  name: string,
  setId: SetId,
  element: ElementId | 'all',
  targetSize = 50
): Deck {
  const pool = catalog.cards.filter(
    (c) => c.set === setId && c.hasImage && (element === 'all' || c.element === element)
  );

  // If the pool naturally equals targetSize (e.g. Camelot Valorous/Dolorous 50, Rome 50, Gods 50),
  // use 1x of every card in that faction!
  if (pool.length <= targetSize) {
    return {
      id,
      name,
      set: setId,
      entries: pool.map((c) => ({ cardId: c.id, quantity: 1 })),
      updatedAt: catalog.generatedAt,
      isPreset: true,
    };
  }

  // Otherwise (e.g. Alchemy elements with ~90-100 cards), build a balanced 50-card deck:
  // ~16 resource/realm/park cards + ~34 creatures/spells/artifacts
  const isResource = (c: CardRecord) =>
    /resource|realm|park|elemental/i.test(`${c.type} ${c.category} ${c.name}`);
  const resources = pool.filter(isResource);
  const nonResources = pool.filter((c) => !isResource(c));

  const entries: DeckEntry[] = [];
  let count = 0;

  // Include resources first (up to 16)
  for (const r of resources) {
    if (count >= 16) break;
    const qty = resources.length <= 4 ? Math.min(4, 16 - count) : 1;
    entries.push({ cardId: r.id, quantity: qty });
    count += qty;
  }

  // Fill remaining slots with a spread across costs
  const sortedNon = [...nonResources].sort(
    (a, b) => a.costValue - b.costValue || a.name.localeCompare(b.name)
  );
  const step = Math.max(1, Math.floor(sortedNon.length / Math.max(1, targetSize - count)));
  const picked = new Set<string>();
  for (let i = 0; i < sortedNon.length && count < targetSize; i += step) {
    const c = sortedNon[i];
    if (!picked.has(c.id)) {
      picked.add(c.id);
      entries.push({ cardId: c.id, quantity: 1 });
      count++;
    }
  }
  for (const c of sortedNon) {
    if (count >= targetSize) break;
    if (!picked.has(c.id)) {
      picked.add(c.id);
      entries.push({ cardId: c.id, quantity: 1 });
      count++;
    }
  }

  return {
    id,
    name,
    set: setId,
    entries,
    updatedAt: catalog.generatedAt,
    isPreset: true,
  };
}

let cachedPresets: Deck[] | null = null;

export function getPresetDecks(): Deck[] {
  if (cachedPresets) return cachedPresets;
  const presets: Deck[] = [];

  for (const set of catalog.sets) {
    if (set.cardCount === 0) continue;

    if (set.id === 'megafauna') {
      presets.push(buildStarterDeck('preset-megafauna', 'Megafauna — Shared Deck', 'megafauna', 'all', 80));
      continue;
    }

    const activeElements = set.elements.filter((el) => el.count > 0 && el.id !== 'neutral');
    if (activeElements.length === 0) {
      presets.push(buildStarterDeck(`preset-${set.id}`, `${set.name} Starter`, set.id, 'all', 50));
    } else {
      for (const el of activeElements) {
        const info = ELEMENT_INFO[el.id];
        presets.push(
          buildStarterDeck(
            `preset-${set.id}-${el.id}`,
            `${set.name} — ${info?.symbol ? `${info.symbol} ` : ''}${el.name}`,
            set.id,
            el.id,
            50
          )
        );
      }
    }
  }

  cachedPresets = presets;
  return presets;
}

export function loadSavedDecks(): Deck[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (d) => d && typeof d.id === 'string' && typeof d.name === 'string' && Array.isArray(d.entries)
    );
  } catch {
    return [];
  }
}

export function saveUserDeck(deck: Deck): Deck[] {
  const existing = loadSavedDecks();
  const clean: Deck = {
    id: deck.id.startsWith('preset-') ? `deck-${Date.now()}` : deck.id,
    name: deck.name.trim() || 'Untitled Deck',
    set: deck.set,
    notes: deck.notes,
    entries: deck.entries.filter((e) => e.quantity > 0 && CARD_BY_ID.has(e.cardId)),
    updatedAt: new Date().toISOString(),
    isPreset: false,
  };
  const idx = existing.findIndex((d) => d.id === clean.id);
  const next =
    idx >= 0
      ? existing.map((d, i) => (i === idx ? clean : d))
      : [clean, ...existing];
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  return next;
}

export function deleteUserDeck(deckId: string): Deck[] {
  const next = loadSavedDecks().filter((d) => d.id !== deckId);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  return next;
}

/**
 * WOW-compatible YAML export so decks are portable plain-text files ready for
 * future custody in jrucs/jrucs-decks or a user's own WOW repo.
 */
export function exportDeckYaml(deck: Deck): string {
  const lines: string[] = [
    `# JRUCS Decklist`,
    `name: "${deck.name.replace(/"/g, '\\"')}"`,
  ];
  if (deck.set) lines.push(`set: ${deck.set}`);
  lines.push(`updated: ${deck.updatedAt}`);
  lines.push(`cards:`);
  for (const entry of deck.entries) {
    const card = CARD_BY_ID.get(entry.cardId);
    const label = card ? ` # ${card.name}` : '';
    lines.push(`  - ${entry.quantity}x ${entry.cardId}${label}`);
  }
  return lines.join('\n') + '\n';
}

export function importDeckYaml(raw: string): { deck?: Deck; error?: string } {
  const lines = raw.split(/\r?\n/);
  let name = 'Imported Deck';
  let set: SetId | undefined;
  const map = new Map<string, number>();

  for (const rawLine of lines) {
    const line = rawLine.replace(/#.*$/, '').trim();
    if (!line) continue;

    const nameMatch = line.match(/^name:\s*["']?(.+?)["']?$/i);
    if (nameMatch) {
      name = nameMatch[1].trim();
      continue;
    }
    const setMatch = line.match(/^set:\s*([a-z0-9-]+)$/i);
    if (setMatch) {
      set = setMatch[1].toLowerCase() as SetId;
      continue;
    }

    // Support "- 2x alchemy/portland-pygmy-dragon" OR "2 Portland Pygmy Dragon"
    const entryMatch = line.match(/^(?:-\s*)?(\d+)\s*[xX]?\s+(.+)$/);
    if (entryMatch) {
      const qty = Math.max(1, Math.min(20, parseInt(entryMatch[1], 10)));
      const ref = entryMatch[2].trim();
      let card = CARD_BY_ID.get(ref);
      if (!card) {
        const lower = ref.toLowerCase();
        card = catalog.cards.find(
          (c) =>
            c.id.toLowerCase() === lower ||
            c.name.toLowerCase() === lower ||
            c.slug.toLowerCase() === lower
        );
      }
      if (card) {
        map.set(card.id, (map.get(card.id) || 0) + qty);
      }
    }
  }

  if (map.size === 0) {
    return { error: 'No matching JRUCS cards found. Use format like "2x alchemy/portland-pygmy-dragon" or "2 Woolly Mammoth".' };
  }

  const entries: DeckEntry[] = Array.from(map.entries()).map(([cardId, quantity]) => ({
    cardId,
    quantity,
  }));

  return {
    deck: {
      id: `deck-${Date.now()}`,
      name,
      set,
      entries,
      updatedAt: new Date().toISOString(),
    },
  };
}

/**
 * Compact URL parameter encoding so any built deck can be shared with a single link.
 */
export function encodeDeckToParam(deck: Deck): string {
  const payload = {
    n: deck.name,
    e: deck.entries.map((x) => `${x.quantity}:${x.cardId}`),
  };
  const json = JSON.stringify(payload);
  const bytes = new TextEncoder().encode(json);
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function decodeDeckFromParam(param: string): Deck | null {
  try {
    const b64 = param.replace(/-/g, '+').replace(/_/g, '/');
    const pad = b64.length % 4 === 0 ? '' : '='.repeat(4 - (b64.length % 4));
    const bin = atob(b64 + pad);
    const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
    const parsed = JSON.parse(new TextDecoder().decode(bytes));
    if (!parsed || !Array.isArray(parsed.e)) return null;
    const entries: DeckEntry[] = [];
    for (const item of parsed.e) {
      if (typeof item !== 'string') continue;
      const idx = item.indexOf(':');
      if (idx <= 0) continue;
      const qty = parseInt(item.slice(0, idx), 10);
      const cardId = item.slice(idx + 1);
      if (qty > 0 && CARD_BY_ID.has(cardId)) {
        entries.push({ cardId, quantity: qty });
      }
    }
    if (entries.length === 0) return null;
    return {
      id: `shared-${Date.now()}`,
      name: typeof parsed.n === 'string' && parsed.n.trim() ? parsed.n.trim() : 'Shared Deck',
      entries,
      updatedAt: new Date().toISOString(),
    };
  } catch {
    return null;
  }
}
