import { useState } from 'react';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';

export default function DeleteAccount() {
  const { logout } = useAuth();
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit(e) {
    e.preventDefault();
    setBusy(true); setError('');
    try {
      await api('/auth/me', { password }, 'DELETE');
      logout();
    } catch (err) { setError(err.message); setBusy(false); }
  }

  if (!open) return <div className="danger"><button className="delete" onClick={() => setOpen(true)}>Delete my account</button></div>;
  return (
    <form className="card danger" onSubmit={submit}>
      <p>This permanently deletes your account, posts, likes and comments.</p>
      <input type="password" placeholder="Enter your password" value={password} onChange={(e) => setPassword(e.target.value)} required />
      {error && <p className="error">{error}</p>}
      <div className="row">
        <button type="button" onClick={() => setOpen(false)}>Cancel</button>
        <button className="delete" disabled={busy}>{busy ? 'Deleting…' : 'Delete account'}</button>
      </div>
    </form>
  );
}