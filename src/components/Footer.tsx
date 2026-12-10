import { Link } from 'react-router-dom';
import { catalog } from '../data';

export function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <h4>JRUCS</h4>
            <p style={{ margin: 0, maxWidth: 300 }}>
              Reconfigurable Universal Card System — an open, MIT-licensed Tarot-sized
              trading card framework built for creativity, print-and-play, and custom
              rulesets.
            </p>
          </div>

          <div>
            <h4>Card Galleries</h4>
            <ul>
              <li>
                <Link to="/sets/alchemy">Alchemy (ALC)</Link>
              </li>
              <li>
                <Link to="/sets/gods">Gods (GOD)</Link>
              </li>
              <li>
                <Link to="/rules">Universal &amp; Game Rules</Link>
              </li>
              <li>
                <Link to="/contribute">Create &amp; Print Cards</Link>
              </li>
            </ul>
          </div>

          <div>
            <h4>Printed Decks</h4>
            <ul>
              <li>
                <a
                  href="https://www.amazon.com/dp/B0H9TLC6RP"
                  target="_blank"
                  rel="noreferrer"
                >
                  🜁 Air Deck (Amazon)
                </a>
              </li>
              <li>
                <a
                  href="https://www.amazon.com/dp/B0H9VDF7QD"
                  target="_blank"
                  rel="noreferrer"
                >
                  🜂 Fire Deck (Amazon)
                </a>
              </li>
              <li>
                <a
                  href="https://www.amazon.com/dp/B0H9VN7R6S"
                  target="_blank"
                  rel="noreferrer"
                >
                  🜄 Water Deck (Amazon)
                </a>
              </li>
              <li>
                <a
                  href="https://www.amazon.com/dp/B07VHC5Z64"
                  target="_blank"
                  rel="noreferrer"
                >
                  Glass Bead Tokens
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h4>Community</h4>
            <ul>
              <li>
                <a href="https://github.com/jrucs" target="_blank" rel="noreferrer">
                  GitHub Organization
                </a>
              </li>
              <li>
                <a
                  href="https://www.reddit.com/r/jrucs/"
                  target="_blank"
                  rel="noreferrer"
                >
                  Reddit (r/jrucs)
                </a>
              </li>
              <li>
                <a
                  href="https://www.facebook.com/groups/jrucs"
                  target="_blank"
                  rel="noreferrer"
                >
                  Facebook Group
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>
            JRUCS · MIT License · {catalog.cards.length} indexed cards across{' '}
            {catalog.sets.length} sets
          </span>
          <span>Synced {new Date(catalog.generatedAt).toLocaleDateString()}</span>
        </div>
      </div>
    </footer>
  );
}
