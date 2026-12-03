import { createContext, useContext, useEffect, useState } from 'react'; import api from '../api.js';
const AuthContext = createContext();
export const AuthProvider = ({ children }) => { const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('scm_user') || 'null')); const [loading, setLoading] = useState(true);
  useEffect(() => { const token = localStorage.getItem('scm_token'); if (!token) return setLoading(false); api.get('/auth/me').then(({ data }) => { setUser(data.user); localStorage.setItem('scm_user', JSON.stringify(data.user)); }).catch(() => { localStorage.removeItem('scm_token'); localStorage.removeItem('scm_user'); setUser(null); }).finally(() => setLoading(false)); }, []);
  const login = data => { localStorage.setItem('scm_token', data.token); localStorage.setItem('scm_user', JSON.stringify(data.user)); setUser(data.user); };
  const logout = () => { localStorage.removeItem('scm_token'); localStorage.removeItem('scm_user'); setUser(null); };
  return <AuthContext.Provider value={{ user, loading, login, logout }}>{children}</AuthContext.Provider>;
}; export const useAuth = () => useContext(AuthContext);
