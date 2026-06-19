import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  User,
  Phone,
  MapPin,
  FileText,
  Plus,
  Calendar,
  MessageSquare,
  Edit2,
} from 'lucide-react';
import Card from '@/components/Card';
import Button from '@/components/Button';
import StatusBadge from '@/components/StatusBadge';
import Modal from '@/components/Modal';
import Input from '@/components/Input';
import { useCustomerStore } from '@/stores/useCustomerStore';
import type { Order, VisitRecord } from 'shared/types';
import type { AddVisitDto } from '@/api/customers';

export default function CustomerDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const {
    currentCustomer,
    customerOrders,
    visits,
    loading,
    fetchCustomer,
    fetchCustomerOrders,
    fetchCustomerVisits,
    addVisit,
  } = useCustomerStore();

  const [visitModalOpen, setVisitModalOpen] = useState(false);
  const [visitForm, setVisitForm] = useState<AddVisitDto>({
    content: '',
    visit_date: new Date().toISOString().split('T')[0],
    next_follow_date: '',
  });
  const [submitLoading, setSubmitLoading] = useState(false);

  useEffect(() => {
    if (id) {
      const customerId = parseInt(id, 10);
      fetchCustomer(customerId);
      fetchCustomerOrders(customerId);
      fetchCustomerVisits(customerId);
    }
  }, [id, fetchCustomer, fetchCustomerOrders, fetchCustomerVisits]);

  const handleAddVisit = () => {
    setVisitForm({
      content: '',
      visit_date: new Date().toISOString().split('T')[0],
      next_follow_date: '',
    });
    setVisitModalOpen(true);
  };

  const handleSubmitVisit = async () => {
    if (!visitForm.content.trim()) {
      alert('请输入回访内容');
      return;
    }
    if (!id) return;

    setSubmitLoading(true);
    try {
      await addVisit(parseInt(id, 10), visitForm);
      setVisitModalOpen(false);
    } catch (error) {
      console.error('Failed to add visit:', error);
      alert('添加回访记录失败，请重试');
    } finally {
      setSubmitLoading(false);
    }
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
  };

  const formatDateTime = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="sm"
          leftIcon={<ArrowLeft className="w-4 h-4" />}
          onClick={() => navigate('/customers')}
        >
          返回
        </Button>
        <h1 className="text-xl font-semibold text-gray-900">客户详情</h1>
      </div>

      <Card>
        {loading && !currentCustomer ? (
          <div className="animate-pulse">
            <div className="flex items-start gap-4">
              <div className="w-16 h-16 bg-gray-200 rounded-full"></div>
              <div className="flex-1 space-y-3">
                <div className="h-6 bg-gray-200 rounded w-32"></div>
                <div className="h-4 bg-gray-200 rounded w-40"></div>
                <div className="h-4 bg-gray-200 rounded w-48"></div>
              </div>
            </div>
          </div>
        ) : currentCustomer ? (
          <div className="flex items-start justify-between">
            <div className="flex items-start gap-4">
              <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center flex-shrink-0">
                <User className="w-8 h-8 text-primary-600" />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-900">
                  {currentCustomer.name}
                </h2>
                <div className="mt-3 space-y-2">
                  <div className="flex items-center text-sm text-gray-600">
                    <Phone className="w-4 h-4 mr-2 text-gray-400" />
                    <span>{currentCustomer.phone}</span>
                  </div>
                  <div className="flex items-center text-sm text-gray-600">
                    <MapPin className="w-4 h-4 mr-2 text-gray-400" />
                    <span>{currentCustomer.address || '-'}</span>
                  </div>
                  {currentCustomer.remark && (
                    <div className="flex items-start text-sm text-gray-600 mt-2">
                      <MessageSquare className="w-4 h-4 mr-2 text-gray-400 mt-0.5 flex-shrink-0" />
                      <span>{currentCustomer.remark}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              leftIcon={<Edit2 className="w-4 h-4" />}
            >
              编辑
            </Button>
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500">
            客户不存在
          </div>
        )}
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <Card.Header
            title="订单记录"
            right={
              <span className="text-sm text-gray-500">
                共 {currentCustomer?.order_count || customerOrders.length} 个订单
              </span>
            }
          />
          <Card.Body>
            {loading && customerOrders.length === 0 ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between py-3 border-b border-gray-100 last:border-0 animate-pulse"
                  >
                    <div className="space-y-2">
                      <div className="w-24 h-4 bg-gray-200 rounded"></div>
                      <div className="w-16 h-3 bg-gray-200 rounded"></div>
                    </div>
                    <div className="w-16 h-5 bg-gray-200 rounded-full"></div>
                  </div>
                ))}
              </div>
            ) : customerOrders.length > 0 ? (
              <div className="space-y-1">
                {customerOrders.map((order: Order) => (
                  <div
                    key={order.id}
                    className="flex items-center justify-between py-3 border-b border-gray-100 last:border-0 hover:bg-gray-50 -mx-2 px-2 rounded-lg transition-colors cursor-pointer"
                    onClick={() => navigate(`/orders/${order.id}`)}
                  >
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        {order.order_no}
                      </p>
                      <p className="text-xs text-gray-500 mt-1 flex items-center">
                        <Calendar className="w-3 h-3 mr-1" />
                        {formatDate(order.order_date)}
                      </p>
                    </div>
                    <div className="text-right">
                      <StatusBadge status={order.status} />
                      <p className="text-sm font-medium text-gray-900 mt-1">
                        ¥{order.total_price.toLocaleString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <FileText className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500 text-sm">暂无订单记录</p>
              </div>
            )}
          </Card.Body>
        </Card>

        <Card>
          <Card.Header
            title="回访记录"
            right={
              <Button
                size="sm"
                variant="outline"
                leftIcon={<Plus className="w-4 h-4" />}
                onClick={handleAddVisit}
              >
                添加回访
              </Button>
            }
          />
          <Card.Body>
            {loading && visits.length === 0 ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="py-3 border-b border-gray-100 last:border-0 animate-pulse"
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-16 h-3 bg-gray-200 rounded"></div>
                      <div className="w-20 h-3 bg-gray-200 rounded"></div>
                    </div>
                    <div className="w-full h-4 bg-gray-200 rounded"></div>
                  </div>
                ))}
              </div>
            ) : visits.length > 0 ? (
              <div className="space-y-1">
                {visits.map((visit: VisitRecord) => (
                  <div
                    key={visit.id}
                    className="py-3 border-b border-gray-100 last:border-0"
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <Calendar className="w-4 h-4 text-gray-400" />
                      <span className="text-sm font-medium text-gray-900">
                        {formatDate(visit.visit_date)}
                      </span>
                      <span className="text-xs text-gray-400">
                        {formatDateTime(visit.created_at)}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 leading-relaxed">
                      {visit.content}
                    </p>
                    {visit.next_follow_date && (
                      <div className="mt-2 flex items-center gap-1 text-xs text-accent-600">
                        <Calendar className="w-3 h-3" />
                        <span>下次跟进: {formatDate(visit.next_follow_date)}</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <MessageSquare className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500 text-sm">暂无回访记录</p>
              </div>
            )}
          </Card.Body>
        </Card>
      </div>

      <Modal
        open={visitModalOpen}
        onClose={() => setVisitModalOpen(false)}
        title="添加回访记录"
        size="md"
        footer={
          <>
            <Button variant="outline" onClick={() => setVisitModalOpen(false)}>
              取消
            </Button>
            <Button onClick={handleSubmitVisit} loading={submitLoading}>
              保存
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="回访日期"
              name="visit_date"
              type="date"
              value={visitForm.visit_date}
              onChange={(e) => setVisitForm({ ...visitForm, visit_date: e.target.value })}
            />
            <Input
              label="下次跟进日期"
              name="next_follow_date"
              type="date"
              value={visitForm.next_follow_date}
              onChange={(e) => setVisitForm({ ...visitForm, next_follow_date: e.target.value })}
              placeholder="可选，设置下次提醒时间"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              回访内容
            </label>
            <textarea
              className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-accent-500/50 focus:border-accent-500 transition-colors resize-none"
              rows={4}
              value={visitForm.content}
              onChange={(e) => setVisitForm({ ...visitForm, content: e.target.value })}
              placeholder="请输入回访内容"
            />
          </div>
        </div>
      </Modal>
    </div>
  );
}
