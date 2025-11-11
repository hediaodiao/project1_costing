import { useState, useEffect } from "react";
import { useTheme } from "@/hooks/useTheme";
import { Empty } from "@/components/Empty";
import { motion } from "framer-motion";
import { toast } from "sonner";

// 定义信息价数据接口
interface PriceInfoData {
  id: string;
  name: string;
  category: string;
  region: string;
  price: number;
  unit: string;
  publishDate: string;
  source: string;
}

// 模拟信息价数据
const mockPriceData: PriceInfoData[] = [
  {
    id: "1",
    name: "普通硅酸盐水泥 P.O 42.5",
    category: "水泥及水泥制品",
    region: "深圳市",
    price: 580,
    unit: "元/吨",
    publishDate: "2023-11-01",
    source: "深圳市住建局"
  },
  {
    id: "2",
    name: "钢筋 HRB400 Φ16-25mm",
    category: "钢材",
    region: "深圳市",
    price: 5200,
    unit: "元/吨",
    publishDate: "2023-11-01",
    source: "深圳市住建局"
  },
  {
    id: "3",
    name: "中砂",
    category: "砂、石",
    region: "深圳市",
    price: 180,
    unit: "元/m³",
    publishDate: "2023-11-01",
    source: "深圳市住建局"
  },
  {
    id: "4",
    name: "碎石 5-31.5mm",
    category: "砂、石",
    region: "深圳市",
    price: 210,
    unit: "元/m³",
    publishDate: "2023-11-01",
    source: "深圳市住建局"
  },
  {
    id: "5",
    name: "页岩砖 240×115×53mm",
    category: "墙体材料",
    region: "深圳市",
    price: 550,
    unit: "元/千块",
    publishDate: "2023-10-01",
    source: "深圳市住建局"
  },
  {
    id: "6",
    name: "预拌混凝土 C30",
    category: "水泥及水泥制品",
    region: "深圳市",
    price: 650,
    unit: "元/m³",
    publishDate: "2023-10-01",
    source: "深圳市住建局"
  }
];

export default function PriceInfo() {
  const { theme } = useTheme();
  const [priceData, setPriceData] = useState<PriceInfoData[]>([]);
  const [filteredData, setFilteredData] = useState<PriceInfoData[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("全部");
  const [selectedRegion, setSelectedRegion] = useState("全部");
  const [dateRange, setDateRange] = useState({ start: "", end: "" });
  
  // 获取唯一的类别列表
  const categories = ["全部", ...Array.from(new Set(mockPriceData.map(item => item.category)))];
  // 获取唯一的地区列表
  const regions = ["全部", ...Array.from(new Set(mockPriceData.map(item => item.region)))];

  // 模拟加载数据
  useEffect(() => {
    const fetchData = async () => {
      try {
        // 模拟API请求延迟
        await new Promise(resolve => setTimeout(resolve, 1000));
        setPriceData(mockPriceData);
        setFilteredData(mockPriceData);
      } catch (error) {
        toast.error("获取数据失败，请稍后重试");
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, []);
  
  // 应用筛选条件
  useEffect(() => {
    let result = [...priceData];
    
    // 名称搜索
    if (searchTerm) {
      result = result.filter(item => 
        item.name.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    // 类别筛选
    if (selectedCategory !== "全部") {
      result = result.filter(item => item.category === selectedCategory);
    }
    
    // 地区筛选
    if (selectedRegion !== "全部") {
      result = result.filter(item => item.region === selectedRegion);
    }
    
    // 日期范围筛选
    if (dateRange.start) {
      result = result.filter(item => item.publishDate >= dateRange.start);
    }
    
    if (dateRange.end) {
      result = result.filter(item => item.publishDate <= dateRange.end);
    }
    
    setFilteredData(result);
  }, [searchTerm, selectedCategory, selectedRegion, dateRange, priceData]);

  // 模拟刷新数据
  const handleRefresh = async () => {
    setLoading(true);
    try {
      // 模拟API请求延迟
      await new Promise(resolve => setTimeout(resolve, 1000));
      setPriceData(mockPriceData);
      toast.success("数据刷新成功");
    } catch (error) {
      toast.error("刷新数据失败，请稍后重试");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className={`p-6 h-full flex items-center justify-center ${theme === 'dark' ? 'bg-gray-900 text-white' : 'bg-white text-gray-900'}`}>
        <div className="flex flex-col items-center">
          <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="mt-4 text-lg">加载数据中...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`p-6 h-full flex flex-col ${theme === 'dark' ? 'bg-gray-900 text-white' : 'bg-white text-gray-900'}`}>
      {/* 页面标题 */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">信息价查询</h1>
        <button
          onClick={handleRefresh}
          className={`flex items-center px-4 py-2 rounded-lg ${
            theme === 'dark' 
              ? 'bg-gray-800 hover:bg-gray-700 text-white' 
              : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
          } transition duration-200`}
        >
          <i className="fas fa-sync-alt mr-2"></i>
          刷新数据
        </button>
      </div>
      
      {/* 筛选条件区域 */}
      <motion.div 
        className={`mb-6 p-4 rounded-xl ${
          theme === 'dark' ? 'bg-gray-800' : 'bg-gray-50'
        }`}
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* 搜索框 */}
          <div>
            <label className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
              材料名称
            </label>
            <div className="relative">
              <input
                type="text"
                placeholder="请输入材料名称"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className={`w-full pl-10 pr-3 py-2 border rounded-lg ${
                  theme === 'dark' 
                    ? 'border-gray-600 bg-gray-700 text-white' 
                    : 'border-gray-200 bg-white text-gray-900'
                } focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition duration-200`}
              />
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <i className="fas fa-search text-gray-400"></i>
              </div>
            </div>
          </div>
          
          {/* 类别筛选 */}
          <div>
            <label className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
              材料类别
            </label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className={`w-full pl-3 pr-10 py-2 border rounded-lg appearance-none ${
                theme === 'dark' 
                  ? 'border-gray-600 bg-gray-700 text-white' 
                  : 'border-gray-200 bg-white text-gray-900'
              } focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition duration-200`}
            >
              {categories.map(category => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-400">
              <i className="fas fa-chevron-down text-xs"></i>
            </div>
          </div>
          
          {/* 地区筛选 */}
          <div>
            <label className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
              地区
            </label>
            <select
              value={selectedRegion}
              onChange={(e) => setSelectedRegion(e.target.value)}
              className={`w-full pl-3 pr-10 py-2 border rounded-lg appearance-none ${
                theme === 'dark' 
                  ? 'border-gray-600 bg-gray-700 text-white' 
                  : 'border-gray-200 bg-white text-gray-900'
              } focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition duration-200`}
            >
              {regions.map(region => (
                <option key={region} value={region}>
                  {region}
                </option>
              ))}
            </select>
          </div>
          
          {/* 日期范围 */}
          <div>
            <label className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
              发布日期
            </label>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="date"
                value={dateRange.start}
                onChange={(e) => setDateRange({...dateRange, start: e.target.value})}
                className={`w-full pl-3 pr-3 py-2 border rounded-lg ${
                  theme === 'dark' 
                    ? 'border-gray-600 bg-gray-700 text-white' 
                    : 'border-gray-200 bg-white text-gray-900'
                } focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition duration-200`}
              />
              <input
                type="date"
                value={dateRange.end}
                onChange={(e) => setDateRange({...dateRange, end: e.target.value})}
                className={`w-full pl-3 pr-3 py-2 border rounded-lg ${
                  theme === 'dark' 
                    ? 'border-gray-600 bg-gray-700 text-white' 
                    : 'border-gray-200 bg-white text-gray-900'
                } focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition duration-200`}
              />
            </div>
          </div>
        </div>
        
        {/* 重置按钮 */}
        <div className="mt-4 flex justify-end">
          <button
            onClick={() => {
              setSearchTerm("");
              setSelectedCategory("全部");
              setSelectedRegion("全部");
              setDateRange({ start: "", end: "" });
            }}
            className={`px-4 py-2 text-sm ${
              theme === 'dark' 
                ? 'text-gray-300 hover:text-white' 
                : 'text-gray-600 hover:text-gray-900'
            } transition duration-200`}
          >
            <i className="fas fa-redo-alt mr-1"></i> 重置筛选条件
          </button>
        </div>
      </motion.div>
      
      {/* 数据表格区域 */}
      <div className="flex-1 overflow-auto">
        {filteredData.length === 0 ? (
          <Empty message="暂无符合条件的数据" />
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
                    地区
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    价格 ({filteredData[0]?.unit || ''})
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    发布日期
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    来源
                  </th>
                </tr>
              </thead>
              <tbody className={`divide-y divide-gray-200 dark:divide-gray-700 ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'}`}>
                {filteredData.map((item) => (
                  <motion.tr 
                    key={item.id}
                    className={`hover:bg-gray-50 dark:hover:bg-gray-750 transition-colors duration-150`}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      {item.name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                      {item.category}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                      {item.region}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <span className="font-medium text-blue-500">
                        {item.price.toLocaleString()} {item.unit}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                      {item.publishDate}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                      {item.source}
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}