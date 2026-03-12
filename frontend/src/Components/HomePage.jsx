import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "./HomePage.css";

const books = [
  {
    id: 1,
    title: "Kafka on the Shore",
    author: "Haruki Murakami",
    genre: "Contemporary Fiction",
    year: "2002",
    cover: "https://m.media-amazon.com/images/I/71YlQ3nXQ7L.jpg",
    description:
      "A surreal and unforgettable journey that follows a runaway teenager and an elderly man whose lives become mysteriously intertwined.",
  },
  {
    id: 2,
    title: "1984",
    author: "George Orwell",
    genre: "Dystopian",
    year: "1949",
    cover: "https://m.media-amazon.com/images/I/71kxa1-0mfL.jpg",
    description:
      "A chilling vision of a totalitarian future where surveillance, censorship, and manipulation control every aspect of human life.",
  },
  {
    id: 3,
    title: "Dune",
    author: "Frank Herbert",
    genre: "Science Fiction",
    year: "1965",
    cover: "https://m.media-amazon.com/images/I/81ym3QUd3KL.jpg",
    description:
      "An epic science fiction saga about politics, prophecy, ecology, and power on the desert planet Arrakis.",
  },
  {
    id: 4,
    title: "The Hobbit",
    author: "J.R.R. Tolkien",
    genre: "Fantasy",
    year: "1937",
    cover: "https://m.media-amazon.com/images/I/91b0C2YNSrL.jpg",
    description:
      "Bilbo Baggins is drawn into an unexpected adventure involving dwarves, dragons, and the discovery of courage within himself.",
  },
  {
    id: 5,
    title: "Pride and Prejudice",
    author: "Jane Austen",
    genre: "Classic",
    year: "1813",
    cover: "https://m.media-amazon.com/images/I/81Scutrtj4L.jpg",
    description:
      "A sharp and elegant story of love, class, family, and misunderstanding centered on Elizabeth Bennet and Mr. Darcy.",
  },
  {
    id: 6,
    title: "The Great Gatsby",
    author: "F. Scott Fitzgerald",
    genre: "Classic",
    year: "1925",
    cover: "https://m.media-amazon.com/images/I/81af+MCATTL.jpg",
    description:
      "A portrait of ambition, excess, longing, and illusion in the glittering but hollow world of the Jazz Age.",
  },
  {
    id: 7,
    title: "To Kill a Mockingbird",
    author: "Harper Lee",
    genre: "Fiction",
    year: "1960",
    cover: "https://m.media-amazon.com/images/I/81OdwZG6lSL.jpg",
    description:
      "A powerful coming-of-age novel that confronts injustice, racism, and morality through the eyes of Scout Finch.",
  },
  {
    id: 8,
    title: "The Alchemist",
    author: "Paulo Coelho",
    genre: "Adventure",
    year: "1988",
    cover: "https://m.media-amazon.com/images/I/71aFt4+OTOL.jpg",
    description:
      "A philosophical journey about destiny, personal dreams, and the lessons found while pursuing one’s purpose.",
  },
  {
    id: 9,
    title: "Harry Potter and the Sorcerer's Stone",
    author: "J.K. Rowling",
    genre: "Fantasy",
    year: "1997",
    cover: "https://m.media-amazon.com/images/I/81YOuOGFCJL.jpg",
    description:
      "Harry discovers that he is a wizard and begins a magical journey full of friendship, mystery, and wonder.",
  },
  {
    id: 10,
    title: "One Hundred Years of Solitude",
    author: "Gabriel García Márquez",
    genre: "Magical Realism",
    year: "1967",
    cover: "https://m.media-amazon.com/images/I/91TvVQS7loL.jpg",
    description:
      "The story of the Buendía family unfolds across generations in a richly imaginative world where history and myth merge.",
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
            {books.map((book) => (
              <button
                key={book.id}
                type="button"
                className="homepage-book-card"
                onClick={() => openModal(book)}
              >
                <div className="homepage-book-cover-wrap">
                  <img
                    src={book.cover}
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
                    <span>{book.year}</span>
                    <span>Book #{book.id}</span>
                  </div>
                </div>
              </button>
            ))}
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
                A refined visual style helps the app feel polished and
                memorable.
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
                    src={selectedBook.cover}
                    alt={selectedBook.title}
                    className="homepage-modal-book-cover"
                    onError={(event) => {
                      event.currentTarget.src =
                        "https://placehold.co/600x900/eef4ff/1e293b?text=Book+Cover";
                    }}
                  />
                </div>

                <div className="homepage-modal-info">
                  <p className="homepage-modal-kicker">{selectedBook.genre}</p>
                  <h2 className="homepage-modal-title">{selectedBook.title}</h2>
                  <p className="homepage-modal-author">
                    by {selectedBook.author}
                  </p>

                  <div className="homepage-modal-meta">
                    <span>
                      <strong>Year:</strong> {selectedBook.year}
                    </span>
                    <span>
                      <strong>Author:</strong> {selectedBook.author}
                    </span>
                  </div>

                  <div className="homepage-modal-synopsis">
                    <h3 className="homepage-modal-synopsis-title">Synopsis</h3>
                    <p className="homepage-modal-synopsis-text">
                      {selectedBook.description}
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