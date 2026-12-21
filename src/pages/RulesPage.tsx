import { useMemo, useState } from 'react';
import { marked } from 'marked';
import { ExternalLink } from 'lucide-react';
import { docs } from '../data';

type DocTab = 'jrucs' | 'alchemy' | 'megafauna' | 'gods' | 'legends-of-arthur';

const DOC_TABS: { id: DocTab; label: string; repoUrl: string; markdown: string }[] = [
  {
    id: 'jrucs',
    label: 'Universal',
    repoUrl: 'https://github.com/jrucs/jrucs-rules',
    markdown: docs.jrucsRules,
  },
  {
    id: 'alchemy',
    label: 'Alchemy',
    repoUrl: 'https://github.com/jrucs/alchemy',
    markdown: docs.alchemyRules,
  },
  {
    id: 'megafauna',
    label: 'Megafauna',
    repoUrl: 'https://github.com/jrucs/megafauna',
    markdown: docs.megafaunaRules,
  },
  {
    id: 'gods',
    label: 'Gods',
    repoUrl: 'https://github.com/jrucs/gods',
    markdown: docs.godsRules,
  },
  {
    id: 'legends-of-arthur',
    label: 'Legends of Arthur',
    repoUrl: 'https://github.com/jrucs/legends-of-arthur',
    markdown: docs.legendsOfArthurRules,
  },
];

export function RulesPage() {
  const [activeTab, setActiveTab] = useState<DocTab>('jrucs');
  const current = DOC_TABS.find((t) => t.id === activeTab) || DOC_TABS[0];

  const html = useMemo(() => {
    return marked.parse(current.markdown || '', { async: false }) as string;
  }, [current.markdown]);

  return (
    <div>
      <section className="set-banner">
        <div className="set-banner-inner">
          <div className="set-identity">
            <div className="set-badge">RULE</div>
            <div>
              <h1 className="set-title">Rules &amp; Game Systems</h1>
              <p className="set-meta">
                Synced from GitHub · Rules are fluid and negotiable
              </p>
            </div>
          </div>
          <a
            href={current.repoUrl}
            target="_blank"
            rel="noreferrer"
            className="btn btn-ghost"
            style={{ fontSize: '0.84rem', padding: '7px 12px' }}
          >
            Edit on GitHub <ExternalLink size={14} />
          </a>
        </div>
      </section>

      <div className="container doc-layout">
        <aside className="doc-sidebar">
          <h2 className="doc-sidebar-title">Rules</h2>
          {DOC_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={`doc-nav-btn ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              <span>{tab.label}</span>
            </button>
          ))}
        </aside>

        <article className="prose-card prose">
          <div dangerouslySetInnerHTML={{ __html: html }} />
        </article>
      </div>
    </div>
  );
}
