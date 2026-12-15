
import React, { createContext, useContext } from "react";

export const AuthContext = createContext({
  user: null,
  loading: false,
});

export const AuthProvider = ({ children }) => {
  const authValue = {
    user: null,
    loading: false,
  };

  return (
    <AuthContext.Provider value={authValue}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuthContext = () => {
  return useContext(AuthContext);
};

export default AuthContext;
