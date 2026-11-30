import React, { useMemo } from 'react';
import './PaginationViewBook.css';

/* =============================================================================
 * PaginationViewBook
 * - Controlled pagination component.
 * - Receives current page, perPage, totalItems, and emits onChange(newPage).
 * - Builds a compact page list with ellipsis when total pages are large.
 * - Styles active page with gradient; others get interpolated border/text color.
 * ============================================================================= */
export default function PaginationViewBook({
  page,
  perPage,
  totalItems,
  onChange,
  maxButtons = 9,
  primary1 = '#4F46E5',
  primary2 = '#7C3AED',
  showEdges = true,
}) {
  // --- Compute total pages (defensive: at least 1 page) ---
  const totalPages = Math.max(1, Math.ceil((totalItems ?? 0) / (perPage ?? 1)));

  // --- Memo: build page items (numbers + ellipsis) based on current page/window ---
  const pages = useMemo(() => {
    // If total pages fit within maxButtons, list all pages
    if (totalPages <= maxButtons) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }
    // Reserve 2 slots for first and last, center the window around current page
    const windowSize = maxButtons - 2; 
    const half = Math.floor(windowSize / 2);

    // Window bounds clamped to (2 .. totalPages-1)
    let start = Math.max(2, page - half);
    let end = Math.min(totalPages - 1, page + half);

    // Build items: always show 1 and totalPages; add ellipsis if gaps exist
    const items = [1];
    if (start > 2) items.push('…');
    for (let p = start; p <= end; p++) items.push(p);
    if (end < totalPages - 1) items.push('…');
    items.push(totalPages);
    return items;
  }, [page, totalPages, maxButtons]);

  // --- Color utilities: mix two colors linearly (for page-specific colors) ---
  // Mix of colors for gradiant
  function mixColor(c1, c2, t) {
    const a = hexToRgb(c1);
    const b = hexToRgb(c2);
    const r = Math.round(a.r + (b.r - a.r) * t);
    const g = Math.round(a.g + (b.g - a.g) * t);
    const bch = Math.round(a.b + (b.b - a.b) * t);
    return `rgb(${r}, ${g}, ${bch})`;
  }
  function hexToRgb(hex) {
    const h = hex.replace('#', '');
    const bigint = parseInt(h.length === 3
      ? h.split('').map(ch => ch + ch).join('')
      : h, 16);
    return { r: (bigint >> 16) & 255, g: (bigint >> 8) & 255, b: bigint & 255 };
  }

  // --- Interpolated color for an individual page number ---
  function colorForPage(p) {
    if (typeof p !== 'number' || totalPages <= 1) return primary1;
    const t = (p - 1) / (totalPages - 1); // normalize 1..N → 0..1
    return mixColor(primary1, primary2, t);
  }

  // --- Navigation guards for prev/next/edges ---
  const canPrev = page > 1;
  const canNext = page < totalPages;

  // --- Render: first/prev, numbered pages with ellipsis, next/last ---
  return (
    <nav className="vb-pagination" aria-label="Pagination">
      {showEdges && (
        <button
          type="button"
          className="vb-page vb-page--nav"
          disabled={!canPrev}
          onClick={() => canPrev && onChange(1)}
          aria-label="First page"
          title="First"
        >
          «
        </button>
      )}

      <button
        type="button"
        className="vb-page vb-page--nav"
        disabled={!canPrev}
        onClick={() => canPrev && onChange(page - 1)}
        aria-label="Previous page"
        title="Prev"
      >
        ‹
      </button>

      <ul className="vb-page-list">
        {pages.map((p, idx) =>
          p === '…' ? (
            // Ellipsis placeholder for skipped ranges
            <li key={`ellipsis-${idx}`} className="vb-ellipsis">…</li>
          ) : (
            // Numbered page button (active page uses gradient background)
            <li key={p}>
              <button
                type="button"
                className={`vb-page ${p === page ? 'is-active' : ''}`}
                onClick={() => onChange(p)}
                aria-current={p === page ? 'page' : undefined}
                style={
                  p === page
                    ? {
                        background:
                          `linear-gradient(135deg, ${primary1}, ${primary2})`,
                        color: '#fff',
                        borderColor: 'transparent'
                      }
                    : {
                        color: colorForPage(p),
                        borderColor: colorForPage(p),
                        background: 'transparent'
                      }
                }
              >
                {p}
              </button>
            </li>
          )
        )}
      </ul>

      <button
        type="button"
        className="vb-page vb-page--nav"
        disabled={!canNext}
        onClick={() => canNext && onChange(page + 1)}
        aria-label="Next page"
        title="Next"
      >
        ›
      </button>

      {showEdges && (
        <button
          type="button"
          className="vb-page vb-page--nav"
          disabled={!canNext}
          onClick={() => canNext && onChange(totalPages)}
          aria-label="Last page"
          title="Last"
        >
          »
        </button>
      )}
    </nav>
  );
}