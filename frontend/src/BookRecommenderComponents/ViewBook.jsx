import { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { ConfirmDialog, confirmDialog } from 'primereact/confirmdialog';
import './ViewBook.css';
import { getAllBooks, deleteBook } from '../conecctions/api.js';
import SearchBar from './SearchBarViewBook.jsx';
import Pagination from './PaginationViewBook.jsx'; 

export default function ViewBook() {

  // --- Router & top-level state holders ---
  const navigate = useNavigate();

  // --- Data & UI state (books list, loading, error, search query) ---
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');
  const [query, setQuery] = useState('');         

  // --- Pagination state (controlled in the parent page) ---
  const [page, setPage] = useState(1);
  const perPage = 6; 

  // --- Utility: normalize strings (remove accents, lowercase, trim) for search ---
  const norm = (s) =>
    (s ?? '')
      .toString()
      .normalize('NFD')
      .replace(/\p{Diacritic}/gu, '')
      .toLowerCase()
      .trim();

  // --- Memo: filtered list by title/author/genre based on normalized query ---
  const filteredBooks = useMemo(() => {
    const q = norm(query);
    if (!q) return books;
    return books.filter((b) =>
      norm(b.title).includes(q) ||
      norm(b.author).includes(q) ||
      norm(b.genre).includes(q)
    );
  }, [books, query]);

  // --- Decide source list (filtered vs full) and compute pagination totals ---
  const list = query ? filteredBooks : books;
  const totalItems = list.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / perPage));

  // --- Compute current page slice (start/end indexes) and memoize visible items ---
  const pageStart = (page - 1) * perPage;
  const pageEnd = pageStart + perPage;
  const pageItems = useMemo(() => list.slice(pageStart, pageEnd), [list, pageStart, pageEnd]);

  // --- Clamp page when total pages shrink (e.g., after filtering) ---
  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [totalPages, page]);

  // --- Reset to page 1 whenever the search query changes ---
  useEffect(() => {
    setPage(1);
  }, [query]);

  // --- Initial load: fetch books, normalize payload, handle loading/error safely ---
  useEffect(() => {
    console.log('VITE_API_URL =', import.meta.env.VITE_API_URL);

    let isMounted = true;

    async function load() {
      try {
        setLoading(true);
        setErr('');

        // API call to get all books
        const data = await getAllBooks();

        // Normalize records (id variants, dates, covers, libraries)
        const normalized = (Array.isArray(data) ? data : []).map((r, idx) => ({
          id: r.id ?? r.bookId ?? r.libraryId ?? `tmp-${idx}`,
          title: r.title,
          author: r.author,
          publishedDate: r.publishedDate ?? r.published_date ?? '',
          genre: r.genre,
          description: r.description ?? '',
          availableLibraries:
            (r.libraries && r.libraries.length > 0)
              ? r.libraries.map(l => l.name).join(", ")
              : "None",
          coverImage: r.coverImage ?? r.cover_url ?? r.cover ?? null,
        }));

        if (isMounted) setBooks(normalized);
      } catch (e) {
        console.error(e);
        if (isMounted) setErr('Could not load books. Please try again later.');
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    load();
    return () => {
      isMounted = false;
    };
  }, []);

  // ------- Actions (Edit / Delete with confirmation) -------
  function onEdit(id) {
    // Navigate to edit route for this book id
    navigate(`/editbook/${id}`);
  }

  function onAskDelete(book) {
    // Confirm dialog before deleting to prevent accidental removal
    confirmDialog({
      message: `Delete “${book.title}”?`,
      header: 'Confirm Delete',
      icon: 'pi pi-exclamation-triangle',
      defaultFocus: 'reject',
      acceptLabel: 'Yes, Delete',
      rejectLabel: 'Cancel',
      acceptClassName: 'p-button-danger',

      accept: async () => {
        try {
          await deleteBook(book.id);
          // Remove the deleted book from local state
          setBooks((prev) => prev.filter((b) => b.id !== book.id));
        } catch (e) {
          console.error(e);
          alert('Error deleting the book. Please try again.');
        }
      },

      reject: () => {},
    });
  }

  // --- Loading gate: show spinner state before list renders ---
  if (loading) {
    return (
      <div className="vb-wrap vb-wrap--center">
        <h1 className="vb-title">Books List</h1>
        <div className="vb-loading">Loading…</div>
        <ConfirmDialog />
      </div>
    );
  }

  // --- Main render: header, search, error, list/empty, pagination, confirm portal ---
  return (
    <div className="vb-wrap">
      {/* Back button (history -1) */}
      <div className="buttonB">
        <button
          type="button"
          className="buttonBack"
          onClick={() => navigate(-1)} // Back to previous route
        >
          Back
        </button>
      </div>

      <h1 className="vb-title">Books List</h1>

      {/* Search bar (controlled input with debounce) */}
      <SearchBar
        value={query}
        onChange={setQuery}
        placeholder="Search by title, author or genre…"
        debounce={200}
      />

      {/* Error message if fetch failed */}
      {err && <div className="vb-error">{err}</div>}

      {/* Conditional: empty states vs grid of cards */}
      {totalItems === 0 ? (
        query ? (
          <div className="vb-empty">No matches for “{query}”.</div>
        ) : (
          <div className="vb-empty">Oops! No records found</div>
        )
      ) : (
        <section className="vb-grid">
          {pageItems.map((b) => (
            <article key={b.id} className="vb-card" aria-label={b.title}>
              {/* Cover image or placeholder */}
              <div className="vb-card-media">
                {b.coverImage ? (
                  <img
                    src={'http://localhost:8080' + b.coverImage} 
                    alt={`${b.title} cover`}
                    className="vb-card-img"
                    loading="lazy"
                  />
                ) : (
                  <div className="vb-card-img vb-card-img--placeholder">No image</div>
                )}
              </div>

              {/* Card actions: edit/delete */}
              <div className="vb-actions">
                <button className="vb-btn vb-btn--edit" onClick={() => onEdit(b.id)}>
                  Edit
                </button>
                <button className="vb-btn vb-btn--delete" onClick={() => onAskDelete(b)}>
                  Delete
                </button>
              </div>

              {/* Card body: title, meta, description, availability */}
              <div className="vb-card-body">
                <header className="vb-card-header">
                  <h2 className="vb-card-title">{b.title}</h2>
                  <div className="vb-card-meta">
                    <span className="vb-meta-item">
                      <strong>Author:</strong> {b.author}
                    </span>
                    <span className="vb-meta-item">
                      <strong>Genre:</strong> {b.genre}
                    </span>
                    <span className="vb-meta-item">
                      <strong>Published:</strong> {b.publishedDate}
                    </span>
                  </div>
                </header>

                <p className="vb-card-desc">{b.description}</p>

                <div className="vb-card-footer">
                  <div className="vb-card-loc">
                    <strong>Available in:</strong> {b.availableLibraries}
                  </div>
                </div>
              </div>
            </article>
          ))}
        </section>
      )}

      {/* Pagination control (only if more items than one page) */}
      {totalItems > perPage && (
        <Pagination
          page={page}
          perPage={perPage}
          totalItems={totalItems}
          onChange={setPage}
          primary1="#4F46E5"
          primary2="#7C3AED"
          maxButtons={9}
        />
      )}

      {/* PrimeReact confirm dialog portal (must be present) */}
      <ConfirmDialog />
    </div>
  );
}