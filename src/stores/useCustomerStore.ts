import { create } from 'zustand';
import type { Customer, VisitRecord, Order } from 'shared/types';
import {
  getCustomers,
  getCustomer,
  createCustomer,
  updateCustomer,
  deleteCustomer,
  getCustomerOrders,
  getCustomerVisits,
  addVisit,
  type CreateCustomerDto,
  type UpdateCustomerDto,
  type AddVisitDto,
} from '../api/customers';

interface CustomerState {
  customers: Customer[];
  currentCustomer: Customer | null;
  customerOrders: Order[];
  visits: VisitRecord[];
  loading: boolean;
  error: string | null;
  fetchCustomers: (keyword?: string) => Promise<void>;
  fetchCustomer: (id: number) => Promise<void>;
  fetchCustomerOrders: (id: number) => Promise<void>;
  fetchCustomerVisits: (id: number) => Promise<void>;
  createCustomer: (data: CreateCustomerDto) => Promise<Customer>;
  updateCustomer: (id: number, data: UpdateCustomerDto) => Promise<void>;
  deleteCustomer: (id: number) => Promise<void>;
  addVisit: (customerId: number, data: AddVisitDto) => Promise<void>;
}

export const useCustomerStore = create<CustomerState>((set) => ({
  customers: [],
  currentCustomer: null,
  customerOrders: [],
  visits: [],
  loading: false,
  error: null,

  fetchCustomers: async (keyword?: string) => {
    set({ loading: true, error: null });
    try {
      const customers = await getCustomers(keyword);
      set({ customers, loading: false });
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to fetch customers', loading: false });
      throw error;
    }
  },

  fetchCustomer: async (id: number) => {
    set({ loading: true, error: null });
    try {
      const customer = await getCustomer(id);
      set({ currentCustomer: customer, loading: false });
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to fetch customer', loading: false });
      throw error;
    }
  },

  fetchCustomerOrders: async (id: number) => {
    set({ loading: true, error: null });
    try {
      const orders = await getCustomerOrders(id);
      set({ customerOrders: orders, loading: false });
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to fetch customer orders', loading: false });
      throw error;
    }
  },

  fetchCustomerVisits: async (id: number) => {
    set({ loading: true, error: null });
    try {
      const visits = await getCustomerVisits(id);
      set({ visits, loading: false });
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to fetch customer visits', loading: false });
      throw error;
    }
  },

  createCustomer: async (data: CreateCustomerDto) => {
    set({ loading: true, error: null });
    try {
      const newCustomer = await createCustomer(data);
      set((state) => ({
        customers: [...state.customers, newCustomer],
        loading: false,
      }));
      return newCustomer;
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to create customer', loading: false });
      throw error;
    }
  },

  updateCustomer: async (id: number, data: UpdateCustomerDto) => {
    set({ loading: true, error: null });
    try {
      const updatedCustomer = await updateCustomer(id, data);
      set((state) => ({
        customers: state.customers.map((c) => (c.id === id ? updatedCustomer : c)),
        currentCustomer: state.currentCustomer?.id === id ? updatedCustomer : state.currentCustomer,
        loading: false,
      }));
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to update customer', loading: false });
      throw error;
    }
  },

  deleteCustomer: async (id: number) => {
    set({ loading: true, error: null });
    try {
      await deleteCustomer(id);
      set((state) => ({
        customers: state.customers.filter((c) => c.id !== id),
        currentCustomer: state.currentCustomer?.id === id ? null : state.currentCustomer,
        loading: false,
      }));
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to delete customer', loading: false });
      throw error;
    }
  },

  addVisit: async (customerId: number, data: AddVisitDto) => {
    set({ loading: true, error: null });
    try {
      const newVisit = await addVisit(customerId, data);
      set((state) => ({
        visits: [...state.visits, newVisit],
        loading: false,
      }));
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to add visit', loading: false });
      throw error;
    }
  },
}));
