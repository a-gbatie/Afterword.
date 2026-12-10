import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

function Library() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login', { replace: true });
  }

  return (
    <main style={{ padding: '40px' }}>
      <h1>Welcome to Afterword, {user.username}!</h1>
      <p>Your personal library is coming next.</p>

      <button type="button" onClick={handleLogout}>
        Log Out
      </button>
    </main>
  );
}

export default Library;
