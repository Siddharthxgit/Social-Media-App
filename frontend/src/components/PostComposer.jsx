import { useState } from 'react';
import { api } from '../api';

// Shrink to 1000px JPEG so uploads and the database stay small.
async function compress(file) {
  const img = await createImageBitmap(file);
  const scale = Math.min(1, 1000 / Math.max(img.width, img.height));
  const canvas = Object.assign(document.createElement('canvas'), { width: img.width * scale, height: img.height * scale });
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/jpeg', 0.75);
}

export default function PostComposer({ onCreated }) {
  const [text, setText] = useState('');
  const [image, setImage] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function pick(e) {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    try { setImage(await compress(file)); setError(''); }
    catch { setError('Could not read that image. Try a JPG or PNG.'); }
  }

  async function publish() {
    setBusy(true); setError('');
    try {
      onCreated(await api('/posts', { text, image }));
      setText(''); setImage('');
    } catch (err) { setError(err.message); }
    setBusy(false);
  }

  return (
    <section className="card">
      <textarea value={text} onChange={(e) => setText(e.target.value)} placeholder="What's on your mind?" maxLength="2000" rows="3" />
      {image && <><img src={image} alt="Selected upload" /><button onClick={() => setImage('')}>Remove image</button></>}
      {error && <p className="error">{error}</p>}
      <div className="row">
        <label className="file">Add photo<input type="file" accept="image/*" onChange={pick} /></label>
        <button className="primary" onClick={publish} disabled={busy || (!text.trim() && !image)}>{busy ? 'Posting…' : 'Post'}</button>
      </div>
    </section>
  );
}
