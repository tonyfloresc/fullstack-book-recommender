import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "./HomePage.css";
import { getAllBooks } from "../conecctions/api";

export default function HomePage() {
  const role = getRoleFromToken();
  const isAdmin = role === "ADMIN";
  const navigate = useNavigate();   



  

  const [selectedBook, setSelectedBook] = useState(null);
  const [books, setBooks] = useState([]);

  const openModal = (book) => {
    setSelectedBook(book);
  };

  const closeModal = () => {
    setSelectedBook(null);
  };

  useEffect(() => {
    const getBooks = async () => {
      try {
        const response = await getAllBooks();
        if (response != null) {
          setBooks(response);
        }
      } catch (error) {
        console.log(error);
      }
    };

    getBooks();
  }, []);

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
              <p className="homepage-section-kicker">LIBRARY PREVIEW</p>
              <h2 className="homepage-section-title">
                Featured books currently in the collection.
              </h2>
            </div>

            <Link to="/viewbook" className="homepage-inventory-link">
              View Full Inventory
            </Link>
          </div>

          <div className="homepage-book-grid">
            {books.length !== 0 ? (
              <>
                {books.map((book) => (
                  <button
                    key={book.bookId}
                    type="button"
                    className="homepage-book-card"
                    onClick={() => openModal(book)}
                  >
                    <div className="homepage-book-cover-wrap">
                      <img
                        src={`http://localhost:8080${book.coverImage}`}
                        alt={book.title}
                        className="homepage-book-cover"
                        onError={(event) => {
                          event.currentTarget.src =
                            "https://placehold.co/600x900/eef4ff/1e293b?text=Book+Cover";
                        }}
                      />
                    </div>

                    <div className="homepage-book-info">
                      <p className="homepage-book-genre">{book.genre}</p>
                      <h3 className="homepage-book-title">{book.title}</h3>
                      <p className="homepage-book-author">{book.author}</p>

                      <div className="homepage-book-meta">
                        <span>{book.publishedDate || "No date"}</span>
                        <span>Book #{book.bookId}</span>
                      </div>
                    </div>
                  </button>
                ))}
              </>
            ) : (
              <p className="homepage-empty-state">No hay datos</p>
            )}
          </div>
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
              maxItems={15}
              paging="auto"   // calcula páginas automáticamente (15 → 3 puntos)
              onCardClick={openModal}
              isAdmin={isAdmin}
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
                <div className="homepage-modal-image-wrap">
                  <img
                    src={`http://localhost:8080${selectedBook.coverImage}`}
                    alt={selectedBook.title}
                    className="homepage-modal-book-cover"
                    onError={(event) => {
                      event.currentTarget.src =
                        "https://placehold.co/600x900/eef4ff/1e293b?text=Book+Cover";
                    }}
                  />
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