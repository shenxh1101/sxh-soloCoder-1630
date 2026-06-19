import { useState, useEffect } from 'react';
import {
  Settings,
  Palette,
  Glasses,
  Wrench,
  Factory,
  Plus,
  Edit2,
  Trash2,
  X,
} from 'lucide-react';
import Card from '@/components/Card';
import Button from '@/components/Button';
import Input from '@/components/Input';
import Modal from '@/components/Modal';
import { useConfigStore } from '@/stores/useConfigStore';
import type { Color, Glass, Hardware, Factory as FactoryType } from 'shared/types';
import { cn } from '@/lib/utils';

type TabType = 'colors' | 'glasses' | 'hardwares' | 'factories';

interface TabItem {
  key: TabType;
  label: string;
  icon: React.ElementType;
}

const tabs: TabItem[] = [
  { key: 'colors', label: '型材颜色', icon: Palette },
  { key: 'glasses', label: '玻璃类型', icon: Glasses },
  { key: 'hardwares', label: '五金品牌', icon: Wrench },
  { key: 'factories', label: '厂家管理', icon: Factory },
];

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState<TabType>('colors');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const [colorForm, setColorForm] = useState({ name: '', color_code: '#ffffff', sort_order: 0 });
  const [glassForm, setGlassForm] = useState({ name: '', sort_order: 0 });
  const [hardwareForm, setHardwareForm] = useState({ name: '', sort_order: 0 });
  const [factoryForm, setFactoryForm] = useState({ name: '', contact: '', phone: '', sort_order: 0 });

  const {
    colors,
    glasses,
    hardwares,
    factories,
    loading,
    fetchConfig,
    addColor,
    updateColorById,
    removeColor,
    addGlass,
    updateGlassById,
    removeGlass,
    addHardware,
    updateHardwareById,
    removeHardware,
    addFactory,
    updateFactoryById,
    removeFactory,
  } = useConfigStore();

  useEffect(() => {
    fetchConfig();
  }, [fetchConfig]);

  const handleAdd = () => {
    setEditingItem(null);
    if (activeTab === 'colors') setColorForm({ name: '', color_code: '#ffffff', sort_order: 0 });
    if (activeTab === 'glasses') setGlassForm({ name: '', sort_order: 0 });
    if (activeTab === 'hardwares') setHardwareForm({ name: '', sort_order: 0 });
    if (activeTab === 'factories') setFactoryForm({ name: '', contact: '', phone: '', sort_order: 0 });
    setModalOpen(true);
  };

  const handleEdit = (item: any) => {
    setEditingItem(item);
    if (activeTab === 'colors') {
      setColorForm({ name: item.name, color_code: item.color_code, sort_order: item.sort_order });
    }
    if (activeTab === 'glasses') {
      setGlassForm({ name: item.name, sort_order: item.sort_order });
    }
    if (activeTab === 'hardwares') {
      setHardwareForm({ name: item.name, sort_order: item.sort_order });
    }
    if (activeTab === 'factories') {
      setFactoryForm({
        name: item.name,
        contact: item.contact,
        phone: item.phone,
        sort_order: item.sort_order,
      });
    }
    setModalOpen(true);
  };

  const handleDeleteClick = (id: number) => {
    setDeleteId(id);
    setDeleteConfirmOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (deleteId === null) return;
    try {
      if (activeTab === 'colors') await removeColor(deleteId);
      if (activeTab === 'glasses') await removeGlass(deleteId);
      if (activeTab === 'hardwares') await removeHardware(deleteId);
      if (activeTab === 'factories') await removeFactory(deleteId);
      setDeleteConfirmOpen(false);
      setDeleteId(null);
    } catch (error) {
      console.error('Delete failed:', error);
    }
  };

  const handleSubmit = async () => {
    try {
      if (activeTab === 'colors') {
        if (editingItem) {
          await updateColorById(editingItem.id, colorForm);
        } else {
          await addColor(colorForm);
        }
      }
      if (activeTab === 'glasses') {
        if (editingItem) {
          await updateGlassById(editingItem.id, glassForm);
        } else {
          await addGlass(glassForm);
        }
      }
      if (activeTab === 'hardwares') {
        if (editingItem) {
          await updateHardwareById(editingItem.id, hardwareForm);
        } else {
          await addHardware(hardwareForm);
        }
      }
      if (activeTab === 'factories') {
        if (editingItem) {
          await updateFactoryById(editingItem.id, factoryForm);
        } else {
          await addFactory(factoryForm);
        }
      }
      setModalOpen(false);
      setEditingItem(null);
    } catch (error) {
      console.error('Submit failed:', error);
    }
  };

  const getCurrentList = () => {
    switch (activeTab) {
      case 'colors':
        return [...colors].sort((a, b) => a.sort_order - b.sort_order);
      case 'glasses':
        return [...glasses].sort((a, b) => a.sort_order - b.sort_order);
      case 'hardwares':
        return [...hardwares].sort((a, b) => a.sort_order - b.sort_order);
      case 'factories':
        return [...factories].sort((a, b) => a.sort_order - b.sort_order);
      default:
        return [];
    }
  };

  const currentTab = tabs.find((t) => t.key === activeTab)!;
  const list = getCurrentList();
  const TabIcon = currentTab.icon;

  const renderList = () => {
    if (loading) {
      return (
        <div className="space-y-3">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-14 bg-gray-100 rounded-lg animate-pulse"></div>
          ))}
        </div>
      );
    }

    if (list.length === 0) {
      return (
        <div className="py-16 text-center">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <TabIcon className="w-8 h-8 text-gray-400" />
          </div>
          <p className="text-gray-500 mb-4">暂无{currentTab.label}数据</p>
          <Button size="sm" variant="outline" onClick={handleAdd}>
            <Plus className="w-4 h-4" />
            新增
          </Button>
        </div>
      );
    }

    return (
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-200">
              <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">序号</th>
              {activeTab === 'colors' && (
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">颜色</th>
              )}
              <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">名称</th>
              {activeTab === 'factories' && (
                <>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">联系人</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">联系电话</th>
                </>
              )}
              <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">排序</th>
              <th className="text-right py-3 px-4 text-sm font-medium text-gray-500">操作</th>
            </tr>
          </thead>
          <tbody>
            {list.map((item: any, index) => (
              <tr key={item.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                <td className="py-3 px-4 text-sm text-gray-600">{index + 1}</td>
                {activeTab === 'colors' && (
                  <td className="py-3 px-4">
                    <div
                      className="w-8 h-8 rounded-md border border-gray-200"
                      style={{ backgroundColor: (item as Color).color_code }}
                    ></div>
                  </td>
                )}
                <td className="py-3 px-4 text-sm text-gray-800 font-medium">{item.name}</td>
                {activeTab === 'factories' && (
                  <>
                    <td className="py-3 px-4 text-sm text-gray-600">
                      {(item as FactoryType).contact || '-'}</td>
                    <td className="py-3 px-4 text-sm text-gray-600">
                      {(item as FactoryType).phone || '-'}</td>
                  </>
                )}
                <td className="py-3 px-4 text-sm text-gray-500">{item.sort_order}</td>
                <td className="py-3 px-4">
                  <div className="flex items-center justify-end gap-2">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleEdit(item)}
                      className="text-gray-500 hover:text-primary-600"
                    >
                      <Edit2 className="w-4 h-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleDeleteClick(item.id)}
                      className="text-gray-500 hover:text-red-500"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  const renderModalContent = () => {
    if (activeTab === 'colors') {
      return (
        <div className="space-y-4">
          <Input
            label="颜色名称"
            value={colorForm.name}
            onChange={(e) => setColorForm({ ...colorForm, name: e.target.value })}
            placeholder="请输入颜色名称"
          />
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">颜色代码</label>
            <div className="flex items-center gap-3">
              <input
                type="color"
                value={colorForm.color_code}
                onChange={(e) => setColorForm({ ...colorForm, color_code: e.target.value })}
                className="w-12 h-10 rounded-lg border border-gray-300 cursor-pointer"
              />
              <Input
                value={colorForm.color_code}
                onChange={(e) => setColorForm({ ...colorForm, color_code: e.target.value })}
                placeholder="#ffffff"
              />
            </div>
          </div>
          <Input
            label="排序"
            type="number"
            value={colorForm.sort_order}
            onChange={(e) => setColorForm({ ...colorForm, sort_order: Number(e.target.value) })}
          />
        </div>
      );
    }

    if (activeTab === 'glasses') {
      return (
        <div className="space-y-4">
          <Input
            label="玻璃类型名称"
            value={glassForm.name}
            onChange={(e) => setGlassForm({ ...glassForm, name: e.target.value })}
            placeholder="请输入玻璃类型名称"
          />
          <Input
            label="排序"
            type="number"
            value={glassForm.sort_order}
            onChange={(e) => setGlassForm({ ...glassForm, sort_order: Number(e.target.value) })}
          />
        </div>
      );
    }

    if (activeTab === 'hardwares') {
      return (
        <div className="space-y-4">
          <Input
            label="五金品牌名称"
            value={hardwareForm.name}
            onChange={(e) => setHardwareForm({ ...hardwareForm, name: e.target.value })}
            placeholder="请输入五金品牌名称"
          />
          <Input
            label="排序"
            type="number"
            value={hardwareForm.sort_order}
            onChange={(e) => setHardwareForm({ ...hardwareForm, sort_order: Number(e.target.value) })}
          />
        </div>
      );
    }

    if (activeTab === 'factories') {
      return (
        <div className="space-y-4">
          <Input
            label="厂家名称"
            value={factoryForm.name}
            onChange={(e) => setFactoryForm({ ...factoryForm, name: e.target.value })}
            placeholder="请输入厂家名称"
          />
          <Input
            label="联系人"
            value={factoryForm.contact}
            onChange={(e) => setFactoryForm({ ...factoryForm, contact: e.target.value })}
            placeholder="请输入联系人姓名"
          />
          <Input
            label="联系电话"
            value={factoryForm.phone}
            onChange={(e) => setFactoryForm({ ...factoryForm, phone: e.target.value })}
            placeholder="请输入联系电话"
          />
          <Input
            label="排序"
            type="number"
            value={factoryForm.sort_order}
            onChange={(e) => setFactoryForm({ ...factoryForm, sort_order: Number(e.target.value) })}
          />
        </div>
      );
    }

    return null;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Settings className="w-6 h-6 text-primary-600" />
        <h1 className="text-xl font-bold text-gray-900">基础配置</h1>
      </div>

      <Card padding="none">
        <div className="flex border-b border-gray-200">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={cn(
                  'flex items-center gap-2 px-6 py-4 text-sm font-medium transition-colors relative',
                  isActive
                    ? 'text-primary-600'
                    : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                )}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
                {isActive && (
                  <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary-600"></div>
                )}
              </button>
            );
          })}
        </div>

        <div className="p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-lg font-semibold text-gray-900">
                {currentTab.label}管理
              </h3>
              <p className="text-sm text-gray-500 mt-1">
                共 {list.length} 条数据
              </p>
            </div>
            <Button onClick={handleAdd}>
              <Plus className="w-4 h-4" />
              新增{currentTab.label}
            </Button>
          </div>

          {renderList()}
        </div>
      </Card>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingItem ? `编辑${currentTab.label}` : `新增${currentTab.label}`}
        size="md"
        footer={
          <>
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              取消
            </Button>
            <Button onClick={handleSubmit} loading={loading}>
              {editingItem ? '保存' : '新增'}
            </Button>
          </>
        }
      >
        {renderModalContent()}
      </Modal>

      <Modal
        open={deleteConfirmOpen}
        onClose={() => setDeleteConfirmOpen(false)}
        title="确认删除"
        size="sm"
        footer={
          <>
            <Button variant="outline" onClick={() => setDeleteConfirmOpen(false)}>
              取消
            </Button>
            <Button variant="danger" onClick={handleConfirmDelete} loading={loading}>
              确认删除
            </Button>
          </>
        }
      >
        <div className="py-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center flex-shrink-0">
              <Trash2 className="w-5 h-5 text-red-500" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-900">确定要删除这条记录吗？</p>
              <p className="text-sm text-gray-500 mt-1">删除后无法恢复，请谨慎操作</p>
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
}
