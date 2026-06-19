import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users,
  Phone,
  MapPin,
  Calendar,
  MessageSquare,
  Clock,
  ChevronRight,
  CheckCircle2,
  AlertTriangle,
  Plus,
} from 'lucide-react';
import Card from '@/components/Card';
import Button from '@/components/Button';
import Modal from '@/components/Modal';
import Input from '@/components/Input';
import Empty from '@/components/Empty';
import type { FollowUpCustomer } from 'shared/types';
import type { AddVisitDto } from '@/api/customers';
import { getFollowUpCustomers } from '@/api/statistics';
import { addVisit } from '@/api/customers';
import { useCustomerStore } from '@/stores/useCustomerStore';

export default function FollowUp() {
  const navigate = useNavigate();
  const { fetchCustomers } = useCustomerStore();
  const [customers, setCustomers] = useState<FollowUpCustomer[]>([]);
  const [loading, setLoading] = useState(true);
  const [daysFilter, setDaysFilter] = useState(7);
  const [visitModalOpen, setVisitModalOpen] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<FollowUpCustomer | null>(null);
  const [visitForm, setVisitForm] = useState<AddVisitDto>({
    content: '',
    visit_date: new Date().toISOString().split('T')[0],
    next_follow_date: '',
  });
  const [submitLoading, setSubmitLoading] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const data = await getFollowUpCustomers(daysFilter);
      setCustomers(data);
    } catch (error) {
      console.error('Failed to fetch follow-up customers:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [daysFilter]);

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
  };

  const handleAddVisit = (customer: FollowUpCustomer) => {
    setSelectedCustomer(customer);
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
    if (!selectedCustomer) return;

    setSubmitLoading(true);
    try {
      await addVisit(selectedCustomer.customer_id, visitForm);
      setVisitModalOpen(false);
      await fetchData();
      await fetchCustomers();
    } catch (error) {
      console.error('Failed to add visit:', error);
      alert('添加回访记录失败，请重试');
    } finally {
      setSubmitLoading(false);
    }
  };

  const getUrgencyBadge = (days: number) => {
    if (days >= 30) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-red-100 text-red-700 text-xs font-medium rounded-full">
          <AlertTriangle className="w-3 h-3" />
          紧急
        </span>
      );
    } else if (days >= 14) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-yellow-100 text-yellow-700 text-xs font-medium rounded-full">
          <Clock className="w-3 h-3" />
          待跟进
        </span>
      );
    } else {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-blue-100 text-blue-700 text-xs font-medium rounded-full">
          <Clock className="w-3 h-3" />
          新完工
        </span>
      );
    }
  };

  const SkeletonCard = () => (
    <Card className="animate-pulse">
      <div className="flex items-start gap-4">
        <div className="w-12 h-12 bg-gray-200 rounded-full"></div>
        <div className="flex-1 space-y-3">
          <div className="h-5 bg-gray-200 rounded w-32"></div>
          <div className="h-4 bg-gray-200 rounded w-48"></div>
          <div className="h-4 bg-gray-200 rounded w-40"></div>
        </div>
      </div>
    </Card>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <Users className="w-6 h-6 text-accent-500" />
          <h1 className="text-xl font-bold text-gray-900">售后回访看板</h1>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm text-gray-600">完工超过</span>
          <select
            value={daysFilter}
            onChange={(e) => setDaysFilter(Number(e.target.value))}
            className="px-3 py-2 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-accent-500/50 focus:border-accent-500 transition-colors"
          >
            <option value={3}>3 天</option>
            <option value={7}>7 天</option>
            <option value={14}>14 天</option>
            <option value={30}>30 天</option>
          </select>
          <span className="text-sm text-gray-600">未回访</span>
        </div>
      </div>

      {customers.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Card padding="sm" className="bg-gradient-to-br from-red-50 to-red-100/50">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-red-500/20 rounded-lg flex items-center justify-center">
                <AlertTriangle className="w-5 h-5 text-red-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">紧急回访</p>
                <p className="text-xl font-bold text-red-600">
                  {customers.filter((c) => c.days_since_completed >= 30).length}
                </p>
              </div>
            </div>
          </Card>
          <Card padding="sm" className="bg-gradient-to-br from-yellow-50 to-yellow-100/50">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-yellow-500/20 rounded-lg flex items-center justify-center">
                <Clock className="w-5 h-5 text-yellow-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">待跟进</p>
                <p className="text-xl font-bold text-yellow-600">
                  {customers.filter((c) => c.days_since_completed >= 14 && c.days_since_completed < 30).length}
                </p>
              </div>
            </div>
          </Card>
          <Card padding="sm" className="bg-gradient-to-br from-blue-50 to-blue-100/50">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-500/20 rounded-lg flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">新完工</p>
                <p className="text-xl font-bold text-blue-600">
                  {customers.filter((c) => c.days_since_completed < 14).length}
                </p>
              </div>
            </div>
          </Card>
        </div>
      )}

      <Card>
        <Card.Header
          title="待回访客户列表"
          description={`共 ${customers.length} 位客户需要回访`}
          right={
            <span className="text-sm text-gray-500">
              按未回访天数排序
            </span>
          }
        />
        <Card.Body>
          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <SkeletonCard key={i} />
              ))}
            </div>
          ) : customers.length === 0 ? (
            <Empty
              icon={<CheckCircle2 className="w-12 h-12 text-green-400" />}
              title="太棒了！"
              description="当前没有需要回访的客户"
            />
          ) : (
            <div className="space-y-4">
              {customers.map((customer) => (
                <div
                  key={customer.id}
                  className="p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-4 flex-1 min-w-0">
                      <div className="w-12 h-12 bg-accent-100 rounded-full flex items-center justify-center flex-shrink-0">
                        <Users className="w-6 h-6 text-accent-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-3 mb-1">
                          <h3 className="text-base font-semibold text-gray-900 truncate">
                            {customer.customer_name}
                          </h3>
                          {getUrgencyBadge(customer.days_since_completed)}
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2">
                          <div className="flex items-center text-sm text-gray-600">
                            <Phone className="w-4 h-4 mr-2 text-gray-400 flex-shrink-0" />
                            <span className="truncate">{customer.customer_phone}</span>
                          </div>
                          <div className="flex items-center text-sm text-gray-600">
                            <MapPin className="w-4 h-4 mr-2 text-gray-400 flex-shrink-0" />
                            <span className="truncate">{customer.customer_address || '-'}</span>
                          </div>
                          <div className="flex items-center text-sm text-gray-600">
                            <Calendar className="w-4 h-4 mr-2 text-gray-400 flex-shrink-0" />
                            <span>
                              完工日期: {formatDate(customer.completed_date)}
                              <span className="ml-2 text-accent-600 font-medium">
                                ({customer.days_since_completed} 天前)
                              </span>
                            </span>
                          </div>
                          <div className="flex items-center text-sm text-gray-600">
                            <MessageSquare className="w-4 h-4 mr-2 text-gray-400 flex-shrink-0" />
                            <span>
                              订单: {customer.order_no}
                            </span>
                          </div>
                        </div>
                        {customer.last_visit_date && (
                          <div className="mt-2 pt-2 border-t border-gray-200">
                            <p className="text-xs text-gray-500">
                              上次回访: {formatDate(customer.last_visit_date)}
                              {customer.days_since_last_visit !== null && (
                                <span className="ml-2">
                                  ({customer.days_since_last_visit} 天前)
                                </span>
                              )}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="flex flex-col gap-2 flex-shrink-0">
                      <Button
                        size="sm"
                        variant="primary"
                        leftIcon={<Plus className="w-4 h-4" />}
                        onClick={() => handleAddVisit(customer)}
                      >
                        记录回访
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        rightIcon={<ChevronRight className="w-4 h-4" />}
                        onClick={() => navigate(`/customers/${customer.customer_id}`)}
                      >
                        客户详情
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card.Body>
      </Card>

      <Modal
        open={visitModalOpen}
        onClose={() => setVisitModalOpen(false)}
        title={`记录回访 - ${selectedCustomer?.customer_name}`}
        size="lg"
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
          {selectedCustomer && (
            <div className="p-3 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-600">
                <span className="font-medium text-gray-900">订单号:</span> {selectedCustomer.order_no}
              </p>
              <p className="text-sm text-gray-600 mt-1">
                <span className="font-medium text-gray-900">完工日期:</span>{' '}
                {formatDate(selectedCustomer.completed_date)}
                <span className="ml-2 text-accent-600">
                  ({selectedCustomer.days_since_completed} 天前)
                </span>
              </p>
            </div>
          )}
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
              placeholder="请输入回访内容，例如：客户对安装质量满意，无售后问题..."
            />
          </div>
        </div>
      </Modal>
    </div>
  );
}
