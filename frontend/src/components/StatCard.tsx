import React, { useState } from 'react';

interface StatCardProps {
  title: string;
  value: string | number;
  icon?: React.ReactNode;
  trend?: number;
}

export const StatCard: React.FC<StatCardProps> = ({ title, value, icon, trend }) => {
  const [showTooltip, setShowTooltip] = useState(false);
  const formattedValue = typeof value === 'number' ? value.toLocaleString() : value;

  return (
    <div className="bg-white rounded-lg shadow p-3 sm:p-6 border-l-4 border-blue-500">
      <div className="flex items-center justify-between gap-2 sm:gap-4">
        <div className="flex-1 min-w-0">
          <p className="text-gray-600 text-xs sm:text-sm font-medium truncate">{title}</p>
          <div
            className="relative"
            onMouseEnter={() => setShowTooltip(true)}
            onMouseLeave={() => setShowTooltip(false)}
          >
            <p className="text-xl sm:text-3xl font-bold text-gray-900 mt-1 sm:mt-2 truncate cursor-help hover:opacity-75 transition-opacity">
              {formattedValue}
            </p>
            {showTooltip && (
              <div className="absolute bottom-full left-0 mb-2 bg-gray-800 text-white text-xs sm:text-sm px-3 py-2 rounded whitespace-nowrap z-10 shadow-lg">
                {formattedValue}
              </div>
            )}
          </div>
          {trend !== undefined && (
            <p className={`text-xs sm:text-sm mt-1 sm:mt-2 ${trend >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {trend >= 0 ? '↑' : '↓'} {Math.abs(trend)}%
            </p>
          )}
        </div>
        {icon && <div className="text-2xl sm:text-3xl text-blue-500 flex-shrink-0">{icon}</div>}
      </div>
    </div>
  );
};
