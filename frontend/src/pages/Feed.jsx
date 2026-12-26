import { useEffect, useRef, useState } from "react";
import { api } from "../api";
import PostComposer from "../components/PostComposer";
import PostCard from "../components/PostCard";
import Sidebar from "../components/Sidebar";
import ThemeToggle from "../components/ThemeToggle";

export default function Feed() {
  const [posts, setPosts] = useState([]);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const latest = useRef(0);

  async function load(before) {
    const request = ++latest.current;
    setLoading(true);
    setError("");
    const params = new URLSearchParams({
      user: search,
      ...(before && { before }),
    });
    try {
      const data = await api(`/posts?${params}`);
      if (request !== latest.current) return; // a newer search has started
      setPosts((old) => (before ? [...old, ...data.posts] : data.posts));
      setHasMore(data.hasMore);
    } catch (err) {
      if (request !== latest.current) return;
      setError(err.message);
    }
    setLoading(false);
  }
  useEffect(() => {
    setPosts([]);
    setHasMore(false);
    load();
  }, [search]);

  function submit(e) {
    e.preventDefault();
    setSearch(e.target.elements.user.value.trim());
  }

  const replace = (post) =>
    setPosts((old) => old.map((p) => (p._id === post._id ? post : p)));
  const remove = (id) => setPosts((old) => old.filter((p) => p._id !== id));

  return (
    <>
      <header>
        <strong>Social Media App</strong>
        <div className="header-right">
          <form className="search-box" onSubmit={submit}>
            <input
              className="search"
              name="user"
              type="search"
              placeholder="Search username"
              aria-label="Search username"
              onChange={(e) => {
                if (!e.target.value) setSearch("");
              }}
            />
            <button type="submit" aria-label="Search">
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="M20 20l-4-4" />
              </svg>
            </button>
          </form>
          <ThemeToggle />
          <Sidebar />
        </div>
      </header>
      <main>
        {!search && (
          <PostComposer
            onCreated={(post) => setPosts((old) => [post, ...old])}
          />
        )}
        {search && <p>Posts by users matching “{search}”</p>}
        {posts.map((post) => (
          <PostCard
            key={post._id}
            post={post}
            onChange={replace}
            onDelete={remove}
          />
        ))}
        {error && (
          <p className="error">
            {error} <button onClick={() => load()}>Retry</button>
          </p>
        )}
        {loading && <p>Loading posts…</p>}
        {!loading && !error && !posts.length && (
          <p>
            {search ? "No posts found." : "No posts yet. Write the first one."}
          </p>
        )}
        {!loading && hasMore && (
          <button onClick={() => load(posts.at(-1)?._id)}>Load more</button>
        )}
      </main>
    </>
  );
}
