// Filter params for API queries
export interface FilterParams {
  startDate?: string;
  endDate?: string;
  storeId?: number;
  channelId?: number;
  saleStatus?: string;
  paymentTypeId?: number;
  dayOfWeek?: number; // 0-6 (Sunday-Saturday)
  hourMin?: number; // 0-23
  hourMax?: number; // 0-23
  limit?: number;
  offset?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

// Sales metrics
export interface SalesMetrics {
  totalSales: number;
  totalRevenue: number;
  averageTicket: number;
  totalCustomers: number;
}

// Channel performance
export interface ChannelPerformance {
  channel: string;
  sales: number;
  revenue: number;
  averageTicket: number;
  percentage: number;
}

// Top product
export interface TopProduct {
  id: number;
  name: string;
  quantity: number;
  revenue: number;
  percentage: number;
}

// Sales data for charts
export interface ChartData {
  label: string;
  value: number;
}

// Stores and channels
export interface Store {
  id: number;
  name: string;
  city: string;
  state: string;
  is_active: boolean;
}

export interface Channel {
  id: number;
  name: string;
  type: string;
}

// Filter context
export interface FilterContextType {
  filters: FilterParams;
  tempFilters: FilterParams;
  setFilters: (filters: FilterParams) => void;
  updateFilter: (key: keyof FilterParams, value: any) => void;
  applyFilters: () => void;
  clearFilters: () => void;
}

