import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Plus,
  Trash2,
  UserPlus,
  Calculator,
  Save,
} from 'lucide-react';
import Card from '@/components/Card';
import Button from '@/components/Button';
import Input from '@/components/Input';
import Select from '@/components/Select';
import Modal from '@/components/Modal';
import { useCustomerStore } from '@/stores/useCustomerStore';
import { useConfigStore } from '@/stores/useConfigStore';
import { createOrder } from '@/api/orders';
import type { CreateOrderDto } from 'shared/types';
import type { CreateCustomerDto } from '@/api/customers';
import { cn } from '@/lib/utils';

interface WindowItem {
  id: string;
  name: string;
  width: string;
  height: string;
  quantity: string;
  remark: string;
}

export default function NewOrder() {
  const navigate = useNavigate();
  const { customers, fetchCustomers, createCustomer } = useCustomerStore();
  const { colors, glasses, hardwares, factories, fetchConfig } = useConfigStore();

  const [customerId, setCustomerId] = useState<string>('');
  const [windowItems, setWindowItems] = useState<WindowItem[]>([
    { id: '1', name: '', width: '', height: '', quantity: '1', remark: '' },
  ]);
  const [colorId, setColorId] = useState<string>('');
  const [glassId, setGlassId] = useState<string>('');
  const [hardwareId, setHardwareId] = useState<string>('');
  const [factoryId, setFactoryId] = useState<string>('');
  const [orderDate, setOrderDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [totalPrice, setTotalPrice] = useState<string>('');
  const [remark, setRemark] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);
  const [showCustomerModal, setShowCustomerModal] = useState(false);
  const [newCustomer, setNewCustomer] = useState<CreateCustomerDto>({
    name: '',
    phone: '',
    address: '',
    remark: '',
  });
  const [creatingCustomer, setCreatingCustomer] = useState(false);

  useEffect(() => {
    fetchCustomers();
    fetchConfig();
  }, [fetchCustomers, fetchConfig]);

  const calculateMaterials = () => {
    let totalProfileMeters = 0;
    let totalGlassSqm = 0;
    const items: { name: string; profileMeters: number; glassSqm: number }[] = [];

    windowItems.forEach((item) => {
      const widthMm = parseFloat(item.width) || 0;
      const heightMm = parseFloat(item.height) || 0;
      const quantity = parseInt(item.quantity) || 0;

      if (widthMm > 0 && heightMm > 0 && quantity > 0) {
        const widthM = widthMm / 1000;
        const heightM = heightMm / 1000;
        const profileMeters = (widthM + heightM) * 2 * quantity;
        const glassSqm = widthM * heightM * quantity;

        totalProfileMeters += profileMeters;
        totalGlassSqm += glassSqm;
        items.push({
          name: item.name || `窗户${items.length + 1}`,
          profileMeters: Math.round(profileMeters * 100) / 100,
          glassSqm: Math.round(glassSqm * 100) / 100,
        });
      }
    });

    return {
      totalProfileMeters: Math.round(totalProfileMeters * 100) / 100,
      totalGlassSqm: Math.round(totalGlassSqm * 100) / 100,
      items,
    };
  };

  const materials = calculateMaterials();

  const addWindowItem = () => {
    const newId = Date.now().toString();
    setWindowItems([
      ...windowItems,
      { id: newId, name: '', width: '', height: '', quantity: '1', remark: '' },
    ]);
  };

  const removeWindowItem = (id: string) => {
    if (windowItems.length <= 1) return;
    setWindowItems(windowItems.filter((item) => item.id !== id));
  };

  const updateWindowItem = (id: string, field: keyof WindowItem, value: string) => {
    setWindowItems(
      windowItems.map((item) => (item.id === id ? { ...item, [field]: value } : item))
    );
  };

  const handleCreateCustomer = async () => {
    if (!newCustomer.name || !newCustomer.phone) return;

    setCreatingCustomer(true);
    try {
      const customer = await createCustomer(newCustomer);
      setCustomerId(String(customer.id));
      setShowCustomerModal(false);
      setNewCustomer({ name: '', phone: '', address: '', remark: '' });
    } catch (error) {
      console.error('Failed to create customer:', error);
    } finally {
      setCreatingCustomer(false);
    }
  };

  const handleSubmit = async () => {
    if (!customerId) {
      alert('请选择客户');
      return;
    }
    if (!colorId || !glassId || !hardwareId || !factoryId) {
      alert('请选择完整的订单配置');
      return;
    }

    const validItems = windowItems.filter(
      (item) => item.name && item.width && item.height && item.quantity
    );
    if (validItems.length === 0) {
      alert('请至少添加一个有效的窗户尺寸');
      return;
    }

    setSubmitting(true);
    try {
      const orderData: CreateOrderDto = {
        customer_id: Number(customerId),
        color_id: Number(colorId),
        glass_id: Number(glassId),
        hardware_id: Number(hardwareId),
        factory_id: Number(factoryId),
        total_price: parseFloat(totalPrice) || 0,
        order_date: orderDate,
        remark,
        items: validItems.map((item) => ({
          name: item.name,
          width: parseFloat(item.width) / 1000,
          height: parseFloat(item.height) / 1000,
          quantity: parseInt(item.quantity),
          remark: item.remark,
        })),
      };

      const order = await createOrder(orderData);
      navigate(`/orders/${order.id}`);
    } catch (error) {
      console.error('Failed to create order:', error);
      alert('创建订单失败，请重试');
    } finally {
      setSubmitting(false);
    }
  };

  const customerOptions = [
    { value: '', label: '请选择客户' },
    ...customers.map((c) => ({ value: String(c.id), label: c.name })),
  ];

  const colorOptions = [
    { value: '', label: '请选择颜色' },
    ...colors.map((c) => ({ value: String(c.id), label: c.name })),
  ];

  const glassOptions = [
    { value: '', label: '请选择玻璃' },
    ...glasses.map((g) => ({ value: String(g.id), label: g.name })),
  ];

  const hardwareOptions = [
    { value: '', label: '请选择五金' },
    ...hardwares.map((h) => ({ value: String(h.id), label: h.name })),
  ];

  const factoryOptions = [
    { value: '', label: '请选择厂家' },
    ...factories.map((f) => ({ value: String(f.id), label: f.name })),
  ];

  return (
    <>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate('/orders')}
              className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h1 className="text-2xl font-bold text-gray-900">新建订单</h1>
          </div>
          <Button
            variant="primary"
            loading={submitting}
            leftIcon={<Save className="w-4 h-4" />}
            onClick={handleSubmit}
          >
            提交订单
          </Button>
        </div>

        <Card>
          <Card.Header
            title="客户信息"
            right={
              <Button
                variant="outline"
                size="sm"
                leftIcon={<UserPlus className="w-4 h-4" />}
                onClick={() => setShowCustomerModal(true)}
              >
                新建客户
              </Button>
            }
          />
          <Card.Body>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Select
                  label="选择客户"
                  options={customerOptions}
                  value={customerId}
                  onChange={(e) => setCustomerId(e.target.value)}
                />
              </div>
            </div>
          </Card.Body>
        </Card>

        <Card>
          <Card.Header
            title="量尺信息"
            right={
              <Button
                variant="outline"
                size="sm"
                leftIcon={<Plus className="w-4 h-4" />}
                onClick={addWindowItem}
              >
                添加窗户
              </Button>
            }
          />
          <Card.Body>
            <div className="space-y-4">
              {windowItems.map((item, index) => (
                <div
                  key={item.id}
                  className={cn(
                    'p-4 border rounded-lg',
                    index === 0 ? 'border-gray-200' : 'border-gray-200'
                  )}
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm font-medium text-gray-700">
                      窗户 {index + 1}
                    </span>
                    {windowItems.length > 1 && (
                      <button
                        onClick={() => removeWindowItem(item.id)}
                        className="p-1 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                    <div className="md:col-span-1">
                      <Input
                        label="名称"
                        placeholder="如：客厅"
                        value={item.name}
                        onChange={(e) => updateWindowItem(item.id, 'name', e.target.value)}
                      />
                    </div>
                    <div>
                      <Input
                        label="宽度(mm)"
                        type="number"
                        placeholder="1500"
                        value={item.width}
                        onChange={(e) => updateWindowItem(item.id, 'width', e.target.value)}
                      />
                    </div>
                    <div>
                      <Input
                        label="高度(mm)"
                        type="number"
                        placeholder="1800"
                        value={item.height}
                        onChange={(e) => updateWindowItem(item.id, 'height', e.target.value)}
                      />
                    </div>
                    <div>
                      <Input
                        label="数量"
                        type="number"
                        placeholder="1"
                        value={item.quantity}
                        onChange={(e) => updateWindowItem(item.id, 'quantity', e.target.value)}
                      />
                    </div>
                    <div className="md:col-span-1">
                      <Input
                        label="备注"
                        placeholder="选填"
                        value={item.remark}
                        onChange={(e) => updateWindowItem(item.id, 'remark', e.target.value)}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Card.Body>
        </Card>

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

        <Card>
          <Card.Header title="订单配置" />
          <Card.Body>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Select
                label="颜色"
                options={colorOptions}
                value={colorId}
                onChange={(e) => setColorId(e.target.value)}
              />
              <Select
                label="玻璃"
                options={glassOptions}
                value={glassId}
                onChange={(e) => setGlassId(e.target.value)}
              />
              <Select
                label="五金"
                options={hardwareOptions}
                value={hardwareId}
                onChange={(e) => setHardwareId(e.target.value)}
              />
              <Select
                label="厂家"
                options={factoryOptions}
                value={factoryId}
                onChange={(e) => setFactoryId(e.target.value)}
              />
            </div>
          </Card.Body>
        </Card>

        <Card>
          <Card.Header title="订单信息" />
          <Card.Body>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="订单日期"
                type="date"
                value={orderDate}
                onChange={(e) => setOrderDate(e.target.value)}
              />
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  订单金额
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">
                    ¥
                  </span>
                  <input
                    type="number"
                    placeholder="0.00"
                    value={totalPrice}
                    onChange={(e) => setTotalPrice(e.target.value)}
                    className="w-full pl-8 pr-3 py-2 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-accent-500/50 focus:border-accent-500 transition-colors"
                  />
                </div>
              </div>
            </div>
            <div className="mt-4">
              <Input
                label="备注"
                placeholder="请输入备注信息"
                value={remark}
                onChange={(e) => setRemark(e.target.value)}
              />
            </div>
          </Card.Body>
        </Card>

        <div className="flex items-center justify-end gap-3">
          <Button variant="outline" onClick={() => navigate('/orders')}>
            取消
          </Button>
          <Button
            variant="primary"
            loading={submitting}
            leftIcon={<Save className="w-4 h-4" />}
            onClick={handleSubmit}
          >
            提交订单
          </Button>
        </div>
      </div>

      <Modal
        open={showCustomerModal}
        onClose={() => setShowCustomerModal(false)}
        title="新建客户"
        size="md"
        footer={
          <>
            <Button variant="outline" onClick={() => setShowCustomerModal(false)}>
              取消
            </Button>
            <Button
              variant="primary"
              loading={creatingCustomer}
              onClick={handleCreateCustomer}
            >
              确定
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Input
            label="客户姓名"
            placeholder="请输入客户姓名"
            value={newCustomer.name}
            onChange={(e) => setNewCustomer({ ...newCustomer, name: e.target.value })}
          />
          <Input
            label="联系电话"
            placeholder="请输入联系电话"
            value={newCustomer.phone}
            onChange={(e) => setNewCustomer({ ...newCustomer, phone: e.target.value })}
          />
          <Input
            label="地址"
            placeholder="请输入地址"
            value={newCustomer.address}
            onChange={(e) => setNewCustomer({ ...newCustomer, address: e.target.value })}
          />
          <Input
            label="备注"
            placeholder="请输入备注"
            value={newCustomer.remark}
            onChange={(e) => setNewCustomer({ ...newCustomer, remark: e.target.value })}
          />
        </div>
      </Modal>
    </>
  );
}
