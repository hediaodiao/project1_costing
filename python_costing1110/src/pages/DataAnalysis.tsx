import { useState, useEffect } from "react";
import { useTheme } from "@/hooks/useTheme";
import { motion } from "framer-motion";
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, 
  Legend, ResponsiveContainer, BarChart, Bar, AreaChart, Area
} from 'recharts';

// 模拟历史价格数据
const mockPriceHistory = [
  { month: '2023-01', 钢材: 5200, 水泥: 580, 砂石: 180 },
  { month: '2023-02', 钢材: 5300, 水泥: 590, 砂石: 185 },
  { month: '2023-03', 钢材: 5400, 水泥: 600, 砂石: 190 },
  { month: '2023-04', 钢材: 5350, 水泥: 595, 砂石: 188 },
  { month: '2023-05', 钢材: 5300, 水泥: 590, 砂石: 185 },
  { month: '2023-06', 钢材: 5250, 水泥: 585, 砂石: 182 },
  { month: '2023-07', 钢材: 5200, 水泥: 580, 砂石: 180 },
  { month: '2023-08', 钢材: 5150, 水泥: 575, 砂石: 178 },
  { month: '2023-09', 钢材: 5100, 水泥: 570, 砂石: 175 },
  { month: '2023-10', 钢材: 5150, 水泥: 575, 砂石: 178 },
  { month: '2023-11', 钢材: 5200, 水泥: 580, 砂石: 180 },
];

// 模拟不同地区价格对比
const mockRegionComparison = [
  { name: '钢材', 深圳: 5200, 广州: 5150, 佛山: 5100, 东莞: 5180 },
  { name: '水泥', 深圳: 580, 广州: 570, 佛山: 560, 东莞: 575 },
  { name: '砂石', 深圳: 180, 广州: 175, 佛山: 170, 东莞: 178 },
  { name: '瓷砖', 深圳: 85, 广州: 82, 佛山: 80, 东莞: 83 },
];

// 模拟材料类别分布
const mockCategoryDistribution = [
  { name: '钢材', value: 35 },
  { name: '水泥及制品', value: 25 },
  { name: '砂石', value: 15 },
  { name: '墙体材料', value: 10 },
  { name: '装饰材料', value: 15 },
];

export default function DataAnalysis() {
  const { theme } = useTheme();
  const [chartType, setChartType] = useState<'line' | 'bar' | 'area'>('line');
  const [selectedMaterials, setSelectedMaterials] = useState<string[]>(['钢材', '水泥']);
  const [dateRange, setDateRange] = useState({ start: '2023-01', end: '2023-11' });
  
  // 处理材料选择变化
  const handleMaterialToggle = (material: string) => {
    setSelectedMaterials(prev => 
      prev.includes(material)
        ? prev.filter(m => m !== material)
        : [...prev, material]
    );
  };
  
  // 根据日期范围过滤数据
  const filteredData = mockPriceHistory.filter(item => 
    item.month >= dateRange.start && item.month <= dateRange.end
  );
  
  // 根据选中的材料过滤数据
  const getChartData = () => {
    return filteredData.map(item => {
      const filteredItem: any = { month: item.month };
      selectedMaterials.forEach(material => {
        if (item[material as keyof typeof item] !== undefined) {
          filteredItem[material] = item[material as keyof typeof item];
        }
      });
      return filteredItem;
    });
  };
  
  // 获取图表配置
  const renderChart = () => {
    const data = getChartData();
    
    if (chartType === 'line') {
      return (
        <LineChart data={data} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={theme === 'dark' ? '#374151' : '#e5e7eb'} />
          <XAxis dataKey="month" stroke={theme === 'dark' ? '#9ca3af' : '#6b7280'} />
          <YAxis stroke={theme === 'dark' ? '#9ca3af' : '#6b7280'} />
          <Tooltip 
            contentStyle={{ 
              backgroundColor: theme === 'dark' ? '#1f2937' : 'white',
              borderColor: theme === 'dark' ? '#374151' : '#e5e7eb',
              color: theme === 'dark' ? 'white' : 'black'
            }} 
          />
          <Legend />
          {selectedMaterials.map((material, index) => (
            <Line 
              key={material} 
              type="monotone" 
              dataKey={material} 
              stroke={['#3b82f6', '#10b981', '#f59e0b'][index % 3]} 
              strokeWidth={2}
              activeDot={{ r: 8 }} 
            />
          ))}
        </LineChart>
      );
    } else if (chartType === 'bar') {
      return (
        <BarChart data={data} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={theme === 'dark' ? '#374151' : '#e5e7eb'} />
          <XAxis dataKey="month" stroke={theme === 'dark' ? '#9ca3af' : '#6b7280'} />
          <YAxis stroke={theme === 'dark' ? '#9ca3af' : '#6b7280'} />
          <Tooltip 
            contentStyle={{ 
              backgroundColor: theme === 'dark' ? '#1f2937' : 'white',
              borderColor: theme === 'dark' ? '#374151' : '#e5e7eb',
              color: theme === 'dark' ? 'white' : 'black'
            }} 
          />
          <Legend />
          {selectedMaterials.map((material, index) => (
            <Bar 
              key={material} 
              dataKey={material} 
              fill={['#3b82f6', '#10b981', '#f59e0b'][index % 3]} 
            />
          ))}
        </BarChart>
      );
    } else {
      return (
        <AreaChart data={data} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={theme === 'dark' ? '#374151' : '#e5e7eb'} />
          <XAxis dataKey="month" stroke={theme === 'dark' ? '#9ca3af' : '#6b7280'} />
          <YAxis stroke={theme === 'dark' ? '#9ca3af' : '#6b7280'} />
          <Tooltip 
            contentStyle={{ 
              backgroundColor: theme === 'dark' ? '#1f2937' : 'white',
              borderColor: theme === 'dark' ? '#374151' : '#e5e7eb',
              color: theme === 'dark' ? 'white' : 'black'
            }} 
          />
          <Legend />
          {selectedMaterials.map((material, index) => (
            <Area 
              key={material} 
              type="monotone" 
              dataKey={material} 
              stroke={['#3b82f6', '#10b981', '#f59e0b'][index % 3]} 
              fill={['rgba(59, 130, 246, 0.2)', 'rgba(16, 185, 129, 0.2)', 'rgba(245, 158, 11, 0.2)'][index % 3]} 
            />
          ))}
        </AreaChart>
      );
    }
  };

  return (
    <div className={`p-6 h-full flex flex-col ${theme === 'dark' ? 'bg-gray-900 text-white' : 'bg-white text-gray-900'}`}>
      {/* 页面标题 */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold">数据分析</h1>
        <p className={`mt-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
          多维度分析工程造价数据趋势和对比
        </p>
      </div>
      
      {/* 图表分析区域 */}
      <div className={`rounded-xl overflow-hidden shadow-md mb-8 ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'}`}>
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-semibold mb-4">价格趋势分析</h2>
          
          {/* 图表控制选项 */}
          <div className="flex flex-wrap items-center gap-4 mb-6">
            {/* 图表类型选择 */}
            <div className={`p-1 rounded-lg ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-100'}`}>
              <button
                className={`px-4 py-1.5 rounded-md text-sm font-medium ${
                  chartType === 'line' 
                    ? 'bg-blue-500 text-white' 
                    : `${theme === 'dark' ? 'text-gray-300 hover:text-white' : 'text-gray-700 hover:text-gray-900'}`
                } transition duration-200`}
                onClick={() => setChartType('line')}
              >
                折线图
              </button>
              <button
                className={`px-4 py-1.5 rounded-md text-sm font-medium ${
                  chartType === 'bar' 
                    ? 'bg-blue-500 text-white' 
                    : `${theme === 'dark' ? 'text-gray-300 hover:text-white' : 'text-gray-700 hover:text-gray-900'}`
                } transition duration-200`}
                onClick={() => setChartType('bar')}
              >
                柱状图
              </button>
              <button
                className={`px-4 py-1.5 rounded-md text-sm font-medium ${
                  chartType === 'area' 
                    ? 'bg-blue-500 text-white' 
                    : `${theme === 'dark' ? 'text-gray-300 hover:text-white' : 'text-gray-700 hover:text-gray-900'}`
                } transition duration-200`}
                onClick={() => setChartType('area')}
              >
                面积图
              </button>
            </div>
            
            {/* 材料选择 */}
            <div className="flex flex-wrap items-center gap-2">
              {['钢材', '水泥', '砂石'].map(material => (
                <label key={material} className="flex items-center">
                  <input
                    type="checkbox"
                    checked={selectedMaterials.includes(material)}
                    onChange={() => handleMaterialToggle(material)}
                    className={`form-checkbox h-4 w-4 rounded ${
                      theme === 'dark' ? 'text-blue-500 border-gray-600' : 'text-blue-500 border-gray-300'
                    } focus:ring-blue-500`}
                  />
                  <span className={`ml-2 text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                    {material}
                  </span>
                </label>
              ))}
            </div>
            
            {/* 日期范围选择 */}
            <div className="ml-auto flex items-center gap-2">
              <select
                value={dateRange.start}
                onChange={(e) => setDateRange({...dateRange, start: e.target.value})}
                className={`px-3 py-1.5 text-sm border rounded-md ${
                  theme === 'dark' 
                    ? 'border-gray-600 bg-gray-700 text-white' 
                    : 'border-gray-200 bg-white text-gray-900'
                } focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition duration-200`}
              >
                {['2023-01', '2023-02', '2023-03', '2023-04', '2023-05', '2023-06', '2023-07', '2023-08', '2023-09', '2023-10', '2023-11'].map(month => (
                  <option key={month} value={month}>{month}</option>
                ))}
              </select>
              <span className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>至</span>
              <select
                value={dateRange.end}
                onChange={(e) => setDateRange({...dateRange, end: e.target.value})}
                className={`px-3 py-1.5 text-sm border rounded-md ${
                  theme === 'dark' 
                    ? 'border-gray-600 bg-gray-700 text-white' 
                    : 'border-gray-200 bg-white text-gray-900'
                } focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition duration-200`}
              >
                {['2023-01', '2023-02', '2023-03', '2023-04', '2023-05', '2023-06', '2023-07', '2023-08', '2023-09', '2023-10', '2023-11'].map(month => (
                  <option key={month} value={month}>{month}</option>
                ))}
              </select>
            </div>
          </div>
          
          {/* 图表容器 */}
          <div className="h-[400px]">
            <ResponsiveContainer width="100%" height="100%">
              {renderChart()}
            </ResponsiveContainer>
          </div>
        </div>
      </div>
      
      {/* 对比分析区域 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* 地区价格对比 */}
        <motion.div 
          className={`rounded-xl overflow-hidden shadow-md ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'}`}
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <div className="p-6">
            <h2 className="text-lg font-semibold mb-4">地区价格对比</h2>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={mockRegionComparison}
                  margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                  layout="vertical"
                >
                  <CartesianGrid strokeDasharray="3 3" stroke={theme === 'dark' ? '#374151' : '#e5e7eb'} />
                  <XAxis type="number" stroke={theme === 'dark' ? '#9ca3af' : '#6b7280'} />
                  <YAxis dataKey="name" type="category" stroke={theme === 'dark' ? '#9ca3af' : '#6b7280'} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: theme === 'dark' ? '#1f2937' : 'white',
                      borderColor: theme === 'dark' ? '#374151' : '#e5e7eb',
                      color: theme === 'dark' ? 'white' : 'black'
                    }} 
                  />
                  <Legend />
                  <Bar dataKey="深圳" fill="#3b82f6" />
                  <Bar dataKey="广州" fill="#10b981" />
                  <Bar dataKey="佛山" fill="#f59e0b" />
                  <Bar dataKey="东莞" fill="#ef4444" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </motion.div>
        
        {/* 材料类别分布 */}
        <motion.div 
          className={`rounded-xl overflow-hidden shadow-md ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'}`}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
        >
          <div className="p-6">
            <h2 className="text-lg font-semibold mb-4">材料类别分布</h2>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={mockCategoryDistribution}
                  margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke={theme === 'dark' ? '#374151' : '#e5e7eb'} />
                  <XAxis dataKey="name" stroke={theme === 'dark' ? '#9ca3af' : '#6b7280'} />
                  <YAxis stroke={theme === 'dark' ? '#9ca3af' : '#6b7280'} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: theme === 'dark' ? '#1f2937' : 'white',
                      borderColor: theme === 'dark' ? '#374151' : '#e5e7eb',
                      color: theme === 'dark' ? 'white' : 'black'
                    }}
                    formatter={(value) => [`${value}%`, '占比']}
                  />
                  <Area type="monotone" dataKey="value" stroke="#8884d8" fill="#8884d8" fillOpacity={0.3} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </motion.div>
      </div>
      
      {/* 数据洞察区域 */}
      <motion.div 
        className={`mt-8 p-6 rounded-xl shadow-md ${theme === 'dark' ? 'bg-gray-800' : 'bg-blue-50'}`}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.4 }}
      >
        <h2 className="text-lg font-semibold mb-4">数据洞察</h2>
        <ul className={`list-disc pl-5 space-y-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
          <li>钢材价格在2023年上半年呈上升趋势，下半年有所回落，整体保持稳定</li>
          <li>水泥价格波动较小，全年维持在570-600元/吨之间</li>
          <li>深圳地区的材料价格普遍高于周边城市，如广州、佛山和东莞</li>
          <li>钢材和水泥及制品是工程造价中占比最大的两类材料</li>
        </ul>
      </motion.div>
    </div>
  );
}