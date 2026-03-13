import React from "react";
import { Link, NavLink } from "react-router-dom";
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
