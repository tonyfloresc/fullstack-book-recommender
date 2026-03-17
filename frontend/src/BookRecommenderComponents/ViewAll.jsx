import { useEffect, useState, useMemo } from "react";
import "./ViewBook.css";
import { getAllBooks } from "../conecctions/api.js";
import SearchBar from "./SearchBarViewBook.jsx";
import Pagination from "./PaginationViewBook.jsx";


export default function ViewAll() {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [query, setQuery] = useState("");

  // Pagination
  const [page, setPage] = useState(1);
  const perPage = 12; // adjust if needed

  // Normalize text (accent-insensitive)
  const norm = (s) =>
    (s ?? "")
      .toString()
      .normalize("NFD")
      .replace(/\p{Diacritic}/gu, "")
      .toLowerCase()
      .trim();

  // Filter by title or author
  const filtered = useMemo(() => {
    const q = norm(query);
    if (!q) return books;
    return books.filter(
      (b) => norm(b.title).includes(q) || norm(b.author).includes(q) || norm(b.genre).includes(q)
    );
  }, [books, query]);

  // Pagination math
  const list = filtered; // when query is "", filtered === books
  const totalItems = list.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / perPage));

  const pageStart = (page - 1) * perPage;
  const pageEnd = pageStart + perPage;

  const pageItems = useMemo(
    () => list.slice(pageStart, pageEnd),
    [list, pageStart, pageEnd]
  );

  // Keep page in range after filtering/changes
  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [totalPages, page]);

  // Reset to page 1 when query changes
  useEffect(() => {
    setPage(1);
  }, [query]);

  // Load books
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
                onClick={() => navigate("/viewall")}//PONER RUTA PARA BOTON BACK*****
              >
               Back
              </button>
    </div>
      <h1 className="vb-title">Books List</h1>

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