
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

function Header() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login', { replace: true });
  }

  return (
    <header className="app-header">
      <Link to="/library" className="app-brand">
        Afterword.
      </Link>

      <nav className="app-navigation" aria-label="Main navigation">
        <NavLink
          to="/library"
          end
          className={({ isActive }) =>
            isActive ? 'app-nav-link active' : 'app-nav-link'
          }
        >
          My Library
        </NavLink>

        <NavLink
          to="/reading"
          className={({ isActive }) =>
            isActive ? 'app-nav-link active' : 'app-nav-link'
          }
        >
          Reading &amp; TBR
        </NavLink>

        <NavLink
          to="/books/new"
          className={({ isActive }) =>
            isActive ? 'app-nav-link active' : 'app-nav-link'
          }
        >
          Add Book
        </NavLink>
      </nav>

      <div className="app-header-actions">
        <button
          type="button"
          className="app-logout"
          onClick={handleLogout}
        >
          Log Out
        </button>
      </div>
    </header>
  );
}

export default Header;
