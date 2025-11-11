import { Routes, Route, Navigate } from "react-router-dom";
import Home from "@/pages/Home";
import Login from "@/pages/Login";
import Register from "@/pages/Register";
import PriceInfo from "@/pages/PriceInfo";
import DataManagement from "@/pages/DataManagement";
import DataAnalysis from "@/pages/DataAnalysis";
import Profile from "@/pages/Profile";
import NotFound from "@/pages/NotFound";
import { useState, useEffect } from "react";
import { AuthContext, UserInfo } from '@/contexts/authContext';
import { useTheme } from '@/hooks/useTheme';
import Layout from "@/components/Layout";

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState<UserInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const { theme, toggleTheme } = useTheme();

  // 检查登录状态
  useEffect(() => {
    const token = localStorage.getItem('authToken');
    if (token) {
      setIsAuthenticated(true);
      // 设置模拟用户信息
      setUser({
        id: "1",
        username: "admin",
        email: "admin@example.com",
        role: "admin",
        createdAt: "2023-01-01T00:00:00Z"
      });
    }
    setLoading(false);
  }, []);

  const logout = () => {
    setIsAuthenticated(false);
    setUser(null);
    localStorage.removeItem('authToken');
  };

  // 受保护的路由组件
  const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
    if (loading) return <div className="flex items-center justify-center h-screen">加载中...</div>;
    return isAuthenticated ? children : <Navigate to="/login" replace />;
  };

  return (
    <AuthContext.Provider
      value={{ isAuthenticated, user, setIsAuthenticated, setUser, logout }}
    >
      <div className={`min-h-screen transition-colors duration-300 ${theme === 'dark' ? 'bg-gray-900 text-gray-100' : 'bg-gray-50 text-gray-900'}`}>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          
          {/* 受保护的路由 */}
          <Route path="/" element={
            <ProtectedRoute>
              <Layout toggleTheme={toggleTheme} theme={theme} />
            </ProtectedRoute>
          }>
            <Route index element={<Home />} />
            <Route path="price-info" element={<PriceInfo />} />
            <Route path="data-management" element={<DataManagement />} />
            <Route path="data-analysis" element={<DataAnalysis />} />
            <Route path="profile" element={<Profile />} />
          </Route>
          
          <Route path="*" element={<NotFound />} />
        </Routes>
      </div>
    </AuthContext.Provider>
  );
}
