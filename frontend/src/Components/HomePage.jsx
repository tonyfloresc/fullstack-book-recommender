import React, { useEffect, useState, useRef } from "react";
import { Link } from "react-router-dom";
import "./HomePage.css";
import { getAllBooks, addLike, removeLike, getMostLikedBooks, getRecentBooksLimited } from "../conecctions/api";
import { jwtDecode } from "jwt-decode";

export default function HomePage() {
  const [selectedBook, setSelectedBook] = useState(null);
  const [books, setBooks] = useState([]);
  const [userId, setUserId] = useState(null);

  // Derived Book Lists
  const [recentBooks, setRecentBooks] = useState([]);
  const [mostLikedBooks, setMostLikedBooks] = useState([]);
  const [yourLikedBooks, setYourLikedBooks] = useState([]);
  const [libraryBooks, setLibraryBooks] = useState([]);

  useEffect(() => {
    // Get user id from token
    const token = localStorage.getItem("AUTH_TOKEN");
    if (token) {
      try {
        const decoded = jwtDecode(token);
        setUserId(decoded.id); // Assuming token payload has user ID in 'id' or similarly accessible. Adjust if your token payload is different.
      } catch (err) {
        console.error("Failed to decode token", err);
      }
    }
  }, []);

  const openModal = (book) => {
    setSelectedBook(book);
  };

  const closeModal = () => {
    setSelectedBook(null);
  };

  const fetchAllData = async () => {
    try {
      const [allBooksRes, mostLikedRes, recentRes] = await Promise.all([
        getAllBooks(),
        getMostLikedBooks(),
        getRecentBooksLimited()
      ]);

      if (allBooksRes) {
        const fetchedBooks = Array.isArray(allBooksRes) ? allBooksRes : (allBooksRes.content || []);
        setBooks(fetchedBooks);
      }
      if (mostLikedRes) {
        setMostLikedBooks(Array.isArray(mostLikedRes) ? mostLikedRes : []);
      }
      if (recentRes) {
        setRecentBooks(Array.isArray(recentRes) ? recentRes : []);
      }
    } catch (error) {
      console.error("Failed to fetch books", error);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  const toggleLike = async (e, book) => {
    e.stopPropagation(); 
    if (!userId) {
      alert("You need to login to like a book.");
      return;
    }

    const isLiked = book.likes && book.likes.some(u => u.id === userId || u === userId);

    try {
      if (isLiked) {
         await removeLike(book.bookId || book.id, userId);
         // update local state across all lists so UI syncs
         const updateFn = (prev) => prev.map(b => {
           if ((b.bookId || b.id) === (book.bookId || book.id)) {
             return { ...b, likes: b.likes.filter(u => u.id !== userId && u !== userId) };
           }
           return b;
         });
         setBooks(updateFn);
         setMostLikedBooks(updateFn);
         setRecentBooks(updateFn);
         setSelectedBook(prev => prev && (prev.bookId || prev.id) === (book.bookId || book.id) ? { ...prev, likes: prev.likes.filter(u => u.id !== userId && u !== userId) } : prev);
      } else {
         await addLike(book.bookId || book.id, userId);
         // update local state across all lists so UI syncs
         const updateFn = (prev) => prev.map(b => {
           if ((b.bookId || b.id) === (book.bookId || book.id)) {
              const currentLikes = b.likes || [];
              return { ...b, likes: [...currentLikes, { id: userId }] };
           }
           return b;
         });
         setBooks(updateFn);
         setMostLikedBooks(updateFn);
         setRecentBooks(updateFn);
         setSelectedBook(prev => prev && (prev.bookId || prev.id) === (book.bookId || book.id) ? { ...prev, likes: [...(prev.likes || []), { id: userId }] } : prev);
      }

      await fetchAllData();
    } catch (err) {
      console.error("Failed to toggle like", err);
    }
  };

  const scrollCarousel = (id, direction) => {
    const container = document.getElementById(id);
    if (container) {
      const scrollAmount = 300;
      container.scrollBy({ left: direction === 'left' ? -scrollAmount : scrollAmount, behavior: 'smooth' });
    }
  };

  const renderCarousel = (title, items, id) => (
    <div className="homepage-carousel-container">
      <div className="homepage-carousel-header">
         <h3 className="homepage-carousel-title">{title}</h3>
         <Link to="/viewbook" className="homepage-carousel-see-all">See all</Link>
      </div>
      {items.length > 0 ? (
        <div className="homepage-carousel-wrapper" style={{position: 'relative'}}>
          <button className="carousel-nav-btn left" onClick={() => scrollCarousel(id, 'left')} aria-label="Scroll left">
            <i className="pi pi-chevron-left" />
          </button>
          
          <div className="homepage-book-grid carousel-scroll" id={id}>
            {items.map((book) => {
              const isLiked = userId && book.likes && book.likes.some(u => u.id === userId || u === userId);
              
              return (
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
                    <button 
                      className={`homepage-like-button ${isLiked ? 'liked' : ''}`}
                      onClick={(e) => toggleLike(e, book)}
                      aria-label={isLiked ? "Unlike" : "Like"}
                    >
                      <i className={isLiked ? "pi pi-heart-fill" : "pi pi-heart"}></i>
                    </button>
                  </div>

                  <div className="homepage-book-info">
                    <p className="homepage-book-genre">{book.genre}</p>
                    <h3 className="homepage-book-title">{book.title}</h3>
                    <p className="homepage-book-author">{book.author}</p>

                    <div className="homepage-book-meta">
                      <span>{book.publishedDate || "No date"}</span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
          
          <button className="carousel-nav-btn right" onClick={() => scrollCarousel(id, 'right')} aria-label="Scroll right">
            <i className="pi pi-chevron-right" />
          </button>
        </div>
      ) : (
        <p className="homepage-empty-state">No books in this category.</p>
      )}
    </div>
  );

  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === "Escape") {
        closeModal();
      }
    };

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
        <section id="hero" className="homepage-hero-section">
          <div className="homepage-hero-copy">
            <p className="homepage-hero-kicker">CURATE STORIES WITH STYLE</p>
            <h1 className="homepage-hero-title">
              Turn book recommendations into an elegant digital experience.
            </h1>
            <p className="homepage-hero-text">
              Book Finder helps BookRecommenders create, manage and present book
              collections with a polished interface that feels premium from the
              very first second.
            </p>

            <div className="homepage-hero-actions">
              <Link className="homepage-primary-btn" to="/newbook">
                Add a Book
              </Link>
              <Link className="homepage-secondary-btn" to="/viewbook">
                View Collection
              </Link>
            </div>
          </div>

          <div className="homepage-hero-panel">
            <div className="homepage-open-book-layout">
              <div className="homepage-book-half homepage-book-half-left">
                <p className="homepage-mini-heading">ABOUT THE PLATFORM</p>
                <h3 className="homepage-panel-title">
                  Personalized recommendations, elevated presentation.
                </h3>
                <p className="homepage-panel-text">
                  Build reading journeys, highlight genres, and create a curated
                  space where every book feels intentionally selected.
                </p>

                <div className="homepage-quote-box">
                  <span className="homepage-quote-mark">“</span>
                  <p className="homepage-quote-text">
                    A memorable interface makes every recommendation feel more
                    valuable.
                  </p>
                </div>
              </div>

              <div className="homepage-book-half homepage-book-half-right">
                <p className="homepage-mini-heading">QUICK ACCESS</p>

                <div className="homepage-menu-cards">
                  <Link to="/newbook" className="homepage-menu-card">
                    <span className="homepage-menu-card-number">01</span>
                    <div>
                      <h4 className="homepage-menu-card-title">Add Book</h4>
                      <p className="homepage-menu-card-text">
                        Create a new recommendation entry.
                      </p>
                    </div>
                  </Link>

                  <Link to="/viewbook" className="homepage-menu-card">
                    <span className="homepage-menu-card-number">02</span>
                    <div>
                      <h4 className="homepage-menu-card-title">View Books</h4>
                      <p className="homepage-menu-card-text">
                        Browse your full curated library.
                      </p>
                    </div>
                  </Link>

                  <a href="/home#features" className="homepage-menu-card">
                    <span className="homepage-menu-card-number">03</span>
                    <div>
                      <h4 className="homepage-menu-card-title">
                        Platform Features
                      </h4>
                      <p className="homepage-menu-card-text">
                        Explore what makes the app stand out.
                      </p>
                    </div>
                  </a>

                  <a href="/home#contact" className="homepage-menu-card">
                    <span className="homepage-menu-card-number">04</span>
                    <div>
                      <h4 className="homepage-menu-card-title">Contact</h4>
                      <p className="homepage-menu-card-text">
                        Connect for collaboration and support.
                      </p>
                    </div>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="inventory" className="homepage-inventory-section">
          <div className="homepage-section-heading homepage-inventory-heading">
            <div>
              <p className="homepage-section-kicker">CURATED COLLECTIONS</p>
              <h2 className="homepage-section-title">
                Explore books tailored to your preferences.
              </h2>
            </div>
          </div>

          <div className="homepage-carousels-wrapper">
             {renderCarousel("Discover (All Books)", books, "carousel-all")}
             {renderCarousel("Most Liked", mostLikedBooks, "carousel-liked")}
             {renderCarousel("Recently Added", recentBooks, "carousel-recent")}
          </div>

        </section>

        <section id="features" className="homepage-features-section">
          <div className="homepage-section-heading">
            <p className="homepage-section-kicker">FEATURES</p>
            <h2 className="homepage-section-title">
              Designed to feel modern, editorial and purposeful.
            </h2>
          </div>

          <div className="homepage-features-grid">
            <article className="homepage-feature-card">
              <h3 className="homepage-feature-title">Elegant Discovery</h3>
              <p className="homepage-feature-text">
                Present books in a visually refined layout that feels curated
                rather than generic.
              </p>
            </article>

            <article className="homepage-feature-card">
              <h3 className="homepage-feature-title">Reader-Centered Curation</h3>
              <p className="homepage-feature-text">
                Group books around trends, interests and reading preferences
                with clarity.
              </p>
            </article>

            <article className="homepage-feature-card">
              <h3 className="homepage-feature-title">Fast Navigation</h3>
              <p className="homepage-feature-text">
                Make key actions obvious so BookRecommenders move smoothly
                through the platform.
              </p>
            </article>

            <article className="homepage-feature-card">
              <h3 className="homepage-feature-title">Premium Presentation</h3>
              <p className="homepage-feature-text">
                A refined visual style helps the app feel polished and memorable.
              </p>
            </article>
          </div>
        </section>

        <section id="modules" className="homepage-modules-section">
          <div className="homepage-section-heading">
            <p className="homepage-section-kicker">MAIN MODULES</p>
            <h2 className="homepage-section-title">
              Your platform at a glance.
            </h2>
          </div>

          <div className="homepage-modules-grid">
            <div className="homepage-module-tile">
              <span className="homepage-module-number">01</span>
              <h3 className="homepage-module-title">Home</h3>
              <p className="homepage-module-text">
                The visual entry point that introduces the experience.
              </p>
            </div>

            <div className="homepage-module-tile">
              <span className="homepage-module-number">02</span>
              <h3 className="homepage-module-title">Add Book</h3>
              <p className="homepage-module-text">
                Create and enrich each recommendation with details and cover.
              </p>
            </div>

            <div className="homepage-module-tile">
              <span className="homepage-module-number">03</span>
              <h3 className="homepage-module-title">View Books</h3>
              <p className="homepage-module-text">
                Display curated titles in a clean and readable interface.
              </p>
            </div>

            <div className="homepage-module-tile">
              <span className="homepage-module-number">04</span>
              <h3 className="homepage-module-title">Manage Catalog</h3>
              <p className="homepage-module-text">
                Edit and refine the collection as trends and interests evolve.
              </p>
            </div>
          </div>
        </section>

        <section id="contact" className="homepage-contact-section">
          <div className="homepage-contact-card">
            <p className="homepage-section-kicker">CONTACT</p>
            <h2 className="homepage-contact-title">
              Ready to make your capstone feel premium?
            </h2>
            <p className="homepage-contact-text">
              This homepage is designed to make Book Finder feel polished,
              editorial and modern while staying compatible with the rest of the
              application.
            </p>

            <div className="homepage-contact-details">
              <p>Email: example@example.com</p>
              <p>Phone: 123-456-7890</p>
            </div>
          </div>
        </section>

        {selectedBook && (
          <div className="homepage-modal-overlay" onClick={closeModal}>
            <div
              className="homepage-book-modal"
              onClick={(event) => event.stopPropagation()}
            >
              <button
                type="button"
                className="homepage-modal-close-btn"
                onClick={closeModal}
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
                  <button 
                    className={`homepage-like-button ${selectedBook.likes && selectedBook.likes.some(u => u.id === userId || u === userId) ? 'liked' : ''}`}
                    onClick={(e) => toggleLike(e, selectedBook)}
                    aria-label={selectedBook.likes && selectedBook.likes.some(u => u.id === userId || u === userId) ? "Unlike" : "Like"}
                  >
                    <i className={selectedBook.likes && selectedBook.likes.some(u => u.id === userId || u === userId) ? "pi pi-heart-fill" : "pi pi-heart"}></i>
                  </button>
                </div>

                <div className="homepage-modal-info">
                  <p className="homepage-modal-kicker">{selectedBook.genre}</p>
                  <h2 className="homepage-modal-title">{selectedBook.title}</h2>
                  <p className="homepage-modal-author">
                    by {selectedBook.author}
                  </p>

                  <div className="homepage-modal-meta">
                    <span>
                      <strong>Author:</strong> {selectedBook.author}
                    </span>
                    <span>
                      <strong>Date:</strong>{" "}
                      {selectedBook.publishedDate || "No date"}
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
    </div>
  );
}