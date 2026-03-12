
import React, { useMemo } from 'react';
import './PaginationViewBook.css';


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
  const totalPages = Math.max(1, Math.ceil((totalItems ?? 0) / (perPage ?? 1)));

  const pages = useMemo(() => {
    if (totalPages <= maxButtons) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }
    const windowSize = maxButtons - 2; 
    const half = Math.floor(windowSize / 2);

    let start = Math.max(2, page - half);
    let end = Math.min(totalPages - 1, page + half);

    const items = [1];
    if (start > 2) items.push('…');
    for (let p = start; p <= end; p++) items.push(p);
    if (end < totalPages - 1) items.push('…');
    items.push(totalPages);
    return items;
  }, [page, totalPages, maxButtons]);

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

  function colorForPage(p) {
    if (typeof p !== 'number' || totalPages <= 1) return primary1;
    const t = (p - 1) / (totalPages - 1); // 0 .. 1
    return mixColor(primary1, primary2, t);
  }

  const canPrev = page > 1;
  const canNext = page < totalPages;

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
            <li key={`ellipsis-${idx}`} className="vb-ellipsis">…</li>
          ) : (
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