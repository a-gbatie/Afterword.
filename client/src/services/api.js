const API_BASE_URL = "http://127.0.0.1:5000/api";

export async function registerUser(userData) {
  const res = await fetch(`${API_BASE_URL}/auth/register`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(userData),
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.error || "Something went wrong. Please try again.");
  }

  return data;
}

export async function loginUser(credentials) {
  const res = await fetch(`${API_BASE_URL}/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(credentials),
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.error || "Unable to log in. Please try again.");
  }
  return data;
}

export async function getCurrentUser(token) {
  const res = await fetch(`${API_BASE_URL}/auth/me`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!res.ok) {
    throw new Error("Unable to verify your session.");
  }

  const data = await res.json();
  return data.user;
}

export async function getBooksPage(page = 1, perPage = 10) {
  const token = sessionStorage.getItem("access_token");

  const response = await fetch(
    `${API_BASE_URL}/books?page=${page}&per_page=${perPage}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || data.msg || "Unable to load books.");
  }

  return data;
}

export async function getBooks() {
  const allBooks = [];
  let page = 1;
  let hasNext = true;

  while (hasNext) {
    const data = await getBooksPage(page, 50);

    allBooks.push(...data.books);

    hasNext = data.pagination.has_next;
    page += 1;
  }

  return allBooks;
}

export async function createBook(bookData) {
  const token = sessionStorage.getItem("access_token");

  if (!token) {
    throw new Error("Please log in to add a book.");
  }

  const res = await fetch(`${API_BASE_URL}/books`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(bookData),
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.error || data.msg || "Unable to add your book.");
  }

  return data.book;
}

export async function getBook(bookId) {
  const token = sessionStorage.getItem("access_token");

  const res = await fetch(`${API_BASE_URL}/books/${bookId}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.error || data.msg || "Unable to load book.");
  }

  return data.book;
}

export async function updateBook(bookId, changes) {
  const token = sessionStorage.getItem("access_token");

  const res = await fetch(`${API_BASE_URL}/books/${bookId}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(changes),
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.error || data.msg || "Unable to update book.");
  }

  return data.book;
}

export async function deleteBook(bookId) {
  const token = sessionStorage.getItem("access_token");

  const res = await fetch(`${API_BASE_URL}/books/${bookId}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!res.ok) {
    const data = await res.json();
    throw new Error(data.error || data.msg || "Unable to delete book.");
  }
}

export async function getSections(bookId) {
  const token = sessionStorage.getItem("access_token");

  const res = await fetch(`${API_BASE_URL}/books/${bookId}/sections`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.error || data.msg || "Unable to load journal.");
  }

  return data.sections;
}

export async function createSection(bookId, sectionData) {
  const token = sessionStorage.getItem("access_token");

  const res = await fetch(`${API_BASE_URL}/books/${bookId}/sections`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(sectionData),
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(
      data.error || data.msg || "Unable to create journal section.",
    );
  }

  return data.section;
}

export async function updateSection(bookId, sectionId, changes) {
  const token = sessionStorage.getItem("access_token");

  const res = await fetch(
    `${API_BASE_URL}/books/${bookId}/sections/${sectionId}`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(changes),
    },
  );

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.error || data.msg || "Unable to update section.");
  }

  return data.section;
}

export async function deleteSection(bookId, sectionId) {
  const token = sessionStorage.getItem("access_token");

  const res = await fetch(
    `${API_BASE_URL}/books/${bookId}/sections/${sectionId}`,
    {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  );

  if (!res.ok) {
    const data = await res.json();
    throw new Error(data.error || data.msg || "Unable to delete section.");
  }
}

export async function reorderSections(bookId, sectionIds) {
  const token = sessionStorage.getItem("access_token");

  const res = await fetch(`${API_BASE_URL}/books/${bookId}/sections/reorder`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ section_ids: sectionIds }),
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.error || data.msg || "Unable to reorder sections.");
  }

  return data.sections;
}
