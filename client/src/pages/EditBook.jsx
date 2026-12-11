import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import { getBook, updateBook } from "../services/api";
import BookFormFields from "../components/BookFormFields";

import "../styles/book-form.css";

function EditBook() {
  const { bookId } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadBook() {
      try {
        const book = await getBook(bookId);

        if (active) {
          setFormData({
            title: book.title || "",
            author: book.author || "",
            genre: book.genre || "",
            cover_url: book.cover_url || "",
            spine_color: book.spine_color || "#97644D",
            rating: book.rating == null ? "" : String(book.rating),
            reading_status: book.reading_status || "tbr",
            date_finished: book.date_finished || "",
          });
        }
      } catch (err) {
        if (active) setError(err.message);
      }
    }

    loadBook();

    return () => {
      active = false;
    };
  }, [bookId]);

  function handleChange(e) {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSaving(true);

    const changes = {
      title: formData.title.trim(),
      author: formData.author.trim() || null,
      genre: formData.genre.trim() || null,
      cover_url: formData.cover_url.trim() || null,
      reading_status: formData.reading_status,
      rating: formData.rating === "" ? null : Number(formData.rating),
      spine_color: formData.spine_color,
      date_finished:
        formData.reading_status === "finished"
          ? formData.date_finished || null
          : null,
    };

    try {
      await updateBook(bookId, changes);
      navigate("/library");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  if (!formData) {
    return (
      <main className="book-form-page">
        <p role={error ? "alert" : "status"}>{error || "Loading book..."}</p>
        <Link to="/library">Back to Library</Link>
      </main>
    );
  }

  return (
    <main className="book-form-page">
      <div className="book-form-container">
        <header className="book-form-header">
          <Link to="/library">← Back to Library</Link>
          <h1>Edit Book</h1>
          <p>Update the details of your story.</p>
        </header>

        <form className="book-form book-form--desktop" onSubmit={handleSubmit}>
          <BookFormFields formData={formData} handleChange={handleChange} />

          {error && (
            <p className="book-form-error" role="alert">
              {error}
            </p>
          )}

          <div className="book-form-actions">
            <Link to="/library" className="book-cancel-button">
              Cancel
            </Link>

            <button type="submit" disabled={saving}>
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}

export default EditBook;
