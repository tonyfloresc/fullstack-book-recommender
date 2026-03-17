// BookCarousel.jsx
import React, { useEffect, useMemo, useRef, useState } from "react";
import "./BookCarousel.css";

/** Single book card – now with META row and conditional ID for ADMIN */
function BookCard({ book, onClick, isAdmin, onToggleLike, isLiked }) { // 🆕 props
  const liked = isLiked?.(book) || false; // 🆕 estado visual del like

  return (
    <button
      type="button"
      className="bc-card"
      onClick={() => onClick?.(book)}
      aria-label={book.title}
    >
      <div className="bc-card__inner">
        {/* 🆕 añadimos la clase para reutilizar tu estilo del corazón y position:relative */}
        <div
          className="bc-card__media homepage-book-cover-wrap"
          style={{ position: "relative" }}
        >
          <img
            src={book.coverUrl}
            alt={book.title}
            loading="lazy"
            onError={(e) => {
              e.currentTarget.src =
                "https://placehold.co/600x900/eef4ff/1e293b?text=Book+Cover";
            }}
          />

          {/* 🆕 Botón corazón overlay */}
          <button
            type="button"
            className={`homepage-like-button ${liked ? "liked" : ""}`}
            aria-label={liked ? "Unlike" : "Like"}
            onClick={(e) => {
              e.stopPropagation(); // no abrir modal
              onToggleLike?.(e, book);
            }}
          >
            {/* Si usas PrimeIcons, esto pinta el ícono. Si no, puedes dejar un ♥ como respaldo */}
            <i className={liked ? "pi pi-heart-fill" : "pi pi-heart"} />
            {/* Respaldo opcional si no tienes PrimeIcons:
                <span style={{fontSize: 16, lineHeight: 1}}>♥</span>
            */}
          </button>
        </div>

        <div className="bc-card__body">
          <p className="bc-card__tag">
            {(book.genre || "Book").toUpperCase()}
          </p>

          <h4 className="bc-card__title" title={book.title}>
            {book.title}
          </h4>

          <p className="bc-card__author" title={book.author}>
            {book.author}
          </p>

          <div className="bc-card__meta">
            <span>{book.publishedDate || "—"}</span>
            {isAdmin && <span>Book #{book.id}</span>}
          </div>
        </div>
      </div>
    </button>
  );
}

/**
 * BookCarousel
 * - books: array of books
 * - visible: cards per page (default 5)
 * - onCardClick: callback(book)
 * - maxItems: trim items before paging
 * - paging: "two" | "auto"
 * - isAdmin: boolean (to hide ID for USER)
 * - onToggleLike: (e, book)  // 🆕
 * - userId: current user id  // (no usado aquí, pero útil si quisieras)
 * - isLiked: (book) => boolean // 🆕
 */
export default function BookCarousel({
  books,
  visible = 5,
  onCardClick,
  maxItems,
  paging = "two",
  isAdmin = false,
  onToggleLike,  // 🆕
  userId,        // 🆕 (opcional en este componente)
  isLiked,       // 🆕
}) {
  const items = useMemo(() => {
    const arr = books ?? [];
    return typeof maxItems === "number" ? arr.slice(0, maxItems) : arr;
  }, [books, maxItems]);

  const pages = useMemo(() => {
    if (paging === "two") {
      return items.length <= visible ? 1 : 2;
    }
    return Math.max(1, Math.ceil(items.length / visible));
  }, [items.length, visible, paging]);

  const [page, setPage] = useState(0);

  const viewportRef = useRef(null);
  const trackRef = useRef(null);

  useEffect(() => {
    if (page > pages - 1) setPage(pages - 1);
  }, [pages, page]);

  const [measure, setMeasure] = useState({ cardWidth: 220, gap: 16 });
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const read = () => {
      const styles = window.getComputedStyle(track);
      const gap = parseFloat(styles.columnGap || styles.gap || "16") || 16;
      const firstCard = track.querySelector(":scope > *");
      const cardWidth = firstCard
        ? firstCard.getBoundingClientRect().width
        : 220;
      setMeasure({ cardWidth, gap });
    };

    read();
    const onResize = () => read();
    window.addEventListener("resize", onResize);

    let ro;
    if ("ResizeObserver" in window) {
      ro = new ResizeObserver(read);
      ro.observe(track);
    }
    return () => {
      window.removeEventListener("resize", onResize);
      if (ro) ro.disconnect();
    };
  }, [items.length]);

  const scrollToPage = (target) => {
    const clamped = Math.max(0, Math.min(target, pages - 1));
    setPage(clamped);

    const viewport = viewportRef.current;
    if (!viewport) return;

    const { cardWidth, gap } = measure;
    const offset = clamped * visible * (cardWidth + gap);
    viewport.scrollTo({ left: offset, behavior: "smooth" });
  };

  if (!items.length) return null;

  return (
    <div className="bc">
      <button
        className="bc-ctrl bc-ctrl--prev"
        onClick={() => scrollToPage(page - 1)}
        disabled={page === 0}
        aria-label="Previous"
      >
        ‹
      </button>

      <div className="bc-viewport" ref={viewportRef}>
        <div className="bc-track" ref={trackRef}>
          {items.map((b) => (
            <BookCard
              key={b.id ?? b.title}
              book={b}
              onClick={onCardClick}
              isAdmin={isAdmin}
              onToggleLike={onToggleLike} // 🆕
              isLiked={isLiked}           // 🆕
            />
          ))}
        </div>
      </div>

      <button
        className="bc-ctrl bc-ctrl--next"
        onClick={() => scrollToPage(page + 1)}
        disabled={page === pages - 1}
        aria-label="Next"
      >
        ›
      </button>

      <div className="bc-dots">
        {Array.from({ length: pages }).map((_, i) => (
          <button
            key={i}
            className={`bc-dot ${i === page ? "is-active" : ""}`}
            onClick={() => scrollToPage(i)}
            aria-label={`Go to page ${i + 1}`}
          />
        ))}
      </div>
    </div>
  );
}