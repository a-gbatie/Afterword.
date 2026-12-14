import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  BookOpen,
  BookmarkPlus,
  ExternalLink,
  X,
} from "lucide-react";

import { useAuth } from "../hooks/useAuth";
import { getDiscoveryDetails } from "../services/openLibraryApi";
import {
  getRecommendationPreferences,
  saveRecommendationFeedback,
} from "../services/recommendationPreferences";

import "../styles/book-details.css";

function BookDetails() {
  const { workId } = useParams();
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showFeedback, setShowFeedback] = useState(false);
  const [savedPreferences, setSavedPreferences] = useState(() =>
    getRecommendationPreferences(user?.id),
  );
  const [reason, setReason] = useState("");
  const [comments, setComments] = useState("");
  const [feedbackError, setFeedbackError] = useState("");

  const dismissed = book?.id
    ? savedPreferences.dismissedWorkIds.includes(book.id)
    : false;

  useEffect(() => {
    let active = true;

    async function loadBook() {
      setLoading(true);
      setError("");

      try {
        const data = await getDiscoveryDetails(workId);

        if (active) {
          setBook({
            ...data,
            author: data.author || location.state?.author || "",
            cover_url: data.cover_url || location.state?.cover_url || null,
          });
        }
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadBook();

    return () => {
      active = false;
    };
  }, [workId, location.state]);

  function addToLibrary(status) {
    navigate("/books/new", {
      state: {
        discoveryBook: {
          title: book.title,
          author: book.author,
          genre: book.subjects?.[0] ?? "",
          cover_url: book.cover_url ?? "",
          reading_status: status,
        },
        returnTo: location.pathname,
      },
    });
  }

  function dismissRecommendation() {
    setReason("");
    setComments("");
    setFeedbackError("");
    setShowFeedback(true);
  }

  function cancelFeedback() {
    setShowFeedback(false);
    setReason("");
    setComments("");
    setFeedbackError("");
  }

  function finishFeedback(includeReason = true) {
    if (!user?.id || !book) return;

    setFeedbackError("");

    try {
      saveRecommendationFeedback(user.id, {
        workId: book.id,
        title: book.title,
        author: book.author,
        genre: book.subjects?.[0] ?? "",
        reason: includeReason ? reason : "",
        comments: includeReason ? comments : "",
      });

      setSavedPreferences(getRecommendationPreferences(user.id));
      setShowFeedback(false);
    } catch {
      setFeedbackError("Could not save your preference. Please try again.");
    }
  }

  if (loading) {
    return (
      <main className="discovery-page">
        <p>Loading book details...</p>
      </main>
    );
  }

  if (error || !book) {
    return (
      <main className="discovery-page">
        <p role="alert">{error || "Book not found."}</p>
        <Link to="/reading">Back to Reading & TBR</Link>
      </main>
    );
  }

  return (
    <main className="discovery-page">
      <Link className="discovery-back" to="/reading">
        <ArrowLeft size={17} />
        Back to Reading & TBR
      </Link>

      <div className="discovery-hero">
        <div className="discovery-cover">
          {book.cover_url ? (
            <img src={book.cover_url} alt={`Cover of ${book.title}`} />
          ) : (
            <BookOpen size={62} aria-label="Cover unavailable" />
          )}
        </div>

        <div className="discovery-information">
          <span className="discovery-eyebrow">DISCOVER A BOOK</span>

          <h1>{book.title}</h1>

          <p className="discovery-author">
            {book.author || "Author unavailable"}
          </p>

          {book.first_publish_date && (
            <p>First published: {book.first_publish_date}</p>
          )}

          {book.rating !== null && (
            <p>
              Community rating: {Number(book.rating).toFixed(1)} / 5
              {book.rating_count > 0 && ` (${book.rating_count} ratings)`}
            </p>
          )}

          <div className="discovery-subjects">
            {book.subjects.slice(0, 6).map((subject) => (
              <span key={subject}>{subject}</span>
            ))}
          </div>

          <a
            href={book.open_library_url}
            target="_blank"
            rel="noopener noreferrer"
            className="discovery-source"
          >
            View on Open Library <ExternalLink size={15} />
          </a>
        </div>
      </div>

      <section className="discovery-about">
        <h2>About this book</h2>
        <p>{book.description}</p>
      </section>

      <section className="discovery-actions">
        <h2>Add to your reading journey</h2>
        <p>
          Choose where this book belongs. You'll be able to review its details
          before saving.
        </p>

        <div className="discovery-buttons">
          <button
            type="button"
            className="discovery-primary"
            onClick={() => addToLibrary("tbr")}
          >
            <BookmarkPlus size={18} />
            Add to TBR
          </button>

          <button
            type="button"
            className="discovery-secondary"
            onClick={() => addToLibrary("reading")}
          >
            <BookOpen size={18} />
            Currently Reading
          </button>

          <button
            type="button"
            className="discovery-dismiss"
            onClick={dismissRecommendation}
            disabled={dismissed}
          >
            <X size={17} />
            {dismissed ? "Dismissed" : "Not Interested"}
          </button>
        </div>
      </section>

      {showFeedback && (
        <div
          className="discovery-dialog-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              cancelFeedback();
            }
          }}
        >
          <section
            className="discovery-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="feedback-title"
          >
            <div className="discovery-dialog-header">
              <h2 id="feedback-title">Help us recommend better books</h2>

              <button
                type="button"
                className="discovery-dialog-close"
                onClick={cancelFeedback}
                aria-label="Close without dismissing recommendation"
              >
                <X size={19} aria-hidden="true" />
              </button>
            </div>

            <p>This is optional. You can skip without explaining.</p>

            <label htmlFor="dismiss-reason">Why isn't this a match?</label>

            <div className="discovery-select-wrapper">
              <select
                id="dismiss-reason"
                value={reason}
                onChange={(event) => setReason(event.target.value)}
              >
                <option value="">Prefer not to say</option>
                <option value="already_read">I've already read this</option>
                <option value="author_break">
                  I want a break from this author
                </option>
                <option value="genre_break">
                  Not interested in this genre right now
                </option>
                <option value="book">This particular book isn't for me</option>
                <option value="other">Something else</option>
              </select>
            </div>

            <label htmlFor="dismiss-comments">
              Additional thoughts (optional)
            </label>

            <textarea
              id="dismiss-comments"
              rows={3}
              value={comments}
              onChange={(event) => setComments(event.target.value)}
              placeholder="Tell us what you'd prefer instead..."
            />

            <div className="discovery-dialog-actions">
              <button
                type="button"
                className="discovery-feedback-submit"
                onClick={() => finishFeedback(true)}
              >
                Done
              </button>

              <button
                type="button"
                className="discovery-feedback-skip"
                onClick={() => finishFeedback(false)}
              >
                Skip
              </button>

              <button
                type="button"
                className="discovery-feedback-cancel"
                onClick={cancelFeedback}
              >
                Cancel
              </button>
            </div>

            {feedbackError && (
              <p role="alert" className="auth-error">
                {feedbackError}
              </p>
            )}

            <p className="discovery-dialog-note">
              Your feedback is not shared with an AI service.
            </p>
          </section>
        </div>
      )}
    </main>
  );
}

export default BookDetails;
