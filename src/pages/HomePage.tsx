import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  ExternalLink,
  GitFork,
  Layers,
  Sparkles,
  ShoppingBag,
} from 'lucide-react';
import { catalog, getFeaturedCards } from '../data';

export function HomePage() {
  const heroCards = getFeaturedCards();
  const alchemySet = catalog.sets.find((s) => s.id === 'alchemy');
  const sampleGallery = catalog.cards
    .filter((c) => c.set === 'alchemy' && c.hasImage)
    .filter((_, idx) => idx % 37 === 0)
    .slice(0, 8);

  return (
    <div>
      {/* Hero */}
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <div className="hero-eyebrow">
              <Sparkles size={13} /> Open-Source Trading Card System · MIT License
            </div>
            <h1 className="hero-title">Reconfigurable Universal Card System</h1>
            <p className="hero-lead">
              An open, Tarot-sized (2.75" × 4.75") trading card game framework where
              anyone can print, play, remix, and invent new worlds. Explore{' '}
              <strong>{catalog.cards.length}</strong> open-source cards across{' '}
              <strong>Alchemy</strong> and <strong>Gods</strong>.
            </p>
            <div className="hero-actions">
              <Link to="/sets/alchemy" className="btn btn-primary">
                <Layers size={16} /> Browse Card Gallery
              </Link>
              <Link to="/rules" className="btn btn-ghost">
                <BookOpen size={16} /> Read the Rules
              </Link>
              <a
                href="https://github.com/jrucs"
                target="_blank"
                rel="noreferrer"
                className="btn btn-ghost"
              >
                GitHub <ExternalLink size={14} />
              </a>
            </div>
          </div>

          <div className="hero-fan" aria-label="Featured Alchemy cards">
            {heroCards.map((card) => (
              <Link
                key={card.id}
                to={`/card/${card.set}/${card.slug}`}
                className="hero-fan-card"
                title={card.name}
              >
                {card.thumbUrl && <img src={card.thumbUrl} alt={card.name} />}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Core Pillars */}
      <section className="home-section">
        <div className="container">
          <div className="pillars-grid">
            <div className="pillar-card">
              <Layers size={22} color="var(--accent)" />
              <h3>Tarot-Sized Art Canvas</h3>
              <p>
                Standard 2.75" × 4.75" Tarot dimensions give every card generous room
                for bold artwork, while mixed sizes, backs, and formats are explicitly
                encouraged.
              </p>
            </div>
            <div className="pillar-card">
              <BookOpen size={22} color="var(--accent)" />
              <h3>Fluid, Negotiable Rules</h3>
              <p>
                Built around a 50-card deck, 100-point online balance budget (including
                negative-point cards), and configurable Simultaneous, LIFO, or FIFO
                resolution.
              </p>
            </div>
            <div className="pillar-card">
              <GitFork size={22} color="var(--accent)" />
              <h3>Print, Fork &amp; Contribute</h3>
              <p>
                Every card starts as a YAML spec and renders to 500+ DPI print-ready
                PNGs. Download and print at home, order decks on Amazon, or fork on
                GitHub.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Card Sets */}
      <section className="home-section home-section-alt">
        <div className="container">
          <div className="section-heading">
            <h2>Card Sets</h2>
            <Link to="/sets/alchemy">
              View full gallery <ArrowRight size={14} style={{ display: 'inline' }} />
            </Link>
          </div>

          <div className="sets-grid">
            {catalog.sets.map((set) => (
              <div key={set.id} className="set-card">
                <div className="set-card-header">
                  <div>
                    <h3 className="set-card-title">
                      {set.name}{' '}
                      <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>
                        ({set.code})
                      </span>
                    </h3>
                    <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                      {set.tagline}
                    </div>
                  </div>
                  <Link
                    to={`/sets/${set.id}`}
                    className="btn btn-outline"
                    style={{ padding: '7px 12px', fontSize: '0.84rem' }}
                  >
                    Explore {set.cardCount} cards
                  </Link>
                </div>

                <p className="set-card-desc">{set.description}</p>

                <div className="element-row">
                  {set.elements.map((el) =>
                    el.count > 0 ? (
                      <Link
                        key={el.id}
                        to={`/sets/${set.id}?el=${el.id}`}
                        className="element-chip"
                      >
                        <span>{el.symbol}</span>
                        <span>{el.name}</span>
                        <span style={{ color: 'var(--text-muted)' }}>({el.count})</span>
                      </Link>
                    ) : (
                      <span
                        key={el.id}
                        className="element-chip"
                        style={{ opacity: 0.6 }}
                      >
                        <span>{el.symbol}</span>
                        <span>{el.name}</span>
                        <span style={{ color: 'var(--text-muted)' }}>Coming soon</span>
                      </span>
                    )
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Cards Preview */}
      <section className="home-section">
        <div className="container">
          <div className="section-heading">
            <h2>Inside Alchemy</h2>
            <Link to="/sets/alchemy">
              Browse all {alchemySet?.cardCount} cards{' '}
              <ArrowRight size={14} style={{ display: 'inline' }} />
            </Link>
          </div>

          <div className="card-grid">
            {sampleGallery.map((card) => (
              <Link
                key={card.id}
                to={`/card/${card.set}/${card.slug}`}
                className="card-tile"
                title={card.name}
              >
                {card.thumbUrl && (
                  <img
                    src={card.thumbUrl}
                    alt={card.name}
                    loading="lazy"
                    decoding="async"
                  />
                )}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Printed Decks & Tabletop */}
      <section className="home-section home-section-alt">
        <div className="container">
          <div className="section-heading">
            <h2>Printed Decks &amp; Tabletop</h2>
            <Link to="/contribute">
              Or print your own <ArrowRight size={14} style={{ display: 'inline' }} />
            </Link>
          </div>
          <div className="pillars-grid">
            <div className="pillar-card">
              <h3>🜁 Air Deck</h3>
              <p style={{ marginBottom: 14 }}>
                Technology, time manipulation, card draw, and copy/steal tactics. 100
                Tarot-sized cards.
              </p>
              <a
                href="https://www.amazon.com/dp/B0H9TLC6RP"
                target="_blank"
                rel="noreferrer"
                className="btn btn-outline"
                style={{ fontSize: '0.84rem', padding: '7px 12px' }}
              >
                <ShoppingBag size={14} /> View on Amazon
              </a>
            </div>
            <div className="pillar-card">
              <h3>🜂 Fire Deck</h3>
              <p style={{ marginBottom: 14 }}>
                Entropy, dragons, direct damage, discard, and board destruction. 100
                Tarot-sized cards.
              </p>
              <a
                href="https://www.amazon.com/dp/B0H9VDF7QD"
                target="_blank"
                rel="noreferrer"
                className="btn btn-outline"
                style={{ fontSize: '0.84rem', padding: '7px 12px' }}
              >
                <ShoppingBag size={14} /> View on Amazon
              </a>
            </div>
            <div className="pillar-card">
              <h3>🜄 Water Deck</h3>
              <p style={{ marginBottom: 14 }}>
                Defense, counterspells, damage prevention, and unstoppable leviathans.
                100 Tarot-sized cards.
              </p>
              <a
                href="https://www.amazon.com/dp/B0H9VN7R6S"
                target="_blank"
                rel="noreferrer"
                className="btn btn-outline"
                style={{ fontSize: '0.84rem', padding: '7px 12px' }}
              >
                <ShoppingBag size={14} /> View on Amazon
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
