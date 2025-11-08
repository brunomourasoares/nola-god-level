import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';

interface FilterInfoProps {
  chartType: 'byDate' | 'byChannel' | 'topProducts' | 'sales' | 'margin' | 'analytics' | 'byDayOfWeek' | 'cancellationAnalysis' | 'churnAnalysis' | 'repeatCustomers' | 'discountAnalysis' | 'deliveryTimeAnalysis';
}

const FILTER_COMPATIBILITY = {
  byDate: {
    nameKey: 'filterInfo.salesByDateName',
    compatibleFilters: ['startDate', 'endDate', 'storeId', 'channelId', 'saleStatus', 'paymentTypeId'],
    incompatibleFilters: ['dayOfWeek', 'hourMin', 'hourMax'],
    reasonKey: 'filterInfo.salesByDateReason'
  },
  byChannel: {
    nameKey: 'filterInfo.salesByChannelName',
    compatibleFilters: ['startDate', 'endDate', 'storeId', 'saleStatus', 'paymentTypeId'],
    incompatibleFilters: ['channelId', 'dayOfWeek', 'hourMin', 'hourMax'],
    reasonKey: 'filterInfo.salesByChannelReason'
  },
  byDayOfWeek: {
    nameKey: 'filterInfo.salesByDayOfWeekName',
    compatibleFilters: ['startDate', 'endDate', 'storeId', 'channelId', 'saleStatus', 'paymentTypeId'],
    incompatibleFilters: ['dayOfWeek', 'hourMin', 'hourMax'],
    reasonKey: 'filterInfo.salesByDayOfWeekReason'
  },
  topProducts: {
    nameKey: 'filterInfo.topProductsName',
    compatibleFilters: ['startDate', 'endDate', 'storeId', 'channelId', 'saleStatus', 'paymentTypeId', 'dayOfWeek', 'hourMin', 'hourMax'],
    incompatibleFilters: [],
    reasonKey: 'filterInfo.topProductsReason'
  },
  sales: {
    nameKey: 'filterInfo.salesPageName',
    compatibleFilters: ['startDate', 'endDate', 'storeId', 'channelId', 'saleStatus', 'paymentTypeId', 'dayOfWeek', 'hourMin', 'hourMax'],
    incompatibleFilters: [],
    reasonKey: 'filterInfo.salesPageReason'
  },
  margin: {
    nameKey: 'filterInfo.marginPageName',
    compatibleFilters: ['startDate', 'endDate', 'storeId', 'channelId', 'saleStatus', 'paymentTypeId', 'dayOfWeek', 'hourMin', 'hourMax'],
    incompatibleFilters: [],
    reasonKey: 'filterInfo.marginPageReason'
  },
  analytics: {
    nameKey: 'filterInfo.analyticsPageName',
    compatibleFilters: ['startDate', 'endDate', 'storeId', 'channelId', 'saleStatus', 'paymentTypeId', 'dayOfWeek', 'hourMin', 'hourMax'],
    incompatibleFilters: [],
    reasonKey: 'filterInfo.analyticsPageReason'
  },
  cancellationAnalysis: {
    nameKey: 'filterInfo.cancellationAnalysisName',
    compatibleFilters: ['startDate', 'endDate', 'storeId', 'channelId', 'saleStatus', 'paymentTypeId'],
    incompatibleFilters: ['dayOfWeek', 'hourMin', 'hourMax'],
    reasonKey: 'filterInfo.cancellationAnalysisReason'
  },
  churnAnalysis: {
    nameKey: 'filterInfo.churnAnalysisName',
    compatibleFilters: ['startDate', 'endDate', 'storeId'],
    incompatibleFilters: ['channelId', 'saleStatus', 'paymentTypeId', 'dayOfWeek', 'hourMin', 'hourMax'],
    reasonKey: 'filterInfo.churnAnalysisReason'
  },
  repeatCustomers: {
    nameKey: 'filterInfo.repeatCustomersName',
    compatibleFilters: ['startDate', 'endDate', 'storeId'],
    incompatibleFilters: ['channelId', 'saleStatus', 'paymentTypeId', 'dayOfWeek', 'hourMin', 'hourMax'],
    reasonKey: 'filterInfo.repeatCustomersReason'
  },
  discountAnalysis: {
    nameKey: 'filterInfo.discountAnalysisName',
    compatibleFilters: ['startDate', 'endDate', 'storeId', 'channelId', 'saleStatus', 'paymentTypeId'],
    incompatibleFilters: ['dayOfWeek', 'hourMin', 'hourMax'],
    reasonKey: 'filterInfo.discountAnalysisReason'
  },
  deliveryTimeAnalysis: {
    nameKey: 'filterInfo.deliveryTimeAnalysisName',
    compatibleFilters: ['startDate', 'endDate', 'storeId', 'channelId'],
    incompatibleFilters: ['saleStatus', 'paymentTypeId', 'dayOfWeek', 'hourMin', 'hourMax'],
    reasonKey: 'filterInfo.deliveryTimeAnalysisReason'
  }
};

const FILTER_NAMES: { [key: string]: string } = {
  startDate: 'filterInfo.dataInitial',
  endDate: 'filterInfo.dataFinal',
  storeId: 'filterInfo.store',
  channelId: 'filterInfo.channel',
  saleStatus: 'filterInfo.saleStatus',
  paymentTypeId: 'filterInfo.paymentMethod',
  dayOfWeek: 'filterInfo.dayOfWeek',
  hourMin: 'filterInfo.hourMinimum',
  hourMax: 'filterInfo.hourMaximum'
};

export const FilterInfo: React.FC<FilterInfoProps> = ({ chartType }) => {
  const { t } = useTranslation();
  const [showInfo, setShowInfo] = useState(false);
  const info = FILTER_COMPATIBILITY[chartType];

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setShowInfo(!showInfo)}
        className="text-blue-500 hover:text-blue-700 ml-2 text-lg font-bold cursor-pointer transition"
        title={t('filterInfo.compatibleFilters')}
      >
        ⓘ
      </button>

      {showInfo && (
        <div className="absolute right-0 mt-2 w-96 bg-white rounded-lg shadow-xl border border-gray-200 p-4 z-10">
          <div className="mb-3">
            <h3 className="font-bold text-gray-900 mb-2">{t(info.nameKey)}</h3>
            <p className="text-sm text-gray-600 italic">{t(info.reasonKey)}</p>
          </div>

          <div className="mb-3">
            <h4 className="font-semibold text-green-700 text-sm mb-2">✅ {t('filterInfo.compatibleFilters')}:</h4>
            <div className="flex flex-wrap gap-2">
              {info.compatibleFilters.map((filter) => (
                <span
                  key={filter}
                  className="inline-block bg-green-100 text-green-800 text-xs px-2 py-1 rounded"
                >
                  {t(FILTER_NAMES[filter])}
                </span>
              ))}
            </div>
          </div>

          {info.incompatibleFilters.length > 0 && (
            <div>
              <h4 className="font-semibold text-red-700 text-sm mb-2">❌ {t('filterInfo.incompatibleFilters')}:</h4>
              <div className="flex flex-wrap gap-2">
                {info.incompatibleFilters.map((filter) => (
                  <span
                    key={filter}
                    className="inline-block bg-red-100 text-red-800 text-xs px-2 py-1 rounded line-through"
                  >
                    {t(FILTER_NAMES[filter])}
                  </span>
                ))}
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={() => setShowInfo(false)}
            className="mt-3 text-sm text-gray-600 hover:text-gray-900 font-medium"
          >
            {t('filterInfo.close')}
          </button>
        </div>
      )}
    </div>
  );
};
