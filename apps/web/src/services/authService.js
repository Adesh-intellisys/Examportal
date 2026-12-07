import { apiRequest } from "./apiClient";

export const registerStudent = (details) =>
  apiRequest("/auth/register", { method: "POST", body: details });

export const loginStudent = (credentials) =>
  apiRequest("/auth/login", { method: "POST", body: credentials });

export const getCurrentStudent = (token) =>
  apiRequest("/auth/me", { token });