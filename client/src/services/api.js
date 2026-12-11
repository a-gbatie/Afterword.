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

export async function getBooks() {
  const token = sessionStorage.getItem('access_token');

  if (!token) {
    throw new Error('Please log in to view your library.');
  }

  const response = await fetch(`${API_BASE_URL}/books`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.error || data.msg || 'Unable to load your books.'
    );
  }

  return data.books;
}

export async function createBook(bookData) {
  const token = sessionStorage.getItem('access_token');

  if (!token) {
    throw new Error('Please log in to add a book.');
  }

  const response = await fetch(`${API_BASE_URL}/books`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(bookData),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.error || data.msg || 'Unable to add your book.'
    );
  }

  return data.book;
}

export async function getBook(bookId) {
  const token = sessionStorage.getItem('access_token');

  const response = await fetch(`${API_BASE_URL}/books/${bookId}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || data.msg || 'Unable to load book.');
  }

  return data.book;
}

export async function updateBook(bookId, changes) {
  const token = sessionStorage.getItem('access_token');

  const response = await fetch(`${API_BASE_URL}/books/${bookId}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(changes),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || data.msg || 'Unable to update book.');
  }

  return data.book;
}

export async function deleteBook(bookId) {
  const token = sessionStorage.getItem('access_token');

  const response = await fetch(`${API_BASE_URL}/books/${bookId}`, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    const data = await response.json();
    throw new Error(data.error || data.msg || 'Unable to delete book.');
  }
}
