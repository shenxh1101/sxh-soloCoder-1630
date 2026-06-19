import { orderRepository } from '../repositories';
import type {
  Order,
  OrderPhoto,
  OrderStatus,
  CreateOrderDto,
  UpdateOrderDto,
  MaterialCalculation,
  OrderItem,
} from '../../shared/types';

interface OrderListQuery {
  status?: OrderStatus;
  keyword?: string;
  page?: number;
  pageSize?: number;
  customerId?: number;
}

export const orderService = {
  async getOrders(query: OrderListQuery = {}): Promise<{ list: Order[]; total: number; page: number; pageSize: number }> {
    return orderRepository.list(query);
  },

  async getOrderById(id: number): Promise<Order | null> {
    const order = await orderRepository.getDetail(id);
    return order || null;
  },

  async createOrder(data: CreateOrderDto): Promise<Order> {
    return orderRepository.create(data);
  },

  async updateOrder(id: number, data: UpdateOrderDto): Promise<Order | null> {
    const updated = await orderRepository.update(id, data);
    return updated || null;
  },

  async deleteOrder(id: number): Promise<void> {
    await orderRepository.delete(id);
  },

  async updateOrderStatus(id: number, status: OrderStatus): Promise<Order | null> {
    const updated = await orderRepository.updateStatus(id, status);
    return updated || null;
  },

  async getOrderPhotos(orderId: number): Promise<OrderPhoto[]> {
    const order = await orderRepository.getDetail(orderId);
    return order?.photos || [];
  },

  async addPhoto(orderId: number, filePath: string, fileName: string): Promise<OrderPhoto> {
    return orderRepository.addPhoto(orderId, filePath, fileName);
  },

  async deletePhoto(photoId: number): Promise<void> {
    await orderRepository.deletePhoto(photoId);
  },

  async calculateOrderMaterials(items: Omit<OrderItem, 'id' | 'order_id'>[]): Promise<MaterialCalculation> {
    const calcItems = items.map((item) => {
      const profileMeters = (item.width + item.height) * 2 * (item.quantity || 1);
      const glassSqm = item.width * item.height * (item.quantity || 1);
      return {
        name: item.name,
        width: item.width,
        height: item.height,
        quantity: item.quantity || 1,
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
  },

  async getOrderMaterials(id: number): Promise<MaterialCalculation | null> {
    return orderRepository.calculateMaterials(id);
  },
};
