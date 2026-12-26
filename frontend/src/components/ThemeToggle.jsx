import { useState } from 'react';

export default function ThemeToggle() {
  const [dark, setDark] = useState(document.documentElement.dataset.theme === 'dark');

  function toggle() {
    const theme = dark ? 'light' : 'dark';
    document.documentElement.dataset.theme = theme;
    localStorage.setItem('theme', theme);
    setDark(!dark);
  }

  return (
    <button className="theme" onClick={toggle} aria-label={dark ? 'Switch to day mode' : 'Switch to night mode'}>
      {dark ? '☀️' : '🌙'}
    </button>
  );
}