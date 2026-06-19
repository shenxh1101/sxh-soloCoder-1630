import { get, post, put, del } from './client';
import type { Color, Glass, Hardware, Factory } from 'shared/types';

export interface CreateColorDto {
  name: string;
  color_code: string;
  sort_order?: number;
}

export interface UpdateColorDto extends Partial<CreateColorDto> {}

export interface CreateGlassDto {
  name: string;
  sort_order?: number;
}

export interface UpdateGlassDto extends Partial<CreateGlassDto> {}

export interface CreateHardwareDto {
  name: string;
  sort_order?: number;
}

export interface UpdateHardwareDto extends Partial<CreateHardwareDto> {}

export interface CreateFactoryDto {
  name: string;
  contact: string;
  phone: string;
  sort_order?: number;
}

export interface UpdateFactoryDto extends Partial<CreateFactoryDto> {}

export function getColors(): Promise<Color[]> {
  return get<Color[]>('/config/colors');
}

export function createColor(data: CreateColorDto): Promise<Color> {
  return post<Color>('/config/colors', data);
}

export function updateColor(id: number, data: UpdateColorDto): Promise<Color> {
  return put<Color>(`/config/colors/${id}`, data);
}

export function deleteColor(id: number): Promise<void> {
  return del<void>(`/config/colors/${id}`);
}

export function getGlasses(): Promise<Glass[]> {
  return get<Glass[]>('/config/glasses');
}

export function createGlass(data: CreateGlassDto): Promise<Glass> {
  return post<Glass>('/config/glasses', data);
}

export function updateGlass(id: number, data: UpdateGlassDto): Promise<Glass> {
  return put<Glass>(`/config/glasses/${id}`, data);
}

export function deleteGlass(id: number): Promise<void> {
  return del<void>(`/config/glasses/${id}`);
}

export function getHardwares(): Promise<Hardware[]> {
  return get<Hardware[]>('/config/hardwares');
}

export function createHardware(data: CreateHardwareDto): Promise<Hardware> {
  return post<Hardware>('/config/hardwares', data);
}

export function updateHardware(id: number, data: UpdateHardwareDto): Promise<Hardware> {
  return put<Hardware>(`/config/hardwares/${id}`, data);
}

export function deleteHardware(id: number): Promise<void> {
  return del<void>(`/config/hardwares/${id}`);
}

export function getFactories(): Promise<Factory[]> {
  return get<Factory[]>('/config/factories');
}

export function createFactory(data: CreateFactoryDto): Promise<Factory> {
  return post<Factory>('/config/factories', data);
}

export function updateFactory(id: number, data: UpdateFactoryDto): Promise<Factory> {
  return put<Factory>(`/config/factories/${id}`, data);
}

export function deleteFactory(id: number): Promise<void> {
  return del<void>(`/config/factories/${id}`);
}
