import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { marked } from 'marked';
import { Calendar, ExternalLink, Search, X } from 'lucide-react';
import { feed } from '../data';
import type { FeedPost } from '../types';

function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

function FeedPostCard({
  post,
  onSelectImage,
}: {
  post: FeedPost;
  onSelectImage: (src: string, alt: string) => void;
}) {
  const html = useMemo(() => {
    if (!post.bodyMarkdown) return '';
    return marked.parse(post.bodyMarkdown, { async: false }) as string;
  }, [post.bodyMarkdown]);

  const gridClass =
    post.images.length === 1
      ? 'feed-media-grid feed-media-single'
      : post.images.length === 2
        ? 'feed-media-grid feed-media-two'
        : 'feed-media-grid feed-media-multi';

  return (
    <article className="feed-card">
      <header className="feed-card-header">
        <div className="feed-card-meta">
          <Calendar size={14} />
          <time dateTime={post.date}>{formatDate(post.date)}</time>
        </div>
        <a
          href={post.githubUrl}
          target="_blank"
          rel="noreferrer"
          className="feed-github-link"
          title="View source on GitHub"
        >
          GitHub <ExternalLink size={12} />
        </a>
      </header>

      <h2 className="feed-card-title">
        <Link to={`/feed/${post.slug}`}>{post.title}</Link>
      </h2>

      {html && (
        <div
          className="prose feed-card-body"
          dangerouslySetInnerHTML={{ __html: html }}
        />
      )}

      {post.images.length > 0 && (
        <div className={gridClass}>
          {post.images.map((src, idx) => (
            <button
              key={src}
              type="button"
              className="feed-media-thumb"
              onClick={() => onSelectImage(src, `${post.title} (${idx + 1})`)}
            >
              <img
                src={src}
                alt={`${post.title} — image ${idx + 1}`}
                loading="lazy"
              />
            </button>
          ))}
        </div>
      )}
    </article>
  );
}

export function FeedPage() {
  const [query, setQuery] = useState('');
  const [lightbox, setLightbox] = useState<{ src: string; alt: string } | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return feed.posts;
    return feed.posts.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.bodyMarkdown.toLowerCase().includes(q) ||
        formatDate(p.date).toLowerCase().includes(q)
    );
  }, [query]);

  return (
    <div>
      <section className="set-banner">
        <div className="set-banner-inner">
          <div className="set-identity">
            <div className="set-badge">FEED</div>
            <div>
              <h1 className="set-title">JRUCS Devlog &amp; Feed</h1>
              <p className="set-meta">
                {feed.posts.length} posts · Open GitHub feed inspired by{' '}
                <a
                  href="https://wideopenweb.com/"
                  target="_blank"
                  rel="noreferrer"
                  style={{ color: 'inherit', textDecoration: 'underline' }}
                >
                  Wide Open Web
                </a>
              </p>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <a
              href={feed.repoUrl}
              target="_blank"
              rel="noreferrer"
              className="btn btn-ghost"
              style={{ fontSize: '0.84rem', padding: '7px 12px' }}
            >
              jrucs-feed <ExternalLink size={14} />
            </a>
          </div>
        </div>
      </section>

      <div className="container feed-container">
        <div className="feed-toolbar">
          <div className="feed-search-wrap">
            <Search size={15} className="feed-search-icon" />
            <input
              type="text"
              className="feed-search-input"
              placeholder="Filter posts… (e.g. Camelot, Amazon, Earth, Megafauna)"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Filter feed posts"
            />
            {query && (
              <button
                type="button"
                className="feed-search-clear"
                onClick={() => setQuery('')}
                aria-label="Clear filter"
              >
                <X size={14} />
              </button>
            )}
          </div>
          <div className="feed-count">
            Showing {filtered.length} of {feed.posts.length}
          </div>
        </div>

        <div className="feed-list">
          {filtered.map((post) => (
            <FeedPostCard
              key={post.slug}
              post={post}
              onSelectImage={(src, alt) => setLightbox({ src, alt })}
            />
          ))}
          {filtered.length === 0 && (
            <div className="feed-card" style={{ textAlign: 'center', padding: '40px 24px' }}>
              <p style={{ margin: 0, color: 'var(--text-secondary)' }}>
                No posts match "{query}".
              </p>
            </div>
          )}
        </div>
      </div>

      {lightbox && (
        <div
          className="feed-lightbox"
          role="dialog"
          aria-modal="true"
          onClick={() => setLightbox(null)}
        >
          <button
            type="button"
            className="feed-lightbox-close"
            onClick={() => setLightbox(null)}
            aria-label="Close image"
          >
            <X size={22} />
          </button>
          <img
            src={lightbox.src}
            alt={lightbox.alt}
            className="feed-lightbox-img"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
}
