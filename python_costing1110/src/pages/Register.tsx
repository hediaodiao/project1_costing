import { useState, useContext } from "react";
import { useNavigate, Link } from "react-router-dom";
import { AuthContext } from "@/contexts/authContext";
import { toast } from "sonner";
import { useTheme } from "@/hooks/useTheme";

export default function Register() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { setIsAuthenticated, setUser } = useContext(AuthContext);
  const navigate = useNavigate();
  const { theme } = useTheme();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // 表单验证
    if (!username || !email || !password || !confirmPassword) {
      toast.error("请填写所有必填字段");
      return;
    }
    
    if (password !== confirmPassword) {
      toast.error("两次输入的密码不一致");
      return;
    }
    
    if (password.length < 6) {
      toast.error("密码长度至少为6位");
      return;
    }
    
    setIsLoading(true);
    
    // 模拟API请求
    setTimeout(() => {
      // 这里使用模拟数据，实际项目中应该调用真实API
      setIsAuthenticated(true);
      setUser({
        id: Date.now().toString(),
        username,
        email,
        role: "user",
        createdAt: new Date().toISOString()
      });
      localStorage.setItem("authToken", "mock-jwt-token");
      toast.success("注册成功，正在跳转...");
      
      // 延迟跳转，让用户看到成功提示
      setTimeout(() => {
        navigate("/");
      }, 1000);
      
      setIsLoading(false);
    }, 1500);
  };

  return (
    <div className={`min-h-screen flex items-center justify-center p-4 ${theme === 'dark' ? 'bg-gray-900' : 'bg-gray-50'}`}>
      <div 
        className={`w-full max-w-md rounded-xl shadow-xl p-8 ${
          theme === 'dark' ? 'bg-gray-800 text-white' : 'bg-white'
        }`}
      >
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-2">注册新账号</h1>
          <p className={theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}>创建您的造价数据管理系统账户</p>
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
            <label htmlFor="email" className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
              电子邮箱
            </label>
            <div className={`relative ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'} rounded-lg overflow-hidden`}>
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <i className="fas fa-envelope text-gray-400"></i>
              </div>
              <input
                type="email"
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={`w-full pl-10 pr-3 py-3 border ${
                  theme === 'dark' 
                    ? 'border-gray-600 bg-gray-700 text-white focus:border-blue-500' 
                    : 'border-gray-200 text-gray-900 focus:border-blue-500'
                } focus:ring-2 focus:ring-blue-500/20 outline-none rounded-lg transition duration-200`}
                placeholder="请输入电子邮箱"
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
                placeholder="请设置密码（至少6位）"
              />
            </div>
          </div>
          
          <div className="mb-8">
            <label htmlFor="confirmPassword" className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
              确认密码
            </label>
            <div className={`relative ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'} rounded-lg overflow-hidden`}>
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <i className="fas fa-lock text-gray-400"></i>
              </div>
              <input
                type="password"
                id="confirmPassword"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className={`w-full pl-10 pr-3 py-3 border ${
                  theme === 'dark' 
                    ? 'border-gray-600 bg-gray-700 text-white focus:border-blue-500' 
                    : 'border-gray-200 text-gray-900 focus:border-blue-500'
                } focus:ring-2 focus:ring-blue-500/20 outline-none rounded-lg transition duration-200`}
                placeholder="请再次输入密码"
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
                注册中...
              </>
            ) : (
              "注册"
            )}
          </button>
        </form>
        
        <div className="mt-6 text-center">
          <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
            已有账号？{" "}
            <Link 
              to="/login" 
              className="text-blue-500 hover:text-blue-600 font-medium transition-colors duration-200"
            >
              立即登录
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}