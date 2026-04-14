import { createContext, useContext, useState } from "react";
import Eitri from "eitri-bifrost";
import AuthService from "@/services/AuthService";

const AUTH_TOKEN_KEY = "fintree:auth_token";
const AUTH_USER_KEY  = "fintree:auth_user";

const AuthContext = createContext({});

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null);

  const login = async (credentials) => {
    const data = await AuthService.login(credentials);
    await Eitri.storage.setItem(AUTH_TOKEN_KEY, data.token);
    await Eitri.storage.setItem(AUTH_USER_KEY, JSON.stringify(data.user));
    setUser(data.user);
    return data;
  };

  const register = async (payload) => {
    const data = await AuthService.register(payload);
    await Eitri.storage.setItem(AUTH_TOKEN_KEY, data.token);
    await Eitri.storage.setItem(AUTH_USER_KEY, JSON.stringify(data.user));
    setUser(data.user);
    return data;
  };

  // Usado pelo login social — recebe { token, user } já processados
  const setSession = async ({ token, user: sessionUser }) => {
    await Eitri.storage.setItem(AUTH_TOKEN_KEY, token);
    await Eitri.storage.setItem(AUTH_USER_KEY, JSON.stringify(sessionUser));
    setUser(sessionUser);
  };

  const logout = async () => {
    await Eitri.storage.removeItem(AUTH_TOKEN_KEY);
    await Eitri.storage.removeItem(AUTH_USER_KEY);
    setUser(null);
  };

  const restoreSession = async () => {
    const stored = await Eitri.storage.getItem(AUTH_USER_KEY);
    if (stored) setUser(JSON.parse(stored));
    return !!stored;
  };

  return (
    <AuthContext.Provider value={{ user, login, register, setSession, logout, restoreSession }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
