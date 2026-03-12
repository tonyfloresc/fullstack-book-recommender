import React, { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import "./BookRecommenderNavBar.css";
export default function BookRecommenderNavBar() {
 const location = useLocation();
 const isHomePage = location.pathname === "/home" || location.pathname === "/";
 const [isNavbarHidden, setIsNavbarHidden] = useState(false);
 useEffect(() => {
   let lastScrollY = window.scrollY;
   const handleScroll = () => {
     if (!isHomePage) {
       setIsNavbarHidden(false);
       return;
     }
     const currentScrollY = window.scrollY;
     if (currentScrollY <= 10) {
       setIsNavbarHidden(false);
     } else if (currentScrollY > lastScrollY) {
       setIsNavbarHidden(true);
     } else {
       setIsNavbarHidden(false);
     }
     lastScrollY = currentScrollY;
   };
   window.addEventListener("scroll", handleScroll);
   return () => {
     window.removeEventListener("scroll", handleScroll);
   };
 }, [isHomePage]);
 return (
<header
     className={`bf-navbar-shell ${
       isHomePage && isNavbarHidden ? "bf-navbar-shell-hidden" : ""
     }`}
>
<div className="bf-navbar">
<Link to="/home" className="bf-navbar-brand-link">
<div className="bf-navbar-brand">
<span className="bf-navbar-brand-mark">BF</span>
<div className="bf-navbar-brand-text">
<h2>Book Finder</h2>
<p>Exclusive tools for BookRecommenders</p>
</div>
</div>
</Link>
<nav className="bf-navbar-links">
<a href="/home">Home</a>
<a href="/home#modules">Modules</a>
<a href="/home#features">Features</a>
<a href="/home#inventory">Library</a>
<a href="/home#contact">Contact</a>
</nav>
<div className="bf-navbar-actions">
<NavLink
           to="/viewbook"
           className={({ isActive }) =>
             isActive
               ? "bf-navbar-action bf-navbar-action-secondary bf-navbar-action-active"
               : "bf-navbar-action bf-navbar-action-secondary"
           }
>
           View Books
</NavLink>
<NavLink
           to="/newbook"
           className={({ isActive }) =>
             isActive
               ? "bf-navbar-action bf-navbar-action-primary bf-navbar-action-active"
               : "bf-navbar-action bf-navbar-action-primary"
           }
>
           Add Book
</NavLink>
</div>
</div>
</header>
 );
}