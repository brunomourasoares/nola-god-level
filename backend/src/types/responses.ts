export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface DashboardMetrics {
  totalRevenue: number;
  totalSales: number;
  averageTicket: number;
  totalCustomers: number;
  activeStores: number;
}

export interface TimeSeriesData {
  label: string;
  value: number;
}

export interface CategoryData {
  name: string;
  value: number;
  percentage: number;
}

export interface ChannelPerformance {
  channel: string;
  sales: number;
  revenue: number;
  averageTicket: number;
  percentage: number;
}

export interface StorePerformance {
  storeId: number;
  storeName: string;
  sales: number;
  revenue: number;
  averageTicket: number;
  growthPercentage: number;
}

export interface TopProduct {
  id: number;
  name: string;
  quantity: number;
  revenue: number;
  percentage: number;
}

export interface QueryFilter {
  startDate?: string;
  endDate?: string;
  storeId?: number;
  channelId?: number;
  customerId?: number;
  saleStatus?: 'COMPLETED' | 'CANCELLED' | 'ALL';
  paymentTypeId?: number;
  dayOfWeek?: number; // 0-6 (Sunday-Saturday), or undefined for all
  hourMin?: number; // 0-23
  hourMax?: number; // 0-23
  limit?: number;
  offset?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}


