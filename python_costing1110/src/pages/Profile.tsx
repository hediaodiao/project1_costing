import { useState, useContext } from "react";
import { useTheme } from "@/hooks/useTheme";
import { AuthContext } from "@/contexts/authContext";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";

// 定义用户信息接口
interface UserData {
  username: string;
  email: string;
  fullName: string;
  department: string;
  role: string;
  lastLogin: string;
}

export default function Profile() {
  const { theme } = useTheme();
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  
  // 用户数据
  const [userData, setUserData] = useState<UserData>({
    username: user?.username || "admin",
    email: user?.email || "admin@example.com",
    fullName: "管理员",
    department: "技术部",
    role: user?.role || "admin",
    lastLogin: new Date().toLocaleString()
  });
  
  // 表单编辑状态
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({ ...userData });
  
  // 处理表单输入变化
  const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setEditForm(prev => ({ ...prev, [name]: value }));
  };
  
  // 保存编辑
  const handleSave = () => {
    setUserData(editForm);
    setIsEditing(false);
    toast.success("个人信息更新成功");
  };
  
  // 取消编辑
  const handleCancel = () => {
    setEditForm({ ...userData });
    setIsEditing(false);
  };
  
  // 处理退出登录
  const handleLogout = () => {
    logout();
    navigate("/login");
    toast.success("已成功退出登录");
  };

  return (
    <div className={`p-6 h-full flex flex-col ${theme === 'dark' ? 'bg-gray-900 text-white' : 'bg-white text-gray-900'}`}>
      {/* 页面标题 */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">个人中心</h1>
        <button
          onClick={handleLogout}
          className={`flex items-center px-4 py-2 rounded-lg ${
            theme === 'dark' 
              ? 'bg-red-900/30 hover:bg-red-900/50 text-red-400' 
              : 'bg-red-50 hover:bg-red-100 text-red-600'
          } transition duration-200`}
        >
          <i className="fas fa-sign-out-alt mr-2"></i>
          退出登录
        </button>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* 用户基本信息卡片 */}
        <motion.div 
          className={`lg:col-span-2 rounded-xl overflow-hidden shadow-md ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'}`}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="p-6 border-b border-gray-200 dark:border-gray-700">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold">基本信息</h2>
              {!isEditing ? (
                <button
                  onClick={() => setIsEditing(true)}
                  className={`flex items-center px-3 py-1.5 text-sm rounded-lg ${
                    theme === 'dark' 
                      ? 'bg-gray-700 hover:bg-gray-600 text-white' 
                      : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                  } transition duration-200`}
                >
                  <i className="fas fa-edit mr-1.5"></i>
                  编辑
                </button>
              ) : (
                <div className="flex gap-2">
                  <button
                    onClick={handleSave}
                    className="px-3 py-1.5 text-sm rounded-lg bg-blue-500 hover:bg-blue-600 text-white transition duration-200"
                  >
                    保存
                  </button>
                  <button
                    onClick={handleCancel}
                    className={`px-3 py-1.5 text-sm rounded-lg ${
                      theme === 'dark' 
                        ? 'bg-gray-700 hover:bg-gray-600 text-white' 
                        : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                    } transition duration-200`}
                  >
                    取消
                  </button>
                </div>
              )}
            </div>
          </div>
          
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className={`block text-sm font-medium mb-1.5 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                  用户名
                </label>
                {isEditing ? (
                  <input
                    type="text"
                    name="username"
                    value={editForm.username}
                    onChange={handleFormChange}
                    className={`w-full px-4 py-2 border rounded-lg ${
                      theme === 'dark' 
                        ? 'border-gray-600 bg-gray-700 text-white' 
                        : 'border-gray-200 bg-white text-gray-900'
                    } focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition duration-200`}
                  />
                ) : (
                  <p className="font-medium">{userData.username}</p>
                )}
              </div>
              
              <div>
                <label className={`block text-sm font-medium mb-1.5 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                  电子邮箱
                </label>
                {isEditing ? (
                  <input
                    type="email"
                    name="email"
                    value={editForm.email}
                    onChange={handleFormChange}
                    className={`w-full px-4 py-2 border rounded-lg ${
                      theme === 'dark' 
                        ? 'border-gray-600 bg-gray-700 text-white' 
                        : 'border-gray-200 bg-white text-gray-900'
                    } focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition duration-200`}
                  />
                ) : (
                  <p className="font-medium">{userData.email}</p>
                )}
              </div>
              
              <div>
                <label className={`block text-sm font-medium mb-1.5 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                  姓名
                </label>
                {isEditing ? (
                  <input
                    type="text"
                    name="fullName"
                    value={editForm.fullName}
                    onChange={handleFormChange}
                    className={`w-full px-4 py-2 border rounded-lg ${
                      theme === 'dark' 
                        ? 'border-gray-600 bg-gray-700 text-white' 
                        : 'border-gray-200 bg-white text-gray-900'
                    } focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition duration-200`}
                  />
                ) : (
                  <p className="font-medium">{userData.fullName}</p>
                )}
              </div>
              
              <div>
                <label className={`block text-sm font-medium mb-1.5 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                  部门
                </label>
                {isEditing ? (
                  <input
                    type="text"
                    name="department"
                    value={editForm.department}
                    onChange={handleFormChange}
                    className={`w-full px-4 py-2 border rounded-lg ${
                      theme === 'dark' 
                        ? 'border-gray-600 bg-gray-700 text-white' 
                        : 'border-gray-200 bg-white text-gray-900'
                    } focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition duration-200`}
                  />
                ) : (
                  <p className="font-medium">{userData.department}</p>
                )}
              </div>
              
              <div>
                <label className={`block text-sm font-medium mb-1.5 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                  角色
                </label>
                {isEditing ? (
                  <select
                    name="role"
                    value={editForm.role}
                    onChange={handleFormChange}
                    className={`w-full px-4 py-2 border rounded-lg ${
                      theme === 'dark' 
                        ? 'border-gray-600 bg-gray-700 text-white' 
                        : 'border-gray-200 bg-white text-gray-900'
                    } focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition duration-200`}
                  >
                    <option value="admin">管理员</option>
                    <option value="user">普通用户</option>
                    <option value="viewer">查看者</option>
                  </select>
                ) : (
                  <p className="font-medium">
                    {userData.role === 'admin' ? '管理员' : 
                     userData.role === 'user' ? '普通用户' : '查看者'}
                  </p>
                )}
              </div>
              
              <div>
                <label className={`block text-sm font-medium mb-1.5 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                  上次登录时间
                </label>
                <p className={`${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>{userData.lastLogin}</p>
              </div>
            </div>
          </div>
        </motion.div>
        
        {/* 用户统计和设置 */}
        <div className="space-y-8">
          {/* 账户安全 */}
          <motion.div 
            className={`rounded-xl overflow-hidden shadow-md ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'}`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <h2 className="text-lg font-semibold">账户安全</h2>
            </div>
            
            <div className="p-4">
              <button
                className={`w-full flex items-center justify-between p-3 rounded-lg ${
                  theme === 'dark' 
                    ? 'hover:bg-gray-700' 
                    : 'hover:bg-gray-50'
                } transition duration-200`}
                onClick={() => toast.info("密码修改功能即将上线")}
              >
                <div className="flex items-center">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center mr-3 ${
                    theme === 'dark' ? 'bg-gray-700' : 'bg-blue-100'
                  }`}>
                    <i className="fas fa-lock text-blue-500"></i>
                  </div>
                  <span>修改密码</span>
                </div>
                <i className={`fas fa-chevron-right ${theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}`}></i>
              </button>
              
              <button
                className={`w-full flex items-center justify-between p-3 rounded-lg ${
                  theme === 'dark' 
                    ? 'hover:bg-gray-700' 
                    : 'hover:bg-gray-50'
                } transition duration-200`}
                onClick={() => toast.info("双因素认证功能即将上线")}
              >
                <div className="flex items-center">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center mr-3 ${
                    theme === 'dark' ? 'bg-gray-700' : 'bg-green-100'
                  }`}>
                    <i className="fas fa-shield-alt text-green-500"></i>
                  </div>
                  <span>双因素认证</span>
                </div>
                <i className={`fas fa-chevron-right ${theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}`}></i>
              </button>
              
              <button
                className={`w-full flex items-center justify-between p-3 rounded-lg ${
                  theme === 'dark' 
                    ? 'hover:bg-gray-700' 
                    : 'hover:bg-gray-50'
                } transition duration-200`}
                onClick={() => toast.info("登录历史功能即将上线")}
              >
                <div className="flex items-center">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center mr-3 ${
                    theme === 'dark' ? 'bg-gray-700' : 'bg-purple-100'
                  }`}>
                    <i className="fas fa-history text-purple-500"></i>
                  </div>
                  <span>登录历史</span>
                </div>
                <i className={`fas fa-chevron-right ${theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}`}></i>
              </button>
            </div>
          </motion.div>
          
          {/* 系统设置 */}
          <motion.div 
            className={`rounded-xl overflow-hidden shadow-md ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'}`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <h2 className="text-lg font-semibold">系统设置</h2>
            </div>
            
            <div className="p-4">
              <button
                className={`w-full flex items-center justify-between p-3 rounded-lg ${
                  theme === 'dark' 
                    ? 'hover:bg-gray-700' 
                    : 'hover:bg-gray-50'
                } transition duration-200`}
                onClick={() => toast.info("通知设置功能即将上线")}
              >
                <div className="flex items-center">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center mr-3 ${
                    theme === 'dark' ? 'bg-gray-700' : 'bg-yellow-100'
                  }`}>
                    <i className="fas fa-bell text-yellow-500"></i>
                  </div>
                  <span>通知设置</span>
                </div>
                <i className={`fas fa-chevron-right ${theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}`}></i>
              </button>
              
              <button
                className={`w-full flex items-center justify-between p-3 rounded-lg ${
                  theme === 'dark' 
                    ? 'hover:bg-gray-700' 
                    : 'hover:bg-gray-50'
                } transition duration-200`}
                onClick={() => toast.info("语言设置功能即将上线")}
              >
                <div className="flex items-center">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center mr-3 ${
                    theme === 'dark' ? 'bg-gray-700' : 'bg-red-100'
                  }`}>
                    <i className="fas fa-language text-red-500"></i>
                  </div>
                  <span>语言设置</span>
                </div>
                <i className={`fas fa-chevron-right ${theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}`}></i>
              </button>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}