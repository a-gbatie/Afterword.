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

export async function getBookDetails(workId) {
  const id = String(workId ?? "")
    .replace(/^\/works\//, "")
    .trim();

  // Ensure the ID is an Open Library Work ID.
  if (!/^OL\d+W$/.test(id)) {
    throw new Error("Invalid book identifier.");
  }

  const response = await fetch(
    `https://openlibrary.org/works/${id}.json`
  );

  if (!response.ok) {
    if (response.status === 404) {
      throw new Error("This book could not be found.");
    }

    throw new Error("Unable to load book details.");
  }

  const data = await response.json();

  const description =
    typeof data.description === "string"
      ? data.description
      : typeof data.description?.value === "string"
        ? data.description.value
        : "";

  const coverId = data.covers?.find(
    (cover) => Number.isInteger(cover) && cover > 0
  );

  return {
    id,
    title: data.title ?? "Untitled",
    description:
      description || "No description is available for this book.",
    subjects: Array.isArray(data.subjects)
      ? data.subjects.filter(
          (subject) => typeof subject === "string"
        ).slice(0, 12)
      : [],
    first_publish_date: data.first_publish_date ?? null,
    cover_url: coverId
      ? `https://covers.openlibrary.org/b/id/${coverId}-L.jpg`
      : null,
    open_library_url: `https://openlibrary.org/works/${id}`,
  };
}


async function getAuthorNames(authors = []) {
  const keys = authors
    .map((entry) => entry.author?.key ?? entry.key)
    .filter((key) => /^\/authors\/OL\d+A$/.test(key))
    .slice(0, 3);

  const names = await Promise.all(
    keys.map(async (key) => {
      try {
        const response = await fetch(
          `https://openlibrary.org${key}.json`
        );

        if (!response.ok) return null;

        const author = await response.json();
        return author.name ?? null;
      } catch {
        return null;
      }
    })
  );

  return names.filter(Boolean);
}

export async function getDiscoveryDetails(workId) {
  const id = String(workId ?? "").replace(/^\/works\//, "");

  if (!/^OL\d+W$/.test(id)) {
    throw new Error("Invalid book identifier.");
  }

  const [book, workResponse, ratingsResult] = await Promise.all([
    getBookDetails(id),
    fetch(`https://openlibrary.org/works/${id}.json`),
    fetch(`https://openlibrary.org/works/${id}/ratings.json`)
      .then((response) => response.ok ? response.json() : null)
      .catch(() => null),
  ]);

  if (!workResponse.ok) {
    throw new Error("Could not load book information.");
  }

  const work = await workResponse.json();
  const authors = await getAuthorNames(work.authors ?? []);

  return {
    ...book,
    authors,
    author: authors.join(", "),
    rating: ratingsResult?.summary?.average ?? null,
    rating_count: ratingsResult?.summary?.count ?? 0,
  };
}

