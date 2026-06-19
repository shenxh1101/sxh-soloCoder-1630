import { db, saveDatabase, getNextId } from '../db';
import type { Color, Glass, Hardware, Factory } from '../../shared/types';

export const configRepository = {
  async listColors(): Promise<Color[]> {
    const result = [...db.colors];
    result.sort((a, b) => {
      if (a.sort_order !== b.sort_order) return a.sort_order - b.sort_order;
      return a.id - b.id;
    });
    return result;
  },

  async getColorById(id: number): Promise<Color | undefined> {
    return db.colors.find(c => c.id === id);
  },

  async createColor(data: Omit<Color, 'id'>): Promise<Color> {
    const newColor: Color = {
      id: getNextId('colors'),
      name: data.name,
      color_code: data.color_code || '#888888',
      sort_order: data.sort_order || 0,
    };
    db.colors.push(newColor);
    saveDatabase();
    return newColor;
  },

  async updateColor(id: number, data: Partial<Omit<Color, 'id'>>): Promise<Color> {
    const index = db.colors.findIndex(c => c.id === id);
    if (index === -1) {
      throw new Error('Color not found');
    }
    const updated = {
      ...db.colors[index],
      ...data,
    };
    db.colors[index] = updated;
    saveDatabase();
    return updated;
  },

  async deleteColor(id: number): Promise<boolean> {
    const index = db.colors.findIndex(c => c.id === id);
    if (index !== -1) {
      db.colors.splice(index, 1);
      saveDatabase();
      return true;
    }
    return false;
  },

  async listGlasses(): Promise<Glass[]> {
    const result = [...db.glasses];
    result.sort((a, b) => {
      if (a.sort_order !== b.sort_order) return a.sort_order - b.sort_order;
      return a.id - b.id;
    });
    return result;
  },

  async getGlassById(id: number): Promise<Glass | undefined> {
    return db.glasses.find(g => g.id === id);
  },

  async createGlass(data: Omit<Glass, 'id'>): Promise<Glass> {
    const newGlass: Glass = {
      id: getNextId('glasses'),
      name: data.name,
      sort_order: data.sort_order || 0,
    };
    db.glasses.push(newGlass);
    saveDatabase();
    return newGlass;
  },

  async updateGlass(id: number, data: Partial<Omit<Glass, 'id'>>): Promise<Glass> {
    const index = db.glasses.findIndex(g => g.id === id);
    if (index === -1) {
      throw new Error('Glass not found');
    }
    const updated = {
      ...db.glasses[index],
      ...data,
    };
    db.glasses[index] = updated;
    saveDatabase();
    return updated;
  },

  async deleteGlass(id: number): Promise<boolean> {
    const index = db.glasses.findIndex(g => g.id === id);
    if (index !== -1) {
      db.glasses.splice(index, 1);
      saveDatabase();
      return true;
    }
    return false;
  },

  async listHardwares(): Promise<Hardware[]> {
    const result = [...db.hardwares];
    result.sort((a, b) => {
      if (a.sort_order !== b.sort_order) return a.sort_order - b.sort_order;
      return a.id - b.id;
    });
    return result;
  },

  async getHardwareById(id: number): Promise<Hardware | undefined> {
    return db.hardwares.find(h => h.id === id);
  },

  async createHardware(data: Omit<Hardware, 'id'>): Promise<Hardware> {
    const newHardware: Hardware = {
      id: getNextId('hardwares'),
      name: data.name,
      sort_order: data.sort_order || 0,
    };
    db.hardwares.push(newHardware);
    saveDatabase();
    return newHardware;
  },

  async updateHardware(id: number, data: Partial<Omit<Hardware, 'id'>>): Promise<Hardware> {
    const index = db.hardwares.findIndex(h => h.id === id);
    if (index === -1) {
      throw new Error('Hardware not found');
    }
    const updated = {
      ...db.hardwares[index],
      ...data,
    };
    db.hardwares[index] = updated;
    saveDatabase();
    return updated;
  },

  async deleteHardware(id: number): Promise<boolean> {
    const index = db.hardwares.findIndex(h => h.id === id);
    if (index !== -1) {
      db.hardwares.splice(index, 1);
      saveDatabase();
      return true;
    }
    return false;
  },

  async listFactories(): Promise<Factory[]> {
    const result = [...db.factories];
    result.sort((a, b) => {
      if (a.sort_order !== b.sort_order) return a.sort_order - b.sort_order;
      return a.id - b.id;
    });
    return result;
  },

  async getFactoryById(id: number): Promise<Factory | undefined> {
    return db.factories.find(f => f.id === id);
  },

  async createFactory(data: Omit<Factory, 'id'>): Promise<Factory> {
    const newFactory: Factory = {
      id: getNextId('factories'),
      name: data.name,
      contact: data.contact || '',
      phone: data.phone || '',
      sort_order: data.sort_order || 0,
    };
    db.factories.push(newFactory);
    saveDatabase();
    return newFactory;
  },

  async updateFactory(id: number, data: Partial<Omit<Factory, 'id'>>): Promise<Factory> {
    const index = db.factories.findIndex(f => f.id === id);
    if (index === -1) {
      throw new Error('Factory not found');
    }
    const updated = {
      ...db.factories[index],
      ...data,
    };
    db.factories[index] = updated;
    saveDatabase();
    return updated;
  },

  async deleteFactory(id: number): Promise<boolean> {
    const index = db.factories.findIndex(f => f.id === id);
    if (index !== -1) {
      db.factories.splice(index, 1);
      saveDatabase();
      return true;
    }
    return false;
  },

  async findAllColors(): Promise<Color[]> {
    return this.listColors();
  },

  async findColorById(id: number): Promise<Color | undefined> {
    return this.getColorById(id);
  },

  async findAllGlasses(): Promise<Glass[]> {
    return this.listGlasses();
  },

  async findGlassById(id: number): Promise<Glass | undefined> {
    return this.getGlassById(id);
  },

  async findAllHardwares(): Promise<Hardware[]> {
    return this.listHardwares();
  },

  async findHardwareById(id: number): Promise<Hardware | undefined> {
    return this.getHardwareById(id);
  },

  async findAllFactories(): Promise<Factory[]> {
    return this.listFactories();
  },

  async findFactoryById(id: number): Promise<Factory | undefined> {
    return this.getFactoryById(id);
  },
};
