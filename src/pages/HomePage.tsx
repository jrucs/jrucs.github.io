import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  ExternalLink,
  GitFork,
  Layers,
  ShoppingBag,
} from 'lucide-react';
import { catalog, getFeaturedCards } from '../data';
import { LivingCard } from '../components/LivingCard';
import type { CardRecord } from '../types';

const INSIDE_ALCHEMY_SLUGS = [
  'steampunk-paladin',
  'marcus-aurelius-technicus-maximus',
  'dwarven-metal-band',
  'portland-pygmy-dragon',
  'blue-whale',
  'alaskan-techno-crab',
  'theravada-druid',
  'ghost-dance',
];

const CARD_VIDEO_LOOPS: Record<string, string> = {
  'steampunk-paladin': '/loops/steampunk-paladin.mp4?v=2',
  'marcus-aurelius-technicus-maximus': '/loops/marcus-aurelius-technicus-maximus.mp4',
  'dwarven-metal-band': '/loops/dwarven-metal-band.mp4',
  'portland-pygmy-dragon': '/loops/portland-pygmy-dragon.mp4',
  'blue-whale': '/loops/blue-whale.mp4',
  'alaskan-techno-crab': '/loops/alaskan-techno-crab.mp4',
  'theravada-druid': '/loops/theravada-druid.mp4',
  'ghost-dance': '/loops/ghost-dance.mp4',
};

export function HomePage() {
  const heroCards = getFeaturedCards();
  const alchemySet = catalog.sets.find((s) => s.id === 'alchemy');
  const sampleGallery: CardRecord[] = useMemo(() => {
    const cards = INSIDE_ALCHEMY_SLUGS.map((slug) =>
      catalog.cards.find(
        (c) => c.set === 'alchemy' && c.slug === slug && c.hasImage
      )
    ).filter((c): c is CardRecord => Boolean(c));
    for (let i = cards.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [cards[i], cards[j]] = [cards[j], cards[i]];
    }
    return cards;
  }, []);

  return (
    <div>
      {/* Hero */}
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <h1 className="hero-title">
              JRUCS
              <br />
              Reconfigurable
              <br />
              Universal
              <br />
              Card
              <br />
              System
            </h1>
            <p className="hero-lead">
              An open, trading card game framework where anyone can print, play, remix,
              and invent new worlds.
            </p>
            <div className="hero-actions">
              <Link to="/sets/alchemy" className="btn btn-primary">
                <Layers size={16} /> Browse Card Gallery
              </Link>
              <Link to="/rules" className="btn btn-ghost">
                <BookOpen size={16} /> Read the Rules
              </Link>
              <a
                href="https://www.amazon.com/stores/page/3FC7314D-F4A8-46C5-ACB7-C807A2DBAB93"
                target="_blank"
                rel="noreferrer"
                className="btn btn-ghost"
              >
                <ShoppingBag size={16} /> Buy on Amazon <ExternalLink size={14} />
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
              <h3>Open Source</h3>
              <p style={{ marginBottom: 8 }}>
                MIT licensed cards and system. Fully open to customize, iterate and
                make your own.
              </p>
              <p>JRUCS is free as in speech. It's also free as in beer.</p>
            </div>
            <div className="pillar-card">
              <BookOpen size={22} color="var(--accent)" />
              <h3>Fluid, Negotiable Rules</h3>
              <p>
                Built around a 50-card deck with 10 cards hands. Basic types are
                objects and events. Rules are a mix of formality, customization and
                negotiable role play.
              </p>
            </div>
            <div className="pillar-card">
              <GitFork size={22} color="var(--accent)" />
              <h3>Print, Fork &amp; Contribute</h3>
              <p>
                Every card starts as a YAML spec and renders to 300+ DPI PNGs.
                Download and print at home, order decks on{' '}
                <a
                  href="https://www.amazon.com/stores/page/3FC7314D-F4A8-46C5-ACB7-C807A2DBAB93"
                  target="_blank"
                  rel="noreferrer"
                >
                  Amazon
                </a>
                , or fork on{' '}
                <a
                  href="https://github.com/jrucs"
                  target="_blank"
                  rel="noreferrer"
                >
                  GitHub
                </a>{' '}
                to make your own.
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
              View gallery <ArrowRight size={14} style={{ display: 'inline' }} />
            </Link>
          </div>

          <div className="sets-marquee">
            <div className="sets-marquee-track">
              {[0, 1].map((pass) => (
                <div
                  key={pass}
                  className="sets-marquee-group"
                  aria-hidden={pass === 1 ? 'true' : undefined}
                >
                  {catalog.sets.map((set) => {
                    const inner = (
                      <>
                        <div className="set-card-header">
                          <div>
                            <h3 className="set-card-title">{set.name}</h3>
                            <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                              {set.tagline}
                            </div>
                          </div>
                          {set.cardCount > 0 ? (
                            <span
                              className="btn btn-primary"
                              style={{ padding: '7px 12px', fontSize: '0.82rem', flexShrink: 0 }}
                            >
                              <Layers size={14} /> Gallery
                            </span>
                          ) : (
                            <span
                              className="btn btn-outline"
                              style={{
                                padding: '7px 12px',
                                fontSize: '0.82rem',
                                opacity: 0.65,
                                flexShrink: 0,
                              }}
                            >
                              Coming Soon
                            </span>
                          )}
                        </div>
                        <p className="set-card-desc">{set.description}</p>
                      </>
                    );

                    return set.cardCount > 0 ? (
                      <Link
                        key={`${pass}-${set.id}`}
                        to={`/sets/${set.id}`}
                        className="set-card set-card-link"
                        tabIndex={pass === 1 ? -1 : undefined}
                      >
                        {inner}
                      </Link>
                    ) : (
                      <div key={`${pass}-${set.id}`} className="set-card set-card-soon">
                        {inner}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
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
              <LivingCard
                key={card.id}
                card={card}
                videoUrl={CARD_VIDEO_LOOPS[card.slug]}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Printed Decks & Tabletop */}
      <section className="home-section home-section-alt">
        <div className="container">
          <div className="section-heading">
            <div>
              <h2>Printed Decks</h2>
              <p style={{ margin: '6px 0 0', color: 'var(--text-secondary)', fontSize: '0.94rem' }}>
                Order professionally printed decks on{' '}
                <a
                  href="https://www.amazon.com/stores/page/3FC7314D-F4A8-46C5-ACB7-C807A2DBAB93"
                  target="_blank"
                  rel="noreferrer"
                >
                  Amazon <ExternalLink size={13} style={{ display: 'inline' }} />
                </a>
                .
              </p>
            </div>
          </div>
          <div className="decks-grid">
            <div className="deck-card">
              <div className="deck-cover-wrap">
                <img
                  src="/generated/decks/alchemy-air.webp"
                  alt="Alchemy Air deck front"
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <div className="deck-card-body">
                <p>
                  Technology, time manipulation, card draw, and copy/steal tactics.
                </p>
                <span className="btn btn-outline deck-card-cta deck-card-soon">
                  Coming Soon
                </span>
              </div>
            </div>

            <div className="deck-card">
              <a
                href="https://www.amazon.com/dp/B0H9VDF7QD"
                target="_blank"
                rel="noreferrer"
                className="deck-cover-wrap"
                title="View Alchemy Fire on Amazon"
              >
                <img
                  src="/generated/decks/alchemy-fire.webp"
                  alt="Alchemy Fire deck front"
                  loading="lazy"
                  decoding="async"
                />
              </a>
              <div className="deck-card-body">
                <p>
                  Entropy, dragons, direct damage, discard, and board destruction.
                </p>
                <a
                  href="https://www.amazon.com/dp/B0H9VDF7QD"
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-outline deck-card-cta"
                >
                  <ShoppingBag size={14} /> View on Amazon
                </a>
              </div>
            </div>

            <div className="deck-card">
              <a
                href="https://www.amazon.com/dp/B0H9VN7R6S"
                target="_blank"
                rel="noreferrer"
                className="deck-cover-wrap"
                title="View Alchemy Water on Amazon"
              >
                <img
                  src="/generated/decks/alchemy-water.webp"
                  alt="Alchemy Water deck front"
                  loading="lazy"
                  decoding="async"
                />
              </a>
              <div className="deck-card-body">
                <p>
                  Defense, counterspells, damage prevention, and unstoppable cetaceans.
                </p>
                <a
                  href="https://www.amazon.com/dp/B0H9VN7R6S"
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-outline deck-card-cta"
                >
                  <ShoppingBag size={14} /> View on Amazon
                </a>
              </div>
            </div>

            <div className="deck-card">
              <div className="deck-cover-wrap">
                <img
                  src="/decks/alchemy-earth.webp"
                  alt="Alchemy Earth deck front"
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <div className="deck-card-body">
                <p>
                  Nature, resources, regrowth, and creatures that keep coming back from
                  the dead.
                </p>
                <span className="btn btn-outline deck-card-cta deck-card-soon">
                  Coming Soon
                </span>
              </div>
            </div>

            <div className="deck-card">
              <div className="deck-cover-wrap">
                <img
                  src="/decks/megafauna.webp?v=5"
                  alt="JRUCS Megafauna deck front"
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <div className="deck-card-body">
                <p>
                  You are a park ranger, bent on introducing extinct megafauna into
                  the National Parks. You're not alone. A competing ranger has their
                  own vision.
                </p>
                <span className="btn btn-outline deck-card-cta deck-card-soon">
                  Coming Soon
                </span>
              </div>
            </div>

            <div className="deck-card">
              <div className="deck-cover-wrap">
                <img
                  src="/decks/gods.webp?v=2"
                  alt="JRUCS Gods deck front"
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <div className="deck-card-body">
                <p>
                  The more disciples a god has, the more powerful they are. Create a
                  religion that subsumes all others.
                </p>
                <span className="btn btn-outline deck-card-cta deck-card-soon">
                  Coming Soon
                </span>
              </div>
            </div>

            <div className="deck-card">
              <div className="deck-cover-wrap">
                <img
                  src="/decks/camelot.webp?v=2"
                  alt="JRUCS Camelot deck front"
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <div className="deck-card-body">
                <p>
                  It is the 6th century. Claim the throne as the valorous Arthur or
                  dolorous Mordred.
                </p>
                <span className="btn btn-outline deck-card-cta deck-card-soon">
                  Coming Soon
                </span>
              </div>
            </div>

            <div className="deck-card">
              <div className="deck-cover-wrap">
                <img
                  src="/decks/arabian-nights.webp?v=1"
                  alt="JRUCS Arabian Nights deck front"
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <div className="deck-card-body">
                <p>
                  Genies, sorcerers, sultans, and desert legends drawn from One
                  Thousand and One Nights.
                </p>
                <span className="btn btn-outline deck-card-cta deck-card-soon">
                  Coming Soon
                </span>
              </div>
            </div>

            <div className="deck-card">
              <div className="deck-cover-wrap">
                <img
                  src="/decks/rome.webp?v=2"
                  alt="JRUCS Rome deck front"
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <div className="deck-card-body">
                <p>
                  It is the 1st century BC. Control the Roman Senate as the
                  Optimates or Populares—by sword, by public works, or by swaying
                  the Curia.
                </p>
                <span className="btn btn-outline deck-card-cta deck-card-soon">
                  Coming Soon
                </span>
              </div>
            </div>

            <div className="deck-card">
              <div className="deck-cover-wrap">
                <img
                  src="/decks/hellas.webp?v=1"
                  alt="JRUCS Hellas deck front"
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <div className="deck-card-body">
                <p>
                  It is Classical Greece. Command Logos, Thymos, or Pathos — the
                  three parts of Plato&apos;s tripartite soul.
                </p>
                <span className="btn btn-outline deck-card-cta deck-card-soon">
                  Coming Soon
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
