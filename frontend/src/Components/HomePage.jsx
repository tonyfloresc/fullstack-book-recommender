// src/pages/HomePage.jsx
import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./HomePage.css";
import {
  getAllBooks,
  getMostLikedBooks,
  getRecentBooksLimited,
  addLike,
  removeLike,
} from "../conecctions/api";
import { getRoleFromToken } from "../utils/authUtil";
import { jwtDecode } from "jwt-decode";
import BookCarousel from "../BookRecommenderComponents/BookCarousel";

export default function HomePage() {
  const role = getRoleFromToken();
  const isAdmin = role === "ADMIN";
  const navigate = useNavigate();

  // Auth
  const [userId, setUserId] = useState(null);

  // Data buckets for the 4 carousels
  const [allBooks, setAllBooks] = useState([]);
  const [popularBooks, setPopularBooks] = useState([]);
  const [recentBooks, setRecentBooks] = useState([]);

  // Loading & Error state per bucket
  const [loading, setLoading] = useState({ all: true, popular: true, recent: true });
  const [error, setError] = useState({ all: null, popular: null, recent: null });

  // Modal state
  const [selectedBook, setSelectedBook] = useState(null);

  // Use VITE_API_URL for API, but strip trailing "/api" to build image base
  const RAW_API = import.meta.env.VITE_API_URL || "";
  const IMAGE_BASE =
    import.meta.env.VITE_IMAGE_BASE ||
    (RAW_API ? RAW_API.replace(/\/api\/?$/, "") : "http://localhost:8080");

  // Normalize likes to array of user IDs for simple .includes() usage
  const normalizeLikes = (likes) => {
    if (!Array.isArray(likes)) return [];
    return likes.map((u) => (typeof u === "object" && u !== null ? u.id : u));
  };

  // Map backend book → UI book based on your payload
  const toUiBook = (b) => ({
    id: b.bookId ?? b.id,
    bookId: b.bookId ?? b.id,
    title: b.title,
    author: b.author,
    genre: b.genre,
    coverUrl: b.coverImage
      ? (
        b.coverImage.startsWith("http")
          ? b.coverImage
          : `${IMAGE_BASE}${b.coverImage.startsWith("/") ? "" : "/"}${b.coverImage}`
      )
      : "https://placehold.co/600x900/eef4ff/1e293b?text=Book+Cover",
    publishedDate: b.publishedDate,
    description: b.description,

    // Likes: array of user objects -> array of IDs
    likes: normalizeLikes(b.likes || []),

    // Libraries as-is, but ensure minimum stable shape
    libraries: Array.isArray(b.libraries)
      ? b.libraries.map((lib, i) => ({
        id: lib.id ?? `lib-${i}`,
        name: lib.name || "Library",
        address: lib.address || "",
      }))
      : [],
  });

  // Decode userId from token (if any)
  useEffect(() => {
    const token = localStorage.getItem("AUTH_TOKEN");
    if (token) {
      try {
        const decoded = jwtDecode(token);
        setUserId(decoded.id || decoded.userId || decoded.sub || null);
      } catch (err) {
        console.error("Failed to decode token", err);
      }
    }
  }, []);

  // Initial data loads (run in parallel)
  useEffect(() => {
    const loadAll = async () => {
      setLoading((s) => ({ ...s, all: true }));
      setError((e) => ({ ...e, all: null }));
      try {
        const data = await getAllBooks();
        setAllBooks(Array.isArray(data) ? data.map(toUiBook) : []);
      } catch (err) {
        console.error(err);
        setError((e) => ({ ...e, all: "Failed to load 'All'." }));
      } finally {
        setLoading((s) => ({ ...s, all: false }));
      }
    };

    const loadPopular = async () => {
      setLoading((s) => ({ ...s, popular: true }));
      setError((e) => ({ ...e, popular: null }));
      try {
        const data = await getMostLikedBooks();
        setPopularBooks(Array.isArray(data) ? data.map(toUiBook) : []);
      } catch (err) {
        console.error(err);
        setError((e) => ({ ...e, popular: "Failed to load 'Popular'." }));
      } finally {
        setLoading((s) => ({ ...s, popular: false }));
      }
    };

    const loadRecent = async () => {
      setLoading((s) => ({ ...s, recent: true }));
      setError((e) => ({ ...e, recent: null }));
      try {
        const data = await getRecentBooksLimited();
        setRecentBooks(Array.isArray(data) ? data.map(toUiBook) : []);
      } catch (err) {
        console.error(err);
        setError((e) => ({ ...e, recent: "Failed to load 'New'." }));
      } finally {
        setLoading((s) => ({ ...s, recent: false }));
      }
    };

    loadAll();
    loadPopular();
    loadRecent();
  }, []);

  // Derived list: "My Likes" from All + userId
  const myLikes = useMemo(() => {
    if (!userId) return [];
    return allBooks.filter((b) => (b.likes || []).includes(userId));
  }, [allBooks, userId]);

  const openModal = (book) => setSelectedBook(book);
  const closeModal = () => setSelectedBook(null);

  // Escape handling + body scroll lock while modal open
  useEffect(() => {
    const handleEscape = (event) => event.key === "Escape" && closeModal();
    if (selectedBook) {
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", handleEscape);
    }
    return () => {
      document.body.style.overflow = "auto";
      window.removeEventListener("keydown", handleEscape);
    };
  }, [selectedBook]);

  // Refetch "Popular" and "All" after like/unlike (lists affected by like counts)
  const refreshLists = async () => {
    try {
      const [popular, all] = await Promise.all([getMostLikedBooks(), getAllBooks()]);
      setPopularBooks(Array.isArray(popular) ? popular.map(toUiBook) : []);
      setAllBooks(Array.isArray(all) ? all.map(toUiBook) : []);
      // "New" usually doesn't change on like, so we leave it as is
    } catch (err) {
      console.error("Failed to refresh lists after like/unlike", err);
    }
  };

  // Helper to patch likes in a list for a specific book (optimistic update)
  const patchLikes = (books, bookKey, updater) =>
    books.map((b) =>
      (b.bookId || b.id) === bookKey ? { ...b, likes: updater(b.likes || []) } : b
    );

  // Toggle like: update backend, optimistically update local state, then refresh Popular/All
  const toggleLike = async (e, book) => {
    e?.stopPropagation?.();
    if (!userId) {
      alert("You need to be logged in to like.");
      return;
    }

    const bookKey = book.bookId || book.id;
    const isLiked = (book.likes || []).includes(userId);

    try {
      if (isLiked) {
        await removeLike(bookKey, userId);

        // Optimistic local update for All
        setAllBooks((prev) =>
          patchLikes(prev, bookKey, (likes) => likes.filter((uId) => uId !== userId))
        );

        // Optimistic local update for New Books (ensures heart color changes instantly)
        setRecentBooks((prev) =>
          patchLikes(prev, bookKey, (likes) => likes.filter((uId) => uId !== userId))
        );

        // Update modal if open
        setSelectedBook((prev) =>
          prev && (prev.bookId || prev.id) === bookKey
            ? { ...prev, likes: (prev.likes || []).filter((uId) => uId !== userId) }
            : prev
        );
      } else {
        await addLike(bookKey, userId);

        // Optimistic local update for All
        setAllBooks((prev) =>
          patchLikes(prev, bookKey, (likes) => [...likes, userId])
        );

        // Optimistic local update for New Books (ensures heart color changes instantly)
        setRecentBooks((prev) =>
          patchLikes(prev, bookKey, (likes) => [...likes, userId])
        );

        // Update modal if open
        setSelectedBook((prev) =>
          prev && (prev.bookId || prev.id) === bookKey
            ? { ...prev, likes: [...(prev.likes || []), userId] }
            : prev
        );
      }

      // Keep server-truth consistent for Popular + All
      refreshLists();
      // "My Likes" recomputes from allBooks + userId automatically
    } catch (err) {
      console.error("Failed to toggle like", err);
    }
  };

  // Liked state for modal
  const isSelectedLiked =
    !!userId && !!selectedBook && Array.isArray(selectedBook.likes) && selectedBook.likes.includes(userId);

  // Helper to pass into BookCarousel
  const isBookLikedByMe = (b) => !!userId && (b.likes || []).includes(userId);

  // Build a Google Maps link for a free-text address (used when clicking library name)
  const getMapsLink = (address) =>
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address || "")}`;

  return (
    <div className="homepage-screen">
      <div className="homepage-content">
        {/* ===== HERO ===== */}
        <section id="hero" className="homepage-hero-section">
          <div className="homepage-hero-copy">
            <p className="homepage-hero-kicker">Read today, imagine forever.</p>
            <h1 className="homepage-hero-title">
              Book recommendations <span className="muted">made with care</span>.
            </h1>
            <p className="homepage-hero-text">
              Here, stories become worlds you can return to whenever you need to escape, reflect, or dream.
            </p>

            {isAdmin && (
              <div className="homepage-hero-actions">
                <Link className="homepage-primary-btn" to="/newbook">Add a Book</Link>
                <Link className="homepage-secondary-btn" to="/viewbook">View Collection</Link>
              </div>
            )}
          </div>

          {/* HERO image (place bookshome.jpg in /public) */}
          <div className="homepage-hero-panel">
            <img 
            className="homepage-hero-illustration"
            src="bookshome.jpg" 
            alt="home illustration" />
          </div>
        </section>

        {/* ===== POPULAR (Most liked) ===== */}
        <section id="popular" className="homepage-inventory-section">
          <div className="homepage-section-heading homepage-inventory-heading">
            <div>
              <p className="homepage-section-kicker">POPULAR</p>
              <h2 className="homepage-section-title">Most Popular</h2>
            </div>
            {!isAdmin && (
              <button
                type="button"
                className="homepage-inventory-link"
                onClick={() => navigate("/viewall?type=popular")}
              >
                View Populars
              </button>
            )}
          </div>

          {loading.popular ? (
            <p className="homepage-empty-state">Loading…</p>
          ) : error.popular ? (
            <p className="homepage-empty-state">{error.popular}</p>
          ) : popularBooks.length > 0 ? (
            <BookCarousel
              books={popularBooks}
              visible={5}
              maxItems={10}
              paging="two"
              onCardClick={openModal}
              isAdmin={isAdmin}
              onToggleLike={toggleLike}
              userId={userId}
              isLiked={isBookLikedByMe}
            />
          ) : (
            <p className="homepage-empty-state">No popular books yet</p>
          )}
        </section>

        {/* ===== NEW BOOKS ===== */}
        <section id="new-books" className="homepage-inventory-section">
          <div className="homepage-section-heading homepage-inventory-heading">
            <div>
              <p className="homepage-section-kicker">LATEST</p>
              <h2 className="homepage-section-title">New Books</h2>
            </div>
            
            {!isAdmin && (
              <button
                type="button"
                className="homepage-inventory-link"
                onClick={() => navigate("/viewall?type=new-books")}//VIEW NEW BOOKS*****
              >
                View Newest
              </button>
            )}
          </div>

          {loading.recent ? (
            <p className="homepage-empty-state">Loading…</p>
          ) : error.recent ? (
            <p className="homepage-empty-state">{error.recent}</p>
          ) : recentBooks.length > 0 ? (
            <BookCarousel
              books={recentBooks}
              visible={5}
              maxItems={10}
              paging="two"
              onCardClick={openModal}
              isAdmin={isAdmin}
              onToggleLike={toggleLike}
              userId={userId}
              isLiked={isBookLikedByMe}
            />
          ) : (
            <p className="homepage-empty-state">No new books</p>
          )}
        </section>

        {/* ===== MY LIKES (derived) ===== */}
        <section id="my-likes" className="homepage-inventory-section">
          <div className="homepage-section-heading homepage-inventory-heading">
            <div>
              <p className="homepage-section-kicker">LIKES</p>
              <h2 className="homepage-section-title">My Likes</h2>
            </div>
            {!isAdmin && (
              <button
                type="button"
                className="homepage-inventory-link"
                onClick={() => navigate("/viewall?type=like")}//VIEW LIKES****
              >
                View Likeds
              </button>
            )}
          </div>

          {!userId ? (
            <p className="homepage-empty-state">Log in to see your liked books.</p>
          ) : myLikes.length > 0 ? (
            <BookCarousel
              books={myLikes}
              visible={5}
              maxItems={10}
              paging="two"
              onCardClick={openModal}
              isAdmin={isAdmin}
              onToggleLike={toggleLike}
              userId={userId}
              isLiked={isBookLikedByMe}
            />
          ) : (
            <p className="homepage-empty-state">You haven't liked any books yet.</p>
          )}
        </section>

        {/* ===== ALL ===== */}
        <section id="all" className="homepage-inventory-section">
           <div className="homepage-section-heading homepage-inventory-heading">
             <h2 className="homepage-section-title" style={{ margin: "18px 0 12px" }}>
              Explore new stories!
              </h2>
              {!isAdmin && (
              <button
                type="button"
                className="homepage-inventory-link"
                onClick={() => navigate("/viewall")}//VIEW ALL****
              >
                View All
              </button>
             )}
           </div>

          {loading.all ? (
            <p className="homepage-empty-state">Loading…</p>
          ) : error.all ? (
            <p className="homepage-empty-state">{error.all}</p>
          ) : allBooks.length > 0 ? (
            <BookCarousel
              books={allBooks}
              visible={5}
              maxItems={10}
              paging="two"
              onCardClick={openModal}
              isAdmin={isAdmin}
              onToggleLike={toggleLike}
              userId={userId}
              isLiked={isBookLikedByMe}
            />
          ) : (
            <p className="homepage-empty-state">No books yet</p>
          )}
        </section>

        {/* ===== CONTACT (USER only) ===== */}
        {!isAdmin && (
          <section id="contact" className="homepage-contact-section">
            <div className="homepage-contact-card">
              <p className="homepage-section-kicker">CONTACT</p>
              <h2 className="homepage-contact-title">Get in touch</h2>
              <p className="homepage-contact-text">
                Book Finder helps you discover curated collections quickly with a clean and modern presentation.
                Reach out if you have questions or suggestions.
              </p>

              <div className="homepage-contact-details">
                <p>Email: example@example.com</p>
                <p>Phone: 123-456-7890</p>
              </div>
            </div>
          </section>
        )}
      </div>

      {/* ===== INLINE MODAL ===== */}
      {selectedBook && (
        <div className="homepage-modal-overlay" onClick={closeModal}>
          <div
            className="homepage-book-modal"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
          >
            <button
              type="button"
              className="homepage-modal-close-btn"
              onClick={closeModal}
              aria-label="Close"
            >
              ×
            </button>

            <div className="homepage-modal-content">
              <div className="homepage-modal-image-wrap" style={{ position: "relative" }}>
                <img
                  src={selectedBook.coverUrl}
                  alt={selectedBook.title}
                  className="homepage-modal-book-cover"
                  onError={(event) => {
                    event.currentTarget.src =
                      "https://placehold.co/600x900/eef4ff/1e293b?text=Book+Cover";
                  }}
                />

                {/* Like button (modal) */}
                <button
                  className={`homepage-like-button ${isSelectedLiked ? "liked" : ""}`}
                  onClick={(e) => toggleLike(e, selectedBook)}
                  aria-label={isSelectedLiked ? "Unlike" : "Like"}
                  style={{
                    position: "absolute",
                    top: "12px",
                    right: "12px",
                    width: "40px",
                    height: "40px",
                    borderRadius: "999px",
                    display: "grid",
                    placeItems: "center",
                    border: "1px solid rgba(0,0,0,0.08)",
                    background: "white",
                    cursor: "pointer",
                    boxShadow: "0 4px 12px rgba(0,0,0,0.12)",
                  }}
                >
                  <i
                    className={isSelectedLiked ? "pi pi-heart-fill" : "pi pi-heart"}
                    style={{ color: isSelectedLiked ? "#e11d48" : "#0f172a", fontSize: 18 }}
                  />
                  <span
                    aria-hidden
                    style={{
                      position: "absolute",
                      inset: 0,
                      borderRadius: "inherit",
                      outline: isSelectedLiked ? "2px solid rgba(225,29,72,0.3)" : "none",
                    }}
                  />
                </button>
              </div>

              <div className="homepage-modal-info">
                <p className="homepage-modal-kicker">
                  {(selectedBook.genre || "BOOK").toUpperCase()}
                </p>
                <h2 className="homepage-modal-title">{selectedBook.title}</h2>
                <p className="homepage-modal-author">by {selectedBook.author}</p>

                <div className="homepage-modal-meta">
                  <span>
                    <strong>Author:</strong> {selectedBook.author || "—"}
                  </span>
                  <span>
                    <strong>Date:</strong> {selectedBook.publishedDate || "—"}
                  </span>
                </div>

                <div className="homepage-modal-synopsis" style={{ marginTop: 16 }}>
                  <h3 className="homepage-modal-synopsis-title">Synopsis</h3>
                  <p className="homepage-modal-synopsis-text">
                    {selectedBook.description || "No description available."}
                  </p>
                </div>

                {/* Libraries BELOW Synopsis; shown ONLY if there are libraries.
    Each item shows ONLY the library name as a small chip.
    Clicking the name opens Google Maps using the address. */}
                {Array.isArray(selectedBook.libraries) && selectedBook.libraries.length > 0 && (
                  <div className="homepage-modal-libraries">
                    <div className="homepage-modal-libraries-label">Libraries</div>
                    <div className="homepage-modal-libraries-chips">
                      {selectedBook.libraries.map((lib) => {
                        const hasAddress = !!lib.address;
                        const mapsHref = hasAddress
                          ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(lib.name+lib.address)}`
                          : null;

                        return hasAddress ? (
                          <a
                            key={lib.id ?? `${lib.name}-${lib.address}`}
                            href={mapsHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="library-chip"
                            title="Open in Google Maps"
                          >
                            {lib.name || "Library"}
                          </a>
                        ) : (
                          <span
                            key={lib.id ?? `${lib.name}-no-address`}
                            className="library-chip is-disabled"
                            title="No address"
                          >
                            {lib.name || "Library"}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                )}

              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}