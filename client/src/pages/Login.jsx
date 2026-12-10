import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import { loginUser } from '../services/api';
import '../styles/auth.css';

function Login() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();

    setError('');
    setLoading(true);

    try {
      const data = await loginUser(formData);

      sessionStorage.setItem('access_token', data.access_token);

      navigate('/library', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className='auth-page'>
      <section className='auth-card'>
        <h1 className='auth-logo'>Afterword.</h1>

        <h2>Welcome Back</h2>
        <p>Your reading sanctuary awaits.</p>

        <form onSubmit={handleSubmit}>
          <label htmlFor='email'>Email Address:</label>
          <input
            id='email'
            name='email'
            type='email'
            value={formData.email}
            onChange={handleChange}
            autoComplete='email'
            required
          />

          <label htmlFor='password'>Password:</label>
          <input
            id='password'
            name='password'
            type='password'
            value={formData.password}
            onChange={handleChange}
            autoComplete='current-password'
            required
          />

          {error && (
            <p className='auth-error' role='alert'>
              {error}
            </p>
          )}

          <button type='submit' disabled={loading}>
            {loading ? 'Logging in...' : 'Log In'}
          </button>
        </form>

        <p className='auth-footer'>
          New to Afterword.? <Link to='/register'>Create new account</Link>
        </p>
      </section>
    </main>
  );
}

export default Login;
