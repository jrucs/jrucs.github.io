import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Check,
  Copy,
  Download,
  Eye,
  Heart,
  Layers,
  Minus,
  Play,
  Plus,
  RotateCcw,
  RotateCw,
  Save,
  Search,
  Share2,
  Shuffle,
  SkipForward,
  Trash2,
  Upload,
  Wrench,
  X,
} from 'lucide-react';
import { catalog, ELEMENT_INFO, matchesSearch } from '../data';
import {
  decodeDeckFromParam,
  deleteUserDeck,
  encodeDeckToParam,
  expandDeckCards,
  exportDeckYaml,
  getCardById,
  getDeckCardCount,
  getPresetDecks,
  importDeckYaml,
  loadSavedDecks,
  saveUserDeck,
  type Deck,
} from '../decks';
import type { CardRecord, ElementId, SetId } from '../types';

type Mode = 'playtest' | 'builder';

const JRUCS_PHASES = ['Untap', 'Overhead', 'Draw', 'Combat', 'End'] as const;

interface PlayCardInstance {
  uid: string;
  card: CardRecord;
  tapped: boolean;
  counters: number;
  x: number;
  y: number;
  z: number;
}

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function isResourceCard(card: CardRecord): boolean {
  return /resource|realm|park|elemental/i.test(`${card.type} ${card.category} ${card.name}`);
}

export function PlaytestPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const presets = useMemo(() => getPresetDecks(), []);
  const [savedDecks, setSavedDecks] = useState<Deck[]>(() => loadSavedDecks());

  const [activeDeck, setActiveDeck] = useState<Deck>(() => {
    const sharedParam = searchParams.get('d');
    if (sharedParam) {
      const decoded = decodeDeckFromParam(sharedParam);
      if (decoded) return decoded;
    }
    const presetParam = searchParams.get('preset');
    if (presetParam) {
      const match = presets.find((p) => p.id === presetParam || p.set === presetParam);
      if (match) return match;
    }
    return presets[0] || {
      id: `deck-${Date.now()}`,
      name: 'New JRUCS Deck',
      entries: [],
      updatedAt: new Date().toISOString(),
    };
  });

  const [mode, setMode] = useState<Mode>(
    searchParams.get('mode') === 'builder' ? 'builder' : 'playtest'
  );

  // Toast / status feedback
  const [toast, setToast] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 2400);
  };

  // ==================== PLAYTESTER STATE ====================
  const [library, setLibrary] = useState<PlayCardInstance[]>([]);
  const [hand, setHand] = useState<PlayCardInstance[]>([]);
  const [battlefield, setBattlefield] = useState<PlayCardInstance[]>([]);
  const [discard, setDiscard] = useState<PlayCardInstance[]>([]);
  const [life, setLife] = useState(10);
  const [turn, setTurn] = useState(1);
  const [phaseIdx, setPhaseIdx] = useState(0);
  const [topZ, setTopZ] = useState(10);

  // Modals & inspector
  const [inspectCard, setInspectCard] = useState<CardRecord | null>(null);
  const [zoneModal, setZoneModal] = useState<'discard' | 'library' | 'peek' | null>(null);
  const [zoneSearch, setZoneSearch] = useState('');
  const [yamlModal, setYamlModal] = useState<'export' | 'import' | null>(null);
  const [yamlText, setYamlText] = useState('');
  const [yamlError, setYamlError] = useState<string | null>(null);

  // Battlefield drag state
  const boardRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{
    uid: string;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
    moved: boolean;
  } | null>(null);

  // Initialize / Reset playtester whenever activeDeck changes in playtest mode
  const startNewGame = (deckToUse: Deck, drawCount = 10) => {
    const expanded = expandDeckCards(deckToUse);
    const shuffled = shuffleArray(expanded).map((card, i) => ({
      uid: `${card.id}-${i}-${Math.random().toString(36).slice(2, 7)}`,
      card,
      tapped: false,
      counters: 0,
      x: 24,
      y: 24,
      z: 1,
    }));
    const openingHand = shuffled.slice(0, drawCount);
    const remaining = shuffled.slice(drawCount);
    setHand(openingHand);
    setLibrary(remaining);
    setBattlefield([]);
    setDiscard([]);
    setLife(10);
    setTurn(1);
    setPhaseIdx(0);
    setTopZ(10);
  };

  useEffect(() => {
    document.title = 'JRUCS Playtester & Deckbuilder';
  }, []);

  useEffect(() => {
    startNewGame(activeDeck, 10);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeDeck.id]);

  // Playtester actions
  const drawCards = (count: number) => {
    if (library.length === 0) {
      showToast('Deck is empty!');
      return;
    }
    const n = Math.min(count, library.length);
    const drawn = library.slice(0, n);
    setLibrary((prev) => prev.slice(n));
    setHand((prev) => [...prev, ...drawn]);
  };

  const shuffleLibrary = () => {
    setLibrary((prev) => shuffleArray(prev));
    showToast('Deck shuffled');
  };

  const mulligan = () => {
    const all = shuffleArray([
      ...library,
      ...hand.map((c) => ({ ...c, tapped: false, counters: 0 })),
    ]);
    const nextHand = all.slice(0, 10);
    setHand(nextHand);
    setLibrary(all.slice(10));
    showToast('Mulligan: shuffled hand & drew 10');
  };

  const untapAll = () => {
    setBattlefield((prev) => prev.map((c) => ({ ...c, tapped: false })));
  };

  const nextTurn = () => {
    setBattlefield((prev) => prev.map((c) => ({ ...c, tapped: false })));
    setTurn((t) => t + 1);
    setPhaseIdx(2); // Jump cleanly to Draw phase
    if (library.length > 0) {
      const top = library[0];
      setLibrary((prev) => prev.slice(1));
      setHand((prev) => [...prev, top]);
    }
  };

  const computeBattlefieldSpot = (card: CardRecord, currentBoard: PlayCardInstance[]) => {
    const boardW = boardRef.current?.clientWidth || 900;
    const isRes = isResourceCard(card);
    const rowY = isRes ? 235 : 22;
    const sameRow = currentBoard.filter((c) => (isRes ? c.y >= 170 : c.y < 170));
    const cols = Math.max(1, Math.floor((boardW - 40) / 142));
    const idx = sameRow.length;
    const col = idx % cols;
    const wrapRow = Math.floor(idx / cols);
    return {
      x: 20 + col * 140 + wrapRow * 18,
      y: rowY + wrapRow * 28,
    };
  };

  const playFromHand = (uid: string) => {
    const found = hand.find((c) => c.uid === uid);
    if (!found) return;
    setHand((prev) => prev.filter((c) => c.uid !== uid));
    setTopZ((z) => z + 1);
    setBattlefield((prev) => {
      const pos = computeBattlefieldSpot(found.card, prev);
      return [
        ...prev,
        { ...found, tapped: false, counters: 0, x: pos.x, y: pos.y, z: topZ + 1 },
      ];
    });
  };

  const discardFromHand = (uid: string) => {
    const found = hand.find((c) => c.uid === uid);
    if (!found) return;
    setHand((prev) => prev.filter((c) => c.uid !== uid));
    setDiscard((prev) => [{ ...found, tapped: false, counters: 0 }, ...prev]);
  };

  const sendHandToBottom = (uid: string) => {
    const found = hand.find((c) => c.uid === uid);
    if (!found) return;
    setHand((prev) => prev.filter((c) => c.uid !== uid));
    setLibrary((prev) => [...prev, { ...found, tapped: false, counters: 0 }]);
    showToast(`Put ${found.card.name} on bottom of deck`);
  };

  const toggleTap = (uid: string) => {
    setBattlefield((prev) =>
      prev.map((c) => (c.uid === uid ? { ...c, tapped: !c.tapped } : c))
    );
  };

  const adjustCounter = (uid: string, delta: number) => {
    setBattlefield((prev) =>
      prev.map((c) => (c.uid === uid ? { ...c, counters: c.counters + delta } : c))
    );
  };

  const moveBattlefieldTo = (uid: string, dest: 'hand' | 'discard' | 'top' | 'bottom') => {
    const found = battlefield.find((c) => c.uid === uid);
    if (!found) return;
    const clean = { ...found, tapped: false, counters: 0 };
    setBattlefield((prev) => prev.filter((c) => c.uid !== uid));
    if (dest === 'hand') setHand((prev) => [...prev, clean]);
    else if (dest === 'discard') setDiscard((prev) => [clean, ...prev]);
    else if (dest === 'top') setLibrary((prev) => [clean, ...prev]);
    else setLibrary((prev) => [...prev, clean]);
  };

  const moveFromZone = (
    source: 'discard' | 'library',
    uid: string,
    dest: 'hand' | 'battlefield' | 'top' | 'bottom' | 'discard'
  ) => {
    const list = source === 'discard' ? discard : library;
    const found = list.find((c) => c.uid === uid);
    if (!found) return;
    const clean = { ...found, tapped: false, counters: 0 };

    if (source === 'discard') {
      setDiscard((prev) => prev.filter((c) => c.uid !== uid));
    } else {
      setLibrary((prev) => prev.filter((c) => c.uid !== uid));
    }

    if (dest === 'hand') {
      setHand((prev) => [...prev, clean]);
    } else if (dest === 'battlefield') {
      setTopZ((z) => z + 1);
      setBattlefield((prev) => {
        const pos = computeBattlefieldSpot(clean.card, prev);
        return [...prev, { ...clean, x: pos.x, y: pos.y, z: topZ + 1 }];
      });
    } else if (dest === 'top') {
      setLibrary((prev) => [clean, ...prev]);
    } else if (dest === 'bottom') {
      setLibrary((prev) => [...prev, clean]);
    } else if (dest === 'discard') {
      setDiscard((prev) => [clean, ...prev]);
    }
  };

  // Pointer drag handlers on battlefield cards
  const onCardPointerDown = (e: React.PointerEvent, inst: PlayCardInstance) => {
    if ((e.target as HTMLElement).closest('button')) return;
    e.preventDefault();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    const nextZ = topZ + 1;
    setTopZ(nextZ);
    setBattlefield((prev) =>
      prev.map((c) => (c.uid === inst.uid ? { ...c, z: nextZ } : c))
    );
    dragRef.current = {
      uid: inst.uid,
      startX: e.clientX,
      startY: e.clientY,
      origX: inst.x,
      origY: inst.y,
      moved: false,
    };
  };

  const onCardPointerMove = (e: React.PointerEvent) => {
    const drag = dragRef.current;
    if (!drag) return;
    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
      drag.moved = true;
    }
    if (!drag.moved) return;
    const board = boardRef.current;
    const maxW = (board?.clientWidth || 1000) - 120;
    const maxH = (board?.clientHeight || 520) - 180;
    const nx = Math.max(8, Math.min(maxW, drag.origX + dx));
    const ny = Math.max(8, Math.min(maxH, drag.origY + dy));
    setBattlefield((prev) =>
      prev.map((c) => (c.uid === drag.uid ? { ...c, x: nx, y: ny } : c))
    );
  };

  const onCardPointerUp = (e: React.PointerEvent, uid: string) => {
    const drag = dragRef.current;
    if (!drag || drag.uid !== uid) return;
    try {
      (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    const wasClick = !drag.moved;
    dragRef.current = null;
    if (wasClick) {
      toggleTap(uid);
    }
  };

  // ==================== DECKBUILDER STATE ====================
  const [builderSet, setBuilderSet] = useState<SetId | 'all'>('all');
  const [builderEl, setBuilderEl] = useState<ElementId | 'all'>('all');
  const [builderQuery, setBuilderQuery] = useState('');
  const [builderLimit, setBuilderLimit] = useState(48);

  const deckQtyMap = useMemo(() => {
    const m = new Map<string, number>();
    for (const e of activeDeck.entries) m.set(e.cardId, e.quantity);
    return m;
  }, [activeDeck.entries]);

  const builderCards = useMemo(() => {
    return catalog.cards.filter((c) => {
      if (!c.hasImage) return false;
      if (builderSet !== 'all' && c.set !== builderSet) return false;
      if (builderEl !== 'all' && c.element !== builderEl) return false;
      if (builderQuery && !matchesSearch(c, builderQuery)) return false;
      return true;
    });
  }, [builderSet, builderEl, builderQuery]);

  const adjustDeckCard = (cardId: string, delta: number) => {
    setActiveDeck((prev) => {
      const existing = prev.entries.find((e) => e.cardId === cardId);
      let nextEntries = prev.entries;
      if (existing) {
        const nextQty = existing.quantity + delta;
        if (nextQty <= 0) {
          nextEntries = prev.entries.filter((e) => e.cardId !== cardId);
        } else {
          nextEntries = prev.entries.map((e) =>
            e.cardId === cardId ? { ...e, quantity: Math.min(20, nextQty) } : e
          );
        }
      } else if (delta > 0) {
        nextEntries = [...prev.entries, { cardId, quantity: delta }];
      }
      return {
        ...prev,
        id: prev.isPreset ? `deck-${Date.now()}` : prev.id,
        name: prev.isPreset ? `${prev.name} (Custom)` : prev.name,
        isPreset: false,
        entries: nextEntries,
        updatedAt: new Date().toISOString(),
      };
    });
  };

  const handleSaveDeck = () => {
    const nextSaved = saveUserDeck(activeDeck);
    setSavedDecks(nextSaved);
    const saved = nextSaved[0];
    if (activeDeck.isPreset && saved) {
      setActiveDeck(saved);
    }
    showToast(`Saved "${activeDeck.name}" to browser storage`);
  };

  const handleDeleteDeck = (id: string) => {
    const nextSaved = deleteUserDeck(id);
    setSavedDecks(nextSaved);
    if (activeDeck.id === id) {
      setActiveDeck(presets[0]);
    }
    showToast('Deleted saved deck');
  };

  const handleShareLink = async () => {
    const encoded = encodeDeckToParam(activeDeck);
    const url = `${window.location.origin}/playtest?d=${encoded}`;
    setSearchParams({ d: encoded }, { replace: true });
    try {
      await navigator.clipboard.writeText(url);
      showToast('Shareable deck URL copied to clipboard!');
    } catch {
      showToast('Share URL updated in address bar');
    }
  };

  const handleOpenExport = () => {
    setYamlText(exportDeckYaml(activeDeck));
    setYamlError(null);
    setYamlModal('export');
  };

  const handleOpenImport = () => {
    setYamlText('');
    setYamlError(null);
    setYamlModal('import');
  };

  const handleRunImport = () => {
    const { deck, error } = importDeckYaml(yamlText);
    if (error || !deck) {
      setYamlError(error || 'Could not parse decklist');
      return;
    }
    setActiveDeck(deck);
    setYamlModal(null);
    startNewGame(deck, 10);
    showToast(`Imported "${deck.name}" (${getDeckCardCount(deck)} cards)`);
  };

  const totalDeckCards = getDeckCardCount(activeDeck);
  const costCurve = useMemo(() => {
    const buckets = [0, 0, 0, 0, 0, 0, 0]; // 0, 1, 2, 3, 4, 5, 6+
    for (const e of activeDeck.entries) {
      const c = getCardById(e.cardId);
      if (!c) continue;
      const idx = Math.min(6, Math.max(0, c.costValue));
      buckets[idx] += e.quantity;
    }
    return buckets;
  }, [activeDeck.entries]);
  const maxBucket = Math.max(1, ...costCurve);

  // Modal list items
  const modalCards = useMemo(() => {
    const base =
      zoneModal === 'discard'
        ? discard
        : zoneModal === 'peek'
          ? library.slice(0, 5)
          : library;
    const q = zoneSearch.trim().toLowerCase();
    if (!q) return base;
    return base.filter((inst) => inst.card.name.toLowerCase().includes(q));
  }, [zoneModal, discard, library, zoneSearch]);

  return (
    <div className="playtest-page">
      {/* Compact Top Bar */}
      <section className="playtest-header">
        <div className="playtest-header-inner">
          <div className="playtest-mode-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'playtest'}
              className={`playtest-tab ${mode === 'playtest' ? 'active' : ''}`}
              onClick={() => setMode('playtest')}
            >
              <Play size={14} /> Playtester
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'builder'}
              className={`playtest-tab ${mode === 'builder' ? 'active' : ''}`}
              onClick={() => setMode('builder')}
            >
              <Wrench size={14} /> Deckbuilder ({totalDeckCards})
            </button>
          </div>

          <div className="playtest-deck-selector">
            <select
              className="control-select playtest-select"
              aria-label="Choose a deck"
              value={activeDeck.id}
              onChange={(e) => {
                const val = e.target.value;
                const found =
                  savedDecks.find((d) => d.id === val) ||
                  presets.find((p) => p.id === val);
                if (found) {
                  setActiveDeck(found);
                  setSearchParams({}, { replace: true });
                }
              }}
            >
              {savedDecks.length > 0 && (
                <optgroup label="Your Saved Decks (Browser)">
                  {savedDecks.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name} ({getDeckCardCount(d)})
                    </option>
                  ))}
                </optgroup>
              )}
              <optgroup label="Prebuilt Starter Decks">
                {presets.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({getDeckCardCount(p)})
                  </option>
                ))}
              </optgroup>
            </select>

            <button
              type="button"
              className="btn btn-ghost playtest-sm-btn"
              onClick={handleShareLink}
              title="Copy shareable deck URL"
            >
              <Share2 size={14} /> Share
            </button>
            <button
              type="button"
              className="btn btn-ghost playtest-sm-btn"
              onClick={handleOpenExport}
              title="Export deck as YAML"
            >
              <Download size={14} /> YAML
            </button>
            <button
              type="button"
              className="btn btn-ghost playtest-sm-btn"
              onClick={handleOpenImport}
              title="Import decklist"
            >
              <Upload size={14} /> Import
            </button>
          </div>
        </div>
      </section>

      {toast && (
        <div className="playtest-toast" role="status">
          <Check size={14} /> {toast}
        </div>
      )}

      {/* ==================== PLAYTESTER SANDBOX ==================== */}
      {mode === 'playtest' ? (
        <div className="playtest-workspace">
          {/* Tabletop Controls Strip */}
          <div className="playtest-controls">
            <div className="playtest-control-group">
              <span className="playtest-turn-badge">Turn {turn}</span>
              <div className="playtest-phases">
                {JRUCS_PHASES.map((ph, idx) => (
                  <button
                    key={ph}
                    type="button"
                    className={`playtest-phase-pill ${phaseIdx === idx ? 'active' : ''}`}
                    onClick={() => setPhaseIdx(idx)}
                  >
                    {ph}
                  </button>
                ))}
              </div>
              <button
                type="button"
                className="btn btn-primary playtest-sm-btn"
                onClick={nextTurn}
                title="Untap all, advance turn, and draw 1"
              >
                <SkipForward size={14} /> Next Turn
              </button>
            </div>

            <div className="playtest-control-group">
              <div className="playtest-life-box" title="Life / Spirit Tokens">
                <Heart size={14} color="#ef4444" />
                <button
                  type="button"
                  className="playtest-mini-icon"
                  onClick={() => setLife((l) => Math.max(0, l - 1))}
                  aria-label="Decrease life"
                >
                  <Minus size={12} />
                </button>
                <strong>{life}</strong>
                <button
                  type="button"
                  className="playtest-mini-icon"
                  onClick={() => setLife((l) => l + 1)}
                  aria-label="Increase life"
                >
                  <Plus size={12} />
                </button>
              </div>

              <button
                type="button"
                className="playtest-action-btn"
                onClick={() => drawCards(1)}
              >
                Draw 1
              </button>
              <button
                type="button"
                className="playtest-action-btn"
                onClick={untapAll}
              >
                <RotateCw size={13} /> Untap All
              </button>
              <button
                type="button"
                className="playtest-action-btn"
                onClick={shuffleLibrary}
              >
                <Shuffle size={13} /> Shuffle
              </button>
              <button
                type="button"
                className="playtest-action-btn"
                onClick={() => {
                  setZoneSearch('');
                  setZoneModal('peek');
                }}
              >
                <Eye size={13} /> Peek 5
              </button>
              <button
                type="button"
                className="playtest-action-btn"
                onClick={() => {
                  setZoneSearch('');
                  setZoneModal('library');
                }}
              >
                <Search size={13} /> Deck ({library.length})
              </button>
              <button
                type="button"
                className="playtest-action-btn"
                onClick={mulligan}
              >
                Mulligan
              </button>
              <button
                type="button"
                className="playtest-action-btn"
                onClick={() => startNewGame(activeDeck, 10)}
                title="Reset game and draw fresh 10-card hand"
              >
                <RotateCcw size={13} /> Reset
              </button>
            </div>
          </div>

          {/* Draggable Battlefield Canvas */}
          <div className="playtest-board" ref={boardRef}>
            {battlefield.length === 0 && (
              <div className="playtest-board-empty">
                <p>
                  <strong>Battlefield</strong> — Click or double-click any card in your
                  hand below to play it here.
                </p>
                <span>
                  Drag cards anywhere · Click a card on the board to Tap / Untap (90°)
                </span>
              </div>
            )}

            {battlefield.map((inst) => (
              <div
                key={inst.uid}
                className={`bf-card ${inst.tapped ? 'is-tapped' : ''}`}
                style={{
                  left: inst.x,
                  top: inst.y,
                  zIndex: inst.z,
                }}
                onPointerDown={(e) => onCardPointerDown(e, inst)}
                onPointerMove={onCardPointerMove}
                onPointerUp={(e) => onCardPointerUp(e, inst.uid)}
              >
                <div className="bf-card-inner">
                  {inst.card.thumbUrl && (
                    <img
                      src={inst.card.thumbUrl}
                      alt={inst.card.name}
                      draggable={false}
                    />
                  )}
                  {inst.counters !== 0 && (
                    <span className="bf-counter-badge">
                      {inst.counters > 0 ? `+${inst.counters}` : inst.counters}
                    </span>
                  )}
                </div>

                <div className="bf-card-actions">
                  <button
                    type="button"
                    title="Add +1 counter"
                    onClick={() => adjustCounter(inst.uid, 1)}
                  >
                    +1
                  </button>
                  <button
                    type="button"
                    title="Subtract 1 counter"
                    onClick={() => adjustCounter(inst.uid, -1)}
                  >
                    -1
                  </button>
                  <button
                    type="button"
                    title="Inspect full card"
                    onClick={() => setInspectCard(inst.card)}
                  >
                    <Eye size={12} />
                  </button>
                  <button
                    type="button"
                    title="Return to Hand"
                    onClick={() => moveBattlefieldTo(inst.uid, 'hand')}
                  >
                    Hand
                  </button>
                  <button
                    type="button"
                    title="Send to Discard"
                    onClick={() => moveBattlefieldTo(inst.uid, 'discard')}
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Bottom Tray: Deck Stack + Hand + Discard Pile */}
          <div className="playtest-tray">
            {/* Deck Pile */}
            <button
              type="button"
              className="playtest-pile playtest-deck-pile"
              onClick={() => drawCards(1)}
              title="Click to draw 1 card"
            >
              <Layers size={22} />
              <strong>{library.length}</strong>
              <span>Draw</span>
            </button>

            {/* Hand Strip */}
            <div className="playtest-hand-wrap">
              <div className="playtest-hand-label">
                Hand ({hand.length}) · Click card to play
              </div>
              <div className="playtest-hand">
                {hand.length === 0 ? (
                  <div className="playtest-hand-empty">
                    Hand is empty — click <strong>Draw</strong> to draw cards.
                  </div>
                ) : (
                  hand.map((inst) => (
                    <div key={inst.uid} className="hand-card">
                      <button
                        type="button"
                        className="hand-card-img-btn"
                        onClick={() => playFromHand(inst.uid)}
                        title={`Play ${inst.card.name} to battlefield`}
                      >
                        {inst.card.thumbUrl && (
                          <img
                            src={inst.card.thumbUrl}
                            alt={inst.card.name}
                            draggable={false}
                          />
                        )}
                      </button>
                      <div className="hand-card-bar">
                        <button
                          type="button"
                          onClick={() => setInspectCard(inst.card)}
                          title="Inspect card"
                        >
                          <Eye size={12} />
                        </button>
                        <button
                          type="button"
                          onClick={() => sendHandToBottom(inst.uid)}
                          title="Put on bottom of deck"
                        >
                          Bot
                        </button>
                        <button
                          type="button"
                          onClick={() => discardFromHand(inst.uid)}
                          title="Discard"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Discard Pile */}
            <button
              type="button"
              className="playtest-pile playtest-discard-pile"
              onClick={() => {
                setZoneSearch('');
                setZoneModal('discard');
              }}
              title="Click to view Discard pile"
            >
              {discard[0]?.card.thumbUrl ? (
                <img
                  src={discard[0].card.thumbUrl}
                  alt={discard[0].card.name}
                  className="playtest-discard-top"
                />
              ) : (
                <Trash2 size={20} />
              )}
              <div className="playtest-pile-overlay">
                <strong>{discard.length}</strong>
                <span>Discard</span>
              </div>
            </button>
          </div>
        </div>
      ) : (
        /* ==================== DECKBUILDER ==================== */
        <div className="container builder-layout">
          {/* Left: Card Browser */}
          <div className="builder-browser">
            <div className="builder-filters">
              <div className="builder-search-wrap">
                <Search size={15} className="builder-search-icon" />
                <input
                  type="text"
                  className="builder-search-input"
                  placeholder="Search all 1,139 cards… (e.g. dragon, t:realm, e:fire)"
                  value={builderQuery}
                  onChange={(e) => {
                    setBuilderQuery(e.target.value);
                    setBuilderLimit(48);
                  }}
                />
              </div>

              <select
                className="control-select"
                value={builderSet}
                onChange={(e) => {
                  setBuilderSet(e.target.value as SetId | 'all');
                  setBuilderEl('all');
                  setBuilderLimit(48);
                }}
              >
                <option value="all">All Sets ({catalog.cards.length})</option>
                {catalog.sets
                  .filter((s) => s.cardCount > 0)
                  .map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.cardCount})
                    </option>
                  ))}
              </select>

              <select
                className="control-select"
                value={builderEl}
                onChange={(e) => {
                  setBuilderEl(e.target.value as ElementId | 'all');
                  setBuilderLimit(48);
                }}
              >
                <option value="all">All Elements</option>
                {Object.entries(ELEMENT_INFO).map(([id, info]) => (
                  <option key={id} value={id}>
                    {info.symbol} {info.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="builder-results-meta">
              Showing {Math.min(builderLimit, builderCards.length)} of {builderCards.length} cards
            </div>

            <div className="builder-card-grid">
              {builderCards.slice(0, builderLimit).map((card) => {
                const qty = deckQtyMap.get(card.id) || 0;
                return (
                  <div
                    key={card.id}
                    className={`builder-card-tile ${qty > 0 ? 'in-deck' : ''}`}
                  >
                    <button
                      type="button"
                      className="builder-card-img"
                      onClick={() => adjustDeckCard(card.id, 1)}
                      title={`Add ${card.name} to deck`}
                    >
                      {card.thumbUrl && (
                        <img
                          src={card.thumbUrl}
                          alt={card.name}
                          loading="lazy"
                          decoding="async"
                        />
                      )}
                      {qty > 0 && <span className="builder-qty-badge">{qty}×</span>}
                    </button>
                    <div className="builder-card-controls">
                      <button
                        type="button"
                        onClick={() => adjustDeckCard(card.id, -1)}
                        disabled={qty === 0}
                        aria-label={`Remove ${card.name}`}
                      >
                        <Minus size={13} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setInspectCard(card)}
                        title="Inspect card"
                      >
                        <Eye size={13} />
                      </button>
                      <button
                        type="button"
                        onClick={() => adjustDeckCard(card.id, 1)}
                        aria-label={`Add ${card.name}`}
                      >
                        <Plus size={13} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {builderCards.length > builderLimit && (
              <div style={{ textAlign: 'center', marginTop: 20 }}>
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setBuilderLimit((n) => n + 48)}
                >
                  Load More Cards ({builderCards.length - builderLimit} remaining)
                </button>
              </div>
            )}
          </div>

          {/* Right: Active Deck Sidebar */}
          <aside className="builder-sidebar">
            <div className="builder-sidebar-card">
              <div className="builder-deck-title-row">
                <input
                  type="text"
                  className="builder-deck-name-input"
                  value={activeDeck.name}
                  onChange={(e) =>
                    setActiveDeck((prev) => ({
                      ...prev,
                      id: prev.isPreset ? `deck-${Date.now()}` : prev.id,
                      isPreset: false,
                      name: e.target.value,
                    }))
                  }
                  aria-label="Deck name"
                />
                <span className="builder-count-pill">{totalDeckCards} cards</span>
              </div>

              <div className="builder-sidebar-actions">
                <button
                  type="button"
                  className="btn btn-primary"
                  style={{ flex: 1, justifyContent: 'center' }}
                  onClick={() => {
                    startNewGame(activeDeck, 10);
                    setMode('playtest');
                  }}
                  disabled={totalDeckCards === 0}
                >
                  <Play size={14} /> Playtest Deck
                </button>
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={handleSaveDeck}
                  title="Save deck locally"
                >
                  <Save size={14} /> Save
                </button>
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() =>
                    setActiveDeck({
                      id: `deck-${Date.now()}`,
                      name: 'New Custom Deck',
                      entries: [],
                      updatedAt: new Date().toISOString(),
                      isPreset: false,
                    })
                  }
                  title="Start a blank deck"
                >
                  New
                </button>
              </div>

              {/* Cost Curve */}
              <div className="builder-curve">
                <div className="builder-curve-title">Cost Curve</div>
                <div className="builder-curve-bars">
                  {costCurve.map((count, cost) => (
                    <div key={cost} className="builder-curve-col">
                      <span className="builder-curve-num">{count || ''}</span>
                      <div className="builder-curve-track">
                        <div
                          className="builder-curve-fill"
                          style={{ height: `${Math.round((count / maxBucket) * 100)}%` }}
                        />
                      </div>
                      <span className="builder-curve-label">
                        {cost === 6 ? '6+' : cost}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Deck Entries List */}
              <div className="builder-deck-list">
                {activeDeck.entries.length === 0 ? (
                  <p className="builder-empty-note">
                    Click any card on the left to add it to your deck, or pick a
                    prebuilt starter deck above.
                  </p>
                ) : (
                  activeDeck.entries.map((entry) => {
                    const card = getCardById(entry.cardId);
                    if (!card) return null;
                    return (
                      <div key={entry.cardId} className="builder-deck-row">
                        <button
                          type="button"
                          className="builder-deck-row-name"
                          onClick={() => setInspectCard(card)}
                        >
                          <span className="builder-row-qty">{entry.quantity}×</span>
                          <span>{card.name}</span>
                        </button>
                        <div className="builder-row-btns">
                          <button
                            type="button"
                            onClick={() => adjustDeckCard(entry.cardId, -1)}
                            aria-label="Decrease quantity"
                          >
                            <Minus size={12} />
                          </button>
                          <button
                            type="button"
                            onClick={() => adjustDeckCard(entry.cardId, 1)}
                            aria-label="Increase quantity"
                          >
                            <Plus size={12} />
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Saved Decks list */}
              {savedDecks.length > 0 && (
                <div className="builder-saved-section">
                  <div className="builder-curve-title">Saved in Browser</div>
                  {savedDecks.map((d) => (
                    <div key={d.id} className="builder-saved-row">
                      <button
                        type="button"
                        className="builder-deck-row-name"
                        onClick={() => setActiveDeck(d)}
                      >
                        {d.name} ({getDeckCardCount(d)})
                      </button>
                      <button
                        type="button"
                        className="builder-delete-btn"
                        onClick={() => handleDeleteDeck(d.id)}
                        title="Delete saved deck"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </aside>
        </div>
      )}

      {/* ==================== CARD INSPECTOR MODAL ==================== */}
      {inspectCard && (
        <div
          className="playtest-modal-backdrop"
          onClick={() => setInspectCard(null)}
        >
          <div
            className="playtest-inspect-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="playtest-modal-close"
              onClick={() => setInspectCard(null)}
              aria-label="Close preview"
            >
              <X size={18} />
            </button>
            {inspectCard.largeUrl && (
              <img
                src={inspectCard.largeUrl}
                alt={inspectCard.name}
                className="playtest-inspect-img"
              />
            )}
            <div className="playtest-inspect-footer">
              <strong>{inspectCard.name}</strong>
              <Link
                to={`/card/${inspectCard.set}/${inspectCard.slug}`}
                target="_blank"
                className="btn btn-outline"
                style={{ fontSize: '0.8rem', padding: '5px 10px' }}
              >
                Open Card Page
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* ==================== ZONE BROWSER MODAL (DECK / PEEK / DISCARD) ==================== */}
      {zoneModal && (
        <div
          className="playtest-modal-backdrop"
          onClick={() => setZoneModal(null)}
        >
          <div
            className="playtest-zone-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="playtest-zone-header">
              <h3>
                {zoneModal === 'discard'
                  ? `Discard Pile (${discard.length})`
                  : zoneModal === 'peek'
                    ? `Top ${Math.min(5, library.length)} Cards of Deck`
                    : `Search Deck (${library.length})`}
              </h3>
              <button
                type="button"
                className="playtest-modal-close-inline"
                onClick={() => setZoneModal(null)}
              >
                <X size={18} />
              </button>
            </div>

            {zoneModal !== 'peek' && (
              <input
                type="text"
                className="builder-search-input"
                style={{ marginBottom: 14, width: '100%' }}
                placeholder="Filter cards by name…"
                value={zoneSearch}
                onChange={(e) => setZoneSearch(e.target.value)}
              />
            )}

            <div className="playtest-zone-grid">
              {modalCards.length === 0 ? (
                <p style={{ color: 'var(--text-muted)' }}>No cards here.</p>
              ) : (
                modalCards.map((inst) => {
                  const src = zoneModal === 'discard' ? 'discard' : 'library';
                  return (
                    <div key={inst.uid} className="playtest-zone-card">
                      {inst.card.thumbUrl && (
                        <img
                          src={inst.card.thumbUrl}
                          alt={inst.card.name}
                          onClick={() => setInspectCard(inst.card)}
                        />
                      )}
                      <div className="playtest-zone-actions">
                        <button
                          type="button"
                          onClick={() => moveFromZone(src, inst.uid, 'hand')}
                        >
                          To Hand
                        </button>
                        <button
                          type="button"
                          onClick={() => moveFromZone(src, inst.uid, 'battlefield')}
                        >
                          To Board
                        </button>
                        {src === 'library' && (
                          <button
                            type="button"
                            onClick={() => moveFromZone('library', inst.uid, 'discard')}
                          >
                            Discard
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      {/* ==================== YAML EXPORT / IMPORT MODAL ==================== */}
      {yamlModal && (
        <div
          className="playtest-modal-backdrop"
          onClick={() => setYamlModal(null)}
        >
          <div
            className="playtest-yaml-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="playtest-zone-header">
              <h3>
                {yamlModal === 'export' ? 'Export Decklist (YAML)' : 'Import Decklist'}
              </h3>
              <button
                type="button"
                className="playtest-modal-close-inline"
                onClick={() => setYamlModal(null)}
              >
                <X size={18} />
              </button>
            </div>

            <textarea
              className="playtest-yaml-textarea"
              rows={14}
              value={yamlText}
              readOnly={yamlModal === 'export'}
              onChange={(e) => setYamlText(e.target.value)}
              placeholder={
                yamlModal === 'import'
                  ? 'Paste a JRUCS YAML decklist or plain list like:\nname: My Deck\ncards:\n  - 2x alchemy/portland-pygmy-dragon\n  - 3x megafauna/steppe-bison'
                  : ''
              }
            />

            {yamlError && <p className="playtest-yaml-error">{yamlError}</p>}

            <div className="playtest-yaml-footer">
              {yamlModal === 'export' ? (
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(yamlText);
                      showToast('Copied YAML decklist');
                    } catch {
                      showToast('Select all and copy YAML');
                    }
                  }}
                >
                  <Copy size={14} /> Copy YAML
                </button>
              ) : (
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={handleRunImport}
                >
                  <Upload size={14} /> Import Deck
                </button>
              )}
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => setYamlModal(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
