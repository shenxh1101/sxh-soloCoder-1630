import { statisticsRepository } from '../repositories';
import type {
  OverviewStats,
  MonthlyStats,
  ColorStats,
  FactoryStats,
  FollowUpCustomer,
} from '../../shared/types';

export const statisticsService = {
  async getOverview(): Promise<OverviewStats> {
    return statisticsRepository.getOverview();
  },

  async getMonthlyStats(months?: number): Promise<MonthlyStats[]> {
    return statisticsRepository.getMonthlyStats(months);
  },

  async getColorStats(): Promise<ColorStats[]> {
    return statisticsRepository.getColorStats();
  },

  async getFactoryStats(): Promise<FactoryStats[]> {
    return statisticsRepository.getFactoryStats();
  },

  async getFollowUpCustomers(daysSinceCompleted?: number): Promise<FollowUpCustomer[]> {
    return statisticsRepository.getFollowUpCustomers(daysSinceCompleted);
  },
};
