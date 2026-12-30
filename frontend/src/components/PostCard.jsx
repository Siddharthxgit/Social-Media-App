import { useState } from 'react';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';

function timeAgo(value) {
  const date = new Date(value);
  const minutes = Math.floor((Date.now() - date) / 60000);
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes} min ago`;
  if (minutes < 1440) return `${Math.floor(minutes / 60)} h ago`;
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', ...(date.getFullYear() !== new Date().getFullYear() && { year: 'numeric' }) });
}

export default function PostCard({ post, onChange, onDelete, onAuth }) {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const [draft, setDraft] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const liked = post.likes.some((l) => l.userId === user?.id);
  const url = `/posts/${post._id}`;

  async function send(path, body, method) {
    setBusy(true); setError('');
    try {
      const data = await api(url + path, body, method);
      if (method === 'DELETE' && !path) onDelete(post._id);
      else onChange(data);
      return true;
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }

  const closeMenu = (e) => { e.currentTarget.closest('details').open = false; };
  // Guests can only scroll: any click on a post asks them to sign in.
  const guard = user ? undefined : (e) => { e.preventDefault(); e.stopPropagation(); onAuth(); };

  return (
    <article className="card" onClickCapture={guard}>
      <div className="author">
        <span className="avatar">{post.author.username[0].toUpperCase()}</span>
        <div><strong>{post.author.username}</strong><small>{timeAgo(post.createdAt)}</small></div>
        {post.author.userId === user?.id && (
          <details className="menu" onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) e.currentTarget.open = false; }}>
            <summary aria-label="Post options">⋮</summary>
            <div className="menu-list">
              <button onClick={(e) => { closeMenu(e); setDraft(post.text); }}>Edit post</button>
              <button className="delete" onClick={(e) => { closeMenu(e); if (window.confirm('Delete this post?')) send('', undefined, 'DELETE'); }}>Delete post</button>
            </div>
          </details>
        )}
      </div>
      {draft === null ? post.text && <p>{post.text}</p> : (
        <form onSubmit={async (e) => { e.preventDefault(); if (await send('', { text: draft }, 'PATCH')) setDraft(null); }}>
          <textarea value={draft} onChange={(e) => setDraft(e.target.value)} maxLength="2000" rows="3" aria-label="Edit post text" autoFocus />
          <div className="row"><button type="button" onClick={() => setDraft(null)}>Cancel</button><button className="primary" disabled={busy}>Save</button></div>
        </form>
      )}
      {post.image && <img src={post.image} alt={`Posted by ${post.author.username}`} loading="lazy" />}
      {post.likes.length > 0 && <small>Liked by {post.likes.map((l) => l.username).join(', ')}</small>}
      <div className="row actions">
        <button className={liked ? 'liked' : ''} aria-pressed={liked} disabled={busy} onClick={() => send('/like', {})}>♥ {post.likes.length} Like</button>
        <button aria-expanded={open} onClick={() => setOpen(!open)}>💬 {post.comments.length} Comment</button>
      </div>
      {error && <p className="error">{error}</p>}
      {open && user && (
        <>
          {post.comments.map((c) => (
            <p key={c._id} className="comment"><strong>{c.username}</strong> {c.text}
              {c.userId === user.id && <button className="delete" onClick={() => window.confirm('Delete this comment?') && send(`/comments/${c._id}`, undefined, 'DELETE')}>Delete</button>}
            </p>
          ))}
          <form className="row" onSubmit={async (e) => { e.preventDefault(); if (text.trim() && (await send('/comments', { text }))) setText(''); }}>
            <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Write a comment" maxLength="500" />
            <button className="primary" disabled={busy || !text.trim()}>Send</button>
          </form>
        </>
      )}
    </article>
  );
}
