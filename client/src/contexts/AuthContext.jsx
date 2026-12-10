import { useEffect, useState } from 'react';
import { AuthContext } from './authContextDefinition';
import { getCurrentUser, loginUser } from '../services/api';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function restoreSession() {
      const token = sessionStorage.getItem('access_token');

      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const currentUser = await getCurrentUser(token);

        if (active) {
          setUser(currentUser);
        }
      } catch {
        if (active) {
          sessionStorage.removeItem('access_token');
          setUser(null);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    restoreSession();

    return () => {
      active = false;
    };
  }, []);

  async function login(credentials) {
    const data = await loginUser(credentials);

    sessionStorage.setItem('access_token', data.access_token);
    setUser(data.user);

    return data.user;
  }

  function logout() {
    sessionStorage.removeItem('access_token');
    setUser(null);
  }

  return (
    <AuthContext.Provider
      value={{ user, loading, login, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}
