import { create } from 'zustand';
import type { Color, Glass, Hardware, Factory } from 'shared/types';
import {
  getColors,
  createColor,
  updateColor,
  deleteColor,
  getGlasses,
  createGlass,
  updateGlass,
  deleteGlass,
  getHardwares,
  createHardware,
  updateHardware,
  deleteHardware,
  getFactories,
  createFactory,
  updateFactory,
  deleteFactory,
  type CreateColorDto,
  type UpdateColorDto,
  type CreateGlassDto,
  type UpdateGlassDto,
  type CreateHardwareDto,
  type UpdateHardwareDto,
  type CreateFactoryDto,
  type UpdateFactoryDto,
} from '../api/config';

interface ConfigState {
  colors: Color[];
  glasses: Glass[];
  hardwares: Hardware[];
  factories: Factory[];
  loading: boolean;
  error: string | null;
  fetchConfig: () => Promise<void>;
  fetchColors: () => Promise<void>;
  addColor: (data: CreateColorDto) => Promise<void>;
  updateColorById: (id: number, data: UpdateColorDto) => Promise<void>;
  removeColor: (id: number) => Promise<void>;
  fetchGlasses: () => Promise<void>;
  addGlass: (data: CreateGlassDto) => Promise<void>;
  updateGlassById: (id: number, data: UpdateGlassDto) => Promise<void>;
  removeGlass: (id: number) => Promise<void>;
  fetchHardwares: () => Promise<void>;
  addHardware: (data: CreateHardwareDto) => Promise<void>;
  updateHardwareById: (id: number, data: UpdateHardwareDto) => Promise<void>;
  removeHardware: (id: number) => Promise<void>;
  fetchFactories: () => Promise<void>;
  addFactory: (data: CreateFactoryDto) => Promise<void>;
  updateFactoryById: (id: number, data: UpdateFactoryDto) => Promise<void>;
  removeFactory: (id: number) => Promise<void>;
}

export const useConfigStore = create<ConfigState>((set) => ({
  colors: [],
  glasses: [],
  hardwares: [],
  factories: [],
  loading: false,
  error: null,

  fetchConfig: async () => {
    set({ loading: true, error: null });
    try {
      const [colors, glasses, hardwares, factories] = await Promise.all([
        getColors(),
        getGlasses(),
        getHardwares(),
        getFactories(),
      ]);
      set({ colors, glasses, hardwares, factories, loading: false });
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to fetch config', loading: false });
      throw error;
    }
  },

  fetchColors: async () => {
    set({ loading: true, error: null });
    try {
      const colors = await getColors();
      set({ colors, loading: false });
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to fetch colors', loading: false });
      throw error;
    }
  },

  addColor: async (data: CreateColorDto) => {
    set({ loading: true, error: null });
    try {
      const newColor = await createColor(data);
      set((state) => ({ colors: [...state.colors, newColor], loading: false }));
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to create color', loading: false });
      throw error;
    }
  },

  updateColorById: async (id: number, data: UpdateColorDto) => {
    set({ loading: true, error: null });
    try {
      const updatedColor = await updateColor(id, data);
      set((state) => ({
        colors: state.colors.map((c) => (c.id === id ? updatedColor : c)),
        loading: false,
      }));
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to update color', loading: false });
      throw error;
    }
  },

  removeColor: async (id: number) => {
    set({ loading: true, error: null });
    try {
      await deleteColor(id);
      set((state) => ({
        colors: state.colors.filter((c) => c.id !== id),
        loading: false,
      }));
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to delete color', loading: false });
      throw error;
    }
  },

  fetchGlasses: async () => {
    set({ loading: true, error: null });
    try {
      const glasses = await getGlasses();
      set({ glasses, loading: false });
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to fetch glasses', loading: false });
      throw error;
    }
  },

  addGlass: async (data: CreateGlassDto) => {
    set({ loading: true, error: null });
    try {
      const newGlass = await createGlass(data);
      set((state) => ({ glasses: [...state.glasses, newGlass], loading: false }));
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to create glass', loading: false });
      throw error;
    }
  },

  updateGlassById: async (id: number, data: UpdateGlassDto) => {
    set({ loading: true, error: null });
    try {
      const updatedGlass = await updateGlass(id, data);
      set((state) => ({
        glasses: state.glasses.map((g) => (g.id === id ? updatedGlass : g)),
        loading: false,
      }));
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to update glass', loading: false });
      throw error;
    }
  },

  removeGlass: async (id: number) => {
    set({ loading: true, error: null });
    try {
      await deleteGlass(id);
      set((state) => ({
        glasses: state.glasses.filter((g) => g.id !== id),
        loading: false,
      }));
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to delete glass', loading: false });
      throw error;
    }
  },

  fetchHardwares: async () => {
    set({ loading: true, error: null });
    try {
      const hardwares = await getHardwares();
      set({ hardwares, loading: false });
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to fetch hardwares', loading: false });
      throw error;
    }
  },

  addHardware: async (data: CreateHardwareDto) => {
    set({ loading: true, error: null });
    try {
      const newHardware = await createHardware(data);
      set((state) => ({ hardwares: [...state.hardwares, newHardware], loading: false }));
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to create hardware', loading: false });
      throw error;
    }
  },

  updateHardwareById: async (id: number, data: UpdateHardwareDto) => {
    set({ loading: true, error: null });
    try {
      const updatedHardware = await updateHardware(id, data);
      set((state) => ({
        hardwares: state.hardwares.map((h) => (h.id === id ? updatedHardware : h)),
        loading: false,
      }));
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to update hardware', loading: false });
      throw error;
    }
  },

  removeHardware: async (id: number) => {
    set({ loading: true, error: null });
    try {
      await deleteHardware(id);
      set((state) => ({
        hardwares: state.hardwares.filter((h) => h.id !== id),
        loading: false,
      }));
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to delete hardware', loading: false });
      throw error;
    }
  },

  fetchFactories: async () => {
    set({ loading: true, error: null });
    try {
      const factories = await getFactories();
      set({ factories, loading: false });
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to fetch factories', loading: false });
      throw error;
    }
  },

  addFactory: async (data: CreateFactoryDto) => {
    set({ loading: true, error: null });
    try {
      const newFactory = await createFactory(data);
      set((state) => ({ factories: [...state.factories, newFactory], loading: false }));
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to create factory', loading: false });
      throw error;
    }
  },

  updateFactoryById: async (id: number, data: UpdateFactoryDto) => {
    set({ loading: true, error: null });
    try {
      const updatedFactory = await updateFactory(id, data);
      set((state) => ({
        factories: state.factories.map((f) => (f.id === id ? updatedFactory : f)),
        loading: false,
      }));
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to update factory', loading: false });
      throw error;
    }
  },

  removeFactory: async (id: number) => {
    set({ loading: true, error: null });
    try {
      await deleteFactory(id);
      set((state) => ({
        factories: state.factories.filter((f) => f.id !== id),
        loading: false,
      }));
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to delete factory', loading: false });
      throw error;
    }
  },
}));
