import { NavLink } from 'react-router-dom';
import readingRoom from '../assets/Hero-Reading-Room.jpg';

function AuthLayout({ children }) {
  return (
    <main className='auth-page'>
      <div className='auth-image-panel'>
        <img
          src={readingRoom}
          alt='A cozy reading corner filled with books'
        />
      </div>

      <div className='auth-content-panel'>
        <div className='auth-content'>
          <header className='auth-brand'>
            <h1>Afterword.</h1>
            <p>YOUR READING JOURNAL</p>
          </header>

          <nav className='auth-tabs' aria-label='Account navigation'>
            <NavLink
              to='/login'
              className={({ isActive }) =>
                isActive ? 'auth-tab active' : 'auth-tab'
              }
            >
              Log In
            </NavLink>

            <NavLink
              to='/register'
              className={({ isActive }) =>
                isActive ? 'auth-tab active' : 'auth-tab'
              }
            >
              Create Account
            </NavLink>
          </nav>

          {children}
        </div>
      </div>
    </main>
  );
}

export default AuthLayout;
