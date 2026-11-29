import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from "react";
import api from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem("stayhaus_user");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(
    () => localStorage.getItem("stayhaus_token") || "",
  );
  const [favoriteIds, setFavoriteIds] = useState([]);
  const [loading, setLoading] = useState(
    Boolean(localStorage.getItem("stayhaus_token")),
  );

  const clearSessionState = useCallback(() => {
    localStorage.removeItem("stayhaus_token");
    localStorage.removeItem("stayhaus_user");
    setToken("");
    setUser(null);
    setFavoriteIds([]);
  }, []);

  useEffect(() => {
    const handleUnauthorized = () => {
      clearSessionState();
    };
    window.addEventListener("stayhaus:unauthorized", handleUnauthorized);
    return () => {
      window.removeEventListener("stayhaus:unauthorized", handleUnauthorized);
    };
  }, [clearSessionState]);

  const syncFavorites = useCallback(async () => {
    if (!localStorage.getItem("stayhaus_token")) {
      setFavoriteIds([]);
      return;
    }
    try {
      const { data } = await api.get("/favorites");
      setFavoriteIds(data.favorite_ids || []);
    } catch {
      setFavoriteIds([]);
    }
  }, []);

  useEffect(() => {
    const initAuth = async () => {
      const savedToken = localStorage.getItem("stayhaus_token");
      if (!savedToken) {
        setLoading(false);
        return;
      }
      try {
        const { data } = await api.get("/auth/me");
        setUser(data.user);
        localStorage.setItem("stayhaus_user", JSON.stringify(data.user));
        await syncFavorites();
      } catch {
        clearSessionState();
      } finally {
        setLoading(false);
      }
    };

    initAuth();
  }, [syncFavorites, clearSessionState]);

  const setSession = async (authData) => {
    setToken(authData.token);
    setUser(authData.user);
    localStorage.setItem("stayhaus_token", authData.token);
    localStorage.setItem("stayhaus_user", JSON.stringify(authData.user));
    await syncFavorites();
  };

  const register = async (payload) => {
    const { data } = await api.post("/auth/register", payload);
    await setSession(data);
    return data;
  };

  const login = async (payload) => {
    const { data } = await api.post("/auth/login", payload);
    await setSession(data);
    return data;
  };

  const logout = async () => {
    try {
      await api.post("/auth/logout");
    } catch {
      // Ignore network/token expiry on logout
    } finally {
      clearSessionState();
    }
  };

  const toggleFavorite = async (houseId) => {
    if (!token) {
      return { requiresAuth: true };
    }
    const { data } = await api.post(`/favorites/${houseId}/toggle`);
    setFavoriteIds(data.favorite_ids || []);
    return { requiresAuth: false, isFavorite: data.is_favorite };
  };

  const isAdmin = user?.role === "admin";

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: Boolean(token && user),
        isAdmin,
        favoriteIds,
        register,
        login,
        logout,
        toggleFavorite,
        syncFavorites,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return ctx;
}
