import { useEffect, useState } from "react";
import { getBooks } from "../services/api";
import ReadingRoom from "../components/ReadingRoom";

import "../styles/Library.css";

function Library() {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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
          setLoading(false);
        }
      }
    }

    loadBooks();

    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <main className="library-page">
        <p role="status">Loading your library...</p>
      </main>
    );
  }

  if (error) {
    return (
      <main className="library-page">
        <p role="alert">{error}</p>
      </main>
    );
  }

  return (
    <main className="library-page">
      <ReadingRoom books={books} />
    </main>
  );
}

export default Library;
