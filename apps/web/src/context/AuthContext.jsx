import { createContext, useState } from "react";
export const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const [user, setUser] = useState({ name: "Vedika Sapkal", avatar: "/vedika.jpg" });
  return <AuthContext.Provider value={{ user, setUser }}>{children}</AuthContext.Provider>;
}
