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
                <Link to="/rules">Rules</Link>
              </li>
              <li>
                <Link to="/contribute">Create Cards</Link>
              </li>
              <li>
                <Link to="/feed">Feed</Link>
              </li>
            </ul>
          </div>

          <div>
            <h4>Purchase</h4>
            <ul>
              <li>
                <a
                  href="https://www.amazon.com/stores/page/3FC7314D-F4A8-46C5-ACB7-C807A2DBAB93"
                  target="_blank"
                  rel="noreferrer"
                >
                  Amazon
                </a>
              </li>
              <li>
                <a
                  href="https://www.amazon.com/dp/B07VHC5Z64"
                  target="_blank"
                  rel="noreferrer"
                >
                  Glass Tokens
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h4>Community</h4>
            <ul>
              <li>
                <a
                  href="https://bsky.app/profile/jrucs.com"
                  target="_blank"
                  rel="noreferrer"
                >
                  Bluesky
                </a>
              </li>
              <li>
                <a
                  href="https://discord.gg/xwg8sKE8MU"
                  target="_blank"
                  rel="noreferrer"
                >
                  Discord
                </a>
              </li>
              <li>
                <a
                  href="https://www.facebook.com/groups/jrucs"
                  target="_blank"
                  rel="noreferrer"
                >
                  Facebook
                </a>
              </li>
              <li>
                <a href="https://github.com/jrucs" target="_blank" rel="noreferrer">
                  GitHub
                </a>
              </li>
              <li>
                <a href="https://jrucs.itch.io" target="_blank" rel="noreferrer">
                  itch.io
                </a>
              </li>
              <li>
                <a
                  href="https://www.pinterest.com/jrucsgame/"
                  target="_blank"
                  rel="noreferrer"
                >
                  Pinterest
                </a>
              </li>
              <li>
                <a
                  href="https://www.reddit.com/r/jrucs/"
                  target="_blank"
                  rel="noreferrer"
                >
                  Reddit
                </a>
              </li>
              <li>
                <a
                  href="https://www.youtube.com/@jrucs"
                  target="_blank"
                  rel="noreferrer"
                >
                  YouTube
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </footer>
  );
}
