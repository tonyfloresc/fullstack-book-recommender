import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ConfirmDialog, confirmDialog } from 'primereact/confirmdialog';
import './ViewBook.css';

export default function ViewBook() {
  const navigate = useNavigate();

  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');

  useEffect(() => {
    let isMounted = true;

    async function load() {
      try {
        setLoading(true);
        setErr('');

        // quitalo cuando conectes API
        await new Promise(r => setTimeout(r, 400));
        const mock = [
          {
            id: 1,
            title: 'Atomic Habits',
            author: 'James Clear',
            publicationDate: '2024-10-01',
            genre: 'Self-Help',
            description:
              'In Atomic Habits, James Clear gives readers advice on breaking any habit which negatively affects them—such as procrastinating or succumbing to an addiction—as well as replacing it with a positive habit, such as working efficiently or abstaining from an addiction.',
            availableLibraries: 'Vasconselos',
            coverUrl: '/atomic_habits_cover.jpeg',
          },
          {id: 2,
            title: 'Atomic book2',
            author: 'James',
            publicationDate: '2024-02-01',
            genre: 'Fiction',
            description:
              'In Atomic Habits, James Clear gives readers advice on breaking any habit which negatively affects them—such as procrastinating or succumbing to an addiction—as well as replacing it with a positive habit, such as working efficiently or abstaining from an addiction.',
            availableLibraries: 'Vasconselos',
            coverUrl: '/pinoccio.jpg',},
            {id: 3,
            title: 'Odisea',
            author: 'Homero',
            publicationDate: '2024-02-01',
            genre: 'Greeks',
            description:
              'In Atomic Habits, James Clear gives readers advice on breaking any habit which negatively affects them—such as procrastinating or succumbing to an addiction—as well as replacing it with a positive habit, such as working efficiently or abstaining from an addiction.',
            availableLibraries: 'Vasconselos',
            coverUrl: '/Odisea.jpg',},
            {id: 4,
            title: 'Atomic book2',
            author: 'James',
            publicationDate: '2024-02-01',
            genre: 'Fiction',
            description:
              'In Atomic Habits, James Clear gives readers advice on breaking any habit which negatively affects them—such as procrastinating or succumbing to an addiction—as well as replacing it with a positive habit, such as working efficiently or abstaining from an addiction.',
            availableLibraries: 'Vasconselos',
            coverUrl: '/atomic_habits_cover.jpeg',},
            {id: 5,
            title: 'Atomic book2',
            author: 'James',
            publicationDate: '2024-02-01',
            genre: 'Fiction',
            description:
              'In Atomic Habits, James Clear gives readers advice on breaking any habit which negatively affects them—such as procrastinating or succumbing to an addiction—as well as replacing it with a positive habit, such as working efficiently or abstaining from an addiction.',
            availableLibraries: 'Vasconselos',
            coverUrl: '/atomic_habits_cover.jpeg',},
            {id: 6,
            title: 'Atomic book2',
            author: 'James',
            publicationDate: '2024-02-01',
            genre: 'Fiction',
            description:
              'In Atomic Habits, James Clear gives readers advice on breaking any habit which negatively affects them—such as procrastinating or succumbing to an addiction—as well as replacing it with a positive habit, such as working efficiently or abstaining from an addiction.',
            availableLibraries: 'Vasconselos',
            coverUrl: '/atomic_habits_cover.jpeg',}
        ];
        if (isMounted) setBooks(mock);

        // MODO API:
        // const res = await fetch('http://localhost:3000/api/books');
        // if (!res.ok) throw new Error('Failed to fetch');
        // const data = await res.json();
        // if (isMounted) setBooks(data);
      } catch {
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
          // API real:
          // const res = await fetch(`http://localhost:3000/api/books/${book.id}`, { method: 'DELETE' });
          // if (!res.ok) throw new Error('Failed to delete');

          setBooks(prev => prev.filter(b => b.id !== book.id));
        } catch {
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
                {b.coverUrl ? (
                  <img
                    src={b.coverUrl}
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