<<<<<<< Updated upstream
import React, { createContext, useContext } from "react";

const AuthContext = createContext({ user: null, loading: false });
export const AuthProvider = ({ children }) => (
  <AuthContext.Provider value={{ user: null, loading: false }}>
    {children}
  </AuthContext.Provider>
);
export const useAuthContext = () => useContext(AuthContext);
=======
// src/context/AuthContext.jsx
import { createContext, useState } from "react";
export const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const [user, setUser] = useState({ name: "Vedika Sapkal", avatar: "/vedika.jpg" });
  return <AuthContext.Provider value={{ user, setUser }}>{children}</AuthContext.Provider>;
}
>>>>>>> Stashed changes
