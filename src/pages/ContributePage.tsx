import { useMemo } from 'react';
import { marked } from 'marked';
import { ExternalLink, FileCode2, GitFork, Printer, Sparkles } from 'lucide-react';
import { docs } from '../data';

export function ContributePage() {
  const html = useMemo(() => {
    const fixedMd = (docs.jrucsContrib || '').replace(
      /\]\((?!https?:\/\/|#|\/)([^)]+)\)/g,
      '](https://github.com/jrucs/jrucs-contrib/tree/main/$1)'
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
            href="https://github.com/jrucs/jrucs-contrib"
            target="_blank"
            rel="noreferrer"
            className="btn btn-ghost"
            style={{ fontSize: '0.84rem', padding: '7px 12px' }}
          >
            Edit on GitHub <ExternalLink size={14} />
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
            <h3>1. Outline in YAML</h3>
            <p>
              Start with a YAML file outlining the type, cost, rules, and flavor text—for
              a single card or an entire set.
            </p>
          </div>
          <div className="pillar-card">
            <Sparkles size={20} color="var(--accent)" />
            <h3>2. Build with Antigravity</h3>
            <p>
              Use Antigravity to draft cards, iterate on set design, and generate art
              whether you're making one card or a full set.
            </p>
          </div>
          <div className="pillar-card">
            <GitFork size={20} color="var(--accent)" />
            <h3>3. Size &amp; Fork</h3>
            <p>
              Resize to Tarot card size (2.75" × 4.75") and fork on GitHub under the
              open license so others can explore what you create.
            </p>
          </div>
          <div className="pillar-card">
            <Printer size={20} color="var(--accent)" />
            <h3>4. Print Your Deck</h3>
            <p>
              Send your card images to a print shop—Qin and MakePlayingCards have both
              worked well for printing decks.
            </p>
          </div>
        </div>

        <article className="prose-card prose">
          <div dangerouslySetInnerHTML={{ __html: html }} />
        </article>
      </div>
    </div>
  );
}
