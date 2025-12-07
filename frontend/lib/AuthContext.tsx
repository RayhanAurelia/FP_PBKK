// ============================================================================
// AUTH CONTEXT - Global Authentication State Management
// ============================================================================
// React Context untuk manage authentication state di seluruh aplikasi
//
// Features:
// ✅ Centralized user state
// ✅ Login/Register/Logout functions
// ✅ Persistent authentication (localStorage)
// ✅ Auto-check auth on app load
// ✅ User data refresh
// ✅ Protected route support
//
// Usage di Components:
// ```typescript
// import { useAuth } from '@/lib/AuthContext';
//
// function MyComponent() {
//   const { user, login, logout } = useAuth();
//
//   if (!user) return <Login />;
//   return <div>Welcome {user.username}</div>;
// }
// ```
//
// State Management:
// - user: Current authenticated user object (null jika not logged in)
// - loading: Loading state saat check authentication
//
// Functions:
// - login(identifier, password): Login dengan email/username
// - register(data): Register user baru
// - logout(): Clear session & redirect
// - refreshUser(): Refresh user data dari server
// - checkAuth(): Auto-check token on mount
//
// Storage:
// - accessToken: JWT access token (localStorage)
// - refreshToken: Refresh token (localStorage)
// - user: User object (localStorage)
//
// Authentication Flow:
// 1. App loads → checkAuth()
// 2. If token exists → verify & set user
// 3. If no token → user stays null
// 4. Login → save tokens → set user
// 5. Logout → clear tokens → set user null
//
// Protected Routes:
// Components can check `if (!user)` untuk redirect ke login
// atau show login prompt
// ============================================================================

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import api from "./api";

interface User {
  id: string;
  username: string;
  email: string;
  role?: string;
  avatar?: string;
  gender?: string;
  country?: string;
  language?: string;
  timezone?: string;
  createdAt: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (identifier: string, password: string) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

interface RegisterData {
  username: string;
  email: string;
  password: string;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const token = localStorage.getItem("accessToken");
      if (token) {
        const response = await api.get("/auth/profile");
        setUser(response.data);
      }
    } catch (error) {
      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");
    } finally {
      setLoading(false);
    }
  };

  const login = async (identifier: string, password: string) => {
    console.log("🔐 Attempting login with:", { identifier });
    try {
      const response = await api.post("/auth/login", { identifier, password });
      console.log("✅ Login response received:", response.data);

      const { accessToken, refreshToken, user } = response.data;

      localStorage.setItem("accessToken", accessToken);
      localStorage.setItem("refreshToken", refreshToken);
      setUser(user);

      console.log("✅ Login successful, user set:", user);
    } catch (error: any) {
      console.error("❌ Login failed:", error.response?.data || error.message);
      throw error;
    }
  };

  const register = async (data: RegisterData) => {
    const response = await api.post("/auth/register", data);
    const { accessToken, refreshToken, user } = response.data;

    localStorage.setItem("accessToken", accessToken);
    localStorage.setItem("refreshToken", refreshToken);
    setUser(user);
  };

  const logout = async () => {
    try {
      await api.post("/auth/logout");
    } catch (error) {
      // Ignore error
    } finally {
      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");
      setUser(null);
    }
  };

  const refreshUser = async () => {
    try {
      const response = await api.get("/auth/profile");
      setUser(response.data);
    } catch (error) {
      console.error("Failed to refresh user:", error);
    }
  };

  return (
    <AuthContext.Provider
      value={{ user, loading, login, register, logout, refreshUser }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
