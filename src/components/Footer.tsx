import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid" style={{ marginBottom: 0 }}>
          <div>
            <h4>JRUCS</h4>
            <ul>
              <li>
                <Link to="/rules">JRUCS Rules</Link>
              </li>
              <li>
                <Link to="/contribute">Create &amp; Print Cards</Link>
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
            <h4>Card Galleries</h4>
            <ul>
              <li>
                <Link to="/sets/alchemy">Alchemy</Link>
              </li>
              <li>
                <Link to="/sets/gods">Gods</Link>
              </li>
            </ul>
          </div>

          <div>
            <h4>Printed Decks</h4>
            <ul>
              <li>
                <a
                  href="https://www.amazon.com/stores/page/3FC7314D-F4A8-46C5-ACB7-C807A2DBAB93"
                  target="_blank"
                  rel="noreferrer"
                >
                  JRUCS Amazon Brand Store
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
      </div>
    </footer>
  );
}
