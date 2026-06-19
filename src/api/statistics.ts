import { get } from './client';
import type {
  OverviewStats,
  MonthlyStats,
  ColorStats,
  FactoryStats,
  FollowUpCustomer,
} from 'shared/types';

export function getOverview(): Promise<OverviewStats> {
  return get<OverviewStats>('/statistics/overview');
}

export function getMonthlyStats(months?: number): Promise<MonthlyStats[]> {
  return get<MonthlyStats[]>('/statistics/monthly', { months });
}

export function getColorStats(): Promise<ColorStats[]> {
  return get<ColorStats[]>('/statistics/colors');
}

export function getFactoryStats(): Promise<FactoryStats[]> {
  return get<FactoryStats[]>('/statistics/factories');
}

export function getFollowUpCustomers(days?: number): Promise<FollowUpCustomer[]> {
  return get<FollowUpCustomer[]>('/statistics/follow-up', { days });
}
