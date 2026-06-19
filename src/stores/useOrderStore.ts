import { create } from 'zustand';
import type { Order, OrderStatus, CreateOrderDto, UpdateOrderDto } from 'shared/types';
import {
  getOrders,
  getOrder,
  createOrder,
  updateOrder,
  deleteOrder,
  updateOrderStatus,
  type GetOrdersParams,
  type OrderListResponse,
} from '../api/orders';
import { useCustomerStore } from './useCustomerStore';

interface OrderState {
  orders: Order[];
  currentOrder: Order | null;
  total: number;
  page: number;
  pageSize: number;
  loading: boolean;
  error: string | null;
  fetchOrders: (params?: GetOrdersParams) => Promise<void>;
  fetchOrder: (id: number) => Promise<void>;
  createOrder: (data: CreateOrderDto) => Promise<Order>;
  updateOrder: (id: number, data: UpdateOrderDto) => Promise<void>;
  deleteOrder: (id: number) => Promise<void>;
  updateOrderStatus: (id: number, status: OrderStatus) => Promise<void>;
}

export const useOrderStore = create<OrderState>((set) => ({
  orders: [],
  currentOrder: null,
  total: 0,
  page: 1,
  pageSize: 10,
  loading: false,
  error: null,

  fetchOrders: async (params?: GetOrdersParams) => {
    set({ loading: true, error: null });
    try {
      const response: OrderListResponse = await getOrders(params);
      set({
        orders: response.list,
        total: response.total,
        page: response.page,
        pageSize: response.pageSize,
        loading: false,
      });
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to fetch orders', loading: false });
      throw error;
    }
  },

  fetchOrder: async (id: number) => {
    set({ loading: true, error: null });
    try {
      const order = await getOrder(id);
      set({ currentOrder: order, loading: false });
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to fetch order', loading: false });
      throw error;
    }
  },

  createOrder: async (data: CreateOrderDto) => {
    set({ loading: true, error: null });
    try {
      const newOrder = await createOrder(data);
      set((state) => ({
        orders: [newOrder, ...state.orders],
        loading: false,
      }));
      const customerId = data.customer_id;
      const customerStore = useCustomerStore.getState();
      customerStore.fetchCustomers();
      return newOrder;
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to create order', loading: false });
      throw error;
    }
  },

  updateOrder: async (id: number, data: UpdateOrderDto) => {
    set({ loading: true, error: null });
    try {
      const updatedOrder = await updateOrder(id, data);
      set((state) => ({
        orders: state.orders.map((o) => (o.id === id ? updatedOrder : o)),
        currentOrder: state.currentOrder?.id === id ? updatedOrder : state.currentOrder,
        loading: false,
      }));
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to update order', loading: false });
      throw error;
    }
  },

  deleteOrder: async (id: number) => {
    set({ loading: true, error: null });
    try {
      const orderToDelete = (await getOrder(id)) as Order;
      await deleteOrder(id);
      set((state) => ({
        orders: state.orders.filter((o) => o.id !== id),
        currentOrder: state.currentOrder?.id === id ? null : state.currentOrder,
        loading: false,
      }));
      const customerId = orderToDelete?.customer_id;
      if (customerId) {
        const customerStore = useCustomerStore.getState();
        customerStore.fetchCustomers();
      }
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to delete order', loading: false });
      throw error;
    }
  },

  updateOrderStatus: async (id: number, status: OrderStatus) => {
    set({ loading: true, error: null });
    try {
      const updatedOrder = await updateOrderStatus(id, status);
      set((state) => ({
        orders: state.orders.map((o) => (o.id === id ? updatedOrder : o)),
        currentOrder: state.currentOrder?.id === id ? updatedOrder : state.currentOrder,
        loading: false,
      }));
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to update order status', loading: false });
      throw error;
    }
  },
}));
