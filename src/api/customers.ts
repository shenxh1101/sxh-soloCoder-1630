import { get, post, put, del } from './client';
import type { Customer, VisitRecord, Order } from 'shared/types';

export interface CreateCustomerDto {
  name: string;
  phone: string;
  address: string;
  remark: string;
}

export interface UpdateCustomerDto extends Partial<CreateCustomerDto> {}

export interface AddVisitDto {
  content: string;
  visit_date: string;
  next_follow_date?: string;
}

export function getCustomers(keyword?: string): Promise<Customer[]> {
  return get<Customer[]>('/customers', { keyword });
}

export function getCustomer(id: number): Promise<Customer> {
  return get<Customer>(`/customers/${id}`);
}

export function createCustomer(data: CreateCustomerDto): Promise<Customer> {
  return post<Customer>('/customers', data);
}

export function updateCustomer(id: number, data: UpdateCustomerDto): Promise<Customer> {
  return put<Customer>(`/customers/${id}`, data);
}

export function deleteCustomer(id: number): Promise<void> {
  return del<void>(`/customers/${id}`);
}

export function getCustomerOrders(id: number): Promise<Order[]> {
  return get<Order[]>(`/customers/${id}/orders`);
}

export function getCustomerVisits(id: number): Promise<VisitRecord[]> {
  return get<VisitRecord[]>(`/customers/${id}/visits`);
}

export function addVisit(id: number, data: AddVisitDto): Promise<VisitRecord> {
  return post<VisitRecord>(`/customers/${id}/visits`, data);
}
