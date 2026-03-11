import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './ViewBook.css';

export default function ViewBook() {
  const navigate = useNavigate();

  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');
  const [pendingDelete, setPendingDelete] = useState(null); // {id, title}

  useEffect(() => {
    let isMounted = true;

    async function load() {
      try {
        setLoading(true);
        setErr('');

        // (sin API) cuando conectes la api quita esto  
        await new Promise(r => setTimeout(r, 400));
        const mock = [
          {
            id: 1,
            title: 'Atomic Habits',
            author: 'James Clear',
            publicationDate: '2024-10-01',
            genre: 'Self-Help',
            coverUrl: '/atomic_habits_cover.jpeg',
          },
        ];//hasta aqui 
        if (isMounted) setBooks(mock);

        // MODO API 
        // const res = await fetch('http://localhost:3000/api/books');
        // if (!res.ok) throw new Error('Failed to fetch');
        // const data = await res.json();
        // if (isMounted) setBooks(data);

      } catch (e) {
        if (isMounted) setErr('Could not load books. Please try again later.');
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    load();
    return () => { isMounted = false; };
  }, []);

  // ------- Acciones -------
  function onEdit(id) {
    navigate(`/editbook/${id}`);
  }

  function onAskDelete(book) {
    setPendingDelete({ id: book.id, title: book.title });
  }

  function closeDeletePopup() {
    setPendingDelete(null);
  }

  async function handleConfirmDelete() {
    if (!pendingDelete) return;
    try {
      // MODO API 
      // const res = await fetch(`http://localhost:3000/api/books/${pendingDelete.id}`, { method: 'DELETE' });
      // if (!res.ok) throw new Error('Failed to delete');

      // simular borrado local
      setBooks(prev => prev.filter(b => b.id !== pendingDelete.id));
    } catch (e) {
      alert('Error deleting the book. Please try again.');
    } finally {
      closeDeletePopup();
    }
  }

  // ------- Render -------
  if (loading) {
    return (
      <div className="vb-wrap">
        <h1 className="vb-title">Books</h1>
        <div className="vb-loading">Loading…</div>
      </div>
    );
  }

  return (
    <div className="vb-wrap">
      <h1 className="vb-title">Books</h1>

      {err && <div className="vb-error">{err}</div>}

      <div className="vb-table-wrap">
        <table className="vb-table">
          <thead>
            <tr>
              <th>Cover Image</th>
              <th>Title</th>
              <th>Author</th>
              <th>Publication Date</th>
              <th>Genre</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {books.length === 0 ? (
              <tr>
                <td colSpan={6} className="vb-empty">Oops! No records found</td>
              </tr>
            ) : (
              books.map((b) => (
                <tr key={b.id}>
                  <td className="vb-cover-cell">
                    {b.coverUrl ? (
                      <img
                        src={b.coverUrl}
                        alt={`${b.title} cover`}
                        className="vb-cover"
                        loading="lazy"
                      />
                    ) : (
                      <div className="vb-cover vb-cover--placeholder">No image</div>
                    )}
                  </td>
                  <td>{b.title}</td>
                  <td>{b.author}</td>
                  <td>{b.publicationDate}</td>
                  <td>{b.genre}</td>
                  <td className="vb-actions">
                    <button className="vb-btn vb-btn--edit" onClick={() => onEdit(b.id)}>
                      Edit
                    </button>
                    <button className="vb-btn vb-btn--delete" onClick={() => onAskDelete(b)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Modal de confirmación */}
      {pendingDelete && (
        <div className="vb-modal-backdrop" role="dialog" aria-modal="true">
          <div className="vb-modal">
            <p className="vb-modal-title">Are you sure you want to delete this book?</p>
            <div className="vb-modal-actions">
              <button className="vb-btn vb-btn--delete" onClick={handleConfirmDelete}>
                Yes, Delete
              </button>
              <button className="vb-btn vb-btn--ghost" onClick={closeDeletePopup}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}