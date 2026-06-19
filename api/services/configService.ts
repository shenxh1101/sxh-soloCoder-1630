import { configRepository } from '../repositories';
import type { Color, Glass, Hardware, Factory } from '../../shared/types';

export const configService = {
  async getColors(): Promise<Color[]> {
    return configRepository.listColors();
  },

  async getColorById(id: number): Promise<Color | null> {
    const color = await configRepository.getColorById(id);
    return color || null;
  },

  async createColor(data: Omit<Color, 'id'>): Promise<Color> {
    return configRepository.createColor(data);
  },

  async updateColor(id: number, data: Partial<Omit<Color, 'id'>>): Promise<Color | null> {
    const color = await configRepository.updateColor(id, data);
    return color || null;
  },

  async deleteColor(id: number): Promise<void> {
    await configRepository.deleteColor(id);
  },

  async getGlasses(): Promise<Glass[]> {
    return configRepository.listGlasses();
  },

  async getGlassById(id: number): Promise<Glass | null> {
    const glass = await configRepository.getGlassById(id);
    return glass || null;
  },

  async createGlass(data: Omit<Glass, 'id'>): Promise<Glass> {
    return configRepository.createGlass(data);
  },

  async updateGlass(id: number, data: Partial<Omit<Glass, 'id'>>): Promise<Glass | null> {
    const glass = await configRepository.updateGlass(id, data);
    return glass || null;
  },

  async deleteGlass(id: number): Promise<void> {
    await configRepository.deleteGlass(id);
  },

  async getHardwares(): Promise<Hardware[]> {
    return configRepository.listHardwares();
  },

  async getHardwareById(id: number): Promise<Hardware | null> {
    const hardware = await configRepository.getHardwareById(id);
    return hardware || null;
  },

  async createHardware(data: Omit<Hardware, 'id'>): Promise<Hardware> {
    return configRepository.createHardware(data);
  },

  async updateHardware(id: number, data: Partial<Omit<Hardware, 'id'>>): Promise<Hardware | null> {
    const hardware = await configRepository.updateHardware(id, data);
    return hardware || null;
  },

  async deleteHardware(id: number): Promise<void> {
    await configRepository.deleteHardware(id);
  },

  async getFactories(): Promise<Factory[]> {
    return configRepository.listFactories();
  },

  async getFactoryById(id: number): Promise<Factory | null> {
    const factory = await configRepository.getFactoryById(id);
    return factory || null;
  },

  async createFactory(data: Omit<Factory, 'id'>): Promise<Factory> {
    return configRepository.createFactory(data);
  },

  async updateFactory(id: number, data: Partial<Omit<Factory, 'id'>>): Promise<Factory | null> {
    const factory = await configRepository.updateFactory(id, data);
    return factory || null;
  },

  async deleteFactory(id: number): Promise<void> {
    await configRepository.deleteFactory(id);
  },
};
