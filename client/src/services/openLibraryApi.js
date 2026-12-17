
const BROAD_GENRES = new Set([
  "educational",
  "education",
  "general",
  "literature",
  "books",
  "reading",
  "fiction",
  "nonfiction",
  "non-fiction",
]);

function normalizeSearchText(value) {
  return typeof value === "string"
    ? value.trim().toLowerCase().replace(/\s+/g, " ")
    : "";
}

function normalizeBook(book, preferredAuthor = "") {
  const authors = Array.isArray(book.author_name)
    ? book.author_name.filter(Boolean)
    : [];

  const matchingAuthor = authors.find(
    (author) =>
      normalizeSearchText(author) ===
      normalizeSearchText(preferredAuthor)
  );

  const subjects = Array.isArray(book.subject)
    ? book.subject.filter(
        (subject) => typeof subject === "string"
      )
    : [];

  return {
    id: book.key,
    title: book.title ?? "",
    author: matchingAuthor ?? authors[0] ?? "",
    authors,
    subjects,
    cover_url: book.cover_i
      ? `https://covers.openlibrary.org/b/id/${book.cover_i}-M.jpg`
      : null,
    first_publish_year: book.first_publish_year ?? null,
  };
}

async function searchBooks(field, value, limit = 20) {
  const query = value?.trim();

  if (!query) return [];

  // Broad categories often produce unrelated suggestions.
  if (
    field === "subject" &&
    BROAD_GENRES.has(normalizeSearchText(query))
  ) {
    return [];
  }

  const params = new URLSearchParams({
    [field]: query,
    fields:
      "key,title,author_name,cover_i,first_publish_year,subject",
    limit: String(Math.min(Math.max(limit, 1), 20)),
  });

  const res = await fetch(
    `https://openlibrary.org/search.json?${params}`
  );

  if (!res.ok) {
    throw new Error("Could not load book recommendations.");
  }

  const data = await res.json();

  if (!Array.isArray(data.docs)) return [];

  const books = data.docs
    .map((book) =>
      normalizeBook(
        book,
        field === "author" ? query : ""
      )
    )
    .filter((book) => {
      if (!book.title || !book.author) return false;
      if (!/^\/works\/OL\d+W$/.test(book.id ?? "")) {
        return false;
      }

      if (field === "author") {
        return book.authors.some(
          (author) =>
            normalizeSearchText(author) ===
            normalizeSearchText(query)
        );
      }

      if (field === "subject") {
        return book.subjects.some(
          (subject) =>
            normalizeSearchText(subject) ===
            normalizeSearchText(query)
        );
      }

      return false;
    });

  return books;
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

  const res = await fetch(
    `https://openlibrary.org/works/${id}.json`
  );

  if (!res.ok) {
    if (res.status === 404) {
      throw new Error("This book could not be found.");
    }

    throw new Error("Unable to load book details.");
  }

  const data = await res.json();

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
        const res = await fetch(
          `https://openlibrary.org${key}.json`
        );

        if (!res.ok) return null;

        const author = await res.json();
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
      .then((res) => res.ok ? res.json() : null)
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

export async function getTrendingBooks() {
  const res = await fetch(
    "https://openlibrary.org/trending/daily.json?limit=50"
  );

  if (!res.ok) {
    throw new Error("Could not load trending books.");
  }

  const data = await res.json();

  if (!Array.isArray(data.works)) {
    throw new Error("Unexpected trending books res.");
  }

  return data.works
    .map((work) => {
      const author =
        work.author_name?.[0] ??
        work.authors?.[0]?.name ??
        "";

      const coverId = work.cover_i;

      return {
        id: work.key,
        title: work.title ?? "",
        author,
        cover_url: coverId
          ? `https://covers.openlibrary.org/b/id/${coverId}-M.jpg`
          : null,
        reason: "Trending with Open Library readers.",
        source: "trending",
      };
    })
    .filter(
      (book) =>
        /^\/works\/OL\d+W$/.test(book.id ?? "") &&
        book.title &&
        book.author
    );
}

export async function findRecommendedBook(title, author) {
  const normalize = (value) =>
    String(value ?? "")
      .normalize("NFKC")
      .toLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu, " ")
      .trim()
      .replace(/\s+/g, " ");

  if (!title?.trim() || !author?.trim()) {
    return null;
  }

  const params = new URLSearchParams({
    title: title.trim(),
    author: author.trim(),
    fields: "key,title,author_name,cover_i",
    limit: "15",
  });

  const res = await fetch(
    `https://openlibrary.org/search.json?${params}`
  );

  if (!res.ok) {
    throw new Error("Book catalog search failed.");
  }

  const data = await res.json();

  const matchingBook = (data.docs ?? []).find(
    (book) =>
      /^\/works\/OL\d+W$/.test(book.key ?? "") &&
      normalize(book.title) === normalize(title) &&
      (book.author_name ?? []).some(
        (name) => normalize(name) === normalize(author)
      )
  );

  if (!matchingBook) return null;

  return {
    id: matchingBook.key,
    title: matchingBook.title,
    author,
    cover_url: matchingBook.cover_i
      ? `https://covers.openlibrary.org/b/id/${matchingBook.cover_i}-M.jpg`
      : null,
  };
}
