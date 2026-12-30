import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import AuthPage from './pages/AuthPage';
import Feed from './pages/Feed';

export default function App() {
  const { user } = useAuth();
  return (
    <Routes>
      <Route path="/" element={<Feed />} />
      <Route path="/login" element={user ? <Navigate to="/" /> : <AuthPage key="login" />} />
      <Route path="/signup" element={user ? <Navigate to="/" /> : <AuthPage key="signup" signup />} />
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}
