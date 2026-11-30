import React, { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import "./BookRecommenderNavBar.css";
import { getRoleFromToken } from "../utils/authUtil";

/* =========== * BookRecommenderNavBar * - Top navigation bar with role-based actions and an auto-hide on scroll. 
* - Integrates with react-router for SPA navigation. * - Includes a small settings menu with logout. *
 =========== */

export default function BookRecommenderNavBar() {
  const role = getRoleFromToken();

  const location = useLocation();
  const navigate = useNavigate();

  const [isNavbarHidden, setIsNavbarHidden] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const lastScrollY = useRef(0);
  const settingsRef = useRef(null);

  const isHomePage = location.pathname === "/home" || location.pathname === "/";

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;

      if (isHomePage) {
        setIsNavbarHidden(false);
        lastScrollY.current = currentScrollY;
        return;
      }

      if (currentScrollY <= 10) {
        setIsNavbarHidden(false);
      } else if (currentScrollY > lastScrollY.current) {
        setIsNavbarHidden(true);
        setIsSettingsOpen(false);
      } else {
        setIsNavbarHidden(false);
      }

      lastScrollY.current = currentScrollY;
    };

    window.addEventListener("scroll", handleScroll);
    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, [isHomePage, location.pathname]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (settingsRef.current && !settingsRef.current.contains(event.target)) {
        setIsSettingsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("AUTH_TOKEN");
    setIsSettingsOpen(false);
    navigate("/login", { replace: true });
  };

  return (
    <header className={`topbar-shell ${isNavbarHidden ? "topbar-shell--hidden" : ""}`}>
      <div className="topbar">
        <Link to="/home" className="brand-block-link">
          <div className="brand-block">
            <span className="brand-mark">BR</span>
            <div className="brand-copy">
              <h2>Book Recommender</h2>
              <p>A new world in every book!</p>
            </div>
          </div>
        </Link>

        <nav className="topbar-nav">
          <a href="/home">Home</a>
          <a href="/viewall">Library</a>
          <a href="/home#contact">Contact</a>
        </nav>

        <div className="topbar-actions">
          <NavLink
                to="/viewall?type=like"
                className={"nav-action primary-action active-action"}
              >
                Favorite Books
              </NavLink>
          {role === "ADMIN" && (
            <>
              <NavLink
                to="/library"
                className={({ isActive }) =>
                  isActive
                    ? "nav-action secondary-action active-action"
                    : "nav-action secondary-action"
                }
              >
                Libraries
              </NavLink>

              <NavLink
                to="/viewbook"
                className={({ isActive }) =>
                  isActive
                    ? "nav-action secondary-action active-action"
                    : "nav-action secondary-action"
                }
              >
                View Books
              </NavLink>

              <NavLink
                to="/newbook"
                className={({ isActive }) =>
                  isActive
                    ? "nav-action primary-action active-action"
                    : "nav-action primary-action"
                }
              >
                Add Book
              </NavLink>
            </>
          )}

          <div className="settings-menu" ref={settingsRef}>
            <button
              type="button"
              className="settings-trigger"
              onClick={() => setIsSettingsOpen((prev) => !prev)}
              aria-label="Open settings menu"
            >
              ⚙
            </button>

            {isSettingsOpen && (
              <div className="settings-dropdown">
                <button
                  type="button"
                  className="settings-dropdown-item"
                  onClick={handleLogout}
                >
                  Log out
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
