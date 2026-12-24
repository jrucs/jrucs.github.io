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

const SET_COVER_IMAGES: Record<string, string> = {
  alchemy: '/generated/decks/alchemy-fire.webp',
  megafauna: '/decks/megafauna.webp?v=5',
  gods: '/decks/gods.webp?v=2',
  camelot: '/decks/camelot.webp?v=2',
  'arabian-nights': '/decks/arabian-nights.webp?v=1',
  rome: '/decks/rome.webp?v=2',
  hellas: '/decks/hellas.webp?v=1',
};

const PRINTED_DECKS: {
  id: string;
  alt: string;
  image: string;
  description: string;
  amazonUrl: string;
  amazonTitle: string;
}[] = [
  {
    id: 'alchemy-air',
    alt: 'Alchemy Air deck front',
    image: '/generated/decks/alchemy-air.webp',
    description: 'Technology, time manipulation, card draw, and copy/steal tactics.',
    amazonUrl: 'https://www.amazon.com/dp/B0H9TLC6RP',
    amazonTitle: 'View Alchemy Air on Amazon',
  },
  {
    id: 'alchemy-fire',
    alt: 'Alchemy Fire deck front',
    image: '/generated/decks/alchemy-fire.webp',
    description: 'Entropy, dragons, direct damage, discard, and board destruction.',
    amazonUrl: 'https://www.amazon.com/dp/B0H9VDF7QD',
    amazonTitle: 'View Alchemy Fire on Amazon',
  },
  {
    id: 'alchemy-water',
    alt: 'Alchemy Water deck front',
    image: '/generated/decks/alchemy-water.webp',
    description: 'Defense, counterspells, damage prevention, and unstoppable cetaceans.',
    amazonUrl: 'https://www.amazon.com/dp/B0H9VN7R6S',
    amazonTitle: 'View Alchemy Water on Amazon',
  },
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
                    const coverSrc = SET_COVER_IMAGES[set.id];
                    if (!coverSrc) return null;
                    const cardInner = (
                      <>
                        <div className="deck-cover-wrap">
                          <img
                            src={coverSrc}
                            alt={`JRUCS ${set.name}`}
                            loading="eager"
                            decoding="async"
                          />
                        </div>
                        <div className="deck-card-body">
                          <p>{set.description}</p>
                        </div>
                      </>
                    );

                    return set.cardCount > 0 ? (
                      <Link
                        key={`${pass}-${set.id}`}
                        to={`/sets/${set.id}`}
                        className="deck-card set-scroll-card set-scroll-card-link"
                        aria-label={`Browse ${set.name} card gallery`}
                        tabIndex={pass === 1 ? -1 : undefined}
                      >
                        {cardInner}
                      </Link>
                    ) : (
                      <div
                        key={`${pass}-${set.id}`}
                        className="deck-card set-scroll-card set-scroll-card-soon"
                        aria-label={`${set.name} (Coming Soon)`}
                      >
                        {cardInner}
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
            {PRINTED_DECKS.map((deck) => (
              <div key={deck.id} className="deck-card">
                <a
                  href={deck.amazonUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="deck-cover-wrap"
                  title={deck.amazonTitle}
                >
                  <img
                    src={deck.image}
                    alt={deck.alt}
                    loading="lazy"
                    decoding="async"
                  />
                </a>
                <div className="deck-card-body">
                  <p>{deck.description}</p>
                  <a
                    href={deck.amazonUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-outline deck-card-cta"
                  >
                    <ShoppingBag size={14} /> View on Amazon
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
