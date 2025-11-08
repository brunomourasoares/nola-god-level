import React from 'react';
import {useTranslation} from 'react-i18next';
import {useFilter} from '../context/FilterContext';

interface TableProps {
  title: string;
  columns: Array<{
    key: string;
    label: string;
    format?: (value: any) => string;
    sortable?: boolean;
  }>;
  data: any[];
}

export const Table: React.FC<TableProps> = ({ title, columns, data }) => {
  const { t } = useTranslation();
  const { filters, setFilters } = useFilter();

  const handleSort = (key: string) => {
    const newSortOrder = filters.sortBy === key && filters.sortOrder === 'asc' ? 'desc' : 'asc';
    console.log('Sorting:', { key, oldSortBy: filters.sortBy, oldSortOrder: filters.sortOrder, newSortOrder });
    setFilters({
      ...filters,
      sortBy: key,
      sortOrder: newSortOrder,
    });
  };

  const getSortIcon = (key: string) => {
    if (filters.sortBy === key) {
      return filters.sortOrder === 'asc' ? ' ▲' : ' ▼';
    }
    return ' ⇅'; // Mostrar seta neutra para colunas não ordenadas
  };

  if (!data || data.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow p-3 sm:p-6">
        <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-4">{title}</h3>
        <p className="text-sm sm:text-base text-gray-500">{t('common.noData')}</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow overflow-hidden">
      <div className="p-3 sm:p-6 border-b border-gray-200">
        <h3 className="text-base sm:text-lg font-semibold text-gray-900">{title}</h3>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-100 text-gray-700">
            <tr className="border-b border-gray-200">
              {columns.map((column) => (
                <th
                  key={column.key}
                  onClick={() => column.sortable !== false && handleSort(column.key)}
                  className={`px-2 sm:px-6 py-2 sm:py-3 text-left text-xs font-medium uppercase tracking-wider ${
                    column.sortable !== false ? 'cursor-pointer hover:bg-gray-200 transition-colors' : ''
                  }`}
                >
                  <div className="flex items-center gap-1 whitespace-nowrap">
                    {column.label}
                    {column.sortable !== false && (
                      <span className="ml-1 text-xs">
                        {getSortIcon(column.key)}
                      </span>
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {data.map((row, idx) => (
              <tr key={idx} className="hover:bg-gray-50 transition-colors">
                {columns.map((column) => (
                  <td key={column.key} className="px-2 sm:px-6 py-2 sm:py-4 text-xs sm:text-sm text-gray-900">
                    {column.format ? column.format(row[column.key]) : row[column.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
