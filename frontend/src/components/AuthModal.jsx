import { Link } from 'react-router-dom';
import Logo from './Logo';

export default function AuthModal({ onClose }) {
  return (
    <dialog className="modal" ref={(d) => d && !d.open && d.showModal()} onClose={onClose}>
      <button className="close" aria-label="Close" onClick={onClose}>✕</button>
      <Logo />
      <h2>Join the conversation</h2>
      <p>Sign up or log in to like, comment and share your own posts.</p>
      <Link className="btn primary" to="/signup">Sign up</Link>
      <Link className="btn" to="/login">Log in</Link>
    </dialog>
  );
}
