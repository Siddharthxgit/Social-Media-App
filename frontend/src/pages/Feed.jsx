import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import AuthModal from '../components/AuthModal';
import Logo from '../components/Logo';
import PostComposer from '../components/PostComposer';
import PostCard from '../components/PostCard';
import Sidebar from '../components/Sidebar';
import ThemeToggle from '../components/ThemeToggle';

export default function Feed() {
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [prompt, setPrompt] = useState(false);
  const latest = useRef(0);
  const query = user ? search : '';

  async function load(before) {
    const request = ++latest.current;
    setLoading(true); setError('');
    const params = new URLSearchParams({ user: query, ...(before && { before }) });
    try {
      const data = await api(`/posts?${params}`);
      if (request !== latest.current) return;
      setPosts((old) => (before ? [...old, ...data.posts] : data.posts));
      setHasMore(data.hasMore);
    } catch (err) {
      if (request !== latest.current) return;
      setError(err.message);
    }
    setLoading(false);
  }
  useEffect(() => { setPosts([]); setHasMore(false); load(); }, [query]);

  const replace = (post) => setPosts((old) => old.map((p) => (p._id === post._id ? post : p)));
  const remove = (id) => setPosts((old) => old.filter((p) => p._id !== id));

  return (
    <>
      <header>
        <Logo />
        <div className="header-right">
          {user && (
            <form onSubmit={(e) => { e.preventDefault(); setSearch(e.target.elements.user.value.trim()); }}>
              <input className="search" name="user" type="search" defaultValue={search} placeholder="🔍 Search username" aria-label="Search username"
                onChange={(e) => { if (!e.target.value) setSearch(''); }} />
            </form>
          )}
          <ThemeToggle />
          {user ? <Sidebar /> : <><Link className="btn primary" to="/login">Log in</Link><Link className="btn signup" to="/signup">Sign up</Link></>}
        </div>
      </header>
      <main>
        {!user && <button className="card teaser" onClick={() => setPrompt(true)}>✨ What’s on your mind?</button>}
        {user && !query && <PostComposer onCreated={(post) => setPosts((old) => [post, ...old])} />}
        {query && <p>Posts by users matching “{query}”</p>}
        {posts.map((post) => <PostCard key={post._id} post={post} onChange={replace} onDelete={remove} onAuth={() => setPrompt(true)} />)}
        {error && <p className="error">{error} <button onClick={() => load()}>Retry</button></p>}
        {loading && <p>Loading posts…</p>}
        {!loading && !error && !posts.length && <p>No posts found.</p>}
        {!loading && hasMore && <button onClick={() => load(posts.at(-1)?._id)}>Load more</button>}
      </main>
      {prompt && !user && <AuthModal onClose={() => setPrompt(false)} />}
    </>
  );
}
