import { useState, useEffect, FormEvent } from 'react';
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import {
  Search,
  Layers,
  BookOpen,
  Hammer,
  Play,
  Rss,
  Shuffle,
  Sun,
  Moon,
  X,
} from 'lucide-react';
import { getRandomCard } from '../data';

interface NavbarProps {
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
}

export function Navbar({ theme, onToggleTheme }: NavbarProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const [query, setQuery] = useState('');

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const q = params.get('q') || '';
    setQuery(q);
  }, [location.search]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    const targetSet = location.pathname.startsWith('/sets/gods')
      ? '/sets/gods'
      : location.pathname.startsWith('/sets/megafauna')
        ? '/sets/megafauna'
        : location.pathname.startsWith('/sets/camelot')
          ? '/sets/camelot'
          : location.pathname.startsWith('/sets/rome')
            ? '/sets/rome'
            : location.pathname.startsWith('/sets/hellas')
              ? '/sets/hellas'
              : location.pathname.startsWith('/sets/arabian-nights')
                ? '/sets/arabian-nights'
                : '/sets/alchemy';
    if (trimmed) {
      navigate(`${targetSet}?q=${encodeURIComponent(trimmed)}`);
    } else {
      navigate(targetSet);
    }
  };

  const handleRandom = () => {
    const card = getRandomCard();
    navigate(`/card/${card.set}/${card.slug}`);
  };

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="nav-brand">
          <img src="/logo.png" alt="JRUCS" className="nav-logo" />
          <span>JRUCS</span>
        </Link>

        <form className="nav-search-form" onSubmit={handleSubmit} role="search">
          <Search size={15} className="nav-search-icon" />
          <input
            type="text"
            className="nav-search-input"
            placeholder="Search cards… (e.g. dragon, e:air, t:artifact)"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search JRUCS cards"
          />
          {query && (
            <button
              type="button"
              className="nav-search-clear"
              aria-label="Clear search"
              onClick={() => {
                setQuery('');
                if (location.pathname.startsWith('/sets/')) {
                  navigate(location.pathname);
                }
              }}
            >
              <X size={14} />
            </button>
          )}
        </form>

        <div className="nav-divider" />

        <nav className="nav-links" aria-label="Primary">
          <NavLink
            to="/sets/alchemy"
            className={({ isActive }) =>
              `nav-link ${isActive || location.pathname.startsWith('/sets/') ? 'active' : ''}`
            }
          >
            <Layers size={15} />
            <span>Gallery</span>
          </NavLink>
          <NavLink
            to="/rules"
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            <BookOpen size={15} />
            <span>Rules</span>
          </NavLink>
          <NavLink
            to="/contribute"
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            <Hammer size={15} />
            <span>Create</span>
          </NavLink>
          <NavLink
            to="/playtest"
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            <Play size={15} />
            <span>Playtest</span>
          </NavLink>
          <NavLink
            to="/feed"
            className={({ isActive }) =>
              `nav-link ${isActive || location.pathname.startsWith('/feed/') ? 'active' : ''}`
            }
          >
            <Rss size={15} />
            <span>Feed</span>
          </NavLink>
          <button
            type="button"
            className="nav-link"
            onClick={handleRandom}
            title="View a random card"
          >
            <Shuffle size={15} />
            <span>Random</span>
          </button>
        </nav>

        <button
          type="button"
          className="nav-icon-btn"
          onClick={onToggleTheme}
          title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
          aria-label="Toggle color theme"
        >
          {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
        </button>
      </div>
    </header>
  );
}
