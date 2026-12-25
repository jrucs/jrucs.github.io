import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { marked } from 'marked';
import { ArrowLeft, ArrowRight, Calendar, ExternalLink, X } from 'lucide-react';
import { feed, getFeedPost } from '../data';

function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export function FeedPostPage() {
  const { slug = '' } = useParams();
  const post = getFeedPost(slug);
  const [lightbox, setLightbox] = useState<{ src: string; alt: string } | null>(null);

  const html = useMemo(() => {
    if (!post?.bodyMarkdown) return '';
    return marked.parse(post.bodyMarkdown, { async: false }) as string;
  }, [post?.bodyMarkdown]);

  if (!post) {
    return (
      <div className="container feed-container" style={{ paddingTop: 48 }}>
        <div className="feed-card" style={{ textAlign: 'center', padding: '48px 24px' }}>
          <h1 style={{ marginTop: 0 }}>Post not found</h1>
          <p style={{ color: 'var(--text-secondary)' }}>
            That feed post doesn't exist or was moved.
          </p>
          <Link to="/feed" className="btn btn-primary">
            <ArrowLeft size={15} /> Back to Feed
          </Link>
        </div>
      </div>
    );
  }

  const idx = feed.posts.findIndex((p) => p.slug === post.slug);
  const newerPost = idx > 0 ? feed.posts[idx - 1] : null;
  const olderPost = idx >= 0 && idx < feed.posts.length - 1 ? feed.posts[idx + 1] : null;

  const gridClass =
    post.images.length === 1
      ? 'feed-media-grid feed-media-single'
      : post.images.length === 2
        ? 'feed-media-grid feed-media-two'
        : 'feed-media-grid feed-media-multi';

  return (
    <div>
      <section className="set-banner">
        <div className="set-banner-inner">
          <div className="set-identity">
            <div className="set-badge">POST</div>
            <div>
              <h1 className="set-title">{post.title}</h1>
              <p className="set-meta" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Calendar size={14} />
                <time dateTime={post.date}>{formatDate(post.date)}</time>
              </p>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <Link
              to="/feed"
              className="btn btn-ghost"
              style={{ fontSize: '0.84rem', padding: '7px 12px' }}
            >
              <ArrowLeft size={14} /> All Posts
            </Link>
            <a
              href={post.githubUrl}
              target="_blank"
              rel="noreferrer"
              className="btn btn-ghost"
              style={{ fontSize: '0.84rem', padding: '7px 12px' }}
            >
              Edit on GitHub <ExternalLink size={14} />
            </a>
          </div>
        </div>
      </section>

      <div className="container feed-container">
        <article className="feed-card feed-card-detail">
          {html && (
            <div
              className="prose feed-card-body"
              dangerouslySetInnerHTML={{ __html: html }}
            />
          )}

          {post.images.length > 0 && (
            <div className={gridClass}>
              {post.images.map((src, i) => (
                <button
                  key={src}
                  type="button"
                  className="feed-media-thumb"
                  onClick={() => setLightbox({ src, alt: `${post.title} (${i + 1})` })}
                >
                  <img
                    src={src}
                    alt={`${post.title} — image ${i + 1}`}
                    loading="lazy"
                  />
                </button>
              ))}
            </div>
          )}
        </article>

        <nav className="feed-post-nav" aria-label="Adjacent posts">
          {newerPost ? (
            <Link to={`/feed/${newerPost.slug}`} className="feed-nav-card">
              <span className="feed-nav-label">
                <ArrowLeft size={14} /> Newer
              </span>
              <span className="feed-nav-title">{newerPost.title}</span>
            </Link>
          ) : (
            <div />
          )}
          {olderPost ? (
            <Link
              to={`/feed/${olderPost.slug}`}
              className="feed-nav-card feed-nav-card-next"
            >
              <span className="feed-nav-label">
                Older <ArrowRight size={14} />
              </span>
              <span className="feed-nav-title">{olderPost.title}</span>
            </Link>
          ) : (
            <div />
          )}
        </nav>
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
