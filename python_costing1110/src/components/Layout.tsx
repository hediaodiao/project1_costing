import { useState } from "react";
import { Outlet, useLocation, Link } from "react-router-dom";
import { useTheme } from "@/hooks/useTheme";
import { motion, AnimatePresence } from "framer-motion";

interface LayoutProps {
  toggleTheme: () => void;
  theme: 'light' | 'dark';
}

export default function Layout({ toggleTheme, theme }: LayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  
  // 导航菜单项
  const menuItems = [
    {
      title: "首页",
      icon: "fa-home",
      path: "/"
    },
    {
      title: "信息价查询",
      icon: "fa-search-dollar",
      path: "/price-info"
    },
    {
      title: "数据管理",
      icon: "fa-database",
      path: "/data-management"
    },
    {
      title: "数据分析",
      icon: "fa-chart-line",
      path: "/data-analysis"
    },
    {
      title: "个人中心",
      icon: "fa-user-cog",
      path: "/profile"
    }
  ];

  // 检测当前路径是否匹配菜单项
  const isActive = (path: string) => {
    return location.pathname === path;
  };

  return (
    <div className="flex h-screen overflow-hidden">
      {/* 移动端侧边栏覆盖层 */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSidebarOpen(false)}
          />
        )}
      </AnimatePresence>
      
      {/* 侧边栏 */}
      <motion.aside
        className={`fixed lg:static inset-y-0 left-0 transform ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } lg:translate-x-0 z-50 w-64 ${
          theme === 'dark' ? 'bg-gray-800' : 'bg-white'
        } shadow-lg transition-transform duration-300 ease-in-out`}
        initial={false}
      >
        {/* 侧边栏头部 */}
        <div className={`p-4 border-b ${theme === 'dark' ? 'border-gray-700' : 'border-gray-200'} flex items-center justify-between`}>
          <div className="flex items-center">
            <div className="w-10 h-10 rounded-lg bg-blue-500 flex items-center justify-center mr-3">
              <i className="fas fa-calculator text-white text-xl"></i>
            </div>
            <h1 className="text-lg font-bold">造价数据管理</h1>
          </div>
          <button
            className={`lg:hidden p-2 rounded-full ${
              theme === 'dark' ? 'hover:bg-gray-700' : 'hover:bg-gray-100'
            }`}
            onClick={() => setSidebarOpen(false)}
          >
            <i className="fas fa-times"></i>
          </button>
        </div>
        
        {/* 侧边栏导航 */}
        <nav className="p-4">
          <ul className="space-y-1">
            {menuItems.map((item, index) => (
              <motion.li key={index} whileHover={{ x: 5 }} transition={{ duration: 0.2 }}>
                <Link
                  to={item.path}
                  className={`flex items-center px-4 py-3 rounded-lg transition duration-200 ${
                    isActive(item.path)
                      ? 'bg-blue-500 text-white'
                      : `${
                          theme === 'dark'
                            ? 'text-gray-300 hover:bg-gray-700 hover:text-white'
                            : 'text-gray-700 hover:bg-gray-100'
                        }`
                  }`}
                  onClick={() => setSidebarOpen(false)}
                >
                  <i className={`fas ${item.icon} w-5 text-center mr-3`}></i>
                  <span>{item.title}</span>
                </Link>
              </motion.li>
            ))}
          </ul>
        </nav>
        
        {/* 侧边栏底部 */}
        <div className={`absolute bottom-0 left-0 right-0 p-4 border-t ${theme === 'dark' ? 'border-gray-700' : 'border-gray-200'}`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <div className="w-10 h-10 rounded-full overflow-hidden mr-3">
                <img
                  src="https://space.coze.cn/api/coze_space/gen_image?image_size=square&prompt=User%20Avatar%20Silhouette%20Placeholder&sign=e96236b83d2b2a43c42b340ad444ece3"
                  alt="User Avatar"
                  className="w-full h-full object-cover"
                />
              </div>
              <div>
                <p className="font-medium text-sm">管理员</p>
                <p className={`text-xs ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                  admin@example.com
                </p>
              </div>
            </div>
            <button
              onClick={toggleTheme}
              className={`p-2 rounded-full ${
                theme === 'dark' 
                  ? 'bg-gray-700 text-yellow-400' 
                  : 'bg-gray-200 text-gray-700'
              } transition duration-200`}
              aria-label={theme === 'dark' ? '切换到亮色模式' : '切换到暗色模式'}
            >
              <i className={`fas ${theme === 'dark' ? 'fa-sun' : 'fa-moon'}`}></i>
            </button>
          </div>
        </div>
      </motion.aside>
      
      {/* 主内容区域 */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* 顶部导航栏 */}
        <header className={`h-16 px-6 flex items-center justify-between border-b ${
          theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
        }`}>
          <button
            className="lg:hidden p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700"
            onClick={() => setSidebarOpen(true)}
          >
            <i className="fas fa-bars"></i>
          </button>
          
          <div className="flex-1 max-w-2xl mx-auto lg:mx-0">
            <div className="relative">
              <input
                type="text"
                placeholder="搜索..."
                className={`w-full pl-10 pr-4 py-2 rounded-lg border ${
                  theme === 'dark' 
                    ? 'border-gray-600 bg-gray-700 text-white' 
                    : 'border-gray-200 bg-gray-50 text-gray-900'
                } focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition duration-200`}
              />
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <i className="fas fa-search text-gray-400"></i>
              </div>
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            <button
              className={`p-2 rounded-full ${
                theme === 'dark' 
                  ? 'text-gray-300 hover:bg-gray-700' 
                  : 'text-gray-700 hover:bg-gray-100'
              } relative transition duration-200`}
            >
              <i className="fas fa-bell"></i>
              <span className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full"></span>
            </button>
            
            <div className="hidden lg:block">
              <button
                onClick={toggleTheme}
                className={`p-2 rounded-full ${
                  theme === 'dark' 
                    ? 'bg-gray-700 text-yellow-400' 
                    : 'bg-gray-200 text-gray-700'
                } transition duration-200`}
                aria-label={theme === 'dark' ? '切换到亮色模式' : '切换到暗色模式'}
              >
                <i className={`fas ${theme === 'dark' ? 'fa-sun' : 'fa-moon'}`}></i>
              </button>
            </div>
          </div>
        </header>
        
        {/* 内容区域 */}
        <main className="flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}