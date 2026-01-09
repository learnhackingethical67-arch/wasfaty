import { createContext, useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiPost, setToken } from '@/lib/api';
import { UserRole } from '@/lib/supabase';

interface User { id: number; email: string; role: UserRole | null }
interface AuthContextType {
  user: User | null;
  session: null;
  userRole: UserRole | null;
  loading: boolean;
  signUp: (email: string, password: string, fullName: string, phone: string, role: UserRole) => Promise<{ error: any }>;
  signIn: (email: string, password: string) => Promise<{ error: any }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session] = useState<null>(null);
  const [userRole, setUserRole] = useState<UserRole | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const stored = localStorage.getItem('auth_user');
    if (stored) {
      const u = JSON.parse(stored);
      setUser(u);
      setUserRole(u.role || null);
    }
    setLoading(false);
  }, []);

  const fetchUserRole = async (_userId: string | number) => {
    setLoading(false);
  };

  const signUp = async (email: string, password: string, fullName: string, phone: string, role: UserRole) => {
    try {
      const res = await apiPost('/auth/signup', { email, password, full_name: fullName, phone, role });
      if (res.error) return { error: { message: res.error } };
      return { error: null };
    } catch (error) {
      return { error };
    }
  };

  const signIn = async (email: string, password: string) => {
    const res = await apiPost('/auth/login', { email, password });
    if (res.error) return { error: { message: res.error } };
    if (res.token) {
      setToken(res.token);
      const u: User = { id: res.user.id, email: res.user.email, role: res.user.role || null };
      localStorage.setItem('auth_user', JSON.stringify(u));
      setUser(u);
      setUserRole(u.role || null);
    }
    return { error: null };
  };

  const signOut = async () => {
    setToken('');
    localStorage.removeItem('auth_user');
    setUser(null);
    setUserRole(null);
    navigate('/auth');
  };

  return (
    <AuthContext.Provider value={{ user, session, userRole, loading, signUp, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
