export type OrderStatus = 'ordered' | 'producing' | 'shipped' | 'pending_install' | 'completed';

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  ordered: '已下单',
  producing: '生产中',
  shipped: '已发货',
  pending_install: '待安装',
  completed: '已完工',
};

export const ORDER_STATUS_STEPS: OrderStatus[] = [
  'ordered',
  'producing',
  'shipped',
  'pending_install',
  'completed',
];

export interface Customer {
  id: number;
  name: string;
  phone: string;
  address: string;
  remark: string;
  created_at: string;
  updated_at: string;
  order_count?: number;
}

export interface VisitRecord {
  id: number;
  customer_id: number;
  content: string;
  visit_date: string;
  next_follow_date?: string;
  created_at: string;
}

export interface OrderItem {
  id: number;
  order_id: number;
  name: string;
  width: number;
  height: number;
  quantity: number;
  remark: string;
}

export interface OrderPhoto {
  id: number;
  order_id: number;
  file_path: string;
  file_name: string;
  created_at: string;
}

export interface StatusHistory {
  id: number;
  order_id: number;
  status: OrderStatus;
  created_at: string;
}

export interface Color {
  id: number;
  name: string;
  color_code: string;
  sort_order: number;
}

export interface Glass {
  id: number;
  name: string;
  sort_order: number;
}

export interface Hardware {
  id: number;
  name: string;
  sort_order: number;
}

export interface Factory {
  id: number;
  name: string;
  contact: string;
  phone: string;
  sort_order: number;
}

export interface Order {
  id: number;
  order_no: string;
  customer_id: number;
  color_id: number;
  glass_id: number;
  hardware_id: number;
  factory_id: number;
  status: OrderStatus;
  total_price: number;
  order_date: string;
  install_date: string | null;
  remark: string;
  created_at: string;
  updated_at: string;
  customer?: Customer;
  color?: Color;
  glass?: Glass;
  hardware?: Hardware;
  factory?: Factory;
  items?: OrderItem[];
  photos?: OrderPhoto[];
  status_history?: StatusHistory[];
}

export interface MaterialCalculation {
  totalProfileMeters: number;
  totalGlassSqm: number;
  items: {
    name: string;
    width: number;
    height: number;
    quantity: number;
    profileMeters: number;
    glassSqm: number;
  }[];
}

export interface OverviewStats {
  totalOrders: number;
  monthOrders: number;
  completedOrders: number;
  totalRevenue: number;
  statusCounts: Record<OrderStatus, number>;
}

export interface MonthlyStats {
  month: string;
  orderCount: number;
  revenue: number;
}

export interface ColorStats {
  id: number;
  name: string;
  color_code: string;
  orderCount: number;
}

export interface FactoryStats {
  id: number;
  name: string;
  orderCount: number;
  shippedCount: number;
  avgShipDays: number;
}

export interface FollowUpCustomer {
  id: number;
  customer_id: number;
  customer_name: string;
  customer_phone: string;
  customer_address: string;
  order_id: number;
  order_no: string;
  completed_date: string;
  days_since_completed: number;
  last_visit_date: string | null;
  days_since_last_visit: number | null;
}

export interface CreateOrderDto {
  customer_id: number;
  color_id: number;
  glass_id: number;
  hardware_id: number;
  factory_id: number;
  total_price: number;
  order_date: string;
  remark: string;
  items: Omit<OrderItem, 'id' | 'order_id'>[];
}

export interface UpdateOrderDto extends Partial<CreateOrderDto> {
  status?: OrderStatus;
  install_date?: string | null;
}
