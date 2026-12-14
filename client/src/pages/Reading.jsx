import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getBooks, updateBook, deleteBook } from "../services/api";

import RecommendationSidebar from "../components/RecommendationSidebar";

import "../styles/Reading.css";

const tabs = [
  { value: "reading", label: "Currently Reading" },
  { value: "tbr", label: "To Be Read" },
  { value: "finished", label: "Finished" },
];

function Reading() {
  const [books, setBooks] = useState([]);
  const [activeTab, setActiveTab] = useState("reading");
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState("");
  const [finishingBook, setFinishingBook] = useState(null);
  const [finishRating, setFinishRating] = useState("");
  const [finishDate, setFinishDate] = useState("");
  const [finishing, setFinishing] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadBooks() {
      try {
        const data = await getBooks();
        if (active) setBooks(data);
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadBooks();

    return () => {
      active = false;
    };
  }, []);

  const filteredBooks = books.filter(
    (book) => book.reading_status === activeTab,
  );

  const readingBooks = books.filter(
    (book) => book.reading_status === "reading",
  );

  async function changeStatus(book, newStatus) {
    setUpdatingId(book.id);
    setError("");

    try {
      const updated = await updateBook(book.id, {
        reading_status: newStatus,
        ...(newStatus !== "finished" ? { date_finished: null } : {}),
      });

      setBooks((previous) =>
        previous.map((item) => (item.id === book.id ? updated : item)),
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdatingId(null);
    }
  }

  function openFinishDialog(book) {
    setFinishingBook(book);
    setFinishRating(book.rating == null ? "" : String(book.rating));
    setFinishDate(book.date_finished || "");
    setError("");
  }

  function closeFinishDialog() {
    if (finishing) return;

    setFinishingBook(null);
    setFinishRating("");
    setFinishDate("");
  }

  async function handleFinishBook(event) {
    event.preventDefault();

    if (!finishingBook || !finishRating || !finishDate) {
      setError("Please enter a rating and finish date.");
      return;
    }

    setFinishing(true);
    setError("");

    try {
      const updated = await updateBook(finishingBook.id, {
        reading_status: "finished",
        rating: Number(finishRating),
        date_finished: finishDate,
      });

      setBooks((previous) =>
        previous.map((book) => (book.id === updated.id ? updated : book)),
      );

      setFinishingBook(null);
      setFinishRating("");
      setFinishDate("");
    } catch (err) {
      setError(err.message);
    } finally {
      setFinishing(false);
    }
  }

  async function handleDeleteBook(book) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${book.title}"?\n\n` +
        "This will also permanently delete its journal sections.",
    );

    if (!confirmed) return;

    setDeletingId(book.id);
    setError("");

    try {
      await deleteBook(book.id);

      setBooks((previous) => previous.filter((item) => item.id !== book.id));
    } catch (err) {
      setError(err.message);
    } finally {
      setDeletingId(null);
    }
  }

  if (loading) {
    return (
      <main className="reading-page">
        <p>Loading books...</p>
      </main>
    );
  }

  return (
    <main className="reading-page">
      <div className="reading-container">
        <header className="reading-header">
          <div>
            <Link to="/library" className="reading-back">
              ← My Library
            </Link>
            <h1>Your reading journey</h1>
            <p>
              Keep books close while you read, and move them to your shelves
              when you finish.
            </p>
          </div>

          <Link to="/books/new" className="reading-add-button">
            + Add a Book
          </Link>
        </header>

        <nav className="reading-tabs" aria-label="Reading status">
          {tabs.map((tab) => {
            const count = books.filter(
              (book) => book.reading_status === tab.value,
            ).length;

            return (
              <button
                key={tab.value}
                type="button"
                className={
                  activeTab === tab.value
                    ? "reading-tab is-active"
                    : "reading-tab"
                }
                aria-pressed={activeTab === tab.value}
                onClick={() => setActiveTab(tab.value)}
              >
                {tab.label}
                <span>{count}</span>
              </button>
            );
          })}
        </nav>

        {error && (
          <p className="reading-error" role="alert">
            {error}
          </p>
        )}

        <div className="reading-layout">
          <section className="reading-list">
            <h2>
              {activeTab === "reading"
                ? "On Your Side Table"
                : activeTab === "tbr"
                  ? "Your Reading List"
                  : "On Your Bookshelf"}
            </h2>

            {filteredBooks.length === 0 && (
              <div className="reading-empty">
                <p>No books in this category yet.</p>
                <Link to="/books/new">Add your first book</Link>
              </div>
            )}

            {filteredBooks.map((book) => (
              <article className="reading-book-card" key={book.id}>
                <div
                  className="reading-book-cover"
                  style={{
                    backgroundColor: book.spine_color || "#97644D",
                  }}
                >
                  {book.cover_url ? (
                    <img src={book.cover_url} alt={`Cover of ${book.title}`} />
                  ) : (
                    <span>{book.title}</span>
                  )}
                </div>

                <div className="reading-book-info">
                  <h3>{book.title}</h3>
                  <p>
                    {book.author || "Unknown author"}
                    {book.genre ? ` · ${book.genre}` : ""}
                  </p>

                  <div className="reading-book-actions">
                    <Link to={`/books/${book.id}/journal`}>Open Journal</Link>

                    {activeTab === "reading" && (
                      <button
                        type="button"
                        onClick={() => openFinishDialog(book)}
                      >
                        Mark Finished
                      </button>
                    )}

                    {activeTab === "tbr" && (
                      <button
                        type="button"
                        disabled={updatingId === book.id}
                        onClick={() => changeStatus(book, "reading")}
                      >
                        {updatingId === book.id ? "Saving..." : "Start Reading"}
                      </button>
                    )}

                    <Link to={`/books/${book.id}/edit`}>Edit</Link>

                    <button
                      type="button"
                      className="reading-delete-button"
                      disabled={deletingId === book.id}
                      onClick={() => handleDeleteBook(book)}
                    >
                      {deletingId === book.id ? "Deleting..." : "Delete"}
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </section>

          <aside className="reading-sidebar">
            <h2>Your Reading Corner</h2>

            <div className="reading-corner">
              <div className="reading-corner-books">
                {/* {readingBooks.slice(0, 6).map((book) => (
                  <Link
                    key={book.id}
                    to={`/books/${book.id}/journal`}
                    className="reading-corner-spine"
                    style={{
                      backgroundColor: book.spine_color || "#97644D",
                    }}
                    title={book.title}
                    aria-label={`Open journal for ${book.title}`}
                  >
                    <span>{book.title}</span>
                  </Link>
                ))} */}
              </div>
              {/* <div className="reading-corner-shelf" /> */}
                
              <RecommendationSidebar books={books} />

              {/* <p>Currently reading books live here.</p> */}
            </div>

            <div className="reading-how-it-works">
              <h3>How your books move</h3>
              <p>To Be Read → Currently Reading → Finished</p>
              <p>
                Finishing a book adds it to your virtual bookshelf. Your journal
                stays with it through every stage.
              </p>
            </div>
          </aside>
        </div>
      </div>
      {finishingBook && (
        <div className="finish-overlay">
          <section
            className="finish-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="finish-dialog-title"
          >
            <h2 id="finish-dialog-title">Finish {finishingBook.title}</h2>

            <p>
              Before this book moves to your bookshelf, record your final rating
              and finish date.
            </p>

            <form onSubmit={handleFinishBook}>
              <label htmlFor="finish-rating">Your Rating *</label>
              <select
                id="finish-rating"
                value={finishRating}
                onChange={(event) => setFinishRating(event.target.value)}
                required
              >
                <option value="">Select a rating</option>
                {[1, 2, 3, 4, 5].map((rating) => (
                  <option key={rating} value={rating}>
                    {rating} star{rating > 1 ? "s" : ""}
                  </option>
                ))}
              </select>

              <label htmlFor="finish-date">Date Finished *</label>
              <input
                id="finish-date"
                type="date"
                value={finishDate}
                onChange={(event) => setFinishDate(event.target.value)}
                max={new Date().toLocaleDateString("en-CA")}
                required
              />

              <div className="finish-dialog-actions">
                <button
                  type="button"
                  className="finish-cancel-button"
                  onClick={closeFinishDialog}
                  disabled={finishing}
                >
                  Cancel
                </button>

                <button type="submit" disabled={finishing}>
                  {finishing ? "Saving..." : "Finish & Add to Shelf"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </main>
  );
}

export default Reading;
