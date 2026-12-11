import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';

import { getBook, updateBook } from '../services/api';
import '../styles/book-form.css';

function EditBook() {
  const { bookId } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState(null);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadBook() {
      try {
        const book = await getBook(bookId);

        if (active) {
          setFormData({
            title: book.title,
            author: book.author || '',
            genre: book.genre || '',
            cover_url: book.cover_url || '',
            reading_status: book.reading_status,
            rating: book.rating ?? '',
            spine_color: book.spine_color || '#97644D',
            date_finished: book.date_finished || '',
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
    setError('');
    setSaving(true);

    const changes = {
      title: formData.title.trim(),
      author: formData.author.trim() || null,
      genre: formData.genre.trim() || null,
      cover_url: formData.cover_url.trim() || null,
      reading_status: formData.reading_status,
      rating: formData.rating === '' ? null : Number(formData.rating),
      spine_color: formData.spine_color,
      date_finished:
        formData.reading_status === 'finished'
          ? formData.date_finished || null
          : null,
    };

    try {
      await updateBook(bookId, changes);
      navigate('/library');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  if (!formData) {
    return (
      <main className="book-form-page">
        <p role={error ? 'alert' : 'status'}>
          {error || 'Loading book...'}
        </p>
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

        <form className="book-form" onSubmit={handleSubmit}>
          <label htmlFor="title">Book Title *</label>
          <input
            id="title"
            name="title"
            value={formData.title}
            onChange={handleChange}
            required
            maxLength={255}
          />

          <label htmlFor="author">Author</label>
          <input
            id="author"
            name="author"
            value={formData.author}
            onChange={handleChange}
            maxLength={255}
          />

          <label htmlFor="genre">Genre</label>
          <input
            id="genre"
            name="genre"
            value={formData.genre}
            onChange={handleChange}
            maxLength={100}
          />

          <label htmlFor="cover_url">Cover Image URL</label>
          <input
            id="cover_url"
            name="cover_url"
            type="url"
            value={formData.cover_url}
            onChange={handleChange}
          />

          <label htmlFor="reading_status">Reading Status</label>
          <select
            id="reading_status"
            name="reading_status"
            value={formData.reading_status}
            onChange={handleChange}
          >
            <option value="tbr">To Be Read</option>
            <option value="reading">Currently Reading</option>
            <option value="finished">Finished</option>
          </select>

          <label htmlFor="rating">Rating</label>
          <select
            id="rating"
            name="rating"
            value={formData.rating}
            onChange={handleChange}
          >
            <option value="">Not rated</option>
            {[1, 2, 3, 4, 5].map((rating) => (
              <option key={rating} value={rating}>
                {rating} star{rating > 1 ? 's' : ''}
              </option>
            ))}
          </select>

          <label htmlFor="spine_color">Spine Color</label>
          <input
            id="spine_color"
            name="spine_color"
            type="color"
            value={formData.spine_color}
            onChange={handleChange}
          />

          {formData.reading_status === 'finished' && (
            <>
              <label htmlFor="date_finished">Date Finished</label>
              <input
                id="date_finished"
                name="date_finished"
                type="date"
                value={formData.date_finished}
                onChange={handleChange}
              />
            </>
          )}

          {error && <p className="book-form-error" role="alert">{error}</p>}

          <div className="book-form-actions">
            <Link to="/library" className="book-cancel-button">
              Cancel
            </Link>
            <button type="submit" disabled={saving}>
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}

export default EditBook;
