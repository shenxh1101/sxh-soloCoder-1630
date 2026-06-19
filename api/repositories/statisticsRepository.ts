import { db } from '../db';
import type { OverviewStats, MonthlyStats, ColorStats, FactoryStats, OrderStatus, FollowUpCustomer } from '../../shared/types';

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
    const shippedStatuses = ['shipped', 'pending_install', 'completed'];

    for (const factory of db.factories) {
      const factoryOrders = db.orders.filter(o => o.factory_id === factory.id);
      const orderCount = factoryOrders.length;

      let totalShipDays = 0;
      let shippedCount = 0;

      for (const order of factoryOrders) {
        if (!shippedStatuses.includes(order.status)) continue;
        
        const shippedHistory = db.statusHistory
          .filter(s => s.order_id === order.id && s.status === 'shipped')
          .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime())[0];
        
        if (shippedHistory) {
          const orderDate = new Date(order.order_date);
          const shipDate = new Date(shippedHistory.created_at);
          const diffDays = Math.ceil((shipDate.getTime() - orderDate.getTime()) / (1000 * 60 * 60 * 24));
          totalShipDays += diffDays;
          shippedCount++;
        }
      }

      const avgShipDays = shippedCount > 0 ? totalShipDays / shippedCount : 0;

      result.push({
        id: factory.id,
        name: factory.name,
        orderCount,
        shippedCount,
        avgShipDays: Math.round(avgShipDays * 10) / 10,
      });
    }

    result.sort((a, b) => {
      if (a.avgShipDays > 0 && b.avgShipDays > 0) {
        return a.avgShipDays - b.avgShipDays;
      }
      if (a.avgShipDays > 0) return -1;
      if (b.avgShipDays > 0) return 1;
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

  async getFollowUpCustomers(minDaysSinceCompleted: number = 7): Promise<FollowUpCustomer[]> {
    const now = new Date();
    const result: FollowUpCustomer[] = [];

    const completedOrders = db.orders.filter(o => o.status === 'completed');

    for (const order of completedOrders) {
      if (!order.install_date) continue;

      const completedDate = new Date(order.install_date);
      const daysSinceCompleted = Math.floor((now.getTime() - completedDate.getTime()) / (1000 * 60 * 60 * 24));

      if (daysSinceCompleted < minDaysSinceCompleted) continue;

      const customerVisits = db.visits
        .filter(v => v.customer_id === order.customer_id)
        .sort((a, b) => new Date(b.visit_date).getTime() - new Date(a.visit_date).getTime());
      
      const lastVisit = customerVisits[0];
      const lastVisitDate = lastVisit ? lastVisit.visit_date : null;
      let daysSinceLastVisit: number | null = null;
      
      if (lastVisitDate) {
        daysSinceLastVisit = Math.floor((now.getTime() - new Date(lastVisitDate).getTime()) / (1000 * 60 * 60 * 24));
      }

      if (lastVisitDate && daysSinceLastVisit !== null && daysSinceLastVisit < minDaysSinceCompleted) {
        continue;
      }

      const customer = db.customers.find(c => c.id === order.customer_id);
      if (!customer) continue;

      result.push({
        id: order.id,
        customer_id: customer.id,
        customer_name: customer.name,
        customer_phone: customer.phone,
        customer_address: customer.address,
        order_id: order.id,
        order_no: order.order_no,
        completed_date: order.install_date,
        days_since_completed: daysSinceCompleted,
        last_visit_date: lastVisitDate,
        days_since_last_visit: daysSinceLastVisit,
      });
    }

    result.sort((a, b) => {
      if (a.days_since_last_visit !== null && b.days_since_last_visit !== null) {
        return b.days_since_last_visit - a.days_since_last_visit;
      }
      if (a.days_since_last_visit !== null) return -1;
      if (b.days_since_last_visit !== null) return 1;
      return b.days_since_completed - a.days_since_completed;
    });

    return result;
  },
};
