import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  User,
  Phone,
  MapPin,
  Ruler,
  Palette,
  Square,
  Wrench,
  Building2,
  Upload,
  Trash2,
  Clock,
  CheckCircle2,
  ChevronRight,
  Image as ImageIcon,
  Truck,
  Settings,
  Calculator,
  X,
  ZoomIn,
} from 'lucide-react';
import Card from '@/components/Card';
import Button from '@/components/Button';
import StatusBadge from '@/components/StatusBadge';
import Modal from '@/components/Modal';
import { getOrder, updateOrderStatus, uploadPhoto, deletePhoto } from '@/api/orders';
import type {
  Order,
  OrderStatus,
  OrderItem,
  OrderPhoto,
  MaterialCalculation,
} from 'shared/types';
import { cn } from '@/lib/utils';

const statusSteps: OrderStatus[] = ['ordered', 'producing', 'shipped', 'pending_install', 'completed'];

const stepLabels: Record<OrderStatus, string> = {
  ordered: '已下单',
  producing: '生产中',
  shipped: '已发货',
  pending_install: '待安装',
  completed: '已完工',
};

const stepIcons = {
  ordered: Clock,
  producing: Wrench,
  shipped: Truck,
  pending_install: Ruler,
  completed: CheckCircle2,
};

export default function OrderDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [previewPhoto, setPreviewPhoto] = useState<OrderPhoto | null>(null);
  const [deletingPhotoId, setDeletingPhotoId] = useState<number | null>(null);

  const fetchOrder = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    try {
      const data = await getOrder(Number(id));
      setOrder(data);
    } catch (error) {
      console.error('Failed to fetch order:', error);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchOrder();
  }, [fetchOrder]);

  const calculateMaterials = (items: OrderItem[]): MaterialCalculation => {
    const result: MaterialCalculation = {
      totalProfileMeters: 0,
      totalGlassSqm: 0,
      items: [],
    };

    items.forEach((item) => {
      const profileMeters = (item.width + item.height) * 2 * item.quantity;
      const glassSqm = item.width * item.height * item.quantity;

      result.totalProfileMeters += profileMeters;
      result.totalGlassSqm += glassSqm;
      result.items.push({
        name: item.name,
        width: item.width,
        height: item.height,
        quantity: item.quantity,
        profileMeters: Math.round(profileMeters * 100) / 100,
        glassSqm: Math.round(glassSqm * 100) / 100,
      });
    });

    return result;
  };

  const getCurrentStepIndex = (status: OrderStatus) => {
    return statusSteps.indexOf(status);
  };

  const getNextStatus = (status: OrderStatus): OrderStatus | null => {
    const currentIndex = statusSteps.indexOf(status);
    if (currentIndex < statusSteps.length - 1) {
      return statusSteps[currentIndex + 1];
    }
    return null;
  };

  const handleStatusUpdate = async () => {
    if (!order) return;
    const nextStatus = getNextStatus(order.status);
    if (!nextStatus) return;

    setUpdatingStatus(true);
    try {
      const updated = await updateOrderStatus(order.id, nextStatus);
      setOrder(updated);
    } catch (error) {
      console.error('Failed to update status:', error);
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!order || !e.target.files?.length) return;

    const file = e.target.files[0];
    const formData = new FormData();
    formData.append('photo', file);

    setUploading(true);
    try {
      const photo = await uploadPhoto(order.id, formData);
      setOrder((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          photos: [...(prev.photos || []), photo],
        };
      });
    } catch (error) {
      console.error('Failed to upload photo:', error);
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleDeletePhoto = async (photoId: number) => {
    if (!order || !window.confirm('确定要删除这张照片吗？')) return;
    try {
      setDeletingPhotoId(photoId);
      await deletePhoto(order.id, photoId);
      setOrder((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          photos: (prev.photos || []).filter((p) => p.id !== photoId),
        };
      });
    } catch (error) {
      console.error('Failed to delete photo:', error);
    } finally {
      setDeletingPhotoId(null);
    }
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('zh-CN');
  };

  const formatDateTime = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleString('zh-CN');
  };

  const formatPrice = (price: number) => {
    return `¥${price.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}`;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-accent-500"></div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="text-center py-20">
        <p className="text-gray-500">订单不存在</p>
        <Button variant="outline" className="mt-4" onClick={() => navigate('/orders')}>
          返回列表
        </Button>
      </div>
    );
  }

  const materials = order.items ? calculateMaterials(order.items) : null;
  const currentStepIndex = getCurrentStepIndex(order.status);
  const nextStatus = getNextStatus(order.status);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/orders')}
            className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-gray-900">{order.order_no}</h1>
              <StatusBadge status={order.status} />
            </div>
            <p className="text-sm text-gray-500 mt-1">
              下单日期：{formatDate(order.order_date)}
            </p>
          </div>
        </div>
        {nextStatus && (
          <Button
            variant="primary"
            loading={updatingStatus}
            onClick={handleStatusUpdate}
            rightIcon={<ChevronRight className="w-4 h-4" />}
          >
            {`标记为${stepLabels[nextStatus]}`}
          </Button>
        )}
      </div>

      <Card>
        <Card.Header title="订单进度" />
        <Card.Body>
          <div className="relative py-4">
            <div className="flex items-center justify-between">
              {statusSteps.map((status, index) => {
                const Icon = stepIcons[status];
                const isCompleted = index <= currentStepIndex;
                const isCurrent = index === currentStepIndex;

                return (
                  <div key={status} className="flex flex-col items-center relative z-10">
                    <div
                      className={cn(
                        'w-12 h-12 rounded-full flex items-center justify-center border-2 transition-colors',
                        isCompleted
                          ? 'bg-accent-500 border-accent-500 text-white'
                          : 'bg-white border-gray-300 text-gray-400'
                      )}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <span
                      className={cn(
                        'mt-2 text-sm font-medium',
                        isCurrent ? 'text-accent-500' : isCompleted ? 'text-gray-700' : 'text-gray-400'
                      )}
                    >
                      {stepLabels[status]}
                    </span>
                  </div>
                );
              })}
            </div>
            <div className="absolute top-10 left-0 w-full h-0.5 bg-gray-200 -z-0">
              <div
                className="h-full bg-accent-500 transition-all duration-500"
                style={{ width: `${(currentStepIndex / (statusSteps.length - 1)) * 100}%` }}
              />
            </div>
          </div>
        </Card.Body>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <Card.Header
            title="客户信息"
            right={<User className="w-5 h-5 text-gray-400" />}
          />
          <Card.Body>
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <User className="w-4 h-4 text-gray-400" />
                <span className="text-gray-900 font-medium">
                  {order.customer?.name || '-'}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-gray-400" />
                <span className="text-gray-600">{order.customer?.phone || '-'}</span>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-gray-400 mt-0.5" />
                <span className="text-gray-600">{order.customer?.address || '-'}</span>
              </div>
              {order.customer?.remark && (
                <div className="pt-3 border-t border-gray-100">
                  <p className="text-sm text-gray-500">备注：{order.customer.remark}</p>
                </div>
              )}
            </div>
          </Card.Body>
        </Card>

        <Card>
          <Card.Header
            title="订单配置"
            right={<Settings className="w-5 h-5 text-gray-400" />}
          />
          <Card.Body>
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <Palette className="w-4 h-4 text-gray-400" />
                <span className="text-gray-500 w-16">颜色：</span>
                <span className="text-gray-900 font-medium">
                  {order.color?.name || '-'}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <Square className="w-4 h-4 text-gray-400" />
                <span className="text-gray-500 w-16">玻璃：</span>
                <span className="text-gray-900 font-medium">
                  {order.glass?.name || '-'}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <Wrench className="w-4 h-4 text-gray-400" />
                <span className="text-gray-500 w-16">五金：</span>
                <span className="text-gray-900 font-medium">
                  {order.hardware?.name || '-'}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <Building2 className="w-4 h-4 text-gray-400" />
                <span className="text-gray-500 w-16">厂家：</span>
                <span className="text-gray-900 font-medium">
                  {order.factory?.name || '-'}
                </span>
              </div>
            </div>
          </Card.Body>
        </Card>
      </div>

      <Card>
        <Card.Header
          title="量尺信息"
          right={<Ruler className="w-5 h-5 text-gray-400" />}
        />
        <Card.Body>
          {order.items && order.items.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">
                      名称
                    </th>
                    <th className="text-right py-3 px-4 text-sm font-medium text-gray-500">
                      宽度(mm)
                    </th>
                    <th className="text-right py-3 px-4 text-sm font-medium text-gray-500">
                      高度(mm)
                    </th>
                    <th className="text-right py-3 px-4 text-sm font-medium text-gray-500">
                      数量
                    </th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">
                      备注
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {order.items.map((item) => (
                    <tr key={item.id} className="border-b border-gray-100">
                      <td className="py-3 px-4 text-sm text-gray-900 font-medium">
                        {item.name}
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-600 text-right">
                        {Math.round(item.width * 1000)}
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-600 text-right">
                        {Math.round(item.height * 1000)}
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-600 text-right">
                        {item.quantity}
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-500">
                        {item.remark || '-'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-gray-500 text-center py-8">暂无量尺信息</p>
          )}
        </Card.Body>
      </Card>

      {materials && (
        <Card>
          <Card.Header
            title="算料结果"
            right={<Calculator className="w-5 h-5 text-gray-400" />}
          />
          <Card.Body>
            <div className="grid grid-cols-2 gap-6">
              <div className="bg-primary-50 rounded-lg p-5">
                <p className="text-sm text-primary-600 mb-2">型材总米数</p>
                <p className="text-3xl font-bold text-primary-700">
                  {materials.totalProfileMeters.toFixed(2)}
                  <span className="text-lg font-normal ml-1">米</span>
                </p>
              </div>
              <div className="bg-accent-50 rounded-lg p-5">
                <p className="text-sm text-accent-600 mb-2">玻璃总平米</p>
                <p className="text-3xl font-bold text-accent-600">
                  {materials.totalGlassSqm.toFixed(2)}
                  <span className="text-lg font-normal ml-1">㎡</span>
                </p>
              </div>
            </div>
            {materials.items.length > 0 && (
              <div className="mt-5 pt-5 border-t border-gray-100">
                <p className="text-sm font-medium text-gray-700 mb-3">明细</p>
                <div className="space-y-2">
                  {materials.items.map((item, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between py-2 px-3 bg-gray-50 rounded-lg"
                    >
                      <span className="text-sm text-gray-600">{item.name}</span>
                      <div className="flex items-center gap-4">
                        <span className="text-sm text-gray-500">
                          型材：{item.profileMeters.toFixed(2)}m
                        </span>
                        <span className="text-sm text-gray-500">
                          玻璃：{item.glassSqm.toFixed(2)}㎡
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </Card.Body>
        </Card>
      )}

      <Card>
        <Card.Header
          title="安装照片"
          right={
            <label className="cursor-pointer">
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handlePhotoUpload}
                disabled={uploading}
              />
              <div className="inline-flex">
                <Button
                  variant="outline"
                  size="sm"
                  leftIcon={<Upload className="w-4 h-4" />}
                  onClick={() => {}}
                  className="cursor-pointer"
                >
                  上传照片
                </Button>
              </div>
            </label>
          }
        />
        <Card.Body>
          {order.photos && order.photos.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {order.photos.map((photo) => (
                <div
                  key={photo.id}
                  className="relative group aspect-square rounded-lg overflow-hidden bg-gray-100"
                >
                  <img
                    src={photo.file_path}
                    alt={photo.file_name}
                    className="w-full h-full object-cover cursor-pointer transition-transform hover:scale-105"
                    onClick={() => setPreviewPhoto(photo)}
                  />
                  <button
                    onClick={() => setPreviewPhoto(photo)}
                    className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100"
                  >
                    <ZoomIn className="w-8 h-8 text-white" />
                  </button>
                  <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <p className="text-white text-xs truncate">{photo.file_name}</p>
                  </div>
                  <button
                    onClick={() => handleDeletePhoto(photo.id)}
                    disabled={deletingPhotoId === photo.id}
                    className={cn(
                      'absolute top-2 right-2 p-1.5 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors opacity-0 group-hover:opacity-100',
                      deletingPhotoId === photo.id && 'opacity-100 cursor-not-allowed'
                    )}
                  >
                    {deletingPhotoId === photo.id ? (
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <Trash2 className="w-4 h-4" />
                    )}
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 text-gray-400">
              <ImageIcon className="w-12 h-12 mb-3" />
              <p className="text-sm">暂无照片</p>
            </div>
          )}
        </Card.Body>
      </Card>

      <Card>
        <Card.Header
          title="状态历史"
          right={<Clock className="w-5 h-5 text-gray-400" />}
        />
        <Card.Body>
          {order.status_history && order.status_history.length > 0 ? (
            <div className="relative">
              {order.status_history.map((history, index) => (
                <div key={history.id} className="flex gap-4 pb-6 last:pb-0">
                  <div className="relative flex flex-col items-center">
                    <div
                      className={cn(
                        'w-3 h-3 rounded-full border-2 z-10',
                        index === 0
                          ? 'bg-accent-500 border-accent-500'
                          : 'bg-white border-gray-300'
                      )}
                    />
                    {index < (order.status_history?.length || 0) - 1 && (
                      <div className="w-0.5 h-full bg-gray-200 absolute top-3" />
                    )}
                  </div>
                  <div className="flex-1 pb-2">
                    <div className="flex items-center gap-2">
                      <StatusBadge status={history.status} />
                      <span className="text-sm text-gray-500">
                        {formatDateTime(history.created_at)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-center py-8">暂无状态历史</p>
          )}
        </Card.Body>
      </Card>

      {order.remark && (
        <Card>
          <Card.Header title="备注" />
          <Card.Body>
            <p className="text-gray-600">{order.remark}</p>
          </Card.Body>
        </Card>
      )}

      <div className="flex items-center justify-between bg-white rounded-lg shadow-card p-5">
        <div>
          <p className="text-sm text-gray-500">订单金额</p>
          <p className="text-2xl font-bold text-accent-500">
            {formatPrice(order.total_price)}
          </p>
        </div>
        <div className="flex items-center gap-3">
          {order.install_date && (
            <div className="text-right">
              <p className="text-sm text-gray-500">安装日期</p>
              <p className="text-sm font-medium text-gray-900">
                {formatDate(order.install_date)}
              </p>
            </div>
          )}
        </div>
      </div>

      <Modal
        open={!!previewPhoto}
        onClose={() => setPreviewPhoto(null)}
        className="max-w-5xl"
      >
        {previewPhoto && (
          <div className="relative">
            <button
              onClick={() => setPreviewPhoto(null)}
              className="absolute -top-2 -right-2 z-10 p-2 bg-gray-900/80 hover:bg-gray-900 text-white rounded-full transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="flex items-center justify-center bg-gray-900 rounded-lg overflow-hidden">
              <img
                src={previewPhoto.file_path}
                alt={previewPhoto.file_name}
                className="max-h-[80vh] w-auto object-contain"
              />
            </div>
            <div className="mt-4 flex items-center justify-between px-2">
              <p className="text-sm text-gray-600">{previewPhoto.file_name}</p>
              <p className="text-sm text-gray-400">
                {new Date(previewPhoto.created_at).toLocaleString('zh-CN')}
              </p>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
