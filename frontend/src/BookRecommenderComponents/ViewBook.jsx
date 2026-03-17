import { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { ConfirmDialog, confirmDialog } from 'primereact/confirmdialog';
import './ViewBook.css';
import { getAllBooks, deleteBook } from '../conecctions/api.js';
import SearchBar from './SearchBarViewBook.jsx';
import Pagination from './PaginationViewBook.jsx'; 

export default function ViewBook() {
  const navigate = useNavigate();

  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');
  const [query, setQuery] = useState('');         

  // Pagination 
  const [page, setPage] = useState(1);
  const perPage = 6; 

  // Normalize text for search
  const norm = (s) =>
    (s ?? '')
      .toString()
      .normalize('NFD')
      .replace(/\p{Diacritic}/gu, '')
      .toLowerCase()
      .trim();

  // filter by title and author 
  const filteredBooks = useMemo(() => {
    const q = norm(query);
    if (!q) return books;
    return books.filter((b) => norm(b.title).includes(q) || norm(b.author).includes(q) || norm(b.genre).includes(q));
  }, [books, query]);

  // paginate the filter
  const list = query ? filteredBooks : books;
  const totalItems = list.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / perPage));

  // Slice of items visible on the current page
  const pageStart = (page - 1) * perPage;
  const pageEnd = pageStart + perPage;
  const pageItems = useMemo(() => list.slice(pageStart, pageEnd), [list, pageStart, pageEnd]);

  // Adjust page
  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [totalPages, page]);


  useEffect(() => {
    setPage(1);
  }, [query]);


  useEffect(() => {
    console.log('VITE_API_URL =', import.meta.env.VITE_API_URL);

    let isMounted = true;

    async function load() {
      try {
        setLoading(true);
        setErr('');

        // API
        const data = await getAllBooks();

        // Normalization for id
        const normalized = (Array.isArray(data) ? data : []).map((r, idx) => ({
          id: r.id ?? r.bookId ?? r.libraryId ?? `tmp-${idx}`, // book.id always exists on front
          title: r.title,
          author: r.author,
          publishedDate: r.publishedDate ?? r.published_date ?? '',
          genre: r.genre,
          description: r.description ?? '',
          availableLibraries: (r.libraries && r.libraries.length > 0) ? r.libraries.map(l => l.name).join(", ") : "None",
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

  // ------- Actions -------
  function onEdit(id) {
    navigate(`/editbook/${id}`);
  }

  function onAskDelete(book) {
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
          setBooks((prev) => prev.filter((b) => b.id !== book.id));
        } catch (e) {
          console.error(e);
          alert('Error deleting the book. Please try again.');
        }
      },

      reject: () => {},
    });
  }

  if (loading) {
    return (
      <div className="vb-wrap vb-wrap--center">
        <h1 className="vb-title">Books List</h1>
        <div className="vb-loading">Loading…</div>
        <ConfirmDialog />
      </div>
    );
  }

  return (
    <div className="vb-wrap">
      <div className="buttonB">
      <button
                type="button"
                className="buttonBack"
                onClick={() => navigate("/viewall")}//PONER RUTA PARA BACK****
              >
                Back
              </button>
      </div>
      <h1 className="vb-title">Books List</h1>

      
      <SearchBar
        value={query}
        onChange={setQuery}
        placeholder="Search by title, author or genre…"
        debounce={200}
      />

      {err && <div className="vb-error">{err}</div>}

     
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

              <div className="vb-actions">
                <button className="vb-btn vb-btn--edit" onClick={() => onEdit(b.id)}>
                  Edit
                </button>
                <button className="vb-btn vb-btn--delete" onClick={() => onAskDelete(b)}>
                  Delete
                </button>
              </div>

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

      {/* Paginador abajo */}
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

      <ConfirmDialog />
    </div>
  );
}