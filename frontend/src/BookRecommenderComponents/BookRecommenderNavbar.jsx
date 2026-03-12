
import { Link, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import './BookRecommenderNavBar.css';

export default function BookRecommenderNavBar() {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  return (
    <nav className="brn-nav" role="navigation" aria-label="Main Navigation">
      <div className="brn-brand">
        <Link to="/home" className="brn-title" aria-label="Go to Home">
          BookFinder
        </Link>
      </div>

      <ul className="brn-links">
        <li>
          <Link to="/home">Home</Link>
        </li>

        <li className="brn-dropdown">
          <button
            className="brn-dropbtn"
            onClick={() => setOpen(o => !o)}
            aria-haspopup="menu"
            aria-expanded={open}
          >
            Book ▾
          </button>

          {open && (
            <div
              className="brn-dropdown-content"
              role="menu"
              onClick={() => setOpen(false)}
            >
              <button role="menuitem" onClick={() => navigate('/newbook')}>
                Add Book
              </button>
              <button role="menuitem" onClick={() => navigate('/viewbook')}>
                View Book
              </button>
            </div>
          )}
        </li>
      </ul>
    </nav>
  );
}