import { statisticsRepository } from '../repositories';
import type { OverviewStats, MonthlyStats, ColorStats, FactoryStats } from '../../shared/types';

export const statisticsService = {
  async getOverview(): Promise<OverviewStats> {
    return statisticsRepository.getOverview();
  },

  async getMonthlyStats(months: number = 6): Promise<MonthlyStats[]> {
    return statisticsRepository.getMonthlyStats(months);
  },

  async getColorStats(): Promise<ColorStats[]> {
    return statisticsRepository.getColorStats();
  },

  async getFactoryStats(): Promise<FactoryStats[]> {
    return statisticsRepository.getFactoryStats();
  },
};
