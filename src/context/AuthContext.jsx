import { createContext, useState, useEffect, useCallback, useContext } from "react";

export const AuthContext = createContext();

/** Decode JWT payload (no verification — only for UI role checks) */
function decodeToken(token) {
  try {
    const payload = token.split(".")[1];
    return JSON.parse(atob(payload));
  } catch {
    return null;
  }
}

function getRoleFromToken(token) {
  if (!token) return null;
  const decoded = decodeToken(token);
  // Common JWT role claims: "role", "roles", "authorities", "ROLE"
  const role =
    decoded?.role ||
    decoded?.roles?.[0] ||
    decoded?.authorities?.[0] ||
    decoded?.ROLE ||
    null;
  // Normalise to uppercase string
  if (typeof role === "string") return role.toUpperCase().replace("ROLE_", "");
  return null;
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem("token"));
  const [role, setRole]   = useState(() => getRoleFromToken(localStorage.getItem("token")));

  const refresh = useCallback(() => {
    const t = localStorage.getItem("token");
    setToken(t);
    setRole(getRoleFromToken(t));
  }, []);

  // Listen for token updates from other tabs or manual changes
  useEffect(() => {
    window.addEventListener("storage", refresh);
    return () => window.removeEventListener("storage", refresh);
  }, [refresh]);

  const login = useCallback((newToken) => {
    localStorage.setItem("token", newToken);
    setToken(newToken);
    setRole(getRoleFromToken(newToken));
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem("token");
    setToken(null);
    setRole(null);
  }, []);

  const isAdmin = role === "ADMIN";

  return (
    <AuthContext.Provider value={{ token, role, isAdmin, login, logout, refresh }}>
      {children}
    </AuthContext.Provider>
  );
}

/** Convenience hook */
export function useAuth() {
  return useContext(AuthContext);
}
