import { useState } from "react";
import { Link } from "react-router-dom";

import FinishedBookshelf from "./FinishedBookshelf";

import "../styles/ReadingRoom.css";

function ReadingRoom({ books }) {
  const [sortBy, setSortBy] = useState("title");

  const finishedBooks = books.filter(
    (book) => book.reading_status === "finished",
  );

  const sortedBooks = [...finishedBooks].sort((a, b) => {
    if (sortBy === "author") {
      return (a.author || "").localeCompare(b.author || "");
    }

    return a.title.localeCompare(b.title);
  });

  return (
    <section className="reading-room" aria-label="My Reading Room">
      <div className="room-layout">
        {/* LEFT: LIBRARY CONTROLS */}
        <aside className="room-controls">
          <h1>My Library</h1>

          <p className="room-book-count">
            {finishedBooks.length} finished{" "}
            {finishedBooks.length === 1 ? "book" : "books"}
          </p>

          <p className="room-tagline">Your stories, your space.</p>

          <div className="room-control-group">
            <label htmlFor="room-sort">Sort Books</label>

            <select
              id="room-sort"
              value={sortBy}
              onChange={(event) => setSortBy(event.target.value)}
            >
              <option value="title">Title</option>
              <option value="author">Author</option>
            </select>
          </div>

          <div className="room-actions">
            <Link to="/reading" className="room-browse-button">
              Browse All Books
            </Link>

            <Link to="/books/new" className="room-add-book">
              + Add a Book
            </Link>
          </div>

          <p className="room-help">
            Select a book on the shelf to open its journal.
          </p>
        </aside>

        {/* CENTER: FUNCTIONAL BOOKSHELF */}
        <div className="room-bookshelf">
          <p className="room-bookshelf-caption">
            Your personal reading sanctuary
          </p>

          <FinishedBookshelf books={sortedBooks} />
        </div>

        {/* RIGHT: READING CORNER */}
        <aside className="room-decor" aria-label="Reading corner">
          <div className="room-wall-art">
            <span>WALL ART</span>
          </div>

          <div className="room-chair">
            <span>READING CHAIR</span>
          </div>

          <div className="room-side-table">
            <p>CURRENTLY READING</p>
            <span>
              {books.filter((book) => book.reading_status === "reading").length}{" "}
              books
            </span>
            <Link to="/reading">View Reading List</Link>
          </div>
        </aside>
      </div>
    </section>
  );
}

export default ReadingRoom;
