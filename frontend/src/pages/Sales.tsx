import React, { useEffect, useState } from 'react';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { ErrorAlert } from '../components/ErrorAlert';
import { FilterBar } from '../components/FilterBar';
import { FilterInfo } from '../components/FilterInfo';
import { Table } from '../components/Table';
import { Pagination } from '../components/Pagination';
import { useFilter } from '../context/FilterContext';
import { salesService } from '../services/api';
import { parseApiError } from '../services/api';
import { exportToCSV } from '../utils/export';
import { Head } from '../components/Head';
import { useTranslation } from 'react-i18next';
import { useNotification } from '../components/Notification';

export const Sales: React.FC = () => {
  const { t } = useTranslation();
  const { filters } = useFilter();
  const { show } = useNotification();
  const [sales, setSales] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [limit, setLimit] = useState(50);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setCurrentPage(1);
  }, [filters.startDate, filters.endDate, filters.storeId, filters.channelId, filters.saleStatus, filters.paymentTypeId, filters.dayOfWeek, filters.hourMin, filters.hourMax, filters.sortBy, filters.sortOrder]);

  useEffect(() => {
    fetchSales();
  }, [filters.startDate, filters.endDate, filters.storeId, filters.channelId, filters.saleStatus, filters.paymentTypeId, filters.dayOfWeek, filters.hourMin, filters.hourMax, filters.sortBy, filters.sortOrder, currentPage, limit]);

  const fetchSales = async () => {
    try {
      setLoading(true);
      setError(null);
      const offset = (currentPage - 1) * limit;
      const res = await salesService.getSales(
        filters.startDate,
        filters.endDate,
        filters.storeId,
        filters.channelId,
        filters.saleStatus,
        filters.paymentTypeId,
        limit,
        offset,
        filters.dayOfWeek,
        filters.hourMin,
        filters.hourMax,
        filters.sortBy,
        filters.sortOrder
      );
      if (res.data.success) {
        setSales(res.data.data?.items || []);
        setTotal(res.data.data?.total || 0);
        setTotalPages(res.data.data?.totalPages || 1);
        setCurrentPage(res.data.data?.page || 1);
      } else {
        setError(res.data.error || t('common.error'));
      }
    } catch (err: any) {
      const msg = parseApiError(err, t);
      setError(msg);
      show({ type: 'error', title: t('notifications.error'), message: msg });
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    { key: 'id', label: t('sales.id'), sortable: true },
    { key: 'customer_name', label: t('sales.customer'), sortable: true },
    { key: 'total_amount', label: t('sales.value'), format: (v: number) => new Intl.NumberFormat(t('common.lang') === 'en' ? 'en-US' : 'pt-BR', { style: 'currency', currency: 'BRL' }).format(v || 0), sortable: true },
    { key: 'created_at', label: t('sales.date'), format: (v: string) => new Intl.DateTimeFormat(t('common.lang') === 'en' ? 'en-US' : 'pt-BR', { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' }).format(new Date(v)), sortable: true },
    { key: 'sale_status_desc', label: t('sales.status'), sortable: true },
  ];

  if (loading) return <LoadingSpinner text={t('sales.loading')} />;

  return (
    <>
      <Head title={`ChefBI - ${t('sales.title')}`} description={t('sales.overview')} />
      <div className="space-y-4 sm:space-y-6 p-4 sm:p-6">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-gray-900">{t('sales.title')}</h2>
          <p className="text-sm sm:text-base text-gray-600 mt-1">{t('sales.overview')} (Total: {total})</p>
        </div>
        <div className="flex flex-wrap gap-2 sm:gap-3">

          <button
            type="button"
            onClick={() => {
              try {
                if (sales.length > 0) {
                  const currencyFormatter = new Intl.NumberFormat(t('common.lang') === 'en' ? 'en-US' : 'pt-BR', { style: 'currency', currency: 'BRL' });
                  const dateFormatter = new Intl.DateTimeFormat(t('common.lang') === 'en' ? 'en-US' : 'pt-BR', { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' });

                  const exportData = sales.map((s) => ({
                    [t('sales.id')]: s.id,
                    [t('sales.customer')]: s.customer_name,
                    [t('sales.value')]: currencyFormatter.format(s.total_amount),
                    [t('sales.date')]: dateFormatter.format(new Date(s.created_at)),
                    [t('sales.status')]: s.sale_status_desc ? s.sale_status_desc.charAt(0).toUpperCase() + s.sale_status_desc.slice(1).toLowerCase() : '',
                  }));
                  exportToCSV(exportData, `vendas-${new Date().toISOString().split('T')[0]}`);
                  show({ type: 'success', title: t('notifications.success'), message: t('notifications.exportCsvOk') });
                } else {
                  show({ type: 'warning', title: t('notifications.warning'), message: t('common.noData') });
                }
              } catch (err: any) {
                show({ type: 'error', title: t('notifications.error'), message: err?.message || 'Erro ao exportar CSV' });
              }
            }}
            className="bg-green-600 hover:bg-green-700 text-white px-3 sm:px-4 py-2 rounded text-xs sm:text-sm font-medium transition flex items-center gap-1 cursor-pointer"
          >
            <span aria-label="CSV" title="CSV" style={{ display: 'flex', alignItems: 'center' }}>
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                <path d="M14 2v6h6"></path>
              </svg>
            </span>
            {t('sales.exportCsv')}
          </button>
        </div>
        {error && <ErrorAlert error={error} onRetry={fetchSales} />}
        <FilterBar />
        <div className="flex items-center gap-2 sm:gap-4">
          <label className="text-xs sm:text-sm text-gray-700 font-medium">
            {t('sales.itemsPerPage')}
          </label>
          <select
            value={limit}
            onChange={(e) => {
              setLimit(parseInt(e.target.value));
              setCurrentPage(1);
            }}
            className="px-2 sm:px-3 py-1 sm:py-2 text-xs sm:text-sm rounded-md border border-gray-300 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value={10}>10</option>
            <option value={25}>25</option>
            <option value={50}>50</option>
            <option value={100}>100</option>
          </select>
        </div>
        <div className="flex items-center justify-between">
          <h3 className="text-lg sm:text-xl font-semibold text-gray-900">{t('sales.registeredSales')}</h3>
          <FilterInfo chartType="sales" />
        </div>
        <Table title="" columns={columns} data={sales} />
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={total}
          limit={limit}
          onPageChange={(page) => setCurrentPage(page)}
        />
      </div>
    </>
  );
};
