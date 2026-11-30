// BookCarousel.jsx
import React, { useEffect, useMemo, useRef, useState } from "react";
import "./BookCarousel.css";

/* --------------------------------------------------------------------------
 * BookCard
 * - Single card for a book: cover, tag, title, author, meta, like button.
 * - Uses isLiked(book) to derive visual heart state.
 * - Calls onToggleLike without triggering the card click (stopPropagation).
 * ------------------------------------------------------------------------ */
function BookCard({ book, onClick, isAdmin, onToggleLike, isLiked }) { // props
  const liked = isLiked?.(book) || false; // derived like visual state

  return (
    <button
      type="button"
      className="bc-card"
      onClick={() => onClick?.(book)}      // card click handler (e.g., open modal)
      aria-label={book.title}
    >
      <div className="bc-card__inner">
        {/* Media area: book cover + like overlay, positioned relative */}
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
                "https://placehold.co/600x900/eef4ff/1e293b?text=Book+Cover"; // graceful fallback
            }}
          />

          {/* Like overlay button: toggles like, does not trigger card click */}
          <button
            type="button"
            className={`homepage-like-button ${liked ? "liked" : ""}`}
            aria-label={liked ? "Unlike" : "Like"}
            onClick={(e) => {
              e.stopPropagation();        // prevent opening modal via parent button
              onToggleLike?.(e, book);    // delegate to parent logic
            }}
          >
            {/* PrimeIcons heart classes; fallback could be a unicode heart */}
            <i className={liked ? "pi pi-heart-fill" : "pi pi-heart"} />
            {/* Optional fallback (if no PrimeIcons):
                <span style={{fontSize: 16, lineHeight: 1}}>♥</span>
            */}
          </button>
        </div>

        {/* Card body: tag, title, author, meta (date + admin-only ID) */}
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

/* --------------------------------------------------------------------------
 * BookCarousel
 * - Horizontal carousel of BookCard components.
 * - Paging modes: "two" (max 2 pages) or full (ceil(items/visible)).
 * - Measures card width and CSS gap to compute smooth scroll offsets.
 * - Provides prev/next controls and pagination dots.
 * ------------------------------------------------------------------------ */
export default function BookCarousel({
  books,
  visible = 5,
  onCardClick,
  maxItems,
  paging = "two",
  isAdmin = false,
  onToggleLike,  
  isLiked,
}) {
  // Memo: apply maxItems limit if provided
  const items = useMemo(() => {
    const arr = books ?? [];
    return typeof maxItems === "number" ? arr.slice(0, maxItems) : arr;
  }, [books, maxItems]);

  // Memo: compute total pages based on paging mode
  const pages = useMemo(() => {
    if (paging === "two") {
      return items.length <= visible ? 1 : 2; // limited to 1 or 2 pages
    }
    return Math.max(1, Math.ceil(items.length / visible)); // full pagination
  }, [items.length, visible, paging]);

  // Current page index (0-based)
  const [page, setPage] = useState(0);

  // Refs to the scrollable viewport and the track container
  const viewportRef = useRef(null);
  const trackRef = useRef(null);

  // Clamp page when total pages shrink
  useEffect(() => {
    if (page > pages - 1) setPage(pages - 1);
  }, [pages, page]);

  // Measurement state for card width and CSS gap (defaults are safe)
  const [measure, setMeasure] = useState({ cardWidth: 220, gap: 16 });

  // Effect: read gap and first card width; re-measure on resize and item count changes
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

  // Scroll to a target page: clamp, set page, compute offset, smooth scroll
  const scrollToPage = (target) => {
    const clamped = Math.max(0, Math.min(target, pages - 1));
    setPage(clamped);

    const viewport = viewportRef.current;
    if (!viewport) return;

    const { cardWidth, gap } = measure;
    const offset = clamped * visible * (cardWidth + gap);
    viewport.scrollTo({ left: offset, behavior: "smooth" });
  };

  // Early return when there are no items to render
  if (!items.length) return null;

  return (
    <div className="bc">
      {/* Prev control: goes to previous page, disabled on first page */}
      <button
        className="bc-ctrl bc-ctrl--prev"
        onClick={() => scrollToPage(page - 1)}
        disabled={page === 0}
        aria-label="Previous"
      >
        ‹
      </button>

      {/* Viewport with the horizontal track of cards */}
      <div className="bc-viewport" ref={viewportRef}>
        <div className="bc-track" ref={trackRef}>
          {items.map((b) => (
            <BookCard
              key={b.id ?? b.title}
              book={b}
              onClick={onCardClick}
              isAdmin={isAdmin}
              onToggleLike={onToggleLike} // pass like handler
              isLiked={isLiked}           // pass liked-state predicate
            />
          ))}
        </div>
      </div>

      {/* Next control: goes to next page, disabled on last page */}
      <button
        className="bc-ctrl bc-ctrl--next"
        onClick={() => scrollToPage(page + 1)}
        disabled={page === pages - 1}
        aria-label="Next"
      >
        ›
      </button>

      {/* Pagination dots: one dot per page, clickable navigation */}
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