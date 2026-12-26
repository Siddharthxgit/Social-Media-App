import { useState } from "react";
import { api } from "../api";
import { useAuth } from "../context/AuthContext";

function timeAgo(value) {
  const date = new Date(value);
  const minutes = Math.floor((Date.now() - date) / 60000);
  const hours = Math.floor(minutes / 60);

  if (minutes < 1) return "Just now";
  if (minutes < 60)
    return `${minutes} ${minutes === 1 ? "minute" : "minutes"} ago`;
  if (hours < 24) return `${hours} ${hours === 1 ? "hour" : "hours"} ago`;

  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    // show the year only for posts from an earlier year
    ...(date.getFullYear() !== new Date().getFullYear() && { year: "numeric" }),
  });
}

export default function PostCard({ post, onChange, onDelete }) {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [draft, setDraft] = useState(null); // text being edited, or null

  async function save(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      onChange(await api(`/posts/${post._id}`, { text: draft }, "PATCH"));
      setDraft(null);
    } catch (err) {
      setError(err.message);
    }
    setBusy(false);
  }
  const liked = post.likes.some((l) => l.userId === user.id);

  // Sends a change and replaces only this post. `optimistic` shows it at once.
  async function update(path, body, optimistic) {
    setBusy(true);
    setError("");
    if (optimistic) onChange(optimistic);
    try {
      onChange(await api(`/posts/${post._id}/${path}`, body));
      return true;
    } catch (err) {
      if (optimistic) onChange(post); // roll back
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  const toggleLike = () =>
    update(
      "like",
      {},
      {
        ...post,
        likes: liked
          ? post.likes.filter((l) => l.userId !== user.id)
          : [...post.likes, { userId: user.id, username: user.username }],
      },
    );

  async function remove(path, question) {
    if (!window.confirm(question)) return;
    setBusy(true);
    setError("");
    try {
      const data = await api(`/posts/${post._id}${path}`, undefined, "DELETE");
      if (path) onChange(data);
      else onDelete(post._id);
    } catch (err) {
      setError(err.message);
    }
    setBusy(false);
  }

  async function comment(e) {
    e.preventDefault();
    if (text.trim() && (await update("comments", { text }))) setText("");
  }

  return (
    <article className="card">
      <div className="author">
        <span className="avatar">{post.author.username[0].toUpperCase()}</span>

        <div>
          <strong>{post.author.username}</strong>
          <small>{timeAgo(post.createdAt)}</small>
        </div>

        {post.author.userId === user.id && (
          <details
            className="menu"
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget))
                e.currentTarget.open = false;
            }}
          >
            <summary aria-label="Post options">⋮</summary>
            <div className="menu-list">
              <button
                onClick={(e) => {
                  e.currentTarget.closest("details").open = false;
                  setDraft(post.text);
                }}
              >
                Edit post
              </button>
              <button
                className="delete"
                disabled={busy}
                onClick={(e) => {
                  e.currentTarget.closest("details").open = false;
                  remove("", "Delete this post?");
                }}
              >
                Delete post
              </button>
            </div>
          </details>
        )}
      </div>
      {draft === null ? (
        post.text && <p>{post.text}</p>
      ) : (
        <form onSubmit={save}>
          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            maxLength="2000"
            rows="3"
            aria-label="Edit post text"
            autoFocus
          />
          <div className="row">
            <button
              type="button"
              onClick={() => {
                setDraft(null);
                setError("");
              }}
            >
              Cancel
            </button>
            <button className="primary" disabled={busy}>
              Save
            </button>
          </div>
        </form>
      )}
      {post.image && (
        <img
          src={post.image}
          alt={`Posted by ${post.author.username}`}
          loading="lazy"
        />
      )}
      {post.likes.length > 0 && (
        <small>Liked by {post.likes.map((l) => l.username).join(", ")}</small>
      )}
      <div className="row actions">
        <button
          className={liked ? "liked" : ""}
          aria-pressed={liked}
          disabled={busy}
          onClick={toggleLike}
        >
          ♥ {post.likes.length} Like
        </button>
        <button aria-expanded={open} onClick={() => setOpen(!open)}>
          💬 {post.comments.length} Comment
        </button>
      </div>
      {error && <p className="error">{error}</p>}
      {open && (
        <>
          {post.comments.map((c) => (
            <p key={c._id} className="comment">
              <strong>{c.username}</strong> {c.text}
              {c.userId === user.id && (
                <button
                  className="delete"
                  disabled={busy}
                  onClick={() =>
                    remove(`/comments/${c._id}`, "Delete this comment?")
                  }
                >
                  Delete
                </button>
              )}
            </p>
          ))}
          <form className="row" onSubmit={comment}>
            <input
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Write a comment"
              maxLength="500"
            />
            <button className="primary" disabled={busy || !text.trim()}>
              Send
            </button>
          </form>
        </>
      )}
    </article>
  );
}
