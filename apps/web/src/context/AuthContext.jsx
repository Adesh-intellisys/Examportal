import { createContext, useEffect, useState } from "react";
import {
  getCurrentStudent,
  loginStudent,
  registerStudent,
} from "../services/authService";

const AuthContext = createContext(null);
const TOKEN_KEY = "examportal.session-token";

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => sessionStorage.getItem(TOKEN_KEY));
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(Boolean(token));
  const [authError, setAuthError] = useState("");

  useEffect(() => {
    if (!token) {
      setIsLoading(false);
      setUser(null);
      return undefined;
    }

    let active = true;
    setIsLoading(true);
    getCurrentStudent(token)
      .then(({ user: currentUser }) => {
        if (active) {
          setUser(currentUser);
          setAuthError("");
        }
      })
      .catch((error) => {
        if (!active) return;
        if (error.status === 401) {
          sessionStorage.removeItem(TOKEN_KEY);
          setToken(null);
          setUser(null);
        }
        setAuthError(error.message);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [token]);

  const startSession = ({ token: sessionToken, user: student }) => {
    sessionStorage.setItem(TOKEN_KEY, sessionToken);
    setAuthError("");
    setUser(student);
    setToken(sessionToken);
  };

  const login = async (credentials) => {
    const session = await loginStudent(credentials);
    startSession(session);
    return session.user;
  };

  const register = async (details) => {
    const session = await registerStudent(details);
    startSession(session);
    return session.user;
  };

  const logout = () => {
    sessionStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setUser(null);
    setAuthError("");
  };

  return (
    <AuthContext.Provider
      value={{ token, user, isLoading, authError, login, register, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export default AuthContext;