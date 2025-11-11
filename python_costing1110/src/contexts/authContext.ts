import { createContext } from "react";

// 用户信息接口
export interface UserInfo {
  id: string;
  username: string;
  email: string;
  role: string;
  createdAt: string;
}

// 认证上下文接口
export interface AuthContextType {
  isAuthenticated: boolean;
  user: UserInfo | null;
  setIsAuthenticated: (value: boolean) => void;
  setUser: (user: UserInfo | null) => void;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextType>({
  isAuthenticated: false,
  user: null,
  setIsAuthenticated: () => {},
  setUser: () => {},
  logout: () => {},
});