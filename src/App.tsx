import { useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';
import { SetGalleryPage } from './pages/SetGalleryPage';
import { CardDetailPage } from './pages/CardDetailPage';
import { RulesPage } from './pages/RulesPage';
import { ContributePage } from './pages/ContributePage';
import { FeedPage } from './pages/FeedPage';
import { FeedPostPage } from './pages/FeedPostPage';
import { PlaytestPage } from './pages/PlaytestPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('jrucs-theme');
    return saved === 'dark' ? 'dark' : 'light';
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('jrucs-theme', theme);
  }, [theme]);

  return (
    <BrowserRouter>
      <ScrollToTop />
      <div className="app-shell">
        <Navbar
          theme={theme}
          onToggleTheme={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
        />
        <main className="app-main">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/sets/:setId" element={<SetGalleryPage />} />
            <Route path="/sets" element={<Navigate to="/sets/alchemy" replace />} />
            <Route path="/card/:setId/:slug" element={<CardDetailPage />} />
            <Route path="/rules" element={<RulesPage />} />
            <Route path="/contribute" element={<ContributePage />} />
            <Route path="/feed" element={<FeedPage />} />
            <Route path="/feed/:slug" element={<FeedPostPage />} />
            <Route path="/playtest" element={<PlaytestPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </BrowserRouter>
  );
}
