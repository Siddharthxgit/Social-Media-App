import { createContext, useContext, useState } from 'react';

const AuthContext = createContext();
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => JSON.parse(localStorage.getItem('session')));
  const login = (data) => { localStorage.setItem('session', JSON.stringify(data)); setSession(data); };
  const logout = () => { localStorage.removeItem('session'); setSession(null); };
  return <AuthContext.Provider value={{ user: session?.user, login, logout }}>{children}</AuthContext.Provider>;
}
