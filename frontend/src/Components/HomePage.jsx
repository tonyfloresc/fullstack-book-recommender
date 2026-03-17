import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./HomePage.css";
import { getAllBooks, addLike, removeLike } from "../conecctions/api"; // 🆕 addLike/removeLike
import { getRoleFromToken } from "../utils/authUtil";
import { jwtDecode } from "jwt-decode"; // 🆕 obtener userId desde el token
import BookCarousel from "../BookRecommenderComponents/BookCarousel";

export default function HomePage() {
  const role = getRoleFromToken();
  const isAdmin = role === "ADMIN";
  const navigate = useNavigate();

  const [books, setBooks] = useState([]);
  const [selectedBook, setSelectedBook] = useState(null);

  const [userId, setUserId] = useState(null); // 🆕 user id para likes

  useEffect(() => {
    // 🆕 Obtener userId del token JWT (si existe)
    const token = localStorage.getItem("AUTH_TOKEN");
    if (token) {
      try {
        const decoded = jwtDecode(token);
        // Ajusta el campo según tu payload: id | userId | sub
        setUserId(decoded.id || decoded.userId || decoded.sub || null);
      } catch (err) {
        console.error("Failed to decode token", err);
      }
    }
  }, []);

  useEffect(() => {
    const getBooks = async () => {
      try {
        const response = await getAllBooks();
        if (response != null) setBooks(response);
      } catch (error) {
        console.log(error);
      }
    };
    getBooks();
  }, []);

  const toUiBook = (b) => ({
    id: b.bookId,
    title: b.title,
    author: b.author,
    genre: b.genre,
    coverUrl: `http://localhost:8080${b.coverImage}`,
    publishedDate: b.publishedDate,
    description: b.description,
    likes: b.likes || [], // 🆕 llevar likes al objeto UI
    bookId: b.bookId,     // 🆕 conservar bookId por si el backend lo requiere
  });

  const uiBooks = books.map(toUiBook);

  // Carousels data
  const popular10 = uiBooks.slice(0, 10);
  const new10 = uiBooks
    .slice(10)
    .filter((b) => !popular10.some((p) => p.id === b.id))
    .slice(0, 10);
  const fifteen = uiBooks.slice(0, 15);

  const openModal = (book) => setSelectedBook(book);
  const closeModal = () => setSelectedBook(null);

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

  // 🆕 Toggle Like (solo actualiza local y backend; no cambia la estética)
  const toggleLike = async (e, book) => {
    e?.stopPropagation?.();
    if (!userId) {
      alert("Necesitas iniciar sesión para dar like.");
      return;
    }

    const bookKey = book.bookId || book.id;
    const isLiked =
      (book.likes || []).some((u) => (u?.id ?? u) === userId);

    try {
      if (isLiked) {
        await removeLike(bookKey, userId);

        // Actualizar en 'books' (fuente de verdad)
        setBooks((prev) =>
          prev.map((b) => {
            const bKey = b.bookId || b.id;
            if (bKey === bookKey) {
              const likes = (b.likes || []).filter((u) => (u?.id ?? u) !== userId);
              return { ...b, likes };
            }
            return b;
          })
        );

        // Actualizar el seleccionado (modal)
        setSelectedBook((prev) =>
          prev && (prev.bookId || prev.id) === bookKey
            ? { ...prev, likes: (prev.likes || []).filter((u) => (u?.id ?? u) !== userId) }
            : prev
        );
      } else {
        await addLike(bookKey, userId);

        setBooks((prev) =>
          prev.map((b) => {
            const bKey = b.bookId || b.id;
            if (bKey === bookKey) {
              const currentLikes = b.likes || [];
              return { ...b, likes: [...currentLikes, { id: userId }] };
            }
            return b;
          })
        );

        setSelectedBook((prev) =>
          prev && (prev.bookId || prev.id) === bookKey
            ? { ...prev, likes: [...(prev.likes || []), { id: userId }] }
            : prev
        );
      }
    } catch (err) {
      console.error("Failed to toggle like", err);
    }
  };

  // 🆕 Estado "liked" calculado solo cuando hay libro seleccionado
  const isSelectedLiked =
    !!userId &&
    !!selectedBook &&
    Array.isArray(selectedBook.likes) &&
    selectedBook.likes.some((u) => (u?.id ?? u) === userId);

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
                <Link className="homepage-primary-btn" to="/newbook">
                  Add a Book
                </Link>
                <Link className="homepage-secondary-btn" to="/viewbook">
                  View Collection
                </Link>
              </div>
            )}
          </div>

          {/* HERO image (coloca bookshome.jpg en /public) */}
          <div className="homepage-hero-panel">
            <img
              src="/bookshome.jpg"
              alt="Illustration of reading books"
              className="homepage-hero-illustration"
            />
          </div>
        </section>

        {/* ===== MOST POPULAR (first 10) ===== */}
        <section id="popular" className="homepage-inventory-section">
          <div className="homepage-section-heading homepage-inventory-heading">
            <div>
              <p className="homepage-section-kicker">POPULAR</p>
              <h2 className="homepage-section-title">Most Popular</h2>
            </div>
            {/* USER only: View All → /viewall */}
            {!isAdmin && (
              <button
                type="button"
                className="homepage-inventory-link"
                onClick={() => navigate("/viewall")}
              >
                View All
              </button>
            )}
          </div>

          {popular10.length > 0 ? (
            <BookCarousel
              books={popular10}
              visible={5}
              maxItems={10}
              paging="two"
              onCardClick={openModal}
              isAdmin={isAdmin}
              onToggleLike={toggleLike}
              userId={userId}
              isLiked={(b) => (b.likes || []).some(u => (u?.id ?? u) === userId)}
            />

          ) : (
            <p className="homepage-empty-state">No data yet</p>
          )}
        </section>

        {/* ===== NEW BOOKS (next 10, no overlap) ===== */}
        <section id="new-books" className="homepage-inventory-section">
          <div className="homepage-section-heading">
            <p className="homepage-section-kicker">LATEST</p>
            <h2 className="homepage-section-title">New Books</h2>
          </div>

          {new10.length > 0 ? (
            <BookCarousel
              books={new10}
              visible={5}
              maxItems={10}
              paging="two"
              onCardClick={openModal}
              isAdmin={isAdmin}
              onToggleLike={toggleLike}
              userId={userId}
              isLiked={(b) => (b.likes || []).some(u => (u?.id ?? u) === userId)}
            />
          ) : (
            <p className="homepage-empty-state">No new books</p>
          )}
        </section>

        {/* ===== EXPLORE 15 — now a carousel with auto paging ===== */}
        <section id="browse-15" className="homepage-inventory-section">
          <h2 className="homepage-section-title" style={{ margin: "18px 0 12px" }}>
            Explore new stories!
          </h2>

          {fifteen.length > 0 ? (
            <BookCarousel
              books={fifteen}
              visible={5}
              maxItems={10}
              paging="two"
              onCardClick={openModal}
              isAdmin={isAdmin}
              onToggleLike={toggleLike}
              userId={userId}
              isLiked={(b) => (b.likes || []).some(u => (u?.id ?? u) === userId)}
            />
          ) : (
            <p className="homepage-empty-state">No data yet</p>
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

                {/* 🆕 Botón de Like (solo añade el botón, sin cambiar la estética base) */}
                <button
                  className={`homepage-like-button ${isSelectedLiked ? "liked" : ""}`}
                  onClick={(e) => toggleLike(e, selectedBook)}
                  aria-label={isSelectedLiked ? "Unlike" : "Like"}
                  // Inline styles mínimos para no tocar tu CSS existente:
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
                    boxShadow: "0 4px 12px rgba(0,0,0,0.12)"
                  }}
                >
                  {/* Si usas PrimeIcons, se verá el corazón. De lo contrario, se muestra ♥ */}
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
                      outline: isSelectedLiked ? "2px solid rgba(225,29,72,0.3)" : "none"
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

                <div className="homepage-modal-synopsis">
                  <h3 className="homepage-modal-synopsis-title">Synopsis</h3>
                  <p className="homepage-modal-synopsis-text">
                    {selectedBook.description || "No description available."}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
