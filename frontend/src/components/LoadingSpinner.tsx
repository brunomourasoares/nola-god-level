import React from 'react';
import { useTranslation } from 'react-i18next';

interface LoadingSpinnerProps {
  text?: string;
}

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({ text }) => {
  const { t } = useTranslation();
  return (
    <div className="flex items-center justify-center p-4 sm:p-8 min-h-screen">
      <div className="flex flex-col items-center gap-2 sm:gap-4">
        <div className="w-10 sm:w-12 h-10 sm:h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
        <p className="text-sm sm:text-base text-gray-600 text-center">{text || t('common.loading')}</p>
      </div>
    </div>
  );
};
