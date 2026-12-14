
import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, BookOpen, BookmarkPlus, ExternalLink, X } from "lucide-react";

import { getDiscoveryDetails } from "../services/openLibraryApi";
import "../styles/book-details.css";

function BookDetails() {
  const { workId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showFeedback, setShowFeedback] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [reason, setReason] = useState("");
  const [comments, setComments] = useState("");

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
    setDismissed(true);
    setShowFeedback(true);
  }

  function finishFeedback() {
    // Persistence and recommendation filtering come next.
    // Do not send private feedback to an external service.
    setShowFeedback(false);
  }

  if (loading) {
    return <main className="discovery-page"><p>Loading book details...</p></main>;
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
        <p>Choose where this book belongs. You'll be able to review its details before saving.</p>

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
        <div className="discovery-dialog-backdrop">
          <section
            className="discovery-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="feedback-title"
          >
            <h2 id="feedback-title">Help us recommend better books</h2>
            <p>This is optional. You can skip without explaining.</p>

            <label htmlFor="dismiss-reason">Why isn't this a match?</label>
            <select
              id="dismiss-reason"
              value={reason}
              onChange={(event) => setReason(event.target.value)}
            >
              <option value="">Prefer not to say</option>
              <option value="already_read">I've already read this</option>
              <option value="author_break">I want a break from this author</option>
              <option value="genre_break">Not interested in this genre right now</option>
              <option value="book">This particular book isn't for me</option>
              <option value="other">Something else</option>
            </select>

            <label htmlFor="dismiss-comments">Additional thoughts (optional)</label>
            <textarea
              id="dismiss-comments"
              rows={3}
              value={comments}
              onChange={(event) => setComments(event.target.value)}
              placeholder="Tell us what you'd prefer instead..."
            />

            <div className="discovery-dialog-actions">
              <button type="button" onClick={finishFeedback}>
                Done
              </button>
              <button type="button" onClick={finishFeedback}>
                Skip
              </button>
            </div>

            <p className="discovery-dialog-note">
              Feedback saving and recommendation filtering will be added next.
            </p>
          </section>
        </div>
      )}
    </main>
  );
}

export default BookDetails;
