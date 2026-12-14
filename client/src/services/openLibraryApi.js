const OPEN_LIBRARY_URL = "https://openlibrary.org/search.json";

function normalizeBook(book) {
  const author = book.author_name?.[0] ?? "";

  return {
    id: book.key,
    title: book.title ?? "",
    author,
    cover_url: book.cover_i
      ? `https://covers.openlibrary.org/b/id/${book.cover_i}-M.jpg`
      : null,
    first_publish_year: book.first_publish_year ?? null,
  };
}

async function searchBooks(field, value, limit = 12) {
  const query = value?.trim();

  if (!query) {
    return [];
  }

  const params = new URLSearchParams({
    [field]: query,
    fields: "key,title,author_name,cover_i,first_publish_year",
    limit: String(Math.min(Math.max(limit, 1), 20)),
  });

  const response = await fetch(`${OPEN_LIBRARY_URL}?${params}`);

  if (!response.ok) {
    throw new Error("Could not load book recommendations.");
  }

  const data = await response.json();

  if (!Array.isArray(data.docs)) {
    return [];
  }

  return data.docs
    .map(normalizeBook)
    .filter((book) => book.title && book.author);
}

export async function searchBooksByAuthor(author) {
  return searchBooks("author", author);
}

export async function searchBooksByGenre(genre) {
  return searchBooks("subject", genre);
}
