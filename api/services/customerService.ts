import { customerRepository, orderRepository } from '../repositories';
import type { Customer, VisitRecord, Order } from '../../shared/types';

export const customerService = {
  async getCustomers(keyword?: string): Promise<Customer[]> {
    return Promise.resolve(customerRepository.findAll(keyword));
  },

  async getCustomerById(id: number): Promise<Customer | null> {
    const customer = customerRepository.findById(id);
    return Promise.resolve(customer || null);
  },

  async createCustomer(data: Omit<Customer, 'id' | 'created_at' | 'updated_at'>): Promise<Customer> {
    return Promise.resolve(customerRepository.create(data));
  },

  async updateCustomer(
    id: number,
    data: Partial<Omit<Customer, 'id' | 'created_at' | 'updated_at'>>
  ): Promise<Customer | null> {
    const customer = customerRepository.update(id, data);
    return Promise.resolve(customer || null);
  },

  async deleteCustomer(id: number): Promise<boolean> {
    const result = customerRepository.remove(id);
    return Promise.resolve(result);
  },

  async getCustomerOrders(customerId: number): Promise<Order[]> {
    const result = await orderRepository.list({ customerId });
    return result.list;
  },

  async getCustomerVisits(customerId: number): Promise<VisitRecord[]> {
    return Promise.resolve(customerRepository.findVisitsByCustomerId(customerId));
  },

  async addVisit(
    customerId: number,
    data: Omit<VisitRecord, 'id' | 'customer_id' | 'created_at'>
  ): Promise<VisitRecord> {
    return Promise.resolve(customerRepository.createVisit(customerId, data));
  },

  async deleteVisit(id: number): Promise<boolean> {
    const result = customerRepository.removeVisit(id);
    return Promise.resolve(result);
  },
};
