import React, { useEffect, useState } from 'react';
import { Head } from '../components/Head';
import { StatCard } from '../components/StatCard';
import { Table } from '../components/Table';
import { Chart } from '../components/Chart';
import { FilterInfo } from '../components/FilterInfo';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { ErrorAlert } from '../components/ErrorAlert';
import { FilterBar } from '../components/FilterBar';
import { useFilter } from '../context/FilterContext';
import { analyticsService, metadataService, salesService } from '../services/api';
import { parseApiError } from '../services/api';
import { useTranslation } from 'react-i18next';
import { useNotification } from '../components/Notification';

export const Analytics: React.FC = () => {
  const { t } = useTranslation();
  const { filters } = useFilter();
  const { show } = useNotification();
  const [data, setData] = useState<any>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [stores, setStores] = useState<any[]>([]);
  const [compareA, setCompareA] = useState<number | ''>('');
  const [compareB, setCompareB] = useState<number | ''>('');
  const [byStore, setByStore] = useState<any[]>([]);

  useEffect(() => {
    fetchAnalyticsData();
  }, [filters.startDate, filters.endDate, filters.storeId, filters.channelId, filters.saleStatus, filters.paymentTypeId, filters.dayOfWeek, filters.hourMin, filters.hourMax]);

  useEffect(() => {
    (async () => {
      try {
        const res = await metadataService.getStores();
        if (res.data.success) setStores(res.data.data || []);
      } catch {}
    })();
  }, []);

  useEffect(() => {
    fetchAnalyticsData();
    // também buscar por loja para comparação
    (async () => {
      try {
        const res = await salesService.getByStore(
          filters.startDate,
          filters.endDate,
          filters.storeId,
          filters.channelId,
          filters.saleStatus,
          filters.paymentTypeId,
          filters.dayOfWeek,
          filters.hourMin,
          filters.hourMax
        );
        if (res.data.success) setByStore(res.data.data || []);
      } catch (err) {
        // silencioso; a página principal já exibe erros críticos
      }
    })();
  }, [filters.startDate, filters.endDate, filters.storeId, filters.channelId, filters.saleStatus, filters.paymentTypeId, filters.dayOfWeek, filters.hourMin, filters.hourMax]);

  const fetchAnalyticsData = async (attempt = 0) => {
    try {
      setLoading(true);
      setError(null);

      const [
        clvRes,
        cancellationRes,
        churnRes,
        repeatRes,
        customizationsRes,
        discountRes,
        paymentRes,
        channelRes,
        topItemsRes,
        mixRes,
        dayOfWeekRes,
        cancellationsByDayRes,
        deliveryTimeRes,
      ] = await Promise.all([
        analyticsService.getCustomerLifetimeValue(filters.startDate, filters.endDate, filters.storeId, filters.channelId, filters.saleStatus, filters.paymentTypeId, 20, filters.dayOfWeek, filters.hourMin, filters.hourMax),
        analyticsService.getCancellationAnalysis(filters.startDate, filters.endDate, filters.storeId, filters.channelId, filters.saleStatus, filters.paymentTypeId, filters.dayOfWeek, filters.hourMin, filters.hourMax),
        analyticsService.getChurnAnalysis(30, filters.startDate, filters.endDate, filters.storeId, filters.channelId, filters.saleStatus, filters.paymentTypeId, filters.dayOfWeek, filters.hourMin, filters.hourMax),
        analyticsService.getRepeatCustomers(filters.startDate, filters.endDate, filters.storeId, filters.channelId, filters.saleStatus, filters.paymentTypeId, filters.dayOfWeek, filters.hourMin, filters.hourMax),
        analyticsService.getProductsCustomizations(filters.startDate, filters.endDate, filters.storeId, filters.channelId, filters.saleStatus, filters.paymentTypeId, 10, filters.dayOfWeek, filters.hourMin, filters.hourMax),
        analyticsService.getDiscountAnalysis(filters.startDate, filters.endDate, filters.storeId, filters.channelId, filters.saleStatus, filters.paymentTypeId, filters.dayOfWeek, filters.hourMin, filters.hourMax),
        analyticsService.getPaymentMethods(filters.startDate, filters.endDate, filters.storeId, filters.channelId, filters.saleStatus, filters.paymentTypeId, filters.dayOfWeek, filters.hourMin, filters.hourMax),
        analyticsService.getChannelComparison(filters.startDate, filters.endDate, filters.storeId, filters.channelId, filters.saleStatus, filters.paymentTypeId, filters.dayOfWeek, filters.hourMin, filters.hourMax),
        analyticsService.getTopItems(filters.startDate, filters.endDate, filters.storeId, filters.channelId, filters.saleStatus, filters.paymentTypeId, 10, filters.dayOfWeek, filters.hourMin, filters.hourMax),
        analyticsService.getProductMix(filters.startDate, filters.endDate, filters.storeId, filters.channelId, filters.saleStatus, filters.paymentTypeId, filters.dayOfWeek, filters.hourMin, filters.hourMax),
        analyticsService.getSalesByDayOfWeek(filters.startDate, filters.endDate, filters.storeId, filters.channelId, filters.saleStatus, filters.paymentTypeId, filters.dayOfWeek, filters.hourMin, filters.hourMax),
        analyticsService.getCancellationsByDay(filters.startDate, filters.endDate, filters.storeId, filters.channelId, filters.saleStatus, filters.paymentTypeId, filters.dayOfWeek, filters.hourMin, filters.hourMax),
        analyticsService.getDeliveryTimeAnalysis(filters.startDate, filters.endDate, filters.storeId, filters.channelId, filters.saleStatus, filters.paymentTypeId, filters.dayOfWeek, filters.hourMin, filters.hourMax),
      ]);

      setData({
        clv: clvRes.data.success ? clvRes.data.data : [],
        cancellation: cancellationRes.data.success ? cancellationRes.data.data : null,
        churn: churnRes.data.success ? churnRes.data.data : null,
        repeat: repeatRes.data.success ? repeatRes.data.data : null,
        customizations: customizationsRes.data.success ? customizationsRes.data.data : [],
        discount: discountRes.data.success ? discountRes.data.data : null,
        payment: paymentRes.data.success ? paymentRes.data.data : [],
        channel: channelRes.data.success ? channelRes.data.data : [],
        topItems: topItemsRes.data.success ? topItemsRes.data.data : [],
        mix: mixRes.data.success ? mixRes.data.data : [],
        dayOfWeek: dayOfWeekRes.data.success ? dayOfWeekRes.data.data : [],
        cancellationsByDay: cancellationsByDayRes.data.success ? cancellationsByDayRes.data.data : [],
        deliveryTime: deliveryTimeRes.data.success ? deliveryTimeRes.data.data : null,
      });
      setError(null);
    } catch (err: any) {
      // Retry automático até 2 vezes se der erro
      if (attempt < 2) {
        setTimeout(() => {
          fetchAnalyticsData(attempt + 1);
        }, 1500);
      } else {
        const msg = parseApiError(err, t);
        setError(msg);
        show({ type: 'error', message: msg });
      }
    } finally {
      if (attempt >= 2 || !error) {
        setLoading(false);
      }
    }
  };

  const getCurrency = () => t('common.lang') === 'en' ? 'en-US' : 'pt-BR';

  if (loading) return <LoadingSpinner text={t('analytics.loading')} />;

  return (
    <>
      <Head title={`ChefBI - ${t('analytics.title')}`} description={t('analytics.overview')} />
      <div className="space-y-4 sm:space-y-6 p-4 sm:p-6">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-gray-900">{t('analytics.title')}</h2>
          <p className="text-sm sm:text-base text-gray-600 mt-1">{t('analytics.overview')}</p>
        </div>

        {error && <ErrorAlert error={error} onRetry={fetchAnalyticsData} />}

        <FilterBar />

      {/* Cancelamentos */}
      {data.cancellation && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg sm:text-xl font-semibold text-gray-900">{t('analytics.cancellationAnalysis')}</h3>
            <FilterInfo chartType="cancellationAnalysis" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <StatCard title={t('analytics.totalSales')} value={data.cancellation.totalSales || 0} icon="📊" />
            <StatCard title={t('analytics.cancelledSales')} value={data.cancellation.cancelledSales || 0} icon="❌" />
            <StatCard title={t('analytics.cancellationRate')} value={`${(data.cancellation.cancellationRate || 0).toFixed(2)}%`} icon="📉" />
            <StatCard title={t('analytics.revenueLost')} value={new Intl.NumberFormat(getCurrency(), { style: 'currency', currency: 'BRL' }).format(data.cancellation.revenueLost || 0)} icon="💸" />
          </div>
        </div>
      )}

      {/* Churn */}
      {data.churn && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg sm:text-xl font-semibold text-gray-900">{t('analytics.churnAnalysis')}</h3>
            <FilterInfo chartType="churnAnalysis" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <StatCard title={t('analytics.inactiveCustomers')} value={data.churn.inactiveCustomers || 0} icon="😴" />
            <StatCard title={t('analytics.atRiskCustomers')} value={data.churn.atRiskCustomers || 0} icon="⚠️" />
            <StatCard title={t('analytics.churnedCustomers')} value={data.churn.churnedCustomers || 0} icon="🚪" />
          </div>
        </div>
      )}

      {/* Repeat Customers */}
      {data.repeat && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg sm:text-xl font-semibold text-gray-900">{t('analytics.repeatCustomers')}</h3>
            <FilterInfo chartType="repeatCustomers" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
            <StatCard title={t('analytics.totalCustomers')} value={data.repeat.totalCustomers || 0} icon="👥" />
            <StatCard title={t('analytics.oneTimeCustomers')} value={data.repeat.oneTimeCustomers || 0} icon="1️⃣" />
            <StatCard title={t('analytics.repeat2To5')} value={data.repeat.repeat2To5 || 0} icon="2️⃣" />
            <StatCard title={t('analytics.repeat6To10')} value={data.repeat.repeat6To10 || 0} icon="6️⃣" />
            <StatCard title={t('analytics.repeat10Plus')} value={data.repeat.repeat10Plus || 0} icon="⭐" />
          </div>
        </div>
      )}

      {/* Descontos */}
      {data.discount && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg sm:text-xl font-semibold text-gray-900">{t('analytics.discountAnalysis')}</h3>
            <FilterInfo chartType="discountAnalysis" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard title={t('analytics.salesWithDiscount')} value={data.discount.salesWithDiscount || 0} icon="🎁" />
            <StatCard title={t('analytics.totalDiscounts')} value={new Intl.NumberFormat(getCurrency(), { style: 'currency', currency: 'BRL' }).format(data.discount.totalDiscountAmount || 0)} icon="💰" />
            <StatCard title={t('analytics.averageDiscount')} value={new Intl.NumberFormat(getCurrency(), { style: 'currency', currency: 'BRL' }).format(data.discount.averageDiscount || 0)} icon="📊" />
            <StatCard title={t('analytics.discountPercentage')} value={`${(data.discount.discountPercentage || 0).toFixed(2)}%`} icon="📉" />
          </div>
        </div>
      )}

      {/* Tempo de Entrega */}
      {data.deliveryTime && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg sm:text-xl font-semibold text-gray-900">{t('analytics.deliveryTimeAnalysis')}</h3>
          </div>

          {/* Tempo de Entrega por Dia da Semana */}
          {data.deliveryTime.byDayOfWeek && data.deliveryTime.byDayOfWeek.length > 0 && (
            <div className="mb-6">
              <div className="flex items-center justify-between mb-4">
                <h4 className="text-md font-semibold text-gray-800">{t('analytics.deliveryTimeByDay')}</h4>
                <FilterInfo chartType="deliveryTimeAnalysis" />
              </div>
              <Chart
                title=""
                data={data.deliveryTime.byDayOfWeek.map((d: any) => ({
                  ...d,
                  label: d.dayName,
                  value: Math.round(d.avgDeliverySeconds / 60)
                }))}
                type="bar"
                dataKey="value"
                xAxisKey="label"
                dataLabel="Minutos"
                height={250}
                showLegend={false}
              />
            </div>
          )}

          {/* Tempo de Entrega por Hora */}
          {data.deliveryTime.byHour && data.deliveryTime.byHour.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-4">
                <h4 className="text-md font-semibold text-gray-800">{t('analytics.deliveryTimeByHour')}</h4>
                <FilterInfo chartType="deliveryTimeAnalysis" />
              </div>
              <Chart
                title=""
                data={data.deliveryTime.byHour.map((d: any) => ({
                  ...d,
                  label: `${d.hour}:00`,
                  value: Math.round(d.avgDeliverySeconds / 60)
                }))}
                type="line"
                dataKey="value"
                xAxisKey="label"
                dataLabel="Minutos"
                height={250}
                showLegend={false}
              />
            </div>
          )}
        </div>
      )}

      {/* Customizações */}
      {data.customizations && data.customizations.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg sm:text-xl font-semibold text-gray-900">{t('analytics.productCustomizations')}</h3>
            <FilterInfo chartType="topProducts" />
          </div>
          <Table
            title=""
            columns={[
              { key: 'productName', label: t('analytics.product'), sortable: true },
              { key: 'totalSold', label: t('analytics.sold'), sortable: true },
              { key: 'customizationCount', label: t('analytics.customizations'), sortable: true },
              { key: 'customizationRate', label: t('analytics.customizationRate'), format: (v: number) => (v * 100).toFixed(1), sortable: true },
            ]}
            data={data.customizations}
          />
        </div>
      )}

      {/* Métodos de Pagamento */}
      {data.payment && data.payment.length > 0 && (
        <div className="mt-4 sm:mt-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">{t('analytics.paymentMethods')}</h3>
            <FilterInfo chartType="analytics" />
          </div>
          <Chart title="" data={data.payment} type="pie" dataKey="totalValue" xAxisKey="paymentMethod" dataLabel={t('charts.value')} height={300} showLegend={false} />
        </div>
      )}

      {/* Comparação de Canais */}
      {data.channel && data.channel.length > 0 && (
        <div className="mt-4 sm:mt-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">{t('analytics.channelComparison')}</h3>
            <FilterInfo chartType="byChannel" />
          </div>
          <Chart title="" data={data.channel} type="bar" dataKey="revenue" xAxisKey="channel" dataLabel={t('charts.revenue')} height={300} showLegend={false} />
        </div>
      )}

      {/* Top Items */}
      {data.topItems && data.topItems.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg sm:text-xl font-semibold text-gray-900">{t('analytics.topItems')}</h3>
            <FilterInfo chartType="topProducts" />
          </div>
          <Table
            title=""
            columns={[
              { key: 'itemName', label: t('analytics.item') },
              { key: 'timesAdded', label: t('analytics.timesAdded') },
              { key: 'revenueGenerated', label: t('analytics.revenueGenerated'), format: (v: number) => new Intl.NumberFormat(getCurrency(), { style: 'currency', currency: 'BRL' }).format(v || 0) },
            ]}
            data={data.topItems}
          />
        </div>
      )}

      {/* Mix de Produtos */}
      {data.mix && data.mix.length > 0 && (
        <div className="mt-4 sm:mt-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">{t('analytics.productMix')}</h3>
            <FilterInfo chartType="analytics" />
          </div>
          <Chart title="" data={data.mix} type="pie" dataKey="revenue" xAxisKey="product1" dataLabel={t('charts.revenue')} height={300} showLegend={false} />
        </div>
      )}

      {/* Vendas por Dia da Semana */}
      {data.dayOfWeek && data.dayOfWeek.length > 0 && (
        <div className="mt-4 sm:mt-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">{t('analytics.salesByDayOfWeek')}</h3>
            <FilterInfo chartType="byDayOfWeek" />
          </div>
          <Chart title="" data={data.dayOfWeek} type="bar" dataKey="revenue" xAxisKey="dayName" dataLabel={t('charts.revenue')} height={300} showLegend={false} />
        </div>
      )}

      {/* Customer Lifetime Value */}
      {data.clv && data.clv.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg sm:text-xl font-semibold text-gray-900">{t('analytics.customerLifetimeValue')}</h3>
            <FilterInfo chartType="topProducts" />
          </div>
          <Table
            title=""
            columns={[
              { key: 'customerName', label: t('analytics.customer'), sortable: true },
              { key: 'totalPurchases', label: t('analytics.totalPurchases'), sortable: true },
              { key: 'lifetimeValue', label: t('analytics.lifetimeValue'), format: (v: number) => new Intl.NumberFormat(getCurrency(), { style: 'currency', currency: 'BRL' }).format(v || 0), sortable: true },
              { key: 'averageTicket', label: t('analytics.averageTicket'), format: (v: number) => new Intl.NumberFormat(getCurrency(), { style: 'currency', currency: 'BRL' }).format(v || 0), sortable: true },
            ]}
            data={data.clv}
          />
        </div>
      )}

      {/* Cancelamentos por Dia */}
      {data.cancellationsByDay && data.cancellationsByDay.length > 0 && (
        <div className="mt-4 sm:mt-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">{t('analytics.cancellationsByDay')}</h3>
            <FilterInfo chartType="byDate" />
          </div>
          <Chart title="" data={data.cancellationsByDay} type="line" dataKey="cancellationRate" xAxisKey="date" dataLabel={t('charts.percentage')} height={300} showLegend={false} />
        </div>
      )}

      {/* Comparação de Lojas */}
      {stores.length > 0 && byStore.length > 0 && (
        <div className="mt-4 sm:mt-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">{t('analytics.storeComparison')}</h3>
            <FilterInfo chartType="topProducts" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">{t('analytics.storeA')}</label>
              <select value={compareA} onChange={(e) => setCompareA(e.target.value ? parseInt(e.target.value) : '')} className="w-full px-3 py-2 border border-gray-300 rounded-md bg-white text-gray-900">
                <option value="">{t('common.select')}</option>
                {stores.map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">{t('analytics.storeB')}</label>
              <select value={compareB} onChange={(e) => setCompareB(e.target.value ? parseInt(e.target.value) : '')} className="w-full px-3 py-2 border border-gray-300 rounded-md bg-white text-gray-900">
                <option value="">{t('common.select')}</option>
                {stores.map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>
          </div>

          {(compareA || compareB) && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[compareA, compareB].map((id, idx) => {
                const chosen = id ? byStore.find((x) => x.storeId === id) : null;
                return (
                  <div key={idx} className="bg-white rounded-lg shadow p-4">
                    <h4 className="text-md font-semibold text-gray-800 mb-2">{idx === 0 ? t('analytics.storeA') : t('analytics.storeB')}</h4>
                    {chosen ? (
                      <div className="space-y-1 text-sm text-gray-700">
                        <p><strong>{t('filters.store')}:</strong> {chosen.storeName}</p>
                        <p><strong>{t('charts.sales')}:</strong> {chosen.sales}</p>
                        <p><strong>{t('dashboard.revenue')}:</strong> {new Intl.NumberFormat(t('common.lang') === 'en' ? 'en-US' : 'pt-BR', { style: 'currency', currency: 'BRL' }).format(chosen.revenue || 0)}</p>
                        <p><strong>{t('analytics.averageTicket')}:</strong> {new Intl.NumberFormat(t('common.lang') === 'en' ? 'en-US' : 'pt-BR', { style: 'currency', currency: 'BRL' }).format(chosen.averageTicket || 0)}</p>
                      </div>
                    ) : (
                      <p className="text-gray-500">{t('analytics.selectStore')}</p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
      </div>
    </>
  );
};
