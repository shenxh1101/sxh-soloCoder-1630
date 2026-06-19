import { get, post, put, del, patch } from './client';
import type {
  Order,
  OrderStatus,
  CreateOrderDto,
  UpdateOrderDto,
  MaterialCalculation,
  OrderPhoto,
} from 'shared/types';

export interface GetOrdersParams {
  status?: OrderStatus;
  keyword?: string;
  page?: number;
  pageSize?: number;
}

export interface OrderListResponse {
  list: Order[];
  total: number;
  page: number;
  pageSize: number;
}

export function getOrders(params?: GetOrdersParams): Promise<OrderListResponse> {
  return get<OrderListResponse>('/orders', params);
}

export function getOrder(id: number): Promise<Order> {
  return get<Order>(`/orders/${id}`);
}

export function createOrder(data: CreateOrderDto): Promise<Order> {
  return post<Order>('/orders', data);
}

export function updateOrder(id: number, data: UpdateOrderDto): Promise<Order> {
  return put<Order>(`/orders/${id}`, data);
}

export function deleteOrder(id: number): Promise<void> {
  return del<void>(`/orders/${id}`);
}

export function updateOrderStatus(id: number, status: OrderStatus): Promise<Order> {
  return patch<Order>(`/orders/${id}/status`, { status });
}

export function getOrderMaterials(id: number): Promise<MaterialCalculation> {
  return get<MaterialCalculation>(`/orders/${id}/materials`);
}

export function uploadPhoto(orderId: number, formData: FormData): Promise<OrderPhoto> {
  return post<OrderPhoto>(`/orders/${orderId}/photos`, formData);
}

export function deletePhoto(orderId: number, photoId: number): Promise<void> {
  return del<void>(`/orders/${orderId}/photos/${photoId}`);
}
