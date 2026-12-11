import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import { useAuth } from '../hooks/useAuth';
import { deleteBook, getBooks } from '../services/api';

import FinishedBookshelf from '../components/FinishedBookshelf';

import '../styles/library.css';

function Library() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [books, setBooks] = useState([]);
  const [loadingBooks, setLoadingBooks] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function loadBooks() {
      try {
        const data = await getBooks();

        if (active) {
          setBooks(data);
        }
      } catch (err) {
        if (active) {
          setError(err.message);
        }
      } finally {
        if (active) {
          setLoadingBooks(false);
        }
      }
    }

    loadBooks();

    return () => {
      active = false;
    };
  }, []);

  async function handleDelete(book) {
  const confirmed = window.confirm(
    `Delete '${book.title}'? This will also delete its journal sections.`
  );

  if (!confirmed) return;

  try {
    await deleteBook(book.id);

    setBooks((previous) =>
      previous.filter((item) => item.id !== book.id)
    );

    setError('');
  } catch (err) {
    setError(err.message);
  }
}

  function handleLogout() {
    logout();
    navigate('/login', { replace: true });
  }

  return (
    <main className='library-page'>
      <header>
        <h1>Afterword.</h1>

        <p>Welcome back, {user.username}.</p>

        <button type='button' onClick={handleLogout}>
          Log Out
        </button>
      </header>

      <section>
        <h2>My Library</h2>
        <p>Your personal collection of stories.</p>

        <Link to='/books/new' className='add-book-link'>
          + Add a Book
        </Link>
        <Link to='/reading'>
          Reading & TBR
        </Link>

        {loadingBooks && (
          <p role='status'>Loading your books...</p>
        )}

        {error && (
          <p role='alert'>{error}</p>
        )}

        <FinishedBookshelf books={books} />
        {!loadingBooks && !error && books.length > 0 && (
          <div className='book-grid'>
            {books.map((book) => (
              <article key={book.id} className='book-card'>
                <h3>{book.title}</h3>
                <p>{book.author || 'Unknown author'}</p>
                <p>Status: {book.reading_status}</p>

                {book.rating && (
                  <p>Rating: {book.rating}/5</p>
                )}

                <div className='book-card-actions'>
                  <Link to={`/books/${book.id}/edit`}>
                    Edit
                  </Link>
                  <Link to={`/books/${book.id}/journal`}>
                    Open Journal
                  </Link>

                  <button type='button' onClick={() => handleDelete(book)}>Delete</button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

export default Library;
