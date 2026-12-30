import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import Logo from '../components/Logo';

export default function AuthPage({ signup }) {
  const { login } = useAuth();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [show, setShow] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true); setError('');
    try {
      login(await api(signup ? '/auth/signup' : '/auth/login', Object.fromEntries(new FormData(e.target))));
    } catch (err) { setError(err.message); setBusy(false); }
  }

  return (
    <div className="split">
      <section className="hero">
        <Logo />
        <h1>Share the moments that make <em>your day.</em></h1>
        <div className="art" aria-hidden="true"><i>🏔️</i><i>🎧</i><i>🌅</i></div>
      </section>
      <form className="auth" onSubmit={submit}>
        <h2>{signup ? 'Create your SocialTube account' : 'Log in to SocialTube'}</h2>
        {signup && <input name="username" placeholder="Username" maxLength="30" required />}
        <input name="email" type="email" placeholder="Email address" required />
        <div className="password">
          <input name="password" type={show ? 'text' : 'password'} placeholder="Password" minLength={signup ? 8 : undefined} required />
          <button type="button" aria-label={show ? 'Hide password' : 'Show password'} onClick={() => setShow(!show)}>{show ? '🙈' : '👁️'}</button>
        </div>
        {error && <p className="error">{error}</p>}
        <button className="primary" disabled={busy}>{busy ? 'Please wait…' : signup ? 'Sign up' : 'Log in'}</button>
        <Link className="btn outline" to={signup ? '/login' : '/signup'}>{signup ? 'I already have an account' : 'Create new account'}</Link>
        <Link to="/">← Back to the feed</Link>
      </form>
    </div>
  );
}
