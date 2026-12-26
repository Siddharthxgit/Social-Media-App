import { useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import DeleteAccount from './DeleteAccount';

export default function Sidebar() {
  const { user, logout } = useAuth();
  const ref = useRef();
  const initial = user.username[0].toUpperCase();
  const close = () => ref.current.close();

  return (
    <>
      <button className="avatar" aria-label="Open profile menu" onClick={() => ref.current.showModal()}>{initial}</button>
      {/* Clicking the dark area or pressing Esc closes the sidebar */}
      <dialog ref={ref} className="sidebar" onClick={(e) => e.target === ref.current && close()}>
        <div className="panel">
          <button className="close" aria-label="Close menu" onClick={close}>✕</button>
          <span className="avatar big">{initial}</span>
          <strong>{user.username}</strong>
          <button className="wide" onClick={logout}>Log out</button>
          <DeleteAccount />
        </div>
      </dialog>
    </>
  );
}