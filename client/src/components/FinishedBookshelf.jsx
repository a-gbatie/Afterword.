
import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

import "../styles/bookshelf.css";

const ARRANGEMENTS = ["upright", "stacked", "leaning"];

const SHELF_WIDTH = 390;
const BOOK_GAP = 8;

const BOOK_WIDTHS = {
  upright: 39,
  stacked: 116,
  leaning: 58,
};

function storageKey(userId) {
  return `afterword:book-arrangements:${userId}`;
}

function loadArrangements(userId) {
  if (userId == null) return {};

  try {
    const saved = JSON.parse(
      localStorage.getItem(storageKey(userId)) || "{}"
    );

    return saved &&
      typeof saved === "object" &&
      !Array.isArray(saved)
      ? saved
      : {};
  } catch {
    return {};
  }
}

function getArrangement(arrangements, bookId) {
  const value = arrangements[bookId];

  return ARRANGEMENTS.includes(value) ? value : "upright";
}

function createShelves(books, arrangements) {
  const shelves = [];
  let currentShelf = [];
  let usedWidth = 0;

  for (const book of books) {
    const arrangement = getArrangement(arrangements, book.id);
    const width = BOOK_WIDTHS[arrangement];

    const requiredWidth =
      width + (currentShelf.length > 0 ? BOOK_GAP : 0);

    if (
      currentShelf.length > 0 &&
      usedWidth + requiredWidth > SHELF_WIDTH
    ) {
      shelves.push(currentShelf);
      currentShelf = [];
      usedWidth = 0;
    }

    currentShelf.push({ book, arrangement });
    usedWidth +=
      width + (currentShelf.length > 1 ? BOOK_GAP : 0);
  }

  if (currentShelf.length > 0) {
    shelves.push(currentShelf);
  }

  while (shelves.length < 3) {
    shelves.push([]);
  }

  return shelves;
}

function BookSpine({ book, arrangement, onArrange }) {
  const nextArrangement =
    ARRANGEMENTS[
      (ARRANGEMENTS.indexOf(arrangement) + 1) %
        ARRANGEMENTS.length
    ];

  const arrangeLabel =
    `Change ${book.title} from ${arrangement} to ${nextArrangement}`;

  return (
    <div
      className={`bookshelf-book bookshelf-book--${arrangement}`}
      style={{
        backgroundColor: book.spine_color || "#97644D",
      }}
    >
      <button
        type="button"
        className="bookshelf-book-end bookshelf-book-end--start"
        onClick={() => onArrange(book.id)}
        aria-label={arrangeLabel}
        title={arrangeLabel}
      />

      <Link
        to={`/books/${book.id}/journal`}
        className="bookshelf-book-title-link"
        aria-label={`Open journal for ${book.title}`}
        title={`${book.title} — Open Journal`}
      >
        <span className="bookshelf-book-title">
          {book.title}
        </span>
      </Link>

      <button
        type="button"
        className="bookshelf-book-end bookshelf-book-end--end"
        onClick={() => onArrange(book.id)}
        aria-label={arrangeLabel}
        title={arrangeLabel}
      />
    </div>
  );
}

function FinishedBookshelf({ books = [] }) {
  const { user } = useAuth();

  const [arrangementState, setArrangementState] = useState(() => ({
    userId: user?.id,
    values: loadArrangements(user?.id),
  }));

  const arrangements =
    arrangementState.userId === user?.id
      ? arrangementState.values
      : loadArrangements(user?.id);

  const finishedBooks = books.filter(
    (book) => book.reading_status === "finished"
  );

  const shelves = createShelves(finishedBooks, arrangements);

  function cycleArrangement(bookId) {
    if (user?.id == null) return;

    const current = getArrangement(arrangements, bookId);

    const next =
      ARRANGEMENTS[
        (ARRANGEMENTS.indexOf(current) + 1) %
          ARRANGEMENTS.length
      ];

    const updated = {
      ...arrangements,
      [bookId]: next,
    };

    setArrangementState({
      userId: user.id,
      values: updated,
    });

    try {
      localStorage.setItem(
        storageKey(user.id),
        JSON.stringify(updated)
      );
    } catch {
      console.warn("Failed to cache user data to localStorage.")
    }
  }

  return (
    <section
      className="bookshelf-section"
      aria-label="Finished books"
    >
      <div className="bookshelf-heading">
        <h2>Your Bookshelf</h2>
        <p>
          {finishedBooks.length} finished{" "}
          {finishedBooks.length === 1 ? "book" : "books"}
        </p>
      </div>

      <div
        className="bookshelf"
        aria-label="Virtual bookshelf"
      >
        {shelves.map((shelf, shelfIndex) => (
          <div className="bookshelf-row" key={shelfIndex}>
            <div className="bookshelf-books">
              {shelf.map(({ book, arrangement }) => (
                <div
                  key={book.id}
                  className={`bookshelf-item bookshelf-item--${arrangement}`}
                >
                  <BookSpine
                    book={book}
                    arrangement={arrangement}
                    onArrange={cycleArrangement}
                  />
                </div>
              ))}
            </div>

            <div
              className="bookshelf-shelf"
              aria-hidden="true"
            />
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
