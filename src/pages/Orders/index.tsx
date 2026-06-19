import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Plus, Package } from 'lucide-react';
import Card from '@/components/Card';
import Button from '@/components/Button';
import Input from '@/components/Input';
import StatusBadge from '@/components/StatusBadge';
import Empty from '@/components/Empty';
import { getOrders, type GetOrdersParams } from '@/api/orders';
import type { Order, OrderStatus } from 'shared/types';
import { cn } from '@/lib/utils';

const statusTabs: { key: OrderStatus | 'all'; label: string }[] = [
  { key: 'all', label: '全部' },
  { key: 'ordered', label: '已下单' },
  { key: 'producing', label: '生产中' },
  { key: 'shipped', label: '已发货' },
  { key: 'pending_install', label: '待安装' },
  { key: 'completed', label: '已完工' },
];

export default function OrderList() {
  const navigate = useNavigate();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<OrderStatus | 'all'>('all');
  const [keyword, setKeyword] = useState('');
  const [searchKeyword, setSearchKeyword] = useState('');

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    try {
      const params: GetOrdersParams = {};
      if (activeTab !== 'all') {
        params.status = activeTab;
      }
      if (searchKeyword) {
        params.keyword = searchKeyword;
      }
      const response = await getOrders(params);
      setOrders(response.list);
    } catch (error) {
      console.error('Failed to fetch orders:', error);
    } finally {
      setLoading(false);
    }
  }, [activeTab, searchKeyword]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const handleSearch = () => {
    setSearchKeyword(keyword);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('zh-CN');
  };

  const formatPrice = (price: number) => {
    return `¥${price.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}`;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">订单管理</h1>
        <Button
          variant="primary"
          leftIcon={<Plus className="w-4 h-4" />}
          onClick={() => navigate('/orders/new')}
        >
          新建订单
        </Button>
      </div>

      <Card padding="none">
        <div className="border-b border-gray-100">
          <div className="flex">
            {statusTabs.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={cn(
                  'px-5 py-3.5 text-sm font-medium transition-colors border-b-2',
                  activeTab === tab.key
                    ? 'text-accent-500 border-accent-500'
                    : 'text-gray-600 border-transparent hover:text-gray-900 hover:bg-gray-50'
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="p-5">
          <div className="flex items-center gap-4 mb-5">
            <div className="flex-1 max-w-md">
              <Input
                placeholder="搜索订单号或客户名"
                leftIcon={<Search className="w-4 h-4" />}
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                onKeyDown={handleKeyDown}
              />
            </div>
            <Button variant="outline" onClick={handleSearch}>
              搜索
            </Button>
          </div>

          {loading ? (
            <div className="py-16 flex justify-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accent-500"></div>
            </div>
          ) : orders.length === 0 ? (
            <Empty description="暂无订单" />
          ) : (
            <div className="space-y-3">
              {orders.map((order) => (
                <Card
                  key={order.id}
                  hoverable
                  padding="md"
                  onClick={() => navigate(`/orders/${order.id}`)}
                  className="transition-all"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-primary-50 rounded-lg flex items-center justify-center">
                        <Package className="w-6 h-6 text-primary-600" />
                      </div>
                      <div>
                        <div className="flex items-center gap-3">
                          <h3 className="font-semibold text-gray-900">
                            {order.order_no}
                          </h3>
                          <StatusBadge status={order.status} />
                        </div>
                        <p className="text-sm text-gray-500 mt-1">
                          客户：{order.customer?.name || '-'}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold text-accent-500">
                        {formatPrice(order.total_price)}
                      </p>
                      <p className="text-sm text-gray-500 mt-1">
                        下单日期：{formatDate(order.order_date)}
                      </p>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}
