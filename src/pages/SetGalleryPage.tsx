import { useEffect, useMemo } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ArrowUp, ExternalLink } from 'lucide-react';
import {
  catalog,
  ELEMENT_INFO,
  formatCardNumber,
  getCardsBySet,
  getSetById,
  matchesSearch,
} from '../data';
import { CostPips } from '../components/CostPips';
import type { CardRecord, ElementId, SetId } from '../types';

type ViewMode = 'images' | 'checklist' | 'text';
type SortField = 'number' | 'name' | 'cost' | 'element' | 'type' | 'attack';
type SortDir = 'asc' | 'desc';

function CardPlaceholderTile({ card }: { card: CardRecord }) {
  const el = ELEMENT_INFO[card.element];
  return (
    <div className="card-placeholder">
      <div>
        <div className="card-placeholder-top">
          <div className="card-placeholder-name">{card.name}</div>
          <CostPips cost={card.cost} />
        </div>
        <div className="card-placeholder-type">
          {card.type}
          {card.subtype ? ` — ${card.subtype}` : ''}
        </div>
      </div>
      <div className="card-placeholder-rules">
        {card.rulesText.slice(0, 3).map((line, i) => (
          <p key={i} style={{ margin: '0 0 6px' }}>
            {line}
          </p>
        ))}
      </div>
      <div className="card-placeholder-footer">
        <span>
          {el.symbol} {el.name}
        </span>
        {card.combat && <strong>{card.combat}</strong>}
      </div>
    </div>
  );
}

export function SetGalleryPage() {
  const { setId: rawSetId } = useParams();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const setId: SetId =
    rawSetId === 'gods'
      ? 'gods'
      : rawSetId === 'megafauna'
        ? 'megafauna'
        : rawSetId === 'camelot'
          ? 'camelot'
          : rawSetId === 'arabian-nights'
            ? 'arabian-nights'
            : rawSetId === 'rome'
              ? 'rome'
              : rawSetId === 'hellas'
                ? 'hellas'
                : 'alchemy';
  const setMeta = getSetById(setId) || catalog.sets[0];

  useEffect(() => {
    document.title = `JRUCS ${setMeta.name} — Card Gallery`;
  }, [setMeta.name]);

  const query = searchParams.get('q') || '';
  const view = (searchParams.get('as') as ViewMode) || 'images';
  const sortBy = (searchParams.get('sort') as SortField) || 'number';
  const sortDir = (searchParams.get('dir') as SortDir) || 'asc';
  const elementFilter = (searchParams.get('el') as ElementId | 'all') || 'all';
  const typeFilter = searchParams.get('type') || 'all';

  const updateParam = (key: string, value: string, defaultVal: string) => {
    const next = new URLSearchParams(searchParams);
    if (!value || value === defaultVal) {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    setSearchParams(next, { replace: true });
  };

  const setCards = useMemo(() => getCardsBySet(setId), [setId]);

  const availableTypes = useMemo(() => {
    const s = new Set<string>();
    for (const c of setCards) {
      if (c.type) s.add(c.type);
    }
    return Array.from(s).sort();
  }, [setCards]);

  const filteredCards = useMemo(() => {
    const list = setCards.filter((card) => {
      if (elementFilter !== 'all' && card.element !== elementFilter) return false;
      if (typeFilter !== 'all' && card.type !== typeFilter) return false;
      if (query && !matchesSearch(card, query)) return false;
      return true;
    });

    const mult = sortDir === 'desc' ? -1 : 1;
    return [...list].sort((a, b) => {
      let cmp = 0;
      switch (sortBy) {
        case 'name':
          cmp = a.name.localeCompare(b.name);
          break;
        case 'cost':
          cmp = a.costValue - b.costValue || a.name.localeCompare(b.name);
          break;
        case 'element':
          cmp = a.element.localeCompare(b.element) || a.name.localeCompare(b.name);
          break;
        case 'type':
          cmp = a.type.localeCompare(b.type) || a.name.localeCompare(b.name);
          break;
        case 'attack':
          cmp =
            (a.attack ?? -1) - (b.attack ?? -1) || a.name.localeCompare(b.name);
          break;
        case 'number':
        default:
          cmp = a.cardNumber - b.cardNumber;
          break;
      }
      return cmp * mult;
    });
  }, [setCards, elementFilter, typeFilter, query, sortBy, sortDir]);

  // Group by element when in Images mode and sorted by number/element and viewing all elements
  const groups = useMemo(() => {
    const shouldGroup =
      view === 'images' &&
      elementFilter === 'all' &&
      (sortBy === 'number' || sortBy === 'element');
    if (!shouldGroup) {
      return [
        {
          id: 'all',
          title: query
            ? `Search Results`
            : elementFilter !== 'all'
              ? `${ELEMENT_INFO[elementFilter].symbol} ${ELEMENT_INFO[elementFilter].name}`
              : setMeta.name,
          color:
            elementFilter !== 'all'
              ? ELEMENT_INFO[elementFilter].color
              : '#6d4aff',
          cards: filteredCards,
        },
      ];
    }

    const map = new Map<ElementId, CardRecord[]>();
    for (const c of filteredCards) {
      if (!map.has(c.element)) map.set(c.element, []);
      map.get(c.element)!.push(c);
    }

    return Array.from(map.entries()).map(([elId, cards]) => {
      const info = ELEMENT_INFO[elId];
      return {
        id: elId,
        title: `${info.symbol} ${info.name}`,
        color: info.color,
        cards,
      };
    });
  }, [filteredCards, view, elementFilter, sortBy, query, setMeta.name]);

  const controlsBar = (
    <div className="set-controls">
      <select
        className="control-select"
        aria-label="Change how cards are displayed"
        value={view}
        onChange={(e) => updateParam('as', e.target.value, 'images')}
      >
        <option value="images">Images</option>
        <option value="checklist">Checklist</option>
        <option value="text">Text Only</option>
      </select>

      <span className="control-label">sorted by</span>
      <select
        className="control-select"
        aria-label="Sort cards by"
        value={sortBy}
        onChange={(e) => updateParam('sort', e.target.value, 'number')}
      >
        <option value="number">Card Number</option>
        <option value="name">Name</option>
        <option value="cost">Cost</option>
        <option value="element">Element</option>
        <option value="type">Type</option>
        <option value="attack">Attack</option>
      </select>

      <select
        className="control-select"
        aria-label="Sort direction"
        value={sortDir}
        onChange={(e) => updateParam('dir', e.target.value, 'asc')}
      >
        <option value="asc">Asc</option>
        <option value="desc">Desc</option>
      </select>
    </div>
  );

  return (
    <div>
      {/* Set Banner */}
      <section className="set-banner">
        <div className="set-banner-inner">
          <div className="set-identity">
            <div>
              <h1 className="set-title">
                {setMeta.name}
                <span className="set-title-code">({setMeta.code})</span>
              </h1>
              <p className="set-meta">
                {setMeta.cardCount} cards ·{' '}
                <a
                  href={setMeta.repoUrl}
                  target="_blank"
                  rel="noreferrer"
                  style={{ color: '#c5b3ff' }}
                >
                  Edit on GitHub <ExternalLink size={12} style={{ display: 'inline' }} />
                </a>
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <div className="set-switcher" role="tablist" aria-label="Switch card set">
              {catalog.sets
                .filter((s) => s.cardCount > 0 || s.id === setId)
                .map((s) => (
                <button
                  key={s.id}
                  type="button"
                  role="tab"
                  aria-selected={s.id === setId}
                  className={`set-switcher-btn ${s.id === setId ? 'active' : ''}`}
                  onClick={() => navigate(`/sets/${s.id}`)}
                >
                  {s.name} ({s.cardCount})
                </button>
              ))}
            </div>
            {controlsBar}
          </div>
        </div>
      </section>

      {/* Element Quick Filters & Type Filter */}
      <div className="filter-bar">
        <div className="filter-bar-inner">
          <div className="element-pills">
            <button
              type="button"
              className={`element-pill ${elementFilter === 'all' ? 'active' : ''}`}
              onClick={() => updateParam('el', 'all', 'all')}
            >
              All <span className="pill-count">{setMeta.cardCount}</span>
            </button>
            {setMeta.elements.map((el) => {
              const isEmpty = el.count === 0;
              return (
                <button
                  key={el.id}
                  type="button"
                  disabled={isEmpty}
                  className={`element-pill ${elementFilter === el.id ? 'active' : ''} ${
                    isEmpty ? 'disabled' : ''
                  }`}
                  onClick={() => updateParam('el', el.id, 'all')}
                >
                  <span>{el.symbol}</span>
                  <span>{el.name}</span>
                  <span className="pill-count">
                    {isEmpty ? 'Soon' : el.count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="filter-right">
            <select
              className="type-select"
              aria-label="Filter by card type"
              value={typeFilter}
              onChange={(e) => updateParam('type', e.target.value, 'all')}
            >
              <option value="all">All Types</option>
              {availableTypes.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
            {(query || elementFilter !== 'all' || typeFilter !== 'all') && (
              <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                {filteredCards.length} shown
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Main Gallery Canvas */}
      <div className="container gallery-section">
        {filteredCards.length === 0 ? (
          <div className="empty-state">
            <p style={{ fontSize: '1.05rem', marginBottom: 12 }}>
              No cards matched your filters.
            </p>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => setSearchParams({})}
            >
              Reset all filters
            </button>
          </div>
        ) : view === 'images' ? (
          <div>
            {groups.map((group) => (
              <section key={group.id}>
                <div className="section-divider">
                  <h2 className="section-divider-title">
                    <span
                      className="section-divider-dot"
                      style={{ background: group.color }}
                    />
                    {group.title} · {group.cards.length} cards
                  </h2>
                </div>

                <div className="card-grid">
                  {group.cards.map((card) => (
                    <Link
                      key={card.id}
                      to={`/card/${card.set}/${card.slug}`}
                      className="card-tile"
                      title={`${card.name} (${formatCardNumber(card)})`}
                    >
                      {card.thumbUrl ? (
                        <img
                          src={card.thumbUrl}
                          alt={`${card.name} — ${card.type}`}
                          loading="lazy"
                          decoding="async"
                        />
                      ) : (
                        <CardPlaceholderTile card={card} />
                      )}
                    </Link>
                  ))}
                </div>
              </section>
            ))}
          </div>
        ) : view === 'checklist' ? (
          <div className="checklist-wrap">
            <table className="checklist-table">
              <thead>
                <tr>
                  <th>№</th>
                  <th>Name</th>
                  <th>Cost</th>
                  <th>Type</th>
                  <th>Combat</th>
                  <th>Element</th>
                  <th>Art</th>
                </tr>
              </thead>
              <tbody>
                {filteredCards.map((card) => {
                  const el = ELEMENT_INFO[card.element];
                  return (
                    <tr key={card.id} className={`checklist-row-${card.element}`}>
                      <td
                        style={{
                          color: 'var(--text-muted)',
                          width: 82,
                          fontFamily: 'JetBrains Mono, monospace',
                          fontSize: '0.8rem',
                        }}
                      >
                        {formatCardNumber(card)}
                      </td>
                      <td>
                        <Link
                          to={`/card/${card.set}/${card.slug}`}
                          className="checklist-name"
                        >
                          {card.name}
                        </Link>
                      </td>
                      <td>
                        <CostPips cost={card.cost} />
                      </td>
                      <td>
                        {card.type}
                        {card.subtype ? ` — ${card.subtype}` : ''}
                      </td>
                      <td style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                        {card.combat || '—'}
                      </td>
                      <td>
                        {el.symbol} {el.name}
                      </td>
                      <td style={{ color: 'var(--text-muted)' }}>
                        {card.hasImage ? 'PNG' : 'Spec'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-grid">
            {filteredCards.map((card) => {
              const el = ELEMENT_INFO[card.element];
              return (
                <Link
                  key={card.id}
                  to={`/card/${card.set}/${card.slug}`}
                  className={`text-card text-card-${card.element}`}
                >
                  <div className="text-card-header">
                    <span className="text-card-title">{card.name}</span>
                    <CostPips cost={card.cost} />
                  </div>
                  <div className="text-card-type">
                    {card.type}
                    {card.subtype ? ` — ${card.subtype}` : ''}
                  </div>
                  <div className="text-card-body">
                    {card.rulesText.length > 0 ? (
                      card.rulesText.map((line, i) => <p key={i}>{line}</p>)
                    ) : (
                      <p style={{ color: 'var(--text-muted)' }}>
                        No rules text specified.
                      </p>
                    )}
                    {card.flavorText && (
                      <div className="text-card-flavor">{card.flavorText}</div>
                    )}
                  </div>
                  <div className="text-card-footer">
                    <span>
                      {el.symbol} {el.name} · {formatCardNumber(card)}
                    </span>
                    {card.combat && <strong>{card.combat}</strong>}
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>

      {/* Bottom Repeat Banner */}
      {filteredCards.length > 12 && (
        <section className="set-banner" style={{ marginTop: 20 }}>
          <div className="set-banner-inner">
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <span style={{ fontWeight: 600 }}>
                {setMeta.name} ({setMeta.code})
              </span>
              <span style={{ color: 'var(--text-on-dark-muted)', fontSize: '0.85rem' }}>
                {filteredCards.length} cards shown
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              {controlsBar}
              <button
                type="button"
                className="btn btn-ghost"
                style={{ padding: '6px 12px', fontSize: '0.82rem' }}
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              >
                <ArrowUp size={14} /> Top
              </button>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
