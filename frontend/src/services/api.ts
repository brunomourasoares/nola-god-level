import axios from 'axios';
import { API_BASE_URL } from '../config/api';

// Criar instância do axios com configuração padrão
export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000, // 30 segundos de timeout
});

// Interceptor para retry automático em caso de erro 5xx
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const config = error.config;

    // Se for erro 5xx e ainda não tenha retentado, fazer retry
    if (error.response?.status >= 500 && !config._retry) {
      config._retry = true;
      // Aguardar 1 segundo antes de retentar
      await new Promise((resolve) => setTimeout(resolve, 1000));
      return apiClient(config);
    }

    return Promise.reject(error);
  }
);

// Tipos de resposta
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

// Serviço de Sales
export const salesService = {
  getSales: (startDate?: string, endDate?: string, storeId?: number, channelId?: number, saleStatus?: string, paymentTypeId?: number, limit = 50, offset = 0, dayOfWeek?: number, hourMin?: number, hourMax?: number, sortBy?: string, sortOrder?: string) =>
    apiClient.get<ApiResponse<any>>('/api/sales', {
      params: { startDate, endDate, storeId, channelId, saleStatus, paymentTypeId, dayOfWeek, hourMin, hourMax, limit, offset, sortBy, sortOrder },
    }),
  getMetrics: (startDate?: string, endDate?: string, storeId?: number, channelId?: number, saleStatus?: string, paymentTypeId?: number, dayOfWeek?: number, hourMin?: number, hourMax?: number) =>
    apiClient.get<ApiResponse<any>>('/api/sales/metrics', {
      params: { startDate, endDate, storeId, channelId, saleStatus, paymentTypeId, dayOfWeek, hourMin, hourMax },
    }),
  getByChannel: (startDate?: string, endDate?: string, storeId?: number, channelId?: number, saleStatus?: string, paymentTypeId?: number, dayOfWeek?: number, hourMin?: number, hourMax?: number) =>
    apiClient.get<ApiResponse<any>>('/api/sales/by-channel', {
      params: { startDate, endDate, storeId, channelId, saleStatus, paymentTypeId, dayOfWeek, hourMin, hourMax },
    }),
  getByStore: (startDate?: string, endDate?: string, storeId?: number, channelId?: number, saleStatus?: string, paymentTypeId?: number, dayOfWeek?: number, hourMin?: number, hourMax?: number) =>
    apiClient.get<ApiResponse<any>>('/api/sales/by-store', {
      params: { startDate, endDate, storeId, channelId, saleStatus, paymentTypeId, dayOfWeek, hourMin, hourMax },
    }),
  getTopProducts: (startDate?: string, endDate?: string, storeId?: number, channelId?: number, saleStatus?: string, paymentTypeId?: number, limit = 10, dayOfWeek?: number, hourMin?: number, hourMax?: number) =>
    apiClient.get<ApiResponse<any>>('/api/sales/top-products', {
      params: { startDate, endDate, storeId, channelId, saleStatus, paymentTypeId, dayOfWeek, hourMin, hourMax, limit },
    }),
  getByDate: (startDate?: string, endDate?: string, storeId?: number, channelId?: number, saleStatus?: string, paymentTypeId?: number, dayOfWeek?: number, hourMin?: number, hourMax?: number) =>
    apiClient.get<ApiResponse<any>>('/api/sales/by-date', {
      params: { startDate, endDate, storeId, channelId, saleStatus, paymentTypeId, dayOfWeek, hourMin, hourMax },
    }),
  getByHour: (startDate?: string, endDate?: string, storeId?: number, channelId?: number, saleStatus?: string, paymentTypeId?: number, dayOfWeek?: number, hourMin?: number, hourMax?: number) =>
    apiClient.get<ApiResponse<any>>('/api/sales/by-hour', {
      params: { startDate, endDate, storeId, channelId, saleStatus, paymentTypeId, dayOfWeek, hourMin, hourMax },
    }),
  getDeliveryMetrics: (startDate?: string, endDate?: string, storeId?: number, channelId?: number, saleStatus?: string, paymentTypeId?: number, dayOfWeek?: number, hourMin?: number, hourMax?: number) =>
    apiClient.get<ApiResponse<any>>('/api/sales/delivery-metrics', {
      params: { startDate, endDate, storeId, channelId, saleStatus, paymentTypeId, dayOfWeek, hourMin, hourMax },
    }),
  getProductMargin: (startDate?: string, endDate?: string, storeId?: number, channelId?: number, saleStatus?: string, paymentTypeId?: number, limit = 50, offset = 0, dayOfWeek?: number, hourMin?: number, hourMax?: number, sortBy?: string, sortOrder?: string) =>
    apiClient.get<ApiResponse<any>>('/api/sales/product-margin', {
      params: { startDate, endDate, storeId, channelId, saleStatus, paymentTypeId, dayOfWeek, hourMin, hourMax, limit, offset, sortBy, sortOrder },
    }),
};

// Serviço de Analytics
export const analyticsService = {
  getCustomerLifetimeValue: (startDate?: string, endDate?: string, storeId?: number, channelId?: number, saleStatus?: string, paymentTypeId?: number, limit = 20, dayOfWeek?: number, hourMin?: number, hourMax?: number) =>
    apiClient.get<ApiResponse<any>>('/api/analytics/customer-lifetime-value', {
      params: { startDate, endDate, storeId, channelId, saleStatus, paymentTypeId, dayOfWeek, hourMin, hourMax, limit },
    }),
  getRepeatCustomers: (startDate?: string, endDate?: string, storeId?: number, channelId?: number, saleStatus?: string, paymentTypeId?: number, dayOfWeek?: number, hourMin?: number, hourMax?: number) =>
    apiClient.get<ApiResponse<any>>('/api/analytics/repeat-customers', {
      params: { startDate, endDate, storeId, channelId, saleStatus, paymentTypeId, dayOfWeek, hourMin, hourMax },
    }),
  getProductsCustomizations: (startDate?: string, endDate?: string, storeId?: number, channelId?: number, saleStatus?: string, paymentTypeId?: number, limit = 20, dayOfWeek?: number, hourMin?: number, hourMax?: number) =>
    apiClient.get<ApiResponse<any>>('/api/analytics/products-customizations', {
      params: { startDate, endDate, storeId, channelId, saleStatus, paymentTypeId, dayOfWeek, hourMin, hourMax, limit },
    }),
  getDiscountAnalysis: (startDate?: string, endDate?: string, storeId?: number, channelId?: number, saleStatus?: string, paymentTypeId?: number, dayOfWeek?: number, hourMin?: number, hourMax?: number) =>
    apiClient.get<ApiResponse<any>>('/api/analytics/discount-analysis', {
      params: { startDate, endDate, storeId, channelId, saleStatus, paymentTypeId, dayOfWeek, hourMin, hourMax },
    }),
  getPaymentMethods: (startDate?: string, endDate?: string, storeId?: number, channelId?: number, saleStatus?: string, paymentTypeId?: number, dayOfWeek?: number, hourMin?: number, hourMax?: number) =>
    apiClient.get<ApiResponse<any>>('/api/analytics/payment-methods', {
      params: { startDate, endDate, storeId, channelId, saleStatus, paymentTypeId, dayOfWeek, hourMin, hourMax },
    }),
  getChannelComparison: (startDate?: string, endDate?: string, storeId?: number, channelId?: number, saleStatus?: string, paymentTypeId?: number, dayOfWeek?: number, hourMin?: number, hourMax?: number) =>
    apiClient.get<ApiResponse<any>>('/api/analytics/channel-comparison', {
      params: { startDate, endDate, storeId, channelId, saleStatus, paymentTypeId, dayOfWeek, hourMin, hourMax },
    }),
  getTopItems: (startDate?: string, endDate?: string, storeId?: number, channelId?: number, saleStatus?: string, paymentTypeId?: number, limit = 20, dayOfWeek?: number, hourMin?: number, hourMax?: number) =>
    apiClient.get<ApiResponse<any>>('/api/analytics/top-items', {
      params: { startDate, endDate, storeId, channelId, saleStatus, paymentTypeId, dayOfWeek, hourMin, hourMax, limit },
    }),
  getProductMix: (startDate?: string, endDate?: string, storeId?: number, channelId?: number, saleStatus?: string, paymentTypeId?: number, dayOfWeek?: number, hourMin?: number, hourMax?: number) =>
    apiClient.get<ApiResponse<any>>('/api/analytics/product-mix', {
      params: { startDate, endDate, storeId, channelId, saleStatus, paymentTypeId, dayOfWeek, hourMin, hourMax },
    }),
  getChurnAnalysis: (inactiveDays = 30, startDate?: string, endDate?: string, storeId?: number, channelId?: number, saleStatus?: string, paymentTypeId?: number, dayOfWeek?: number, hourMin?: number, hourMax?: number) =>
    apiClient.get<ApiResponse<any>>('/api/analytics/churn', {
      params: { inactiveDays, startDate, endDate, storeId, channelId, saleStatus, paymentTypeId, dayOfWeek, hourMin, hourMax },
    }),
  getSalesByDayOfWeek: (startDate?: string, endDate?: string, storeId?: number, channelId?: number, saleStatus?: string, paymentTypeId?: number, dayOfWeek?: number, hourMin?: number, hourMax?: number) =>
    apiClient.get<ApiResponse<any>>('/api/analytics/sales-by-day-of-week', {
      params: { startDate, endDate, storeId, channelId, saleStatus, paymentTypeId, dayOfWeek, hourMin, hourMax },
    }),
  getCancellationAnalysis: (startDate?: string, endDate?: string, storeId?: number, channelId?: number, saleStatus?: string, paymentTypeId?: number, dayOfWeek?: number, hourMin?: number, hourMax?: number) =>
    apiClient.get<ApiResponse<any>>('/api/analytics/cancellation-analysis', {
      params: { startDate, endDate, storeId, channelId, saleStatus, paymentTypeId, dayOfWeek, hourMin, hourMax },
    }),
  getCancellationsByDay: (startDate?: string, endDate?: string, storeId?: number, channelId?: number, saleStatus?: string, paymentTypeId?: number, dayOfWeek?: number, hourMin?: number, hourMax?: number) =>
    apiClient.get<ApiResponse<any>>('/api/analytics/cancellations-by-day', {
      params: { startDate, endDate, storeId, channelId, saleStatus, paymentTypeId, dayOfWeek, hourMin, hourMax },
    }),
  getDeliveryTimeAnalysis: (startDate?: string, endDate?: string, storeId?: number, channelId?: number, saleStatus?: string, paymentTypeId?: number, dayOfWeek?: number, hourMin?: number, hourMax?: number) =>
    apiClient.get<ApiResponse<any>>('/api/analytics/delivery-time-analysis', {
      params: { startDate, endDate, storeId, channelId, saleStatus, paymentTypeId, dayOfWeek, hourMin, hourMax },
    }),
};

// Serviço de Metadata
export const metadataService = {
  getStores: () =>
    apiClient.get<ApiResponse<any>>('/api/metadata/stores'),
  getChannels: () =>
    apiClient.get<ApiResponse<any>>('/api/metadata/channels'),
  getProducts: (limit = 100, offset = 0) =>
    apiClient.get<ApiResponse<any>>('/api/metadata/products', {
      params: { limit, offset },
    }),
  searchProducts: (q: string, limit = 20) =>
    apiClient.get<ApiResponse<any>>('/api/metadata/products/search', {
      params: { q, limit },
    }),
  getDateRange: () =>
    apiClient.get<ApiResponse<any>>('/api/metadata/date-range'),
  getPaymentTypes: () =>
    apiClient.get<ApiResponse<any>>('/api/metadata/payment-types'),
};

export const parseApiError = (err: any, t?: (k: string) => string): string => {
  const generic = t ? t('common.error') : 'Erro ao carregar dados';
  if (!err || !err.response) return err?.message || generic;
  const status = err.response.status;
  const msg = (err.response.data && err.response.data.error) ? String(err.response.data.error) : '';

  if (status === 400) {
    if (/future/i.test(msg)) return t ? t('errors.futureDate') : 'Data no futuro não permitida';
    if (/hourMin.*less than or equal.*hourMax/i.test(msg)) return t ? t('errors.hourRange') : 'Hora mínima deve ser menor ou igual à hora máxima';
    if (/startDate.*before or equal.*endDate/i.test(msg)) return t ? t('errors.dateRange') : 'Data inicial deve ser menor ou igual à data final';
    if (/Invalid date format/i.test(msg)) return t ? t('errors.invalidDate') : 'Formato de data inválido (use AAAA-MM-DD)';
    if (/Hour must be between 0 and 23/i.test(msg)) return t ? t('errors.invalidHour') : 'Hora deve estar entre 0 e 23';
  }
  return msg || generic;
};
