import React, { useEffect, useState } from 'react';
import { Table } from '../components/Table';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { ErrorAlert } from '../components/ErrorAlert';
import { FilterBar } from '../components/FilterBar';
import { FilterInfo } from '../components/FilterInfo';
import { useFilter } from '../context/FilterContext';
import { salesService } from '../services/api';
import { parseApiError } from '../services/api';
import { exportToCSV } from '../utils/export';
import { Head } from '../components/Head';
import { useTranslation } from 'react-i18next';
import { Pagination } from '../components/Pagination';
import { useNotification } from '../components/Notification';

export const ProductMargin: React.FC = () => {
  const { t } = useTranslation();
  const { filters } = useFilter();
  const { show } = useNotification();
  const [margins, setMargins] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [limit, setLimit] = useState(50);

  useEffect(() => {
    setCurrentPage(1);
  }, [filters.startDate, filters.endDate, filters.storeId, filters.channelId, filters.saleStatus, filters.paymentTypeId, filters.dayOfWeek, filters.hourMin, filters.hourMax, filters.sortBy, filters.sortOrder]);

  useEffect(() => {
    fetchMarginData();
  }, [filters.startDate, filters.endDate, filters.storeId, filters.channelId, filters.saleStatus, filters.paymentTypeId, filters.dayOfWeek, filters.hourMin, filters.hourMax, filters.sortBy, filters.sortOrder, currentPage, limit]);

  const fetchMarginData = async () => {
    try {
      setLoading(true);
      setError(null);

      const offset = (currentPage - 1) * limit;
      const res = await salesService.getProductMargin(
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
        const d = res.data.data;
        if (Array.isArray(d)) {
          // API sem envelope paginado: aplicar paginação no cliente diretamente
          const totalCount = d.length;
          setTotal(totalCount);
          const pages = Math.max(1, Math.ceil(totalCount / limit));
          setTotalPages(pages);
          const start = offset;
          const end = Math.min(offset + limit, totalCount);
          setMargins(d.slice(start, end));
        } else {
          // API com envelope paginado do servidor
          setMargins(d?.items || []);
          setTotal(d?.total || 0);
          setTotalPages(d?.totalPages || 1);
          setCurrentPage(d?.page || currentPage);
        }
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

  if (loading) return <LoadingSpinner text={t('margin.loading')} />;

  return (
    <>
      <Head title={`ChefBI - ${t('margin.title')}`} description={t('margin.overview')} />
      <div className="space-y-4 sm:space-y-6 p-4 sm:p-6">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-gray-900">{t('margin.title')}</h2>
          <p className="text-sm sm:text-base text-gray-600 mt-1">{t('margin.overview')} (Total: {total})</p>
        </div>

        {/* Botões de ação */}
        <div className="flex flex-wrap gap-2 sm:gap-3">
          <button
            type="button"
            onClick={() => {
              try {
                if (margins.length > 0) {
                  const currencyFormatter = new Intl.NumberFormat(t('common.lang') === 'en' ? 'en-US' : 'pt-BR', { style: 'currency', currency: 'BRL' });

                  const exportData = margins.map((m) => ({
                    [t('margin.product')]: m.productName,
                    [t('margin.quantity')]: m.quantitySold,
                    [t('margin.revenue')]: currencyFormatter.format(m.totalRevenue || 0),
                    [t('margin.basePrice')]: currencyFormatter.format(m.avgBasePrice || 0),
                    [t('margin.unitPrice')]: currencyFormatter.format(m.avgUnitPrice || 0),
                    [t('margin.marginPercent')]: `${(m.estimatedMarginPercent || 0).toFixed(2)}%`,
                    [t('margin.marginValue')]: currencyFormatter.format(m.avgMarginValue || 0),
                  }));
                  exportToCSV(exportData, `margem-${new Date().toISOString().split('T')[0]}`);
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
            {t('margin.exportCsv')}
          </button>
        </div>

        {error && <ErrorAlert error={error} onRetry={fetchMarginData} />}

        <FilterBar />

        {/* Itens por página */}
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

        {margins.length > 0 && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg sm:text-xl font-semibold text-gray-900">{t('margin.productMargin')}</h3>
              <FilterInfo chartType="margin" />
            </div>
            <Table
              title=""
              columns={[
                { key: 'productName', label: t('margin.product'), sortable: true },
                { key: 'quantitySold', label: t('margin.quantity'), sortable: true },
                { key: 'totalRevenue', label: t('margin.revenue'), format: (v: number) => new Intl.NumberFormat(t('common.lang') === 'en' ? 'en-US' : 'pt-BR', { style: 'currency', currency: 'BRL' }).format(v || 0), sortable: true },
                { key: 'avgBasePrice', label: t('margin.basePrice'), format: (v: number) => new Intl.NumberFormat(t('common.lang') === 'en' ? 'en-US' : 'pt-BR', { style: 'currency', currency: 'BRL' }).format(v || 0), sortable: true },
                { key: 'avgUnitPrice', label: t('margin.unitPrice'), format: (v: number) => new Intl.NumberFormat(t('common.lang') === 'en' ? 'en-US' : 'pt-BR', { style: 'currency', currency: 'BRL' }).format(v || 0), sortable: true },
                { key: 'estimatedMarginPercent', label: t('margin.marginPercent'), format: (v: number) => `${(v || 0).toFixed(2)}%`, sortable: true },
                { key: 'avgMarginValue', label: t('margin.marginValue'), format: (v: number) => new Intl.NumberFormat(t('common.lang') === 'en' ? 'en-US' : 'pt-BR', { style: 'currency', currency: 'BRL' }).format(v || 0), sortable: true },
              ]}
              data={margins}
            />

            {/* Insights */}
            <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-6">
              <h4 className="text-lg font-bold text-blue-900 mb-4">{t('margin.infoTitle')}</h4>
              <div className="space-y-2 text-blue-800">
                {margins.length > 0 && (
                  <>
                    <p>
                      <strong>{t('margin.lowest')}:</strong> {margins[0].productName} ({(margins[0].estimatedMarginPercent || 0).toFixed(2)}%)
                    </p>
                    <p>
                      <strong>{t('margin.highest')}:</strong> {margins[margins.length - 1].productName} (
                      {(margins[margins.length - 1].estimatedMarginPercent || 0).toFixed(2)}%)
                    </p>
                    <p>
                      <strong>{t('margin.lessThan10')}:</strong> {margins.filter((m) => m.estimatedMarginPercent < 10).length} ({t('margin.reviewPrices')})
                    </p>
                  </>
                )}
              </div>
            </div>

            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              totalItems={total}
              limit={limit}
              onPageChange={(page) => setCurrentPage(page)}
              alwaysShow={true}
            />
          </div>
        )}
      </div>
    </>
  );
};
