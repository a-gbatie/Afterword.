import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';

import { createBook } from '../services/api';
import '../styles/book-form.css';

const initialForm = {
  title: '',
  author: '',
  genre: '',
  cover_url: '',
  spine_color: '#97644D',
  rating: '',
  reading_status: 'tbr',
  date_finished: '',
};

function AddBook() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState(initialForm);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setError('');
    setLoading(true);

    const bookData = {
      title: formData.title.trim(),
      author: formData.author.trim() || null,
      genre: formData.genre.trim() || null,
      cover_url: formData.cover_url.trim() || null,
      spine_color: formData.spine_color,
      rating: formData.rating === '' ? null : Number(formData.rating),
      reading_status: formData.reading_status,
      date_finished: formData.date_finished || null,
    };

    try {
      await createBook(bookData);
      navigate('/library');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className='book-form-page'>
      <div className='book-form-container'>
        <header className='book-form-header'>
          <Link to='/library'>← Back to Library</Link>
          <h1>Add a Book</h1>
          <p>Every story deserves a place on your shelf.</p>
        </header>

        <form className='book-form' onSubmit={handleSubmit}>
          <label htmlFor='title'>Book Title *</label>
          <input
            id='title'
            name='title'
            value={formData.title}
            onChange={handleChange}
            maxLength={255}
            required
          />

          <label htmlFor='author'>Author</label>
          <input
            id='author'
            name='author'
            value={formData.author}
            onChange={handleChange}
            maxLength={255}
          />

          <label htmlFor='genre'>Genre</label>
          <input
            id='genre'
            name='genre'
            value={formData.genre}
            onChange={handleChange}
            maxLength={100}
          />

          <label htmlFor='cover_url'>Book Cover URL</label>
          <input
            id='cover_url'
            name='cover_url'
            type='url'
            placeholder='https://example.com/book-cover.jpg'
            value={formData.cover_url}
            onChange={handleChange}
          />

          <label htmlFor='reading_status'>Reading Status</label>
          <select
            id='reading_status'
            name='reading_status'
            value={formData.reading_status}
            onChange={handleChange}
          >
            <option value='tbr'>To Be Read</option>
            <option value='reading'>Currently Reading</option>
            <option value='finished'>Finished</option>
          </select>

          <label htmlFor='rating'>Rating</label>
          <select
            id='rating'
            name='rating'
            value={formData.rating}
            onChange={handleChange}
          >
            <option value=''>Not rated</option>
            <option value='1'>1 star</option>
            <option value='2'>2 stars</option>
            <option value='3'>3 stars</option>
            <option value='4'>4 stars</option>
            <option value='5'>5 stars</option>
          </select>

          <label htmlFor='spine_color'>Spine Color</label>
          <input
            id='spine_color'
            name='spine_color'
            type='color'
            value={formData.spine_color}
            onChange={handleChange}
          />

          {formData.reading_status === 'finished' && (
            <>
              <label htmlFor='date_finished'>Date Finished</label>
              <input
                id='date_finished'
                name='date_finished'
                type='date'
                value={formData.date_finished}
                onChange={handleChange}
              />
            </>
          )}

          {error && <p className='book-form-error' role='alert'>{error}</p>}

          <div className='book-form-actions'>
            <Link to='/library' className='book-cancel-button'>
              Cancel
            </Link>

            <button type='submit' disabled={loading}>
              {loading ? 'Saving...' : 'Add Book'}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}

export default AddBook;
