import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ConfirmDialog, confirmDialog } from 'primereact/confirmdialog';
import './ViewBook.css';
import {getAllBooks, deleteBook} from '../conecctions/api.js'

export default function ViewBook() {
  const navigate = useNavigate();

  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');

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
        publicationDate: r.publicationDate ?? r.publication_date ?? '',
        genre: r.genre,
        description: r.description ?? '',
        availableLibraries: r.availableLibraries ?? r.available_libraries ?? '',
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
  return () => { isMounted = false; };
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
        setBooks(prev => prev.filter(b => b.id !== book.id));
      } catch (e) {
        console.error(e);
        alert('Error deleting the book. Please try again.');
      }
    },

    reject: () => {}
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
      <h1 className="vb-title">Books List</h1>

      {err && <div className="vb-error">{err}</div>}

      {books.length === 0 ? (
        <div className="vb-empty">Oops! No records found</div>
      ) : (
        <section className="vb-grid">
          {books.map((b) => (
            <article key={b.id} className="vb-card" aria-label={b.title}>

              <div className="vb-card-media">
                {b.coverImage ? (
                  <img
                    src={"http://localhost:8080"+b.coverImage}
                    alt={`${b.title} cover`}
                    className="vb-card-img"
                    loading="lazy"
                  />
                ) : (
                  <div className="vb-card-img vb-card-img--placeholder">No image</div>
                )}
              </div>
              <div className="vb-actions">
                <button
                  className="vb-btn vb-btn--edit"
                  onClick={() => onEdit(b.id)}
                >
                  Edit
                </button>
                <button
                  className="vb-btn vb-btn--delete"
                  onClick={() => onAskDelete(b)}
                >
                  Delete
                </button>
              </div>

              <div className="vb-card-body">
                <header className="vb-card-header">
                  <h2 className="vb-card-title">{b.title}</h2>
                  <div className="vb-card-meta">
                    <span className="vb-meta-item"><strong>Author:</strong> {b.author}</span>
                    <span className="vb-meta-item"><strong>Genre:</strong> {b.genre}</span>
                    <span className="vb-meta-item"><strong>Published:</strong> {b.publicationDate}</span>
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
      <ConfirmDialog />
    </div>
  );
}