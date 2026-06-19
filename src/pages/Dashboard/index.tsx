import { useEffect, useState } from 'react';
import {
  ShoppingCart,
  Truck,
  CheckCircle,
  DollarSign,
  Package,
  Factory,
  Send,
  Wrench,
  Award,
} from 'lucide-react';
import Card from '@/components/Card';
import StatusBadge from '@/components/StatusBadge';
import type { OverviewStats, Order, OrderStatus } from 'shared/types';
import { getOverview } from '@/api/statistics';
import { getOrders } from '@/api/orders';
import { ORDER_STATUS_LABELS, ORDER_STATUS_STEPS } from 'shared/types';

const statusIcons: Record<OrderStatus, React.ElementType> = {
  ordered: Package,
  producing: Factory,
  shipped: Send,
  pending_install: Wrench,
  completed: Award,
};

const statusColors: Record<OrderStatus, string> = {
  ordered: 'bg-blue-50 text-blue-600',
  producing: 'bg-yellow-50 text-yellow-600',
  shipped: 'bg-purple-50 text-purple-600',
  pending_install: 'bg-orange-50 text-orange-600',
  completed: 'bg-green-50 text-green-600',
};

export default function Dashboard() {
  const [stats, setStats] = useState<OverviewStats | null>(null);
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [overviewData, ordersData] = await Promise.all([
          getOverview(),
          getOrders({ pageSize: 5 }),
        ]);
        setStats(overviewData);
        setRecentOrders(ordersData.list);
      } catch (error) {
        console.error('Failed to fetch dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const inTransitCount = stats
    ? stats.totalOrders - stats.statusCounts.completed
    : 0;

  const statCards = [
    {
      title: '本月订单数',
      value: stats?.monthOrders ?? 0,
      icon: ShoppingCart,
      color: 'bg-primary-600',
    },
    {
      title: '在途订单',
      value: inTransitCount,
      icon: Truck,
      color: 'bg-accent-500',
    },
    {
      title: '已完工订单',
      value: stats?.statusCounts.completed ?? 0,
      icon: CheckCircle,
      color: 'bg-green-500',
    },
    {
      title: '总营收',
      value: `¥${(stats?.totalRevenue ?? 0).toLocaleString()}`,
      icon: DollarSign,
      color: 'bg-purple-500',
    },
  ];

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('zh-CN', {
      month: '2-digit',
      day: '2-digit',
    });
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card, index) => {
          const Icon = card.icon;
          return (
            <Card key={index} hoverable>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500 mb-1">{card.title}</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {loading ? (
                      <span className="inline-block w-20 h-7 bg-gray-200 rounded animate-pulse"></span>
                    ) : (
                      card.value
                    )}
                  </p>
                </div>
                <div className={`${card.color} p-3 rounded-lg text-white`}>
                  <Icon className="w-6 h-6" />
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      <Card>
        <Card.Header title="订单状态分布" />
        <Card.Body>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
            {ORDER_STATUS_STEPS.map((status) => {
              const Icon = statusIcons[status];
              const count = stats?.statusCounts[status] ?? 0;
              return (
                <div
                  key={status}
                  className="flex flex-col items-center p-4 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors"
                >
                  <div className={`p-3 rounded-full ${statusColors[status]} mb-3`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <p className="text-2xl font-bold text-gray-900">
                    {loading ? (
                      <span className="inline-block w-10 h-7 bg-gray-200 rounded animate-pulse"></span>
                    ) : (
                      count
                    )}
                  </p>
                  <p className="text-sm text-gray-500 mt-1">
                    {ORDER_STATUS_LABELS[status]}
                  </p>
                </div>
              );
            })}
          </div>
        </Card.Body>
      </Card>

      <Card>
        <Card.Header title="最近订单" />
        <Card.Body>
          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3, 4, 5].map((i) => (
                <div
                  key={i}
                  className="flex items-center justify-between py-3 border-b border-gray-100 last:border-0"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-8 h-8 bg-gray-200 rounded-full animate-pulse"></div>
                    <div className="space-y-2">
                      <div className="w-24 h-4 bg-gray-200 rounded animate-pulse"></div>
                      <div className="w-16 h-3 bg-gray-200 rounded animate-pulse"></div>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="w-16 h-4 bg-gray-200 rounded animate-pulse"></div>
                    <div className="w-12 h-3 bg-gray-200 rounded animate-pulse ml-auto"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : recentOrders.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="text-left text-sm text-gray-500 border-b border-gray-100">
                    <th className="pb-3 font-medium">订单号</th>
                    <th className="pb-3 font-medium">客户</th>
                    <th className="pb-3 font-medium">状态</th>
                    <th className="pb-3 font-medium">金额</th>
                    <th className="pb-3 font-medium">下单日期</th>
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.map((order) => (
                    <tr
                      key={order.id}
                      className="border-b border-gray-50 last:border-0 hover:bg-gray-50 transition-colors"
                    >
                      <td className="py-3 text-sm font-medium text-gray-900">
                        {order.order_no}
                      </td>
                      <td className="py-3 text-sm text-gray-600">
                        {order.customer?.name || '-'}
                      </td>
                      <td className="py-3">
                        <StatusBadge status={order.status} />
                      </td>
                      <td className="py-3 text-sm text-gray-900 font-medium">
                        ¥{order.total_price.toLocaleString()}
                      </td>
                      <td className="py-3 text-sm text-gray-500">
                        {formatDate(order.order_date)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              暂无订单数据
            </div>
          )}
        </Card.Body>
      </Card>
    </div>
  );
}
