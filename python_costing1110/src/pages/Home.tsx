import { motion } from "framer-motion";
import { useTheme } from "@/hooks/useTheme";
import { useContext } from "react";
import { AuthContext } from "@/contexts/authContext";
import { Link } from "react-router-dom";

const fadeInUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { 
    opacity: 1, 
    y: 0,
    transition: { duration: 0.6 }
  }
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.2
    }
  }
};

export default function Home() {
  const { theme } = useTheme();
  const { user } = useContext(AuthContext);
  
  // 快速入口选项
  const quickAccessOptions = [
    {
      title: "信息价查询",
      description: "查询深圳市住建局最新发布的工程造价信息价",
      icon: "fa-search-dollar",
      route: "/price-info"
    },
    {
      title: "数据管理",
      description: "管理和维护工程造价相关数据",
      icon: "fa-database",
      route: "/data-management"
    },
    {
      title: "数据分析",
      description: "多维度分析工程造价数据趋势",
      icon: "fa-chart-line",
      route: "/data-analysis"
    },
    {
      title: "个人中心",
      description: "查看和修改个人信息及系统设置",
      icon: "fa-user-cog",
      route: "/profile"
    }
  ];

  return (
    <div className={`p-6 h-full flex flex-col ${theme === 'dark' ? 'bg-gray-900 text-white' : 'bg-white text-gray-900'}`}>
      {/* 欢迎区域 */}
      <motion.div 
        className={`mb-8 rounded-xl p-6 shadow-lg ${theme === 'dark' ? 'bg-gray-800' : 'bg-gradient-to-r from-blue-50 to-indigo-50'}`}
        initial="hidden"
        animate="visible"
        variants={fadeInUp}
      >
        <h1 className="text-3xl font-bold mb-2">
          欢迎回来，{user?.username || '用户'}！
        </h1>
        <p className={`text-lg ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
          这是您的造价数据管理工作台，帮助您高效管理和分析工程造价信息。
        </p>
      </motion.div>

      {/* 快速入口区域 */}
      <motion.div 
        className="flex-1"
        initial="hidden"
        animate="visible"
        variants={staggerContainer}
      >
        <h2 className="text-xl font-semibold mb-4">快速入口</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {quickAccessOptions.map((option, index) => (
            <motion.div
              key={index}
              className={`rounded-xl p-6 shadow-md hover:shadow-lg transition-shadow duration-300 cursor-pointer border ${
                theme === 'dark' 
                  ? 'bg-gray-800 border-gray-700 hover:bg-gray-750' 
                  : 'bg-white border-gray-200 hover:border-blue-300'
              }`}
              variants={fadeInUp}
              whileHover={{ y: -5 }}
              whileTap={{ scale: 0.98 }}
            >
              <Link to={option.route} className="flex flex-col h-full">
                <div className={`w-12 h-12 rounded-full flex items-center justify-center mb-4 bg-blue-500 text-white`}>
                  <i className={`fas ${option.icon} text-xl`}></i>
                </div>
                <h3 className="text-lg font-semibold mb-2">{option.title}</h3>
                <p className={`text-sm flex-grow ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                  {option.description}
                </p>
                <div className={`mt-4 text-blue-500 flex items-center text-sm font-medium`}>
                  前往 <i className="fas fa-arrow-right ml-1"></i>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}