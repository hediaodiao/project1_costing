import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { useTheme } from "@/hooks/useTheme";

interface EmptyProps {
  message?: string;
  onClick?: () => void;
  showIcon?: boolean;
}

// Empty component
export function Empty({ 
  message = "暂无数据", 
  onClick, 
  showIcon = true 
}: EmptyProps) {
  const { theme } = useTheme();
  
  return (
    <div 
      className={cn(
        "flex flex-col items-center justify-center h-full p-8 text-center",
        theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
      )}
      onClick={onClick || (() => toast('Coming soon'))}
    >
      {showIcon && (
        <div className={`w-24 h-24 rounded-full flex items-center justify-center mb-6 ${theme === 'dark' ? 'bg-gray-800' : 'bg-gray-100'}`}>
          <i className="fas fa-folder-open text-4xl opacity-50"></i>
        </div>
      )}
      <h3 className="text-xl font-medium mb-2">{message}</h3>
      <p className={`max-w-md ${theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}`}>
        点击此处查看更多信息
      </p>
    </div>
  );
}