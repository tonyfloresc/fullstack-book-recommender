import { useEffect, useState, useMemo } from "react";
import "./ViewBook.css";
import { getAllBooks } from "../conecctions/api.js";
import SearchBar from "./SearchBarViewBook.jsx";
import Pagination from "./PaginationViewBook.jsx";
import { useNavigate, useSearchParams } from "react-router-dom";

export default function ViewAll() {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [query, setQuery] = useState("");

  // Pagination
  const [page, setPage] = useState(1);
  const perPage = 12;

  const [searchParams] = useSearchParams();
  const type = searchParams.get("type");

  useEffect(() => {
    let alive = true;
    async function load() {
      try {
        setLoading(true);
        setErr("");

        const data = await getAllBooks();

        // Normalize to match your current ViewBook mapping
        const normalized = (Array.isArray(data) ? data : []).map((r, idx) => ({
          id: r.id ?? r.bookId ?? r.libraryId ?? `tmp-${idx}`,
          title: r.title ?? "",
          author: r.author ?? "",
          genre: r.genre ?? "",
          description: r.description ?? "",
          publicationDate:
            r.publicationDate ?? r.publication_date ?? r.publishedDate ?? "",
          coverImage: r.coverImage ?? r.cover_url ?? r.cover ?? null,
        }));

        if (alive) setBooks(normalized);
      } catch (e) {
        console.error(e);
        if (alive) setErr("Could not load books. Please try again later.");
      } finally {
        if (alive) setLoading(false);
      }
    }
    load();
    return () => {
      alive = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="vb-wrap vb-wrap--center">
        <h1 className="vb-title">Books List</h1>
        <div className="vb-loading">Loading…</div>
      </div>
    );
  }

  return (
    <div className="vb-wrap">
    <div className="buttonB">
      <button
                type="button"
                className="buttonBack"
                onClick={() => navigate(-1)}//PONER RUTA PARA BOTON BACK*****
              >
               Back
              </button>
    </div>
      <h1 className="vb-title">Books List</h1>
      <h1 className="vb-title">{getTitle()}</h1>

      {/* Search bar (title/author) */}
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
              {/* Cover */}
              <div className="vb-card-media">
                {b.coverImage ? (
                  <img
                    src={"http://localhost:8080" + b.coverImage}
                    alt={`${b.title} cover`}
                    className="vb-card-img"
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.src =
                        "https://placehold.co/600x900/eef4ff/1e293b?text=Book+Cover";
                    }}
                  />
                ) : (
                  <div className="vb-card-img vb-card-img--placeholder">
                    No image
                  </div>
                )}
              </div>

              {/* Body: Category / Title / Author */}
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
                      <strong>Published:</strong> {b.publicationDate}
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

      {/* Pagination */}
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
    </div>
  );
}