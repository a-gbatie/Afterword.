import { useState } from "react";
import { useNavigate, Link, useLocation } from "react-router-dom";

import { createBook } from "../services/api";
import BookFormFields from "../components/BookFormFields";

import "../styles/book-form.css";

const initialForm = {
  title: "",
  author: "",
  genre: "",
  cover_url: "",
  spine_color: "#97644D",
  rating: "",
  reading_status: "tbr",
  date_finished: "",
};

function AddBook() {
  const navigate = useNavigate();
  const location = useLocation();
  const discoveryBook = location.state?.discoveryBook;

  const [formData, setFormData] = useState(() => ({
    ...initialForm,
    ...(discoveryBook && {
      title: discoveryBook.title ?? "",
      author: discoveryBook.author ?? "",
      genre: discoveryBook.genre ?? "",
      cover_url: discoveryBook.cover_url ?? "",
      reading_status: discoveryBook.reading_status ?? "tbr",
    }),
  }));
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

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
    setLoading(true);

    const bookData = {
      title: formData.title.trim(),
      author: formData.author.trim() || null,
      genre: formData.genre.trim() || null,
      cover_url: formData.cover_url.trim() || null,
      spine_color: formData.spine_color,
      rating: formData.rating === "" ? null : Number(formData.rating),
      reading_status: formData.reading_status,
      date_finished:
        formData.reading_status === "finished"
          ? formData.date_finished || null
          : null,
    };

    try {
      await createBook(bookData);
      navigate("/library");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="book-form-page">
      <div className="book-form-container">
        <header className="book-form-header">
          <Link to="/library">← Back to Library</Link>
          <h1>Add a Book</h1>
          <p>Every story deserves a place on your shelf.</p>
        </header>

        <form className="book-form book-form--desktop" onSubmit={handleSubmit}>
          <BookFormFields formData={formData} handleChange={handleChange} />

          {error && (
            <p className="book-form-error" role="alert">
              {error}
            </p>
          )}

          <div className="book-form-actions">
            <Link
              to={location.state?.returnTo || "/reading"}
              className="book-cancel-button"
            >
              Cancel
            </Link>

            <button type="submit" disabled={loading}>
              {loading ? "Saving..." : "Add Book"}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}

export default AddBook;
