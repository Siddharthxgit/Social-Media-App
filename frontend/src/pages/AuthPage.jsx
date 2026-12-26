import { useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";
import { useAuth } from "../context/AuthContext";

export default function AuthPage({ signup }) {
  const { login } = useAuth();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [show, setShow] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      login(
        await api(
          signup ? "/auth/signup" : "/auth/login",
          Object.fromEntries(new FormData(e.target)),
        ),
      );
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <form className="card auth" onSubmit={submit}>
      <h1>{signup ? "Create your account" : "Log in"}</h1>
      {signup && (
        <input name="username" placeholder="Username" maxLength="30" required />
      )}
      <input name="email" type="email" placeholder="Email" required />
      <div className="password">
        <input
          name="password"
          type={show ? "text" : "password"}
          placeholder="Password"
          minLength={signup ? 8 : undefined}
          required
        />
        <button
          type="button"
          aria-label={show ? "Hide password" : "Show password"}
          onClick={() => setShow(!show)}
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
            <circle cx="12" cy="12" r="3" />
            {show && <path d="M4 4l16 16" />}
          </svg>
        </button>
      </div>
      {error && <p className="error">{error}</p>}
      <button className="primary" disabled={busy}>
        {busy ? "Please wait…" : signup ? "Sign up" : "Log in"}
      </button>
      <Link to={signup ? "/login" : "/signup"}>
        {signup ? "I already have an account" : "Create an account"}
      </Link>
    </form>
  );
}
