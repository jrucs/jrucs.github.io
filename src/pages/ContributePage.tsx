import { useMemo } from 'react';
import { marked } from 'marked';
import { ExternalLink, FileCode2, Image as ImageIcon, Printer, Sparkles } from 'lucide-react';
import { docs } from '../data';

export function ContributePage() {
  const html = useMemo(() => {
    const fixedMd = (docs.alchemyContrib || '').replace(
      /\]\((?!https?:\/\/|#|\/)([^)]+)\)/g,
      '](https://github.com/jrucs/alchemy-contrib/tree/main/$1)'
    );
    return marked.parse(fixedMd, { async: false }) as string;
  }, []);

  return (
    <div>
      <section className="set-banner">
        <div className="set-banner-inner">
          <div className="set-identity">
            <div className="set-badge">MAKE</div>
            <div>
              <h1 className="set-title">Create &amp; Print Your Own Cards</h1>
              <p className="set-meta">
                Open MIT templates · 2.75" × 4.75" Tarot print specs · Fork on GitHub
                to share your creations
              </p>
            </div>
          </div>
          <a
            href="https://github.com/jrucs/alchemy-contrib"
            target="_blank"
            rel="noreferrer"
            className="btn btn-ghost"
            style={{ fontSize: '0.84rem', padding: '7px 12px' }}
          >
            alchemy-contrib <ExternalLink size={14} />
          </a>
        </div>
      </section>

      <div className="container" style={{ padding: '32px 20px 56px' }}>
        <div
          className="pillars-grid"
          style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', marginBottom: 28 }}
        >
          <div className="pillar-card">
            <FileCode2 size={20} color="var(--accent)" />
            <h3>1. Draft YAML</h3>
            <p>
              Define the card's name, type, elemental cost, rules text, flavor quote,
              and art prompt in a clean YAML file.
            </p>
          </div>
          <div className="pillar-card">
            <Sparkles size={20} color="var(--accent)" />
            <h3>2. Generate Art</h3>
            <p>
              Turn the prompt into Tarot-proportioned (11:19) card artwork using Gemini
              Nano Banana 2 or your favorite art tool.
            </p>
          </div>
          <div className="pillar-card">
            <ImageIcon size={20} color="var(--accent)" />
            <h3>3. Clean &amp; Size</h3>
            <p>
              Touch up in Photoshop and resize to 2.75" × 4.75" at 500+ DPI for crisp
              physical printing.
            </p>
          </div>
          <div className="pillar-card">
            <Printer size={20} color="var(--accent)" />
            <h3>4. Print &amp; Share</h3>
            <p>
              Drop the card front onto the open Illustrator print template, print your
              deck, and fork on GitHub so others can play.
            </p>
          </div>
        </div>

        <article className="prose-card prose">
          <div dangerouslySetInnerHTML={{ __html: html }} />

          <h2>Helpful Repositories</h2>
          <ul>
            <li>
              <a
                href="https://github.com/jrucs/alchemy-contrib"
                target="_blank"
                rel="noreferrer"
              >
                jrucs/alchemy-contrib
              </a>{' '}
              — Example YAML, Photoshop, and Illustrator card templates.
            </li>
            <li>
              <a
                href="https://github.com/jrucs/alchemy-packaging"
                target="_blank"
                rel="noreferrer"
              >
                jrucs/alchemy-packaging
              </a>{' '}
              — Deck box and packaging print files for Air, Fire, and Water.
            </li>
            <li>
              <a
                href="https://github.com/jrucs/alchemy"
                target="_blank"
                rel="noreferrer"
              >
                jrucs/alchemy
              </a>{' '}
              — Full 300-card Alchemy source repository.
            </li>
          </ul>
        </article>
      </div>
    </div>
  );
}
