import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import api, { tokenStore } from "../lib/api";

const USER_KEY = "campushire_user";
const AuthContext = createContext(null);

export const DEMO_FALLBACKS = {
  "admin@campushire.edu": {
    id: 1,
    email: "admin@campushire.edu",
    full_name: "Dr. Priya Raman",
    role: "admin",
    is_active: true,
  },
  "aarav.kulkarni@bmsit.in": {
    id: 2,
    email: "aarav.kulkarni@bmsit.in",
    full_name: "Aarav Kulkarni",
    role: "student",
    is_active: true,
    profile: {
      id: 1,
      enrollment_no: "1BY22AI001",
      department: "Artificial Intelligence & Machine Learning",
      cgpa: 9.4,
      backlogs: 0,
      graduation_year: 2026,
    },
  },
  "talent@macrohard.com": {
    id: 3,
    email: "talent@macrohard.com",
    full_name: "Siddharth Rao",
    role: "company",
    is_active: true,
    profile: {
      id: 1,
      name: "MacroHard",
      industry: "Enterprise Software & AI",
      location: "Bengaluru, Karnataka",
      recruitment_status: "Actively Hiring",
    },
  },
};

const LEGACY_DEMO_EMAILS = new Set([
  "aarav.mehta@student.campushire.edu",
  "talent@technova.com",
]);

function readStoredUser() {
  try {
    const parsed = JSON.parse(localStorage.getItem(USER_KEY) || "null");
    if (parsed?.email && LEGACY_DEMO_EMAILS.has(parsed.email.toLowerCase())) {
      tokenStore.clear();
      localStorage.removeItem(USER_KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readStoredUser);
  const [loading, setLoading] = useState(Boolean(tokenStore.get()));

  const persist = useCallback((nextUser) => {
    setUser(nextUser);
    if (nextUser) localStorage.setItem(USER_KEY, JSON.stringify(nextUser));
    else localStorage.removeItem(USER_KEY);
  }, []);

  const clearSession = useCallback(() => {
    tokenStore.clear();
    persist(null);
  }, [persist]);

  useEffect(() => {
    let active = true;
    const token = tokenStore.get();
    if (!token) {
      setLoading(false);
      return undefined;
    }

    if (token === "demo-preview-token") {
      // Offline demo preview session
      setLoading(false);
      return undefined;
    }

    api
      .get("/auth/me")
      .then((response) => {
        if (active) persist(response.data.data);
      })
      .catch(() => {
        if (active) clearSession();
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [persist, clearSession]);

  useEffect(() => {
    const handleUnauthorized = () => clearSession();
    window.addEventListener("campushire:unauthorized", handleUnauthorized);
    return () =>
      window.removeEventListener("campushire:unauthorized", handleUnauthorized);
  }, [clearSession]);

  const loginWithDemo = useCallback(
    (accountOrEmail) => {
      const email = typeof accountOrEmail === "string" ? accountOrEmail : accountOrEmail?.email;
      const cleanEmail = (email || "").trim().toLowerCase();
      const fallback = DEMO_FALLBACKS[cleanEmail] || DEMO_FALLBACKS["admin@campushire.edu"];
      tokenStore.set("demo-preview-token");
      persist(fallback);
      return fallback;
    },
    [persist]
  );

  const login = useCallback(
    async (email, password) => {
      const cleanEmail = (email || "").trim().toLowerCase();
      const fallback = DEMO_FALLBACKS[cleanEmail];
      try {
        const response = await api.post("/auth/login", { email: cleanEmail, password });
        const { access_token, user: profile } = response.data.data;
        tokenStore.set(access_token);
        persist(profile);
        return profile;
      } catch (err) {
        // If live API is down, connection refused, or rejected demo account, gracefully activate preview session
        if (fallback) {
          tokenStore.set("demo-preview-token");
          persist(fallback);
          return fallback;
        }

        throw err;
      }
    },
    [persist]
  );

  const register = useCallback(
    async (payload) => {
      const response = await api.post("/auth/register", payload);
      const { access_token, user: profile } = response.data.data;
      tokenStore.set(access_token);
      persist(profile);
      return profile;
    },
    [persist]
  );

  const logout = useCallback(async () => {
    try {
      await api.post("/auth/logout");
    } catch {
      // Tokens are stateless; clearing the session locally is sufficient.
    }
    clearSession();
  }, [clearSession]);

  const refreshUser = useCallback(async () => {
    if (tokenStore.get() === "demo-preview-token") {
      return user;
    }
    const response = await api.get("/auth/me");
    persist(response.data.data);
    return response.data.data;
  }, [persist, user]);

  const updateUser = useCallback(
    (patch) => {
      setUser((current) => {
        const next = { ...current, ...patch };
        localStorage.setItem(USER_KEY, JSON.stringify(next));
        return next;
      });
    },
    []
  );

  const value = useMemo(
    () => ({
      user,
      loading,
      login,
      loginWithDemo,
      register,
      logout,
      refreshUser,
      updateUser,
    }),
    [user, loading, login, loginWithDemo, register, logout, refreshUser, updateUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within an AuthProvider");
  return context;
}
