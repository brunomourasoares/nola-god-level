import React from 'react';
import { useTranslation } from 'react-i18next';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  limit: number;
  onPageChange: (page: number) => void;
  alwaysShow?: boolean;
}

export const Pagination: React.FC<PaginationProps> = ({
  currentPage,
  totalPages,
  totalItems,
  limit,
  onPageChange,
  alwaysShow = false,
}) => {
  const { t } = useTranslation();
  const startItem = (currentPage - 1) * limit + 1;
  const endItem = Math.min(currentPage * limit, totalItems);

  if (!alwaysShow && totalPages <= 1) {
    return null;
  }

  const pages: (number | string)[] = [];
  const maxPagesToShow = 5;

  if (totalPages <= maxPagesToShow) {
    for (let i = 1; i <= totalPages; i++) {
      pages.push(i);
    }
  } else {
    if (currentPage <= 3) {
      for (let i = 1; i <= 3; i++) {
        pages.push(i);
      }
      pages.push('...');
      pages.push(totalPages);
    } else if (currentPage >= totalPages - 2) {
      pages.push(1);
      pages.push('...');
      for (let i = totalPages - 2; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      pages.push(1);
      pages.push('...');
      pages.push(currentPage - 1);
      pages.push(currentPage);
      pages.push(currentPage + 1);
      pages.push('...');
      pages.push(totalPages);
    }
  }

  return (
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-6 p-4 bg-white rounded-lg shadow">
      <div className="text-xs sm:text-sm text-gray-600">
        {t('pagination.showing')} <span className="font-semibold">{startItem}</span> {t('pagination.to')}{' '}
        <span className="font-semibold">{endItem}</span> {t('pagination.of')}{' '}
        <span className="font-semibold">{totalItems}</span> {t('pagination.records')}
      </div>

      <div className="flex items-center gap-1 sm:gap-2">
        {/* Botão Anterior */}
        <button
          type="button"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
          className="px-3 py-1.5 rounded-md border border-gray-300 bg-gray-100 hover:bg-gray-200 text-xs sm:text-sm font-medium disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
        >
          {t('pagination.previous')}
        </button>

        {/* Números de página */}
        {pages.map((page, idx) =>
          typeof page === 'number' ? (
            <button
              type="button"
              key={page}
              onClick={() => onPageChange(page)}
              className={`px-3 py-1.5 rounded-md text-xs sm:text-sm font-medium cursor-pointer disabled:cursor-not-allowed transition-colors border focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                page === currentPage
                  ? 'border-blue-600 bg-blue-600 text-white'
                  : 'border-gray-300 bg-gray-100 hover:bg-gray-200 text-gray-800'
              }`}
            >
              {page}
            </button>
          ) : (
            <span key={idx} className="px-2 py-1 text-xs sm:text-sm text-gray-400">{page}</span>
          )
        )}

        {/* Botão Próximo */}
        <button
          type="button"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          className="px-3 py-1.5 rounded-md border border-gray-300 bg-gray-100 hover:bg-gray-200 text-xs sm:text-sm font-medium disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
        >
          {t('pagination.next')}
        </button>
      </div>
    </div>
  );
};
