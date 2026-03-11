import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "./HomePage.css";

const books = [
  {
    id: 1,
    title: "1984",
    author: "George Orwell",
    genre: "Dystopian",
    year: "1949",
    cover: "https://covers.openlibrary.org/b/isbn/9780451524935-L.jpg",
    synopsis:
      "A chilling vision of a totalitarian future where surveillance, censorship, and manipulation control every aspect of human life.",
  },
  {
    id: 2,
    title: "Dune",
    author: "Frank Herbert",
    genre: "Science Fiction",
    year: "1965",
    cover: "https://covers.openlibrary.org/b/isbn/9780441172719-L.jpg",
    synopsis:
      "An epic science fiction saga about politics, prophecy, ecology, and power on the desert planet Arrakis.",
  },
  {
    id: 3,
    title: "The Hobbit",
    author: "J.R.R. Tolkien",
    genre: "Fantasy",
    year: "1937",
    cover: "https://covers.openlibrary.org/b/isbn/9780547928227-L.jpg",
    synopsis:
      "Bilbo Baggins is drawn into an unexpected adventure involving dwarves, dragons, and the discovery of courage within himself.",
  },
  {
    id: 4,
    title: "Pride and Prejudice",
    author: "Jane Austen",
    genre: "Classic",
    year: "1813",
    cover: "https://covers.openlibrary.org/b/isbn/9780141439518-L.jpg",
    synopsis:
      "A sharp and elegant story of love, class, family, and misunderstanding centered on Elizabeth Bennet and Mr. Darcy.",
  },
  {
    id: 5,
    title: "The Great Gatsby",
    author: "F. Scott Fitzgerald",
    genre: "Classic",
    year: "1925",
    cover: "https://covers.openlibrary.org/b/isbn/9780743273565-L.jpg",
    synopsis:
      "A portrait of ambition, excess, longing, and illusion in the glittering but hollow world of the Jazz Age.",
  },
  {
    id: 6,
    title: "To Kill a Mockingbird",
    author: "Harper Lee",
    genre: "Fiction",
    year: "1960",
    cover: "https://covers.openlibrary.org/b/isbn/9780061120084-L.jpg",
    synopsis:
      "A powerful coming-of-age novel that confronts injustice, racism, and morality through the eyes of Scout Finch.",
  },
  {
    id: 7,
    title: "The Alchemist",
    author: "Paulo Coelho",
    genre: "Adventure",
    year: "1988",
    cover: "https://covers.openlibrary.org/b/isbn/9780061122415-L.jpg",
    synopsis:
      "A philosophical journey about destiny, personal dreams, and the lessons found while pursuing one’s purpose.",
  },
  {
    id: 8,
    title: "Harry Potter and the Sorcerer's Stone",
    author: "J.K. Rowling",
    genre: "Fantasy",
    year: "1997",
    cover: "https://covers.openlibrary.org/b/isbn/9780590353427-L.jpg",
    synopsis:
      "Harry discovers that he is a wizard and begins a magical journey full of friendship, mystery, and wonder.",
  },
  {
    id: 9,
    title: "One Hundred Years of Solitude",
    author: "Gabriel García Márquez",
    genre: "Magical Realism",
    year: "1967",
    cover: "https://covers.openlibrary.org/b/isbn/9780060883287-L.jpg",
    synopsis:
      "The story of the Buendía family unfolds across generations in a richly imaginative world where history and myth merge.",
  },
  {
    id: 10,
    title: "The Catcher in the Rye",
    author: "J.D. Salinger",
    genre: "Fiction",
    year: "1951",
    cover: "https://covers.openlibrary.org/b/isbn/9780316769488-L.jpg",
    synopsis:
      "Holden Caulfield recounts his restless wandering through New York while struggling with loneliness, grief, and identity.",
  },
];

export default function HomePage() {
  const [selectedBook, setSelectedBook] = useState(null);

  const openModal = (book) => {
    setSelectedBook(book);
  };

  const closeModal = () => {
    setSelectedBook(null);
  };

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
    <div className="home-page">
      <section id="hero" className="hero-section">
        <div className="hero-copy">
          <p className="hero-kicker">CURATE STORIES WITH STYLE</p>
          <h1>
            Turn book recommendations into an elegant digital experience.
          </h1>
          <p className="hero-text">
            Book Finder helps BookRecommenders create, manage and present book
            collections with a polished interface that feels premium from the
            very first second.
          </p>

          <div className="hero-actions">
            <Link className="primary-btn" to="/newbook">
              Add a Book
            </Link>
            <Link className="secondary-btn" to="/viewbook">
              View Collection
            </Link>
          </div>
        </div>

        <div className="hero-book-panel">
          <div className="open-book-layout">
            <div className="book-half left-half">
              <p className="mini-heading">ABOUT THE PLATFORM</p>
              <h3>Personalized recommendations, elevated presentation.</h3>
              <p>
                Build reading journeys, highlight genres, and create a curated
                space where every book feels intentionally selected.
              </p>

              <div className="quote-box">
                <span className="quote-mark">“</span>
                <p>
                  A memorable interface makes every recommendation feel more
                  valuable.
                </p>
              </div>
            </div>

            <div className="book-half right-half">
              <p className="mini-heading">QUICK ACCESS</p>

              <div className="menu-cards">
                <Link to="/newbook" className="menu-card">
                  <span>01</span>
                  <div>
                    <h4>Add Book</h4>
                    <p>Create a new recommendation entry.</p>
                  </div>
                </Link>

                <Link to="/viewbook" className="menu-card">
                  <span>02</span>
                  <div>
                    <h4>View Books</h4>
                    <p>Browse your full curated library.</p>
                  </div>
                </Link>

                <a href="/home#features" className="menu-card">
                  <span>03</span>
                  <div>
                    <h4>Platform Features</h4>
                    <p>Explore what makes the app stand out.</p>
                  </div>
                </a>

                <a href="/home#contact" className="menu-card">
                  <span>04</span>
                  <div>
                    <h4>Contact</h4>
                    <p>Connect for collaboration and support.</p>
                  </div>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="inventory" className="inventory-section">
        <div className="section-heading inventory-heading">
          <div>
            <p className="section-kicker">LIBRARY PREVIEW</p>
            <h2>Featured books currently in the collection.</h2>
          </div>

          <Link to="/viewbook" className="inventory-link">
            View Full Inventory
          </Link>
        </div>

        <div className="book-grid">
          {books.map((book) => (
            <button
              key={book.id}
              type="button"
              className="book-card"
              onClick={() => openModal(book)}
            >
              <div className="book-cover-wrap">
                <img
                  src={book.cover}
                  alt={book.title}
                  className="book-cover"
                  onError={(e) => {
                    e.currentTarget.src =
                      "https://placehold.co/600x900/eef4ff/1e293b?text=Book+Cover";
                  }}
                />
              </div>

              <div className="book-info">
                <p className="book-genre">{book.genre}</p>
                <h3>{book.title}</h3>
                <p className="book-author">{book.author}</p>

                <div className="book-meta">
                  <span>{book.year}</span>
                  <span>Book #{book.id}</span>
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      <section id="features" className="features-section">
        <div className="section-heading">
          <p className="section-kicker">FEATURES</p>
          <h2>Designed to feel modern, editorial and purposeful.</h2>
        </div>

        <div className="features-grid">
          <article className="feature-card">
            <h3>Elegant Discovery</h3>
            <p>
              Present books in a visually refined layout that feels curated
              rather than generic.
            </p>
          </article>

          <article className="feature-card">
            <h3>Reader-Centered Curation</h3>
            <p>
              Group books around trends, interests and reading preferences with
              clarity.
            </p>
          </article>

          <article className="feature-card">
            <h3>Fast Navigation</h3>
            <p>
              Make key actions obvious so BookRecommenders move smoothly through
              the platform.
            </p>
          </article>

          <article className="feature-card">
            <h3>Premium Presentation</h3>
            <p>
              A refined visual style helps the app feel polished and memorable.
            </p>
          </article>
        </div>
      </section>

      <section id="modules" className="modules-section">
        <div className="section-heading">
          <p className="section-kicker">MAIN MODULES</p>
          <h2>Your platform at a glance.</h2>
        </div>

        <div className="modules-grid">
          <div className="module-tile">
            <span>01</span>
            <h3>Home</h3>
            <p>The visual entry point that introduces the experience.</p>
          </div>

          <div className="module-tile">
            <span>02</span>
            <h3>Add Book</h3>
            <p>Create and enrich each recommendation with details and cover.</p>
          </div>

          <div className="module-tile">
            <span>03</span>
            <h3>View Books</h3>
            <p>Display curated titles in a clean and readable interface.</p>
          </div>

          <div className="module-tile">
            <span>04</span>
            <h3>Manage Catalog</h3>
            <p>Edit and refine the collection as trends and interests evolve.</p>
          </div>
        </div>
      </section>

      <section id="contact" className="contact-section">
        <div className="contact-card">
          <p className="section-kicker">CONTACT</p>
          <h2>Ready to make your capstone feel premium?</h2>
          <p>
            This homepage is designed to make Book Finder feel polished,
            editorial and modern while staying compatible with the rest of the
            application.
          </p>

          <div className="contact-details">
            <p>Email: example@example.com</p>
            <p>Phone: 123-456-7890</p>
          </div>
        </div>
      </section>

      {selectedBook && (
        <div className="modal-overlay" onClick={closeModal}>
          <div
            className="book-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="modal-close-btn"
              onClick={closeModal}
            >
              ×
            </button>

            <div className="modal-content">
              <div className="modal-image-wrap">
                <img
                  src={selectedBook.cover}
                  alt={selectedBook.title}
                  className="modal-book-cover"
                  onError={(e) => {
                    e.currentTarget.src =
                      "https://placehold.co/600x900/eef4ff/1e293b?text=Book+Cover";
                  }}
                />
              </div>

              <div className="modal-info">
                <p className="modal-kicker">{selectedBook.genre}</p>
                <h2>{selectedBook.title}</h2>
                <p className="modal-author">by {selectedBook.author}</p>

                <div className="modal-meta">
                  <span>
                    <strong>Published:</strong> {selectedBook.year}
                  </span>
                  <span>
                    <strong>Author:</strong> {selectedBook.author}
                  </span>
                </div>

                <div className="modal-synopsis">
                  <h3>Synopsis</h3>
                  <p>{selectedBook.synopsis}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}