import { useEffect, useState, useMemo } from "react";
import "./ViewBook.css";
import {
  getAllBooks,
  getBookLikes,
  getMostLikedBooks,
  getRecentBooksLimited,
} from "../conecctions/api.js";
import SearchBar from "./SearchBarViewBook.jsx";
import Pagination from "./PaginationViewBook.jsx";
import { useSearchParams } from "react-router-dom";

export default function ViewAll() {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [query, setQuery] = useState("");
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

        let data;
        if (type === "popular") {
          data = await getMostLikedBooks();
        } else if (type === "new-books") {
          data = await getRecentBooksLimited();
        } else if (type === "like") {
          data = await getBookLikes();
        } else {
          data = await getAllBooks();
        }

        const normalized = (Array.isArray(data) ? data : []).map((r, idx) => ({
          id: r.id ?? r.bookId ?? r.libraryId ?? `tmp-${idx}`,
          title: r.title ?? "",
          author: r.author ?? "",
          genre: r.genre ?? "",
          description: r.description ?? "",
          publicationDate: r.publicationDate ?? r.publication_date ?? r.publishedDate ?? "",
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
    return () => { alive = false; };
  }, [type]);

  const norm = (s) =>
    (s ?? "").toString().normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().trim();

  const filtered = useMemo(() => {
    const q = norm(query);
    if (!q) return books;
    return books.filter(
      (b) =>
        norm(b.title).includes(q) ||
        norm(b.author).includes(q) ||
        norm(b.genre).includes(q)
    );
  }, [books, query]);

  const totalItems = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / perPage));

  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [totalPages, page]);

  useEffect(() => {
    setPage(1);
  }, [query]);

  const pageItems = useMemo(() => {
    const start = (page - 1) * perPage;
    return filtered.slice(start, start + perPage);
  }, [filtered, page]);

  const getTitle = () => {
    if (type === "popular") return "Most Popular Books";
    if (type === "new-books") return "New Arrivals";
    if (type === "like") return "Liked Books";
    return "All Books";
  };

  if (loading) {
    return (
      <div className="vb-wrap vb-wrap--center">
        <h1 className="vb-title">{getTitle()}</h1>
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
      <h1 className="vb-title">{getTitle()}</h1>

      <SearchBar
        value={query}
        onChange={setQuery}
        placeholder="Search by title, author or genre…"
        debounce={200}
      />

      {err && <div className="vb-error">{err}</div>}

      {totalItems === 0 ? (
        <div className="vb-empty">
          {query ? `No matches for "${query}"` : "No books found"}
        </div>
      ) : (
        <>
          <section className="vb-grid">
            {pageItems.map((b) => (
              <article key={b.id} className="vb-card">
                <div className="vb-card-media">
                  <img
                    src={b.coverImage ? `http://localhost:8080${b.coverImage}` : "https://placehold.co"}
                    alt={b.title}
                    className="vb-card-img"
                    onError={(e) => (e.currentTarget.src = "https://placehold.co")}
                  />
                </div>
                <div className="vb-card-body">
                  <header className="vb-card-header">
                    <h2 className="vb-card-title">{b.title}</h2>
                    <div className="vb-card-meta">
                      <span><strong>Author:</strong> {b.author}</span>
                      <span><strong>Genre:</strong> {b.genre}</span>
                    </div>
                  </header>
                  <p className="vb-card-desc">{b.description}</p>
                </div>
              </article>
            ))}
          </section>

          {totalItems > perPage && (
            <Pagination
              page={page}
              perPage={perPage}
              totalItems={totalItems}
              onChange={setPage}
            />
          )}
        </>
      )}
    </div>
  );
}
