import { db } from '../db';
import type { OverviewStats, MonthlyStats, ColorStats, FactoryStats, OrderStatus } from '../../shared/types';

const ORDER_STATUSES: OrderStatus[] = ['ordered', 'producing', 'shipped', 'pending_install', 'completed'];

export const statisticsRepository = {
  async getOverview(): Promise<OverviewStats> {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const currentMonthPrefix = `${year}-${month}`;

    const totalOrders = db.orders.length;

    const monthOrders = db.orders.filter(o => o.order_date.startsWith(currentMonthPrefix)).length;

    const completedOrders = db.orders.filter(o => o.status === 'completed').length;

    const totalRevenue = db.orders
      .filter(o => o.status === 'completed')
      .reduce((sum, o) => sum + o.total_price, 0);

    const statusCounts = {} as Record<OrderStatus, number>;
    for (const status of ORDER_STATUSES) {
      statusCounts[status] = db.orders.filter(o => o.status === status).length;
    }

    return {
      totalOrders,
      monthOrders,
      completedOrders,
      totalRevenue,
      statusCounts,
    };
  },

  async getMonthlyStats(months: number = 12): Promise<MonthlyStats[]> {
    const result: MonthlyStats[] = [];
    const now = new Date();

    const monthMap = new Map<string, { orderCount: number; revenue: number }>();

    for (const order of db.orders) {
      const month = order.order_date.slice(0, 7);
      if (!monthMap.has(month)) {
        monthMap.set(month, { orderCount: 0, revenue: 0 });
      }
      const entry = monthMap.get(month)!;
      entry.orderCount += 1;
      entry.revenue += order.total_price;
    }

    for (let i = months - 1; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      const entry = monthMap.get(monthKey) || { orderCount: 0, revenue: 0 };
      result.push({
        month: monthKey,
        orderCount: entry.orderCount,
        revenue: entry.revenue,
      });
    }

    return result;
  },

  async getColorStats(): Promise<ColorStats[]> {
    const result: ColorStats[] = [];

    for (const color of db.colors) {
      const orderCount = db.orders.filter(o => o.color_id === color.id).length;
      result.push({
        id: color.id,
        name: color.name,
        color_code: color.color_code,
        orderCount,
      });
    }

    result.sort((a, b) => {
      if (b.orderCount !== a.orderCount) return b.orderCount - a.orderCount;
      const colorA = db.colors.find(c => c.id === a.id);
      const colorB = db.colors.find(c => c.id === b.id);
      if (colorA && colorB) {
        if (colorA.sort_order !== colorB.sort_order) return colorA.sort_order - colorB.sort_order;
        return colorA.id - colorB.id;
      }
      return 0;
    });

    return result;
  },

  async getFactoryStats(): Promise<FactoryStats[]> {
    const result: FactoryStats[] = [];

    for (const factory of db.factories) {
      const factoryOrders = db.orders.filter(o => o.factory_id === factory.id);
      const orderCount = factoryOrders.length;

      let totalDeliveryDays = 0;
      let deliveredCount = 0;

      for (const order of factoryOrders) {
        if (order.install_date) {
          const orderDate = new Date(order.order_date);
          const installDate = new Date(order.install_date);
          const diffDays = Math.floor((installDate.getTime() - orderDate.getTime()) / (1000 * 60 * 60 * 24));
          totalDeliveryDays += diffDays;
          deliveredCount++;
        }
      }

      const avgDeliveryDays = deliveredCount > 0 ? totalDeliveryDays / deliveredCount : 0;

      result.push({
        id: factory.id,
        name: factory.name,
        orderCount,
        avgDeliveryDays: Math.round(avgDeliveryDays * 10) / 10,
      });
    }

    result.sort((a, b) => {
      if (b.orderCount !== a.orderCount) return b.orderCount - a.orderCount;
      const factoryA = db.factories.find(f => f.id === a.id);
      const factoryB = db.factories.find(f => f.id === b.id);
      if (factoryA && factoryB) {
        if (factoryA.sort_order !== factoryB.sort_order) return factoryA.sort_order - factoryB.sort_order;
        return factoryA.id - factoryB.id;
      }
      return 0;
    });

    return result;
  },
};
