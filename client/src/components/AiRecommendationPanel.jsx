import { useState } from "react";
import { Link } from "react-router-dom";
import { BookOpen, Sparkles } from "lucide-react";

import { findRecommendedBook } from "../services/openLibraryApi";

import "../styles/ai-recommendations.css";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:5000";

function AiRecommendationPanel({ books = [] }) {
  const [prompt, setPrompt] = useState("");
  const [shareJournal, setShareJournal] = useState(false);

  const [selectedBookId, setSelectedBookId] = useState("");
  const [sectionsByBook, setSectionsByBook] = useState({});
  const [selectedSectionIds, setSelectedSectionIds] = useState([]);

  const [loadingSections, setLoadingSections] = useState(false);
  const [loading, setLoading] = useState(false);

  const [result, setResult] = useState([]);
  const [error, setError] = useState("");
  const [sectionError, setSectionError] = useState("");

  const currentSections = sectionsByBook[selectedBookId] || [];

  const selectedSections = Object.entries(sectionsByBook)
    .flatMap(([bookId, sections]) =>
      sections.map((section) => ({
        ...section,
        bookId,
        bookTitle:
          books.find((book) => String(book.id) === bookId)?.title ||
          "Unknown book",
      })),
    )
    .filter((section) => selectedSectionIds.includes(section.id));

  async function chooseBook(bookId) {
    setSelectedBookId(bookId);
    setSectionError("");

    if (!bookId || sectionsByBook[bookId]) return;

    setLoadingSections(true);

    try {
      const token = sessionStorage.getItem("access_token");

      const res = await fetch(`${API_BASE_URL}/api/books/${bookId}/sections`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) {
        throw new Error(`Unable to load journal sections (${res.status}).`);
      }

      const data = await res.json();

      const loadedSections = Array.isArray(data)
        ? data
        : Array.isArray(data.sections)
          ? data.sections
          : null;

      if (!loadedSections) {
        throw new Error("Unexpected journal response format.");
      }

      setSectionsByBook((previous) => ({
        ...previous,
        [bookId]: loadedSections,
      }));
    } catch (err) {
      setSectionError(err.message);
    } finally {
      setLoadingSections(false);
    }
  }

  function toggleSection(sectionId) {
    setSelectedSectionIds((current) => {
      if (current.includes(sectionId)) {
        return current.filter((id) => id !== sectionId);
      }

      if (current.length >= 5) return current;

      return [...current, sectionId];
    });
  }

  function removeSection(sectionId) {
    setSelectedSectionIds((current) =>
      current.filter((id) => id !== sectionId),
    );
  }

  async function handleSubmit(e) {
    e.preventDefault();

    setError("");
    setResult([]);
    setLoading(true);

    try {
      const token = sessionStorage.getItem("access_token");

      const res = await fetch(`${API_BASE_URL}/api/ai/recommendations`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          prompt: prompt.trim(),
          section_ids: shareJournal ? selectedSectionIds : [],
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Could not get recommendations.");
      }

      if (!Array.isArray(data.recommendations)) {
        throw new Error("Unexpected AI recommendation response.");
      }

      const resolved = await Promise.all(
        data.recommendations.map(async (suggestion) => {
          try {
            const catalogBook = await findRecommendedBook(
              suggestion.title,
              suggestion.author,
            );

            return {
              ...suggestion,
              catalogBook,
            };
          } catch {
            return {
              ...suggestion,
              catalogBook: null,
            };
          }
        }),
      );

      setResult(resolved);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="ai-panel">
      <div className="ai-panel-heading">
        <Sparkles size={20} aria-hidden="true" />
        <h2>Ask Afterword</h2>
      </div>

      <p className="ai-panel-description">
        Find a book inspired by your reading history and what you're in the mood
        for.
      </p>

      <form onSubmit={handleSubmit}>
        <label htmlFor="ai-request">What would you like to read next?</label>

        <textarea
          id="ai-request"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          maxLength={500}
          rows={4}
          required
          placeholder="I love fantasy, but I want something with an unexpected twist..."
        />

        <label className="ai-panel-checkbox">
          <input
            type="checkbox"
            checked={shareJournal}
            onChange={(e) => {
              setShareJournal(e.target.checked);

              if (!e.target.checked) {
                setSelectedSectionIds([]);
              }
            }}
          />
          Include selected journal reflections
        </label>

        {shareJournal && (
          <div className="ai-journal-picker">
            <p>
              Select up to five reflections you'd like to share. Only those
              sections will be shared.
            </p>

            <label htmlFor="ai-book-select">Choose a book</label>

            <select
              id="ai-book-select"
              value={selectedBookId}
              onChange={(e) => chooseBook(e.target.value)}
            >
              <option value="">Select a book</option>
              {books.map((book) => (
                <option key={book.id} value={book.id}>
                  {book.title}
                </option>
              ))}
            </select>

            {loadingSections && <p role="status">Loading sections...</p>}

            {sectionError && (
              <p role="alert" className="ai-panel-error">
                {sectionError}
              </p>
            )}

            {!loadingSections &&
              selectedBookId &&
              currentSections.length === 0 &&
              !sectionError && <p>No journal sections found for this book.</p>}

            {!loadingSections &&
              currentSections.map((section) => (
                <label className="ai-panel-checkbox" key={section.id}>
                  <input
                    type="checkbox"
                    checked={selectedSectionIds.includes(section.id)}
                    onChange={() => toggleSection(section.id)}
                    disabled={
                      !selectedSectionIds.includes(section.id) &&
                      selectedSectionIds.length >= 5
                    }
                  />
                  {section.title}
                </label>
              ))}

            {selectedSections.length > 0 && (
              <div className="ai-selected-sections">
                <p>Selected reflections: {selectedSectionIds.length}/5</p>

                {selectedSections.map((section) => (
                  <div key={section.id} className="ai-selected-section">
                    <span>
                      <strong>{section.bookTitle}</strong>
                      {" — "}
                      {section.title}
                    </span>

                    <button
                      type="button"
                      onClick={() => removeSection(section.id)}
                      aria-label={`Remove ${section.title}`}
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        <p className="ai-panel-privacy">
          When you submit, your request and reading history are sent to an
          external AI provider. Only the journal sections you've selected will
          be included.
        </p>

        <button type="submit" disabled={loading || !prompt.trim()}>
          {loading ? "Finding your next read..." : "Get Recommendations"}
        </button>
      </form>

      {error && (
        <p className="ai-panel-error" role="alert">
          {error}
        </p>
      )}

      {result.length > 0 && (
        <div className="ai-panel-result" aria-live="polite">
          <h3>Your Next Chapter</h3>

          <div className="recommendation-list">
            {result.map((suggestion, index) => {
              const book = suggestion.catalogBook;
              const workId = book?.id?.replace("/works/", "");

              const content = (
                <>
                  <div className="recommendation-cover">
                    {book?.cover_url ? (
                      <img
                        src={book.cover_url}
                        alt={`Cover of ${book.title}`}
                        loading="lazy"
                      />
                    ) : (
                      <BookOpen size={28} aria-hidden="true" />
                    )}
                  </div>

                  <div className="recommendation-details">
                    <h4>{book?.title || suggestion.title}</h4>

                    <p className="recommendation-author">{suggestion.author}</p>

                    <p className="recommendation-reason">{suggestion.reason}</p>

                    {book ? (
                      <span className="recommendation-view">
                        View book details →
                      </span>
                    ) : (
                      <span className="ai-book-unverified">
                        Book not verified in catalog
                      </span>
                    )}
                  </div>
                </>
              );

              return book && /^OL\d+W$/.test(workId ?? "") ? (
                <Link
                  key={`${index}-${suggestion.title}`}
                  to={`/books/discover/${workId}`}
                  state={{
                    author: book.author,
                    cover_url: book.cover_url,
                  }}
                  className="recommendation-card recommendation-card-link"
                >
                  {content}
                </Link>
              ) : (
                <article
                  key={`${index}-${suggestion.title}`}
                  className="recommendation-card"
                >
                  {content}
                </article>
              );
            })}
          </div>

          <p className="ai-result-note">
            Recommendations are inspired by your request and reading history.
          </p>
        </div>
      )}
    </section>
  );
}

export default AiRecommendationPanel;
