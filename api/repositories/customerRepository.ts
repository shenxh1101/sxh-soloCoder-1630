import { db, saveDatabase, getNextId, now } from '../db';
import type { Customer, VisitRecord, Order } from '../../shared/types';

export const customerRepository = {
  async list(keyword?: string): Promise<Customer[]> {
    let result = [...db.customers];
    if (keyword) {
      const lowerKeyword = keyword.toLowerCase();
      result = result.filter(c => 
        c.name.toLowerCase().includes(lowerKeyword) || 
        c.phone.includes(keyword)
      );
    }
    result.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    
    return result.map(customer => ({
      ...customer,
      order_count: db.orders.filter(o => o.customer_id === customer.id).length,
    }));
  },

  async getById(id: number): Promise<Customer | undefined> {
    const customer = db.customers.find(c => c.id === id);
    if (customer) {
      return {
        ...customer,
        order_count: db.orders.filter(o => o.customer_id === id).length,
      };
    }
    return undefined;
  },

  async create(data: Omit<Customer, 'id' | 'created_at' | 'updated_at'>): Promise<Customer> {
    const newCustomer: Customer = {
      id: getNextId('customers'),
      name: data.name,
      phone: data.phone,
      address: data.address || '',
      remark: data.remark || '',
      created_at: now(),
      updated_at: now(),
    };
    db.customers.push(newCustomer);
    saveDatabase();
    return newCustomer;
  },

  async update(id: number, data: Partial<Omit<Customer, 'id' | 'created_at' | 'updated_at'>>): Promise<Customer> {
    const index = db.customers.findIndex(c => c.id === id);
    if (index === -1) {
      throw new Error('Customer not found');
    }
    const updated = {
      ...db.customers[index],
      ...data,
      updated_at: now(),
    };
    db.customers[index] = updated;
    saveDatabase();
    return updated;
  },

  async delete(id: number): Promise<void> {
    const index = db.customers.findIndex(c => c.id === id);
    if (index !== -1) {
      db.customers.splice(index, 1);
      saveDatabase();
    }
  },

  async getOrders(customerId: number): Promise<Order[]> {
    const customer = db.customers.find(c => c.id === customerId);
    const orders = db.orders
      .filter(o => o.customer_id === customerId)
      .map(o => ({
        ...o,
        customer,
      }));
    orders.sort((a, b) => new Date(b.order_date).getTime() - new Date(a.order_date).getTime());
    return orders;
  },

  async getVisits(customerId: number): Promise<VisitRecord[]> {
    const visits = db.visits.filter(v => v.customer_id === customerId);
    visits.sort((a, b) => {
      const dateCompare = new Date(b.visit_date).getTime() - new Date(a.visit_date).getTime();
      if (dateCompare !== 0) return dateCompare;
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });
    return visits;
  },

  async addVisit(customerId: number, content: string, visitDate: string, nextFollowDate?: string): Promise<VisitRecord> {
    const newVisit: VisitRecord = {
      id: getNextId('visits'),
      customer_id: customerId,
      content,
      visit_date: visitDate,
      next_follow_date: nextFollowDate,
      created_at: now(),
    };
    db.visits.push(newVisit);
    saveDatabase();
    return newVisit;
  },

  async deleteVisit(id: number): Promise<boolean> {
    const index = db.visits.findIndex(v => v.id === id);
    if (index !== -1) {
      db.visits.splice(index, 1);
      saveDatabase();
      return true;
    }
    return false;
  },

  async findAll(keyword?: string): Promise<Customer[]> {
    return this.list(keyword);
  },

  async findById(id: number): Promise<Customer | undefined> {
    return this.getById(id);
  },

  async remove(id: number): Promise<boolean> {
    try {
      await this.delete(id);
      return true;
    } catch {
      return false;
    }
  },

  async findVisitsByCustomerId(customerId: number): Promise<VisitRecord[]> {
    return this.getVisits(customerId);
  },

  async createVisit(customerId: number, data: Omit<VisitRecord, 'id' | 'customer_id' | 'created_at'>): Promise<VisitRecord> {
    return this.addVisit(customerId, data.content, data.visit_date, data.next_follow_date);
  },

  async removeVisit(id: number): Promise<boolean> {
    return this.deleteVisit(id);
  },
};
