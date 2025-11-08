import React, { useEffect, useState } from 'react';
import { Head } from '../components/Head';
import { StatCard } from '../components/StatCard';
import { Chart } from '../components/Chart';
import { FilterInfo } from '../components/FilterInfo';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { ErrorAlert } from '../components/ErrorAlert';
import { FilterBar } from '../components/FilterBar';
import { useFilter } from '../context/FilterContext';
import { salesService } from '../services/api';
import { parseApiError } from '../services/api';
import { exportToPDF, exportToCSV, formatSalesByDateForCSV, formatSalesByChannelForCSV, formatTopProductsForCSV } from '../utils/export';
import { useTranslation } from 'react-i18next';
import { useNotification } from '../components/Notification';

export const Dashboard: React.FC = () => {
  const { t } = useTranslation();
  const { filters } = useFilter();
  const { show } = useNotification();
  const [metrics, setMetrics] = useState<any>(null);
  const [byChannel, setByChannel] = useState<any[]>([]);
  const [byDate, setByDate] = useState<any[]>([]);
  const [topProducts, setTopProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchDashboardData();
  }, [filters.startDate, filters.endDate, filters.storeId, filters.channelId, filters.saleStatus, filters.paymentTypeId, filters.dayOfWeek, filters.hourMin, filters.hourMax]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);

      const [metricsRes, channelRes, dateRes, productsRes] = await Promise.all([
        salesService.getMetrics(filters.startDate, filters.endDate, filters.storeId, filters.channelId, filters.saleStatus, filters.paymentTypeId, filters.dayOfWeek, filters.hourMin, filters.hourMax),
        salesService.getByChannel(filters.startDate, filters.endDate, filters.storeId, filters.channelId, filters.saleStatus, filters.paymentTypeId, filters.dayOfWeek, filters.hourMin, filters.hourMax),
        salesService.getByDate(filters.startDate, filters.endDate, filters.storeId, filters.channelId, filters.saleStatus, filters.paymentTypeId, filters.dayOfWeek, filters.hourMin, filters.hourMax),
        salesService.getTopProducts(filters.startDate, filters.endDate, filters.storeId, filters.channelId, filters.saleStatus, filters.paymentTypeId, 10, filters.dayOfWeek, filters.hourMin, filters.hourMax),
      ]);

      if (metricsRes.data.success) setMetrics(metricsRes.data.data);
      if (channelRes.data.success) setByChannel(channelRes.data.data);
      if (dateRes.data.success) setByDate(dateRes.data.data);
      if (productsRes.data.success) setTopProducts(productsRes.data.data);
    } catch (err: any) {
      const msg = parseApiError(err, t);
      setError(msg);
      show({ type: 'error', message: msg });
    } finally {
      setLoading(false);
    }
  };

  const getCurrency = () => t('common.lang') === 'en' ? 'en-US' : 'pt-BR';

  if (loading) return <LoadingSpinner text={t('dashboard.loading')} />;

  return (
    <>
      <Head title="ChefBI - Dashboard" description={t('dashboard.metaDescription')} />
      <div className="space-y-4 sm:space-y-6 p-4 sm:p-6">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-gray-900">{t('dashboard.title')}</h2>
          <p className="text-sm sm:text-base text-gray-600 mt-1">{t('dashboard.overview')}</p>
        </div>

        {/* Botões de Export */}
        <div className="flex flex-wrap gap-2 sm:gap-3">
          {/* 1. PDF */}
          <button
            type="button"
            onClick={async () => {
              try {
                const today = new Date();
                const fmt = (d?: string) => (d ? new Date(d).toLocaleDateString(t('common.lang') === 'en' ? 'en-US' : 'pt-BR') : t('common.all'));
                const period = `${fmt(filters.startDate)} - ${fmt(filters.endDate)}`;
                const store = filters.storeId ? String(filters.storeId) : t('common.all');
                const channel = filters.channelId ? String(filters.channelId) : t('common.all');
                const status = filters.saleStatus && filters.saleStatus !== 'ALL' ? filters.saleStatus : t('common.all');
                const payment = filters.paymentTypeId ? String(filters.paymentTypeId) : t('common.all');
                const dayOfWeek = filters.dayOfWeek !== undefined ? String(filters.dayOfWeek) : t('common.all');
                const hourMin = filters.hourMin !== undefined ? String(filters.hourMin) : t('common.all');
                const hourMax = filters.hourMax !== undefined ? String(filters.hourMax) : t('common.all');

                const currencyFmt = new Intl.NumberFormat(t('common.lang') === 'en' ? 'en-US' : 'pt-BR', { style: 'currency', currency: 'BRL' });

                const today_str = today.toLocaleDateString(t('common.lang') === 'en' ? 'en-US' : 'pt-BR');
                const time_str = today.toLocaleTimeString(t('common.lang') === 'en' ? 'en-US' : 'pt-BR');
                const footerParts = [
                  `Data: ${today_str} ${time_str}`,
                  `Período: ${period}`,
                  `Loja: ${store}`,
                  `Canal: ${channel}`,
                  `Status: ${status}`,
                  `Pagamento: ${payment}`,
                  `Dia Semana: ${dayOfWeek}`,
                  `Hora Min: ${hourMin}`,
                  `Hora Max: ${hourMax}`
                ];
                const footerText = footerParts.join(' | ');

                const metricsData = metrics ? {
                  totalSales: { label: t('dashboard.totalSales'), value: String(metrics.totalSales || 0) },
                  revenue: { label: t('dashboard.revenue'), value: currencyFmt.format(metrics.totalRevenue || 0) },
                  averageTicket: { label: t('dashboard.averageTicket'), value: currencyFmt.format(metrics.averageTicket || 0) },
                  totalCustomers: { label: t('dashboard.totalCustomers'), value: String(metrics.totalCustomers || 0) },
                } : undefined;

                await exportToPDF('dashboard-content', `dashboard-${today.toISOString().split('T')[0]}`,
                  {
                    includeCover: false,
                    singlePage: true,
                    footerText: footerText,
                    pageLabel: t('pagination.page') || 'Página',
                    metricsData,
                  }
                );
                show({ type: 'success', title: t('notifications.success'), message: t('notifications.exportPdfOk') });
              } catch (err: any) {
                show({ type: 'error', title: t('notifications.error'), message: err?.message || 'Erro ao exportar PDF' });
              }
            }}
            className="bg-red-600 hover:bg-red-700 text-white px-3 sm:px-4 py-2 rounded text-xs sm:text-sm font-medium transition flex items-center gap-1 cursor-pointer"
            style={{ display: 'flex', alignItems: 'center' }}
          >
            <span aria-label="PDF" title="PDF" style={{ display: 'flex', alignItems: 'center' }}>
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><path d="M14 2v6h6"></path></svg>
            </span>
            {t('dashboard.pdf')}
          </button>

          {/* 2. Vendas/Data */}
          <button
            type="button"
            onClick={() => {
              try {
                if (byDate.length > 0) {
                  const locale = t('common.lang') === 'en' ? 'en-US' : 'pt-BR';
                  const formattedData = formatSalesByDateForCSV(byDate, locale, t);
                  exportToCSV(formattedData, `vendas-por-data-${new Date().toISOString().split('T')[0]}`);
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
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><path d="M14 2v6h6"></path></svg>
            </span>
            {t('dashboard.csvSalesByDate')}
          </button>

          {/* 3. Vendas/Canal */}
          <button
            type="button"
            onClick={() => {
              try {
                if (byChannel.length > 0) {
                  const locale = t('common.lang') === 'en' ? 'en-US' : 'pt-BR';
                  const formattedData = formatSalesByChannelForCSV(byChannel, locale, t);
                  exportToCSV(formattedData, `vendas-por-canal-${new Date().toISOString().split('T')[0]}`);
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
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><path d="M14 2v6h6"></path></svg>
            </span>
            {t('dashboard.csvSalesByChannel')}
          </button>

          {/* 4. Top Produtos */}
          <button
            type="button"
            onClick={() => {
              try {
                if (topProducts.length > 0) {
                  const locale = t('common.lang') === 'en' ? 'en-US' : 'pt-BR';
                  const formattedData = formatTopProductsForCSV(topProducts, locale, t);
                  exportToCSV(formattedData, `top-produtos-${new Date().toISOString().split('T')[0]}`);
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
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><path d="M14 2v6h6"></path></svg>
            </span>
            {t('dashboard.csvTopProducts')}
          </button>
        </div>

        {error && <ErrorAlert error={error} onRetry={fetchDashboardData} />}

        <FilterBar />

        <div id="dashboard-content">
          {/* Métricas principais */}
          {metrics && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
              <StatCard
                title={t('dashboard.totalSales')}
                value={metrics.totalSales || 0}
                icon="📊"
              />
              <StatCard
                title={t('dashboard.revenue')}
                value={new Intl.NumberFormat(getCurrency(), { style: 'currency', currency: 'BRL' }).format(metrics.totalRevenue || 0)}
                icon="💰"
              />
              <StatCard
                title={t('dashboard.averageTicket')}
                value={new Intl.NumberFormat(getCurrency(), { style: 'currency', currency: 'BRL' }).format(metrics.averageTicket || 0)}
                icon="🎟️"
              />
              <StatCard
                title={t('dashboard.totalCustomers')}
                value={metrics.totalCustomers || 0}
                icon="👥"
              />
            </div>
          )}

          {/* Gráficos - Todos em horizontal (100% largura) */}
          {/* Vendas por Data */}
          <div className="mt-4 sm:mt-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">{t('dashboard.salesByDate')}</h3>
              <FilterInfo chartType="byDate" />
            </div>
            <Chart
              title=""
              data={byDate}
              type="line"
              dataKey="value"
              xAxisKey="label"
              dataLabel={t('dashboard.revenueLabel')}
              height={300}
              showLegend={false}
            />
          </div>

          {/* Vendas por Canal */}
          <div className="mt-4 sm:mt-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">{t('dashboard.salesByChannel')}</h3>
              <FilterInfo chartType="byChannel" />
            </div>
            <Chart
              title=""
              data={byChannel}
              type="pie"
              dataKey="revenue"
              xAxisKey="channel"
              dataLabel={t('dashboard.revenueLabel')}
              height={300}
              showLegend={false}
            />
          </div>

          {/* Top Produtos */}
          <div className="mt-4 sm:mt-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">{t('dashboard.topProducts')}</h3>
              <FilterInfo chartType="topProducts" />
            </div>
            <Chart
              title=""
              data={topProducts}
              type="bar"
              dataKey="revenue"
              xAxisKey="name"
              dataLabel={t('dashboard.revenueLabel')}
              height={300}
              showLegend={false}
            />
          </div>
        </div>
      </div>
    </>
  );
};
