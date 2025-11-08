import React, { useEffect, useState } from 'react';
import { useFilter } from '../context/FilterContext';
import { metadataService } from '../services/api';
import { useTranslation } from 'react-i18next';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { parseISO } from 'date-fns';
import { useNotification } from './Notification';

export const FilterBar: React.FC = () => {
  const { t, i18n } = useTranslation();
  const { tempFilters, updateFilter, applyFilters, clearFilters } = useFilter();
  const { show } = useNotification();
  const [stores, setStores] = useState<any[]>([]);
  const [channels, setChannels] = useState<any[]>([]);
  const [paymentTypes, setPaymentTypes] = useState<any[]>([]);

  useEffect(() => {
    loadMetadata();
  }, []);

  const loadMetadata = async () => {
    try {
      const [storesRes, channelsRes, paymentRes] = await Promise.all([
        metadataService.getStores(),
        metadataService.getChannels(),
        metadataService.getPaymentTypes(),
      ]);
      if (storesRes.data.success) {
        setStores(storesRes.data.data || []);
      }
      if (channelsRes.data.success) {
        setChannels(channelsRes.data.data || []);
      }
      if (paymentRes.data.success) {
        setPaymentTypes(paymentRes.data.data || []);
      }
    } catch (err) {
      console.error('Erro ao carregar metadados:', err);
    }
  };


  const handleClear = () => {
    clearFilters();
    show({ type: 'success', title: t('notifications.success'), message: t('notifications.filtersCleared') });
  };

  return (
    <div className="bg-white rounded-lg shadow p-3 sm:p-4 mb-4 sm:mb-6">
      {/* Linha 1: Filtros principais */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2 sm:gap-4 mb-3 sm:mb-4">
        <div>
          <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">{t('filters.startDate')}</label>
          <DatePicker
            selected={tempFilters.startDate ? parseISO(tempFilters.startDate) : null}
            onChange={(date: Date | null) => {
              if (date) {
                const today = new Date();
                today.setHours(23, 59, 59, 999);

                // clamp para hoje
                const chosen = date > today ? today : date;
                const newStart = chosen.toISOString().split('T')[0];
                updateFilter('startDate', newStart);
                // Garantir startDate <= endDate
                if (tempFilters.endDate) {
                  const end = parseISO(tempFilters.endDate);
                  if (chosen > end) {
                    updateFilter('endDate', newStart);
                  }
                }
              } else {
                updateFilter('startDate', undefined);
              }
            }}
            maxDate={new Date()}
            dateFormat={i18n.language === 'en' ? 'MM/dd/yyyy' : 'dd/MM/yyyy'}
            placeholderText={t('filters.startDate')}
            className="w-full px-2 sm:px-3 py-2 text-xs sm:text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 bg-white text-gray-900"
            wrapperClassName="w-full"
            isClearable
          />
        </div>
        <div>
          <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">{t('filters.endDate')}</label>
          <DatePicker
            selected={tempFilters.endDate ? parseISO(tempFilters.endDate) : null}
            onChange={(date: Date | null) => {
              if (date) {
                const today = new Date();
                today.setHours(23, 59, 59, 999);

                // clamp para hoje
                const chosen = date > today ? today : date;
                const newEnd = chosen.toISOString().split('T')[0];
                updateFilter('endDate', newEnd);
                // Garantir startDate <= endDate
                if (tempFilters.startDate) {
                  const start = parseISO(tempFilters.startDate);
                  if (chosen < start) {
                    updateFilter('startDate', newEnd);
                  }
                }
              } else {
                updateFilter('endDate', undefined);
              }
            }}
            maxDate={new Date()}
            dateFormat={i18n.language === 'en' ? 'MM/dd/yyyy' : 'dd/MM/yyyy'}
            placeholderText={t('filters.endDate')}
            className="w-full px-2 sm:px-3 py-2 text-xs sm:text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 bg-white text-gray-900"
            wrapperClassName="w-full"
            isClearable
          />
        </div>
        <div>
          <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">{t('filters.store')}</label>
          <select
            value={tempFilters.storeId || ''}
            onChange={(e) => updateFilter('storeId', e.target.value ? parseInt(e.target.value) : undefined)}
            className="w-full px-2 sm:px-3 py-2 text-xs sm:text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 bg-white text-gray-900"
          >
            <option value="">{t('filters.allStores')}</option>
            {stores.map((store) => (
              <option key={store.id} value={store.id}>
                {store.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">{t('filters.channel')}</label>
          <select
            value={tempFilters.channelId || ''}
            onChange={(e) => updateFilter('channelId', e.target.value ? parseInt(e.target.value) : undefined)}
            className="w-full px-2 sm:px-3 py-2 text-xs sm:text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 bg-white text-gray-900"
          >
            <option value="">{t('filters.allChannels')}</option>
            {channels.map((channel) => (
              <option key={channel.id} value={channel.id}>
                {channel.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">{t('filters.saleStatus')}</label>
          <select
            value={tempFilters.saleStatus || 'ALL'}
            onChange={(e) => updateFilter('saleStatus', e.target.value || 'ALL')}
            className="w-full px-2 sm:px-3 py-2 text-xs sm:text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 bg-white text-gray-900"
          >
            <option value="ALL">{t('filters.allStatuses')}</option>
            <option value="COMPLETED">{t('filters.completed')}</option>
            <option value="CANCELLED">{t('filters.cancelled')}</option>
          </select>
        </div>
        <div>
          <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">{t('filters.paymentType')}</label>
          <select
            value={tempFilters.paymentTypeId || ''}
            onChange={(e) => updateFilter('paymentTypeId', e.target.value ? parseInt(e.target.value) : undefined)}
            className="w-full px-2 sm:px-3 py-2 text-xs sm:text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 bg-white text-gray-900"
          >
            <option value="">{t('filters.allPaymentTypes')}</option>
            {paymentTypes.map((payment) => (
              <option key={payment.id} value={payment.id}>
                {payment.description}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Linha 2: Filtros de dia da semana e horário */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2 sm:gap-4">
        <div>
          <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">{t('filters.dayOfWeek')}</label>
          <select
            value={tempFilters.dayOfWeek ?? ''}
            onChange={(e) => updateFilter('dayOfWeek', e.target.value ? parseInt(e.target.value) : undefined)}
            className="w-full px-2 sm:px-3 py-2 text-xs sm:text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 bg-white text-gray-900"
          >
            <option value="">{t('filters.allDays')}</option>
            <option value="0">{t('filters.sunday')}</option>
            <option value="1">{t('filters.monday')}</option>
            <option value="2">{t('filters.tuesday')}</option>
            <option value="3">{t('filters.wednesday')}</option>
            <option value="4">{t('filters.thursday')}</option>
            <option value="5">{t('filters.friday')}</option>
            <option value="6">{t('filters.saturday')}</option>
          </select>
        </div>
        <div>
          <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">{t('filters.hourMin')}</label>
          <input
            type="number"
            min="0"
            max="23"
            value={tempFilters.hourMin ?? ''}
            onChange={(e) => {
              const value = e.target.value ? parseInt(e.target.value) : undefined;
              if (value === undefined) {
                updateFilter('hourMin', undefined);
              } else if (value < 0) {
                updateFilter('hourMin', 0);
              } else if (value > 23) {
                updateFilter('hourMin', 23);
              } else {
                updateFilter('hourMin', value);
              }
            }}
            placeholder="0"
            className="w-full px-2 sm:px-3 py-2 text-xs sm:text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 bg-white text-gray-900"
          />
        </div>
        <div>
          <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">{t('filters.hourMax')}</label>
          <input
            type="number"
            min="0"
            max="23"
            value={tempFilters.hourMax ?? ''}
            onChange={(e) => {
              const value = e.target.value ? parseInt(e.target.value) : undefined;
              if (value === undefined) {
                updateFilter('hourMax', undefined);
              } else if (value < 0) {
                updateFilter('hourMax', 0);
              } else if (value > 23) {
                updateFilter('hourMax', 23);
              } else {
                updateFilter('hourMax', value);
              }
            }}
            placeholder="23"
            className="w-full px-2 sm:px-3 py-2 text-xs sm:text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 bg-white text-gray-900"
          />
        </div>
        {/* Botões de ação */}
        <div className="col-span-1 sm:col-span-2 lg:col-span-2 flex items-end gap-2">
          <button
            type="button"
            onClick={() => {
              applyFilters();
              show({ type: 'success', title: t('notifications.success'), message: t('notifications.filtersApplied') });
            }}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white px-4 sm:px-6 py-2 rounded text-xs sm:text-sm font-medium transition cursor-pointer"
          >
            {t('filters.apply')}
          </button>
          <button
            type="button"
            onClick={handleClear}
            className="w-full bg-gray-200 hover:bg-gray-300 text-gray-800 px-4 sm:px-6 py-2 rounded text-xs sm:text-sm font-medium transition cursor-pointer"
          >
            {t('filters.clear')}
          </button>
        </div>
      </div>
    </div>
  );
}