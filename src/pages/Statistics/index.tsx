import { useEffect, useState } from 'react';
import {
  TrendingUp,
  TrendingDown,
  ShoppingCart,
  DollarSign,
  Palette,
  Truck,
  BarChart3,
} from 'lucide-react';
import Card from '@/components/Card';
import type { MonthlyStats, ColorStats, FactoryStats } from 'shared/types';
import { getMonthlyStats, getColorStats, getFactoryStats } from '@/api/statistics';

export default function Statistics() {
  const [monthlyStats, setMonthlyStats] = useState<MonthlyStats[]>([]);
  const [colorStats, setColorStats] = useState<ColorStats[]>([]);
  const [factoryStats, setFactoryStats] = useState<FactoryStats[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [monthly, colors, factories] = await Promise.all([
          getMonthlyStats(6),
          getColorStats(),
          getFactoryStats(),
        ]);
        setMonthlyStats(monthly);
        setColorStats(colors);
        setFactoryStats(factories);
      } catch (error) {
        console.error('Failed to fetch statistics:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const currentMonth = monthlyStats[monthlyStats.length - 1];
  const lastMonth = monthlyStats[monthlyStats.length - 2];
  const orderGrowth =
    lastMonth && lastMonth.orderCount > 0
      ? ((currentMonth?.orderCount || 0) - lastMonth.orderCount) / lastMonth.orderCount
      : 0;
  const revenueGrowth =
    lastMonth && lastMonth.revenue > 0
      ? ((currentMonth?.revenue || 0) - lastMonth.revenue) / lastMonth.revenue
      : 0;

  const maxOrderCount = Math.max(...monthlyStats.map((m) => m.orderCount), 1);
  const maxColorOrders = Math.max(...colorStats.map((c) => c.orderCount), 1);
  const totalColorOrders = colorStats.reduce((sum, c) => sum + c.orderCount, 0);

  const formatMoney = (value: number) => {
    if (value >= 10000) {
      return `${(value / 10000).toFixed(1)}万`;
    }
    return value.toLocaleString();
  };

  const SkeletonCard = () => (
    <Card className="animate-pulse">
      <div className="h-4 bg-gray-200 rounded w-1/3 mb-4"></div>
      <div className="h-8 bg-gray-200 rounded w-2/3 mb-2"></div>
      <div className="h-3 bg-gray-200 rounded w-1/4"></div>
    </Card>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <BarChart3 className="w-6 h-6 text-primary-600" />
        <h1 className="text-xl font-bold text-gray-900">统计报表</h1>
      </div>

      <Card>
        <Card.Header title="月度统计" description="最近6个月的订单和销售数据" />
        <Card.Body>
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <SkeletonCard />
              <SkeletonCard />
              <SkeletonCard />
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
              <Card padding="sm" className="bg-gradient-to-br from-primary-50 to-primary-100/50">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600 mb-1">本月订单数</p>
                    <p className="text-2xl font-bold text-primary-600">
                      {currentMonth?.orderCount || 0}
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-primary-500/20 rounded-xl flex items-center justify-center">
                    <ShoppingCart className="w-6 h-6 text-primary-600" />
                  </div>
                </div>
                <div className="mt-3 flex items-center text-sm">
                  {orderGrowth >= 0 ? (
                    <>
                      <TrendingUp className="w-4 h-4 text-green-500 mr-1" />
                      <span className="text-green-600">
                        环比增长 {Math.abs(orderGrowth * 100).toFixed(1)}%
                      </span>
                    </>
                  ) : (
                    <>
                      <TrendingDown className="w-4 h-4 text-red-500 mr-1" />
                      <span className="text-red-600">
                        环比下降 {Math.abs(orderGrowth * 100).toFixed(1)}%
                      </span>
                    </>
                  )}
                </div>
              </Card>

              <Card padding="sm" className="bg-gradient-to-br from-accent-50 to-accent-100/50">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600 mb-1">本月销售额</p>
                    <p className="text-2xl font-bold text-accent-600">
                      ¥{formatMoney(currentMonth?.revenue || 0)}
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-accent-500/20 rounded-xl flex items-center justify-center">
                    <DollarSign className="w-6 h-6 text-accent-600" />
                  </div>
                </div>
                <div className="mt-3 flex items-center text-sm">
                  {revenueGrowth >= 0 ? (
                    <>
                      <TrendingUp className="w-4 h-4 text-green-500 mr-1" />
                      <span className="text-green-600">
                        环比增长 {Math.abs(revenueGrowth * 100).toFixed(1)}%
                      </span>
                    </>
                  ) : (
                    <>
                      <TrendingDown className="w-4 h-4 text-red-500 mr-1" />
                      <span className="text-red-600">
                        环比下降 {Math.abs(revenueGrowth * 100).toFixed(1)}%
                      </span>
                    </>
                  )}
                </div>
              </Card>

              <Card padding="sm" className="bg-gradient-to-br from-green-50 to-green-100/50">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600 mb-1">客单价</p>
                    <p className="text-2xl font-bold text-green-600">
                      ¥{currentMonth && currentMonth.orderCount > 0
                        ? Math.round(currentMonth.revenue / currentMonth.orderCount).toLocaleString()
                        : 0}
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-green-500/20 rounded-xl flex items-center justify-center">
                    <TrendingUp className="w-6 h-6 text-green-600" />
                  </div>
                </div>
                <div className="mt-3 text-sm text-gray-500">平均每单金额</div>
              </Card>
            </div>
          )}

          {loading ? (
            <div className="h-48 bg-gray-100 rounded-lg animate-pulse"></div>
          ) : (
            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-4">月度趋势</h4>
              <div className="flex items-end justify-between h-48 gap-2">
                {monthlyStats.map((month, index) => (
                  <div key={index} className="flex-1 flex flex-col items-center">
                    <div className="w-full flex flex-col items-center justify-end h-40">
                      <div
                        className="w-full bg-primary-500/30 rounded-t-md relative"
                        style={{
                          height: `${(month.orderCount / maxOrderCount) * 100}%`,
                          minHeight: '4px',
                        }}
                      >
                        <div className="absolute -top-6 left-1/2 -translate-x-1/2 text-xs font-medium text-gray-700 whitespace-nowrap">
                          {month.orderCount}
                        </div>
                      </div>
                      <div className="w-full h-1 bg-transparent"></div>
                      <div
                        className="w-full bg-accent-500 rounded-b-md"
                        style={{
                          height: `${((month.revenue / maxOrderCount / 1000) * 100) || 5}%`,
                          minHeight: '4px',
                        }}
                      ></div>
                    </div>
                    <div className="mt-2 text-xs text-gray-500">{month.month}</div>
                  </div>
                ))}
              </div>
              <div className="flex items-center justify-center gap-6 mt-4">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-primary-500/50 rounded"></div>
                  <span className="text-xs text-gray-600">订单数</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-accent-500 rounded"></div>
                  <span className="text-xs text-gray-600">销售额</span>
                </div>
              </div>
            </div>
          )}
        </Card.Body>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <Card.Header
            title={
              <div className="flex items-center gap-2">
                <Palette className="w-5 h-5 text-accent-500" />
                <span>颜色销量排行</span>
              </div>
            }
            description="各型材颜色的订单数量统计"
          />
          <Card.Body>
            {loading ? (
              <div className="space-y-3">
                {[1, 2, 3, 4, 5].map((i) => (
                  <div key={i} className="h-10 bg-gray-100 rounded animate-pulse"></div>
                ))}
              </div>
            ) : colorStats.length === 0 ? (
              <div className="py-12 text-center text-gray-500">暂无数据</div>
            ) : (
              <div className="space-y-3">
                {colorStats
                  .sort((a, b) => b.orderCount - a.orderCount)
                  .map((color, index) => (
                    <div
                      key={color.id}
                      className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                    >
                      <div
                        className={`w-7 h-7 rounded-full flex items-center justify-center text-sm font-bold ${
                          index === 0
                            ? 'bg-yellow-400 text-white'
                            : index === 1
                            ? 'bg-gray-400 text-white'
                            : index === 2
                            ? 'bg-amber-600 text-white'
                            : 'bg-gray-200 text-gray-600'
                        }`}
                      >
                        {index + 1}
                      </div>
                      <div
                        className="w-6 h-6 rounded-md border border-gray-200 flex-shrink-0"
                        style={{ backgroundColor: color.color_code }}
                      ></div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-sm font-medium text-gray-800 truncate">
                            {color.name}
                          </span>
                          <span className="text-sm text-gray-600 flex-shrink-0 ml-2">
                            {color.orderCount} 单
                          </span>
                        </div>
                        <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-accent-500 rounded-full transition-all duration-500"
                            style={{
                              width: `${(color.orderCount / maxColorOrders) * 100}%`,
                            }}
                          ></div>
                        </div>
                      </div>
                      <div className="text-sm text-gray-500 w-16 text-right flex-shrink-0">
                        {totalColorOrders > 0
                          ? ((color.orderCount / totalColorOrders) * 100).toFixed(1)
                          : 0}
                        %
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </Card.Body>
        </Card>

        <Card>
          <Card.Header
            title={
              <div className="flex items-center gap-2">
                <Truck className="w-5 h-5 text-primary-600" />
                <span>厂家发货统计</span>
              </div>
            }
            description="各厂家的订单数和平均发货天数"
          />
          <Card.Body>
            {loading ? (
              <div className="space-y-3">
                {[1, 2, 3, 4, 5].map((i) => (
                  <div key={i} className="h-14 bg-gray-100 rounded animate-pulse"></div>
                ))}
              </div>
            ) : factoryStats.length === 0 ? (
              <div className="py-12 text-center text-gray-500">暂无数据</div>
            ) : (
              <div className="space-y-3">
                {factoryStats
                  .sort((a, b) => b.orderCount - a.orderCount)
                  .map((factory, index) => (
                    <div
                      key={factory.id}
                      className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                    >
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                          index === 0
                            ? 'bg-yellow-400 text-white'
                            : index === 1
                            ? 'bg-gray-400 text-white'
                            : index === 2
                            ? 'bg-amber-600 text-white'
                            : 'bg-gray-200 text-gray-600'
                        }`}
                      >
                        {index + 1}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-800 truncate">
                          {factory.name}
                        </p>
                        <div className="flex items-center gap-4 mt-1">
                          <span className="text-xs text-gray-500">
                            订单数:{' '}
                            <span className="font-medium text-primary-600">
                              {factory.orderCount}
                            </span>
                          </span>
                          <span className="text-xs text-gray-500">
                            平均发货:{' '}
                            <span
                              className={`font-medium ${
                                factory.avgDeliveryDays <= 7
                                  ? 'text-green-600'
                                  : factory.avgDeliveryDays <= 15
                                  ? 'text-yellow-600'
                                  : 'text-red-600'
                              }`}
                            >
                              {factory.avgDeliveryDays} 天
                            </span>
                          </span>
                        </div>
                      </div>
                      <div className="flex flex-col items-end">
                        <div className="text-xs text-gray-400">发货效率</div>
                        <div className="w-20 h-2 bg-gray-200 rounded-full mt-1 overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              factory.avgDeliveryDays <= 7
                                ? 'bg-green-500'
                                : factory.avgDeliveryDays <= 15
                                ? 'bg-yellow-500'
                                : 'bg-red-500'
                            }`}
                            style={{
                              width: `${Math.max(
                                10,
                                100 - factory.avgDeliveryDays * 3
                              )}%`,
                            }}
                          ></div>
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </Card.Body>
        </Card>
      </div>
    </div>
  );
}
