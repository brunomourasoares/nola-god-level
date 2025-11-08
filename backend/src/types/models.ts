export interface Sale {
  id: number;
  store_id: number;
  channel_id: number;
  customer_id: number | null;
  sub_brand_id: number | null;
  created_at: string;
  customer_name: string | null;
  sale_status_desc: string;
  total_amount_items: number;
  total_discount: number;
  total_increase: number;
  delivery_fee: number;
  service_tax_fee: number;
  total_amount: number;
  value_paid: number;
  production_seconds: number | null;
  delivery_seconds: number | null;
  people_quantity: number;
  discount_reason: string | null;
  origin: string | null;
}

export interface ProductSale {
  id: number;
  sale_id: number;
  product_id: number;
  quantity: number;
  base_price: number;
  total_price: number;
  observations: string | null;
}

export interface Product {
  id: number;
  brand_id: number;
  category_id: number;
  name: string;
}

export interface Store {
  id: number;
  name: string;
  city: string;
  state: string;
  is_active: boolean;
  is_own: boolean;
}

export interface Channel {
  id: number;
  name: string;
  type: string;
}

export interface Customer {
  id: number;
  customer_name: string;
  email: string | null;
  phone_number: string | null;
  birth_date: string | null;
}

export interface DeliverySale {
  id: number;
  sale_id: number;
  courier_name: string;
  courier_phone: string | null;
  courier_type: string;
  delivery_type: string;
  status: string;
  delivery_fee: number;
  courier_fee: number;
}

export interface DeliveryAddress {
  id: number;
  sale_id: number;
  delivery_sale_id: number;
  street: string;
  number: string;
  complement: string | null;
  neighborhood: string;
  city: string;
  state: string;
  postal_code: string;
  latitude: number | null;
  longitude: number | null;
}

export interface Payment {
  id: number;
  sale_id: number;
  payment_type_id: number;
  value: number;
  is_online: boolean;
}

export interface PaymentType {
  id: number;
  description: string;
}

export interface TopProduct {
  id: number;
  name: string;
  quantity: number;
  revenue: number;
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

export interface TimeSeriesData {
  label: string;
  value: number;
}

