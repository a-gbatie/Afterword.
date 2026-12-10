const API_BASE_URL = 'http://127.0.0.1:5000/api';

export async function registerUser(userData) {
  const res = await fetch(`${API_BASE_URL}/auth/register`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(userData),
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(
      data.error || 'Something went wrong. Please try again.'
    );
  }

  return data;
}
