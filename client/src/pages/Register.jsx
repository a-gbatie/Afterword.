import { useState } from "react";
import { Link } from "react-router-dom";

import { registerUser } from "../services/api";
import AuthLayout from "../components/AuthLayout";

import "../styles/auth.css";

function Register() {
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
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

    setError("");
    setSuccess("");
    setLoading(true);

    try {
      await registerUser(formData);

      setSuccess("Account created! You can log in now.");

      setFormData({
        username: "",
        email: "",
        password: "",
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout>
      <section className="auth-form-section">
        <h2>Register</h2>
        <p className="auth-description">
          Your personal reading sanctuary begins here.
        </p>

        <form onSubmit={handleSubmit} className="auth-form">
          <label htmlFor="username">Username:</label>
          <input
            id="username"
            name="username"
            type="text"
            value={formData.username}
            onChange={handleChange}
            minLength={3}
            maxLength={50}
            autoComplete="username"
            required
          />

          <label htmlFor="email">Email Address:</label>
          <input
            id="email"
            name="email"
            type="email"
            value={formData.email}
            onChange={handleChange}
            autoComplete="email"
            required
          />

          <label htmlFor="password">Password:</label>
          <input
            id="password"
            name="password"
            type="password"
            value={formData.password}
            onChange={handleChange}
            minLength={8}
            autoComplete="new-password"
            required
          />

          {error && (
            <p className="auth-error" role="alert">
              {error}
            </p>
          )}

          {success && (
            <p className="auth-success" role="status">
              {success}
            </p>
          )}

          <button type="submit" className="auth-submit" disabled={loading}>
            {loading ? "Creating new account..." : "Create Account"}
          </button>
        </form>

        <p className="auth-footer">
          Already have an account?{' '} <Link to="/login">Log in</Link>
        </p>
      </section>
    </AuthLayout>
  );
}

export default Register;
