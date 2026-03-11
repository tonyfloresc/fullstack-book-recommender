import React from "react";
import { Link, NavLink } from "react-router-dom";
import "./BookRecommenderNavBar.css";
export default function BookRecommenderNavBar() {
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
             isActive ? "nav-action secondary-action active-action" : "nav-action secondary-action"
           }
>
           View Books
</NavLink>
<NavLink
           to="/newbook"
           className={({ isActive }) =>
             isActive ? "nav-action primary-action active-action" : "nav-action primary-action"
           }
>
           Add Book
</NavLink>
</div>
</div>
</header>
 );
}