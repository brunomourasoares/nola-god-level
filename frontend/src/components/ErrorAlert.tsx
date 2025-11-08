import React from 'react';
import { useTranslation } from 'react-i18next';

interface ErrorAlertProps {
  error: string;
  onRetry?: () => void;
}

export const ErrorAlert: React.FC<ErrorAlertProps> = ({ error, onRetry }) => {
  const { t } = useTranslation();
  return (
    <div className="bg-red-50 border border-red-200 rounded-lg p-3 sm:p-4 mb-4">
      <div className="flex items-start gap-2 sm:gap-3">
        <div className="text-red-600 font-bold text-base sm:text-lg flex-shrink-0">⚠️</div>
        <div className="flex-1 min-w-0">
          <p className="text-red-800 font-semibold text-sm sm:text-base">{t('common.error')}</p>
          <p className="text-red-700 text-xs sm:text-sm mt-1 break-words">{error}</p>
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="mt-2 text-red-600 hover:text-red-800 font-medium text-xs sm:text-sm underline"
            >
              {t('common.retry')}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
