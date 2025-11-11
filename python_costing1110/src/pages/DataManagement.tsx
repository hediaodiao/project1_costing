import { useState } from "react";
import { useTheme } from "@/hooks/useTheme";
import { Empty } from "@/components/Empty";
import { motion } from "framer-motion";
import { toast } from "sonner";

// 定义数据项接口
interface DataItem {
  id: string;
  name: string;
  category: string;
  price: number;
  unit: string;
  date: string;
  source: string;
  status: "pending" | "approved" | "rejected";
}

// 模拟现有数据
const mockExistingData: DataItem[] = [
  {
    id: "1",
    name: "铝合金型材 6063-T5",
    category: "金属材料",
    price: 23000,
    unit: "元/吨",
    date: "2023-11-05",
    source: "手动录入",
    status: "approved"
  },
  {
    id: "2",
    name: "瓷砖 600×600mm",
    category: "装饰材料",
    price: 85,
    unit: "元/片",
    date: "2023-11-04",
    source: "Excel导入",
    status: "approved"
  },
  {
    id: "3",
    name: "实木地板 18mm",
    category: "装饰材料",
    price: 380,
    unit: "元/m²",
    date: "2023-11-03",
    source: "手动录入",
    status: "pending"
  }
];

export default function DataManagement() {
  const { theme } = useTheme();
  const [activeTab, setActiveTab] = useState<"manual" | "excel" | "list">("list");
  const [dataList, setDataList] = useState<DataItem[]>(mockExistingData);
  const [formData, setFormData] = useState({
    name: "",
    category: "",
    price: "",
    unit: "",
    date: "",
    source: "manual"
  });
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  // 处理表单输入变化
  const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // 提交手动录入表单
  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // 表单验证
    if (!formData.name || !formData.category || !formData.price || !formData.unit || !formData.date) {
      toast.error("请填写所有必填字段");
      return;
    }
    
    // 创建新数据项
    const newItem: DataItem = {
      id: Date.now().toString(),
      name: formData.name,
      category: formData.category,
      price: parseFloat(formData.price),
      unit: formData.unit,
      date: formData.date,
      source: "手动录入",
      status: "pending"
    };
    
    // 添加到数据列表
    setDataList(prev => [newItem, ...prev]);
    
    // 重置表单
    setFormData({
      name: "",
      category: "",
      price: "",
      unit: "",
      date: "",
      source: "manual"
    });
    
    toast.success("数据提交成功，等待审核");
  };

  // 处理文件选择
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      // 检查文件类型
      if (file.name.endsWith('.xlsx') || file.name.endsWith('.xls')) {
        setSelectedFile(file);
      } else {
        toast.error("请选择Excel文件(.xlsx或.xls)");
        setSelectedFile(null);
      }
    }
  };

  // 上传Excel文件
  const handleFileUpload = () => {
    if (!selectedFile) {
      toast.error("请先选择文件");
      return;
    }
    
    // 模拟文件上传过程
    toast.info(`正在上传文件: ${selectedFile.name}`);
    
    // 模拟API请求延迟
    setTimeout(() => {
      // 这里模拟解析Excel文件并添加数据的过程
      const mockExcelData: DataItem = {
        id: Date.now().toString(),
        name: "Excel导入数据示例",
        category: "测试类别",
        price: 100,
        unit: "元/个",
        date: new Date().toISOString().split('T')[0],
        source: "Excel导入",
        status: "pending"
      };
      
      setDataList(prev => [mockExcelData, ...prev]);
      setSelectedFile(null);
      
      // 清空文件输入
      const fileInput = document.getElementById('excelFile') as HTMLInputElement;
      if (fileInput) fileInput.value = '';
      
      toast.success("文件上传成功，数据已添加至待审核列表");
    }, 1500);
  };

  // 处理数据项状态变更
  const handleStatusChange = (id: string, newStatus: "approved" | "rejected") => {
    setDataList(prev => 
      prev.map(item => 
        item.id === id ? { ...item, status: newStatus } : item
      )
    );
    
    toast.success(`数据已${newStatus === 'approved' ? '审核通过' : '驳回'}`);
  };

  // 渲染状态标签
  const renderStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return (
          <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300">
            待审核
          </span>
        );
      case "approved":
        return (
          <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300">
            已通过
          </span>
        );
      case "rejected":
        return (
          <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300">
            已驳回
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <div className={`p-6 h-full flex flex-col ${theme === 'dark' ? 'bg-gray-900 text-white' : 'bg-white text-gray-900'}`}>
      {/* 页面标题 */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold">数据管理</h1>
        <p className={`mt-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
          手动录入或上传Excel文件管理工程造价数据
        </p>
      </div>
      
      {/* 选项卡导航 */}
      <div className="mb-6 border-b border-gray-200 dark:border-gray-700">
        <nav className="flex -mb-px space-x-8">
          <button
            className={`pb-4 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'list' 
                ? 'border-blue-500 text-blue-600 dark:text-blue-400' 
                : 'border-transparent hover:text-gray-700 hover:border-gray-300 dark:hover:text-gray-300 dark:hover:border-gray-600'
            } transition duration-200`}
            onClick={() => setActiveTab('list')}
          >
            数据列表
          </button>
          <button
            className={`pb-4 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'manual' 
                ? 'border-blue-500 text-blue-600 dark:text-blue-400' 
                : 'border-transparent hover:text-gray-700 hover:border-gray-300 dark:hover:text-gray-300 dark:hover:border-gray-600'
            } transition duration-200`}
            onClick={() => setActiveTab('manual')}
          >
            手动录入
          </button>
          <button
            className={`pb-4 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'excel' 
                ? 'border-blue-500 text-blue-600 dark:text-blue-400' 
                : 'border-transparent hover:text-gray-700 hover:border-gray-300 dark:hover:text-gray-300 dark:hover:border-gray-600'
            } transition duration-200`}
            onClick={() => setActiveTab('excel')}
          >
            Excel上传
          </button>
        </nav>
      </div>
      
      {/* 选项卡内容 */}
      <div className="flex-1">
        {/* 数据列表选项卡 */}
        {activeTab === 'list' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
            className="h-full"
          >
            {dataList.length === 0 ? (
              <Empty message="暂无数据" />
            ) : (
              <div className={`rounded-xl overflow-hidden shadow-md ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'}`}>
                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                  <thead className={`${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'}`}>
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                        材料名称
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                        类别
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                        价格
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                        日期
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                        来源
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                        状态
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                        操作
                      </th>
                    </tr>
                  </thead>
                  <tbody className={`divide-y divide-gray-200 dark:divide-gray-700 ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'}`}>
                    {dataList.map((item) => (
                      <tr 
                        key={item.id} 
                        className={`hover:bg-gray-50 dark:hover:bg-gray-750 transition-colors duration-150`}
                      >
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          {item.name}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                          {item.category}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                          {item.price.toLocaleString()} {item.unit}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                          {item.date}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                          {item.source}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {renderStatusBadge(item.status)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          {item.status === 'pending' && (
                            <>
                              <button
                                onClick={() => handleStatusChange(item.id, 'approved')}
                                className="text-green-600 hover:text-green-900 dark:text-green-400 dark:hover:text-green-300 mr-3 transition duration-200"
                              >
                                通过
                              </button>
                              <button
                                onClick={() => handleStatusChange(item.id, 'rejected')}
                                className="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300 transition duration-200"
                              >
                                驳回
                              </button>
                            </>
                          )}
                          {item.status !== 'pending' && (
                            <span className={`text-xs ${theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}`}>
                              无操作
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </motion.div>
        )}
        
        {/* 手动录入选项卡 */}
        {activeTab === 'manual' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
            className={`p-6 rounded-xl ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'} shadow-md max-w-3xl mx-auto`}
          >
            <h2 className="text-xl font-semibold mb-6">手动录入数据</h2>
            <form onSubmit={handleManualSubmit}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="name" className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                    材料名称 <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleFormChange}
                    className={`w-full px-4 py-2 border rounded-lg ${
                      theme === 'dark' 
                        ? 'border-gray-600 bg-gray-700 text-white' 
                        : 'border-gray-200 bg-white text-gray-900'
                    } focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition duration-200`}
                    placeholder="请输入材料名称"
                    required
                  />
                </div>
                
                <div>
                  <label htmlFor="category" className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                    材料类别 <span className="text-red-500">*</span>
                  </label>
                  <select
                    id="category"
                    name="category"
                    value={formData.category}
                    onChange={handleFormChange}
                    className={`w-full px-4 py-2 border rounded-lg ${
                      theme === 'dark' 
                        ? 'border-gray-600 bg-gray-700 text-white' 
                        : 'border-gray-200 bg-white text-gray-900'
                    } focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition duration-200`}
                    required
                  >
                    <option value="">请选择类别</option>
                    <option value="钢材">钢材</option>
                    <option value="水泥及水泥制品">水泥及水泥制品</option>
                    <option value="砂、石">砂、石</option>
                    <option value="墙体材料">墙体材料</option>
                    <option value="装饰材料">装饰材料</option>
                    <option value="金属材料">金属材料</option>
                    <option value="其他材料">其他材料</option></select>
                </div>
                
                <div>
                  <label htmlFor="price" className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                    价格 <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    id="price"
                    name="price"
                    value={formData.price}
                    onChange={handleFormChange}
                    className={`w-full px-4 py-2 border rounded-lg ${
                      theme === 'dark' 
                        ? 'border-gray-600 bg-gray-700 text-white' 
                        : 'border-gray-200 bg-white text-gray-900'
                    } focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition duration-200`}
                    placeholder="请输入价格"
                    min="0"
                    step="0.01"
                    required
                  />
                </div>
                
                <div>
                  <label htmlFor="unit" className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                    单位 <span className="text-red-500">*</span>
                  </label>
                  <select
                    id="unit"
                    name="unit"
                    value={formData.unit}
                    onChange={handleFormChange}
                    className={`w-full px-4 py-2 border rounded-lg ${
                      theme === 'dark' 
                        ? 'border-gray-600 bg-gray-700 text-white' 
                        : 'border-gray-200 bg-white text-gray-900'
                    } focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition duration-200`}
                    required
                  >
                    <option value="">请选择单位</option>
                    <option value="元/吨">元/吨</option>
                    <option value="元/m³">元/m³</option>
                    <option value="元/㎡">元/㎡</option>
                    <option value="元/片">元/片</option>
                    <option value="元/个">元/个</option>
                    <option value="元/套">元/套</option>
                    <option value="元/根">元/根</option>
                  </select>
                </div>
                
                <div className="md:col-span-2">
                  <label htmlFor="date" className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                    日期 <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    id="date"
                    name="date"
                    value={formData.date}
                    onChange={handleFormChange}
                    className={`w-full px-4 py-2 border rounded-lg ${
                      theme === 'dark' 
                        ? 'border-gray-600 bg-gray-700 text-white' 
                        : 'border-gray-200 bg-white text-gray-900'
                    } focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition duration-200`}
                    required
                  />
                </div>
              </div>
              
              <div className="mt-8 flex justify-end">
                <button
                  type="submit"
                  className="px-6 py-3 bg-blue-500 hover:bg-blue-600 text-white font-medium rounded-lg transition duration-200"
                >
                  提交数据
                </button>
              </div>
            </form>
          </motion.div>
        )}
        
        {/* Excel上传选项卡 */}
        {activeTab === 'excel' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
            className={`p-6 rounded-xl ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'} shadow-md max-w-3xl mx-auto`}
          >
            <h2 className="text-xl font-semibold mb-6">Excel文件上传</h2>
            
            <div className={`p-8 border-2 border-dashed rounded-lg text-center mb-6 ${
              theme === 'dark' ? 'border-gray-600 hover:border-blue-500' : 'border-gray-200 hover:border-blue-500'
            } transition duration-200 cursor-pointer`}
              onClick={() => document.getElementById('excelFile')?.click()}
            >
              <input
                type="file"
                id="excelFile"
                accept=".xlsx, .xls"
                onChange={handleFileChange}
                className="hidden"
              />
              
              <div className={`w-16 h-16 mx-auto mb-4 rounded-full flex items-center justify-center ${
                theme === 'dark' ? 'bg-gray-700' : 'bg-blue-50'
              }`}>
                <i className="fas fa-file-excel text-2xl text-blue-500"></i>
              </div>
              
              <p className={`text-lg font-medium mb-1 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-900'}`}>
                拖放文件到此处或点击上传
              </p>
              
              <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                支持 .xlsx 或 .xls 格式，最大 10MB
              </p>
            </div>
            
            {selectedFile && (
              <div className={`p-4 rounded-lg mb-6 flex items-center ${
                theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'
              }`}>
                <div className="mr-4 text-blue-500">
                  <i className="fas fa-file-excel text-xl"></i>
                </div>
                <div className="flex-1 overflow-hidden">
                  <p className="font-medium truncate">{selectedFile.name}</p>
                  <p className={`text-xs ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                    {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
                  </p>
                </div>
                <button
                  onClick={() => setSelectedFile(null)}
                  className={`p-2 rounded-full ${
                    theme === 'dark' ? 'text-gray-400 hover:text-white' : 'text-gray-500 hover:text-gray-700'
                  } transition duration-200`}
                >
                  <i className="fas fa-times"></i>
                </button>
              </div>
            )}
            
            <div className="mt-8">
              <h3 className="text-lg font-medium mb-4">上传说明</h3>
              <ul className={`list-disc pl-5 space-y-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                <li>请确保Excel文件包含正确的列：材料名称、类别、价格、单位、日期</li>
                <li>所有必填列必须包含数据，否则可能导致上传失败</li>
                <li>上传后数据将进入待审核状态，审核通过后将正式生效</li>
                <li>您可以在数据列表中查看上传的历史记录</li>
              </ul>
            </div>
            
            <div className="mt-8 flex justify-end">
              <button
                onClick={handleFileUpload}
                disabled={!selectedFile}
                className={`px-6 py-3 bg-blue-500 hover:bg-blue-600 text-white font-medium rounded-lg transition duration-200 ${
                  !selectedFile ? 'opacity-50 cursor-not-allowed' : ''
                }`}
              >
                开始上传
              </button>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}