import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getBooks, updateBook, deleteBook } from "../services/api";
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
                        disabled={updatingId === book.id}
                        onClick={() => changeStatus(book, "finished")}
                      >
                        {updatingId === book.id ? "Saving..." : "Mark Finished"}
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
                {readingBooks.slice(0, 6).map((book) => (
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
                ))}
              </div>

              <div className="reading-corner-shelf" />

              <p>Currently reading books live here.</p>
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
    </main>
  );
}

export default Reading;
