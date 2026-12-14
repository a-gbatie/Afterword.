
/**
 * Normalize text so matching is case-insensitive
 * and ignores extra spaces.
 **/
export function normalizeText(value) {
  return typeof value === "string"
    ? value.trim().toLowerCase().replace(/\s+/g, " ")
    : "";
}

/**
 * Identify a reader's preferred authors and genres
 * based on their existing library.
 *
 * Finished books carry more weight than TBR books.
 **/
export function getReadingPreferences(books = []) {
  const authorScores = new Map();
  const genreScores = new Map();

  const statusWeight = {
    finished: 3,
    reading: 2,
    tbr: 1,
  };

  for (const book of books) {
    if (!book) continue;

    const weight = statusWeight[book.reading_status] ?? 1;

    const author = normalizeText(book.author);
    const genre = normalizeText(book.genre);

    if (author) {
      authorScores.set(
        author,
        (authorScores.get(author) ?? 0) + weight
      );
    }

    if (genre) {
      genreScores.set(
        genre,
        (genreScores.get(genre) ?? 0) + weight
      );
    }
  }

  function rankScores(scores) {
    return [...scores.entries()]
      .map(([name, score]) => ({ name, score }))
      .sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
  }

  return {
    authors: rankScores(authorScores),
    genres: rankScores(genreScores),
  };
}

/**
 * Remove books already saved in the reader's library.
 *
 * Match by title + author rather than title alone.
 **/
export function filterExistingBooks(candidates = [], libraryBooks = []) {
  const existingBooks = new Set(
    libraryBooks.map((book) => {
      return `${normalizeText(book.title)}|${normalizeText(book.author)}`;
    })
  );

  const seenCandidates = new Set();

  return candidates.filter((book) => {
    if (!book?.title || !book?.author) return false;

    const key = `${normalizeText(book.title)}|${normalizeText(book.author)}`;

    if (existingBooks.has(key) || seenCandidates.has(key)) {
      return false;
    }

    seenCandidates.add(key);
    return true;
  });
}
