import { Link } from 'react-router-dom';
import '../styles/bookshelf.css';

const BOOKS_PER_SHELF = 8;

function FinishedBookshelf({ books }) {
  const finishedBooks = books.filter(
    (book) => book.reading_status === 'finished'
  );

  const shelfCount = Math.max(
    3,
    Math.ceil(finishedBooks.length / BOOKS_PER_SHELF)
  );

  const shelves = Array.from({ length: shelfCount }, (_, index) =>
    finishedBooks.slice(
      index * BOOKS_PER_SHELF,
      (index + 1) * BOOKS_PER_SHELF
    )
  );

  return (
    <section className="bookshelf-section" aria-label="Finished books">
      <div className="bookshelf-heading">
        <div>
          <h2>Your Bookshelf</h2>
          <p>
            {finishedBooks.length} finished{' '}
            {finishedBooks.length === 1 ? 'book' : 'books'}
          </p>
        </div>
      </div>

      <div className="bookshelf" aria-label="Virtual bookshelf">
        {shelves.map((shelf, shelfIndex) => (
          <div className="bookshelf-row" key={shelfIndex}>
            <div className="bookshelf-books">
              {shelf.map((book) => (
                <Link
                  key={book.id}
                  to={`/books/${book.id}/journal`}
                  className="bookshelf-book"
                  style={{
                    backgroundColor:
                      book.spine_color || '#97644D',
                  }}
                  title={`${book.title} — Open Journal`}
                  aria-label={`Open journal for ${book.title}`}
                >
                  <span className="bookshelf-book-title">
                    {book.title}
                  </span>
                </Link>
              ))}
            </div>

            <div className="bookshelf-shelf" />
          </div>
        ))}
      </div>

      {finishedBooks.length === 0 && (
        <p className="bookshelf-empty">
          Your bookshelf is waiting for its first finished story.
        </p>
      )}
    </section>
  );
}

export default FinishedBookshelf;
