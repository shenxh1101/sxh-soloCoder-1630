import { db, saveDatabase, getNextId, now } from '../db';
import path from 'path';
import fs from 'fs';
import type {
  Order,
  OrderItem,
  OrderPhoto,
  StatusHistory,
  CreateOrderDto,
  UpdateOrderDto,
  OrderStatus,
  MaterialCalculation,
  Customer,
  Color,
  Glass,
  Hardware,
  Factory,
} from '../../shared/types';

function generateOrderNo(orderDate?: string): string {
  const date = orderDate ? new Date(orderDate) : new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const dateStr = `${year}${month}${day}`;
  const prefix = `DW${dateStr}`;

  const todayOrders = db.orders.filter(o => o.order_no.startsWith(prefix));
  let maxSeq = 0;
  for (const order of todayOrders) {
    const seqStr = order.order_no.slice(prefix.length);
    const seq = parseInt(seqStr, 10);
    if (seq > maxSeq) {
      maxSeq = seq;
    }
  }

  const nextSeq = maxSeq + 1;
  return `${prefix}${String(nextSeq).padStart(3, '0')}`;
}

function calculateMaterials(items: OrderItem[]): MaterialCalculation {
  const calcItems = items.map((item) => {
    const profileMeters = (item.width + item.height) * 2 * item.quantity;
    const glassSqm = item.width * item.height * item.quantity;
    return {
      name: item.name,
      width: item.width,
      height: item.height,
      quantity: item.quantity,
      profileMeters: Math.round(profileMeters * 100) / 100,
      glassSqm: Math.round(glassSqm * 100) / 100,
    };
  });

  const totalProfileMeters = calcItems.reduce((sum, i) => sum + i.profileMeters, 0);
  const totalGlassSqm = calcItems.reduce((sum, i) => sum + i.glassSqm, 0);

  return {
    totalProfileMeters: Math.round(totalProfileMeters * 100) / 100,
    totalGlassSqm: Math.round(totalGlassSqm * 100) / 100,
    items: calcItems,
  };
}

function getCustomerById(id: number): Customer | undefined {
  return db.customers.find(c => c.id === id);
}

function getColorById(id: number): Color | undefined {
  return db.colors.find(c => c.id === id);
}

function getGlassById(id: number): Glass | undefined {
  return db.glasses.find(g => g.id === id);
}

function getHardwareById(id: number): Hardware | undefined {
  return db.hardwares.find(h => h.id === id);
}

function getFactoryById(id: number): Factory | undefined {
  return db.factories.find(f => f.id === id);
}

function enrichOrder(order: Order): Order {
  return {
    ...order,
    customer: getCustomerById(order.customer_id),
    color: getColorById(order.color_id),
    glass: getGlassById(order.glass_id),
    hardware: getHardwareById(order.hardware_id),
    factory: getFactoryById(order.factory_id),
  };
}

export const orderRepository = {
  async list(params?: {
    status?: OrderStatus;
    keyword?: string;
    page?: number;
    pageSize?: number;
    customerId?: number;
    startDate?: string;
    endDate?: string;
  }): Promise<{ list: Order[]; total: number; page: number; pageSize: number }> {
    const page = params?.page ?? 1;
    const pageSize = params?.pageSize ?? 10;

    let filtered = [...db.orders];

    if (params?.status) {
      filtered = filtered.filter(o => o.status === params.status);
    }

    if (params?.customerId) {
      filtered = filtered.filter(o => o.customer_id === params.customerId);
    }

    if (params?.startDate) {
      filtered = filtered.filter(o => o.order_date >= params.startDate!);
    }

    if (params?.endDate) {
      filtered = filtered.filter(o => o.order_date <= params.endDate!);
    }

    if (params?.keyword) {
      const lowerKeyword = params.keyword.toLowerCase();
      filtered = filtered.filter(o => {
        const customer = getCustomerById(o.customer_id);
        const matchOrderNo = o.order_no.toLowerCase().includes(lowerKeyword);
        const matchCustomerName = customer?.name.toLowerCase().includes(lowerKeyword);
        return matchOrderNo || matchCustomerName;
      });
    }

    filtered.sort((a, b) => {
      const dateCompare = new Date(b.order_date).getTime() - new Date(a.order_date).getTime();
      if (dateCompare !== 0) return dateCompare;
      return b.id - a.id;
    });

    const total = filtered.length;
    const offset = (page - 1) * pageSize;
    const pagedList = filtered.slice(offset, offset + pageSize).map(enrichOrder);

    return { list: pagedList, total, page, pageSize };
  },

  async getById(id: number): Promise<Order | undefined> {
    const order = db.orders.find(o => o.id === id);
    return order ? enrichOrder(order) : undefined;
  },

  async getDetail(id: number): Promise<Order | undefined> {
    const order = db.orders.find(o => o.id === id);
    if (!order) return undefined;

    const items = db.orderItems
      .filter(i => i.order_id === id)
      .sort((a, b) => a.id - b.id);

    const photos = db.orderPhotos
      .filter(p => p.order_id === id)
      .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());

    const status_history = db.statusHistory
      .filter(s => s.order_id === id)
      .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());

    return {
      ...enrichOrder(order),
      items,
      photos,
      status_history,
    };
  },

  async create(data: CreateOrderDto & { order_no?: string; status?: OrderStatus; install_date?: string | null }): Promise<Order> {
    const orderNo = data.order_no || generateOrderNo(data.order_date);
    const status = data.status || 'ordered';

    const orderId = getNextId('orders');
    const newOrder: Order = {
      id: orderId,
      order_no: orderNo,
      customer_id: data.customer_id,
      color_id: data.color_id,
      glass_id: data.glass_id,
      hardware_id: data.hardware_id,
      factory_id: data.factory_id,
      status: status,
      total_price: data.total_price || 0,
      order_date: data.order_date,
      install_date: data.install_date || null,
      remark: data.remark || '',
      created_at: now(),
      updated_at: now(),
    };

    db.orders.push(newOrder);

    for (const item of data.items) {
      const newItem: OrderItem = {
        id: getNextId('orderItems'),
        order_id: orderId,
        name: item.name,
        width: item.width,
        height: item.height,
        quantity: item.quantity,
        remark: item.remark || '',
      };
      db.orderItems.push(newItem);
    }

    const statusHistory: StatusHistory = {
      id: getNextId('statusHistory'),
      order_id: orderId,
      status: status,
      created_at: now(),
    };
    db.statusHistory.push(statusHistory);

    saveDatabase();
    return newOrder;
  },

  async update(id: number, data: UpdateOrderDto): Promise<Order> {
    const index = db.orders.findIndex(o => o.id === id);
    if (index === -1) {
      throw new Error('Order not found');
    }

    const currentOrder = db.orders[index];
    const updatedOrder: Order = {
      ...currentOrder,
      updated_at: now(),
    };

    if (data.customer_id !== undefined) updatedOrder.customer_id = data.customer_id;
    if (data.color_id !== undefined) updatedOrder.color_id = data.color_id;
    if (data.glass_id !== undefined) updatedOrder.glass_id = data.glass_id;
    if (data.hardware_id !== undefined) updatedOrder.hardware_id = data.hardware_id;
    if (data.factory_id !== undefined) updatedOrder.factory_id = data.factory_id;
    if (data.total_price !== undefined) updatedOrder.total_price = data.total_price;
    if (data.order_date !== undefined) updatedOrder.order_date = data.order_date;
    if (data.install_date !== undefined) updatedOrder.install_date = data.install_date;
    if (data.remark !== undefined) updatedOrder.remark = data.remark;
    if (data.status !== undefined) updatedOrder.status = data.status;

    db.orders[index] = updatedOrder;

    if (data.items !== undefined) {
      db.orderItems = db.orderItems.filter(i => i.order_id !== id);
      for (const item of data.items) {
        const newItem: OrderItem = {
          id: getNextId('orderItems'),
          order_id: id,
          name: item.name,
          width: item.width,
          height: item.height,
          quantity: item.quantity,
          remark: item.remark || '',
        };
        db.orderItems.push(newItem);
      }
    }

    if (data.status !== undefined) {
      const existing = db.statusHistory.find(s => s.order_id === id && s.status === data.status);
      if (!existing) {
        const statusHistory: StatusHistory = {
          id: getNextId('statusHistory'),
          order_id: id,
          status: data.status,
          created_at: now(),
        };
        db.statusHistory.push(statusHistory);
      }
    }

    saveDatabase();
    return updatedOrder;
  },

  async delete(id: number): Promise<void> {
    const orderIndex = db.orders.findIndex(o => o.id === id);
    if (orderIndex !== -1) {
      db.orders.splice(orderIndex, 1);
    }
    db.orderItems = db.orderItems.filter(i => i.order_id !== id);
    db.orderPhotos = db.orderPhotos.filter(p => p.order_id !== id);
    db.statusHistory = db.statusHistory.filter(s => s.order_id !== id);
    saveDatabase();
  },

  async updateStatus(id: number, status: OrderStatus): Promise<Order> {
    const index = db.orders.findIndex(o => o.id === id);
    if (index === -1) {
      throw new Error('Order not found');
    }

    db.orders[index].status = status;
    db.orders[index].updated_at = now();

    const existing = db.statusHistory.find(s => s.order_id === id && s.status === status);
    if (!existing) {
      const statusHistory: StatusHistory = {
        id: getNextId('statusHistory'),
        order_id: id,
        status,
        created_at: now(),
      };
      db.statusHistory.push(statusHistory);
    }

    saveDatabase();
    const detail = await this.getDetail(id);
    return detail!;
  },

  async getItems(orderId: number): Promise<OrderItem[]> {
    return db.orderItems
      .filter(i => i.order_id === orderId)
      .sort((a, b) => a.id - b.id);
  },

  async updateItems(orderId: number, items: Omit<OrderItem, 'id' | 'order_id'>[]): Promise<void> {
    db.orderItems = db.orderItems.filter(i => i.order_id !== orderId);
    for (const item of items) {
      const newItem: OrderItem = {
        id: getNextId('orderItems'),
        order_id: orderId,
        name: item.name,
        width: item.width,
        height: item.height,
        quantity: item.quantity,
        remark: item.remark || '',
      };
      db.orderItems.push(newItem);
    }
    saveDatabase();
  },

  async addPhoto(orderId: number, filePath: string, fileName: string): Promise<OrderPhoto> {
    const photo: OrderPhoto = {
      id: getNextId('orderPhotos'),
      order_id: orderId,
      file_path: filePath,
      file_name: fileName,
      created_at: now(),
    };
    db.orderPhotos.push(photo);
    saveDatabase();
    return photo;
  },

  async deletePhoto(photoId: number): Promise<boolean> {
    const index = db.orderPhotos.findIndex(p => p.id === photoId);
    if (index === -1) {
      return false;
    }
    
    const photo = db.orderPhotos[index];
    const filePath = path.join(process.cwd(), 'uploads', photo.file_name);
    try {
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    } catch (error) {
      console.error('Failed to delete photo file:', error);
    }
    
    db.orderPhotos.splice(index, 1);
    saveDatabase();
    return true;
  },

  async getStatusHistory(orderId: number): Promise<StatusHistory[]> {
    return db.statusHistory
      .filter(s => s.order_id === orderId)
      .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
  },

  async calculateMaterials(orderId: number): Promise<MaterialCalculation> {
    const items = db.orderItems.filter(i => i.order_id === orderId);
    return calculateMaterials(items);
  },

  async getItemsByOrderId(orderId: number): Promise<OrderItem[]> {
    return this.getItems(orderId);
  },

  async getPhotosByOrderId(orderId: number): Promise<OrderPhoto[]> {
    return db.orderPhotos
      .filter(p => p.order_id === orderId)
      .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
  },

  async getStatusHistoryByOrderId(orderId: number): Promise<StatusHistory[]> {
    return this.getStatusHistory(orderId);
  },

  async getMaxOrderNoByDate(dateStr: string): Promise<string | null> {
    const prefix = `DW${dateStr.replace(/-/g, '')}`;
    const todayOrders = db.orders.filter(o => o.order_no.startsWith(prefix));
    if (todayOrders.length === 0) return null;
    let maxOrderNo = todayOrders[0].order_no;
    for (const order of todayOrders) {
      if (order.order_no > maxOrderNo) {
        maxOrderNo = order.order_no;
      }
    }
    return maxOrderNo;
  },

  async findAll(query: {
    status?: OrderStatus;
    customerId?: number;
    startDate?: string;
    endDate?: string;
    keyword?: string;
  } = {}): Promise<Order[]> {
    const result = await this.list({
      status: query.status,
      keyword: query.keyword,
      customerId: query.customerId,
      startDate: query.startDate,
      endDate: query.endDate,
      page: 1,
      pageSize: 1000,
    });
    return result.list;
  },

  async findById(id: number): Promise<Order | undefined> {
    return this.getById(id);
  },

  async findItemsByOrderId(orderId: number): Promise<OrderItem[]> {
    return this.getItemsByOrderId(orderId);
  },

  async findPhotosByOrderId(orderId: number): Promise<OrderPhoto[]> {
    return this.getPhotosByOrderId(orderId);
  },

  async findStatusHistoryByOrderId(orderId: number): Promise<StatusHistory[]> {
    return this.getStatusHistoryByOrderId(orderId);
  },

  async remove(id: number): Promise<boolean> {
    try {
      await this.delete(id);
      return true;
    } catch {
      return false;
    }
  },

  async removePhoto(id: number): Promise<boolean> {
    try {
      await this.deletePhoto(id);
      return true;
    } catch {
      return false;
    }
  },
};
