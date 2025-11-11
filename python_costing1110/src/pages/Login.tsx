import { useState, useContext } from "react";
import { useNavigate, Link } from "react-router-dom";
import { AuthContext } from "@/contexts/authContext";
import { toast } from "sonner";
import { useTheme } from "@/hooks/useTheme";

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { setIsAuthenticated, setUser } = useContext(AuthContext);
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!username || !password) {
      toast.error("请填写用户名和密码");
      return;
    }
    
    setIsLoading(true);
    
    // 模拟API请求
    setTimeout(() => {
      // 这里使用模拟数据，实际项目中应该调用真实API
      if (username === "admin" && password === "123456") {
        setIsAuthenticated(true);
        setUser({
          id: "1",
          username: "admin",
          email: "admin@example.com",
          role: "admin",
          createdAt: "2023-01-01T00:00:00Z"
        });
        localStorage.setItem("authToken", "mock-jwt-token");
        toast.success("登录成功");
        navigate("/");
      } else {
        toast.error("用户名或密码错误");
      }
      setIsLoading(false);
    }, 1000);
  };

  return (
    <div className={`min-h-screen flex items-center justify-center p-4 ${theme === 'dark' ? 'bg-gray-900' : 'bg-gray-50'}`}>
      <div 
        className={`w-full max-w-md rounded-xl shadow-xl p-8 ${
          theme === 'dark' ? 'bg-gray-800 text-white' : 'bg-white'
        }`}
      >
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-2">造价数据管理系统</h1>
          <p className={theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}>请登录您的账户</p>
        </div>
        
        <form onSubmit={handleSubmit}>
          <div className="mb-6">
            <label htmlFor="username" className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
              用户名
            </label>
            <div className={`relative ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'} rounded-lg overflow-hidden`}>
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <i className="fas fa-user text-gray-400"></i>
              </div>
              <input
                type="text"
                id="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className={`w-full pl-10 pr-3 py-3 border ${
                  theme === 'dark' 
                    ? 'border-gray-600 bg-gray-700 text-white focus:border-blue-500' 
                    : 'border-gray-200 text-gray-900 focus:border-blue-500'
                } focus:ring-2 focus:ring-blue-500/20 outline-none rounded-lg transition duration-200`}
                placeholder="请输入用户名"
              />
            </div>
          </div>
          
          <div className="mb-6">
            <label htmlFor="password" className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
              密码
            </label>
            <div className={`relative ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'} rounded-lg overflow-hidden`}>
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <i className="fas fa-lock text-gray-400"></i>
              </div>
              <input
                type="password"
                id="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={`w-full pl-10 pr-3 py-3 border ${
                  theme === 'dark' 
                    ? 'border-gray-600 bg-gray-700 text-white focus:border-blue-500' 
                    : 'border-gray-200 text-gray-900 focus:border-blue-500'
                } focus:ring-2 focus:ring-blue-500/20 outline-none rounded-lg transition duration-200`}
                placeholder="请输入密码"
              />
            </div>
          </div>
          
          <button
            type="submit"
            disabled={isLoading}
            className={`w-full bg-blue-500 hover:bg-blue-600 text-white font-medium py-3 px-4 rounded-lg transition duration-200 flex items-center justify-center ${
              isLoading ? 'opacity-80' : ''
            }`}
          >
            {isLoading ? (
              <>
                <i className="fas fa-circle-notch fa-spin mr-2"></i>
                登录中...
              </>
            ) : (
              "登录"
            )}
          </button>
        </form>
        
        <div className="mt-6 text-center">
          <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
            还没有账户？{" "}
            <Link 
              to="/register" 
              className="text-blue-500 hover:text-blue-600 font-medium transition-colors duration-200"
            >
              立即注册
            </Link>
          </p>
        </div>
        
        <div className="absolute top-4 right-4">
          <button
            onClick={toggleTheme}
            className={`p-2 rounded-full ${
              theme === 'dark' 
                ? 'bg-gray-700 hover:bg-gray-600 text-yellow-400' 
                : 'bg-gray-200 hover:bg-gray-300 text-gray-700'
            } transition duration-200`}
            aria-label={theme === 'dark' ? '切换到亮色模式' : '切换到暗色模式'}
          >
            <i className={`fas ${theme === 'dark' ? 'fa-sun' : 'fa-moon'}`}></i>
          </button>
        </div>
        
        <div className="mt-8 text-center">
          <p className="text-xs text-gray-500">
            演示账号: admin / 密码: 123456
          </p>
        </div>
      </div>
    </div>
  );
}