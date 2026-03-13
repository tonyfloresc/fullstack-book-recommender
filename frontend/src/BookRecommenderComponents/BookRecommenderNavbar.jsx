import React, { useEffect, useRef, useState } from "react";

import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";

import "./BookRecommenderNavBar.css";
import { getRoleFromToken } from "../utils/authUtil";

export default function BookRecommenderNavBar() {
  const role = getRoleFromToken();
  const isAuth = !!localStorage.getItem("AUTH_TOKEN");

  console.log("role:", role);

  return (
    <header className="topbar-shell">
      <div className="topbar">
        <Link to="/home" className="brand-block-link">
          <div className="brand-block">
            <span className="brand-mark">BF</span>
            <div>
              <h2>Book Finder</h2>
              <p>Exclusive tools for BookRecommenders</p>
            </div>
          </div>
        </Link>

        <nav className="topbar-nav">
          {/* Te recomiendo NavLink en lugar de <a href> para no recargar la página */}
          <NavLink to="/home" end>
            Home
          </NavLink>
          <NavLink to="/home#modules">Modules</NavLink>
          <NavLink to="/home#features">Features</NavLink>
          <NavLink to="/home#inventory">Library</NavLink>
          <NavLink to="/home#contact">Contact</NavLink>
        </nav>

        <div className="topbar-actions">
          {/* SOLO ADMIN */}
          {role === "ADMIN" && (
            <>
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
        </div>
      </div>
    </header>
  );
}

export default function BookRecommenderNavBar() {

  const location = useLocation();

  const navigate = useNavigate();

  const [isNavbarHidden, setIsNavbarHidden] = useState(false);

  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const lastScrollY = useRef(0);

  const settingsRef = useRef(null);

  const isHomePage =

    location.pathname === "/home" || location.pathname === "/";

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

      if (

        settingsRef.current &&

        !settingsRef.current.contains(event.target)

      ) {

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
<header

      className={`topbar-shell ${

        isNavbarHidden ? "topbar-shell--hidden" : ""

      }`}
>
<div className="topbar">
<Link to="/home" className="brand-block-link">
<div className="brand-block">
<span className="brand-mark">BF</span>
<div className="brand-copy">
<h2>Book Finder</h2>
<p>Exclusive tools for BookRecommenders</p>
</div>
</div>
</Link>
<nav className="topbar-nav">
<a href="/home">Home</a>
<a href="/home#modules">Modules</a>
<a href="/home#features">Features</a>
<a href="/home#inventory">Library</a>
<a href="/home#contact">Contact</a>
</nav>
<div className="topbar-actions">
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
 
