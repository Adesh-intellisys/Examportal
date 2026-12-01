import React, { createContext, useContext } from "react";

const AuthContext = createContext({ user: null, loading: false });
export const AuthProvider = ({ children }) => (
  <AuthContext.Provider value={{ user: null, loading: false }}>
    {children}
  </AuthContext.Provider>
);
export const useAuthContext = () => useContext(AuthContext);
