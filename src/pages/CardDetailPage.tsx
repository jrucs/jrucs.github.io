import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Copy,
  Check,
  Download,
  ExternalLink,
  FileCode2,
  Image as ImageIcon,
  ShoppingBag,
} from 'lucide-react';
import { ELEMENT_INFO, getCard, getCardsBySet, getSetById } from '../data';
import { CostPips } from '../components/CostPips';
import type { SetId } from '../types';

export function CardDetailPage() {
  const { setId = 'alchemy', slug = '' } = useParams();
  const [copiedKey, setCopiedKey] = useState<'text' | 'yaml' | null>(null);

  const card = getCard(setId, slug);

  if (!card) {
    return (
      <div className="container empty-state">
        <h1>Card not found</h1>
        <p>We couldn't find that card in the JRUCS catalog.</p>
        <Link to="/sets/alchemy" className="btn btn-primary">
          Browse Alchemy Gallery
        </Link>
      </div>
    );
  }

  const setMeta = getSetById(card.set);
  const elInfo = ELEMENT_INFO[card.element];
  const elementMeta = setMeta?.elements.find((e) => e.id === card.element);
  const setCards = getCardsBySet(card.set as SetId);
  const currentIdx = setCards.findIndex((c) => c.id === card.id);
  const prevCard = currentIdx > 0 ? setCards[currentIdx - 1] : null;
  const nextCard =
    currentIdx >= 0 && currentIdx < setCards.length - 1
      ? setCards[currentIdx + 1]
      : null;

  const copyToClipboard = async (value: string, key: 'text' | 'yaml') => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // Clipboard blocked
    }
  };

  const formattedText = [
    `${card.name}${card.cost ? ` (${card.cost})` : ''}`,
    `${card.type}${card.subtype ? ` — ${card.subtype}` : ''}`,
    ...card.rulesText,
    card.flavorText ? `"${card.flavorText}"` : '',
    card.combat ? `Combat: ${card.combat}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  return (
    <div className="detail-hero">
      <div className="container">
        <div className="detail-breadcrumb">
          <Link
            to={`/sets/${card.set}`}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
          >
            <ArrowLeft size={15} /> Back to {card.setName} ({card.setCode})
          </Link>

          <div className="detail-nav-btns">
            {prevCard && (
              <Link
                to={`/card/${prevCard.set}/${prevCard.slug}`}
                className="btn btn-outline"
                style={{ padding: '5px 10px', fontSize: '0.82rem' }}
              >
                <ChevronLeft size={14} /> #{prevCard.collectorNumber} {prevCard.name}
              </Link>
            )}
            {nextCard && (
              <Link
                to={`/card/${nextCard.set}/${nextCard.slug}`}
                className="btn btn-outline"
                style={{ padding: '5px 10px', fontSize: '0.82rem' }}
              >
                #{nextCard.collectorNumber} {nextCard.name} <ChevronRight size={14} />
              </Link>
            )}
          </div>
        </div>

        <div className="detail-grid">
          {/* Left Column: Tarot Card Art */}
          <div className="detail-image-col">
            <div className="detail-card-frame">
              {card.largeUrl ? (
                <a
                  href={card.rawImageUrl || card.largeUrl}
                  target="_blank"
                  rel="noreferrer"
                  title="Open full-resolution print PNG"
                >
                  <img src={card.largeUrl} alt={card.name} />
                </a>
              ) : (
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
                    {card.rulesText.map((line, i) => (
                      <p key={i} style={{ margin: '0 0 8px' }}>
                        {line}
                      </p>
                    ))}
                  </div>
                  <div className="card-placeholder-footer">
                    <span>Artwork not yet rendered</span>
                    {card.combat && <strong>{card.combat}</strong>}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Center Column: Oracle / Rules Box */}
          <div>
            <div className={`detail-oracle-box detail-oracle-${card.element}`}>
              <div className="oracle-row oracle-title-row">
                <h1 className="oracle-title">{card.name}</h1>
                <CostPips cost={card.cost} />
              </div>

              <div className="oracle-row oracle-type">
                {card.type}
                {card.subtype ? ` — ${card.subtype}` : ''}
              </div>

              <div className="oracle-row oracle-rules">
                {card.rulesText.length > 0 ? (
                  card.rulesText.map((line, i) => <p key={i}>{line}</p>)
                ) : (
                  <p style={{ color: 'var(--text-muted)' }}>
                    No separate rules text in YAML (check card artwork).
                  </p>
                )}

                {card.flavorText && (
                  <div className="oracle-flavor">{card.flavorText}</div>
                )}
              </div>

              {card.combat && (
                <div className="oracle-row oracle-combat">{card.combat}</div>
              )}

              <div className="oracle-row oracle-meta-grid">
                <div>
                  <div className="meta-kv-label">Element</div>
                  <div className="meta-kv-val">
                    {elInfo.symbol} {elInfo.name}
                  </div>
                </div>
                <div>
                  <div className="meta-kv-label">Collector #</div>
                  <div className="meta-kv-val">
                    {card.setCode} #{card.collectorNumber}
                  </div>
                </div>
                <div>
                  <div className="meta-kv-label">Category</div>
                  <div className="meta-kv-val">{card.category}</div>
                </div>
                <div>
                  <div className="meta-kv-label">Format</div>
                  <div className="meta-kv-val">Tarot (2.75" × 4.75")</div>
                </div>
              </div>
            </div>

            {card.notes.length > 0 && (
              <details className="prompt-disclosure" open>
                <summary>Design Notes ({card.notes.length})</summary>
                <ul>
                  {card.notes.map((n, i) => (
                    <li key={i}>{n}</li>
                  ))}
                </ul>
              </details>
            )}

            {card.prompt.length > 0 && (
              <details className="prompt-disclosure">
                <summary>AI Art Prompt ({card.prompt.length} lines)</summary>
                <ul>
                  {card.prompt.map((p, i) => (
                    <li key={i}>{p}</li>
                  ))}
                </ul>
              </details>
            )}
          </div>

          {/* Right Column: Set Info & Toolbox Actions */}
          <aside className="detail-sidebar">
            <div className="sidebar-set-card">
              <div className="sidebar-set-header">
                <div className="sidebar-set-name">
                  {card.setName} ({card.setCode})
                </div>
                <div className="sidebar-set-sub">
                  #{card.collectorNumber} · {elInfo.symbol} {elInfo.name} · MIT License
                </div>
              </div>

              <div className="sidebar-actions">
                {card.rawImageUrl && (
                  <a
                    href={card.rawImageUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="action-btn action-btn-primary"
                  >
                    <span>Download Print PNG (500+ DPI)</span>
                    <Download size={15} />
                  </a>
                )}

                <button
                  type="button"
                  className="action-btn"
                  onClick={() => copyToClipboard(formattedText, 'text')}
                >
                  <span>
                    {copiedKey === 'text' ? 'Copied Card Text!' : 'Copy Card Text'}
                  </span>
                  {copiedKey === 'text' ? <Check size={15} /> : <Copy size={15} />}
                </button>

                {card.rawYaml && (
                  <button
                    type="button"
                    className="action-btn"
                    onClick={() => copyToClipboard(card.rawYaml!, 'yaml')}
                  >
                    <span>{copiedKey === 'yaml' ? 'Copied YAML!' : 'Copy YAML'}</span>
                    {copiedKey === 'yaml' ? <Check size={15} /> : <FileCode2 size={15} />}
                  </button>
                )}

                {card.githubYamlUrl && (
                  <a
                    href={card.githubYamlUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="action-btn"
                  >
                    <span>View YAML on GitHub</span>
                    <ExternalLink size={14} />
                  </a>
                )}

                {card.githubImageUrl && (
                  <a
                    href={card.githubImageUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="action-btn"
                  >
                    <span>View Image on GitHub</span>
                    <ImageIcon size={14} />
                  </a>
                )}

                {elementMeta?.amazonUrl && (
                  <a
                    href={elementMeta.amazonUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="action-btn"
                  >
                    <span>Buy {elInfo.name} Deck on Amazon</span>
                    <ShoppingBag size={14} />
                  </a>
                )}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
