import type { Celda } from './types';

export const COLORES: Record<Celda, string> = {
  vivida: '#3f4652',
  sueno: '#6c7fd8',
  trabajo: '#d98a3d',
  trafico: '#c9566b',
  celular: '#9a6fc4',
  libre: '#3fb68b',
};

export const ETIQUETAS: Record<Celda, string> = {
  vivida: 'Vividas',
  sueno: 'Sueño',
  trabajo: 'Trabajo',
  trafico: 'Tráfico',
  celular: 'Celular',
  libre: 'Libres',
};

export const ORDEN_CELDAS: Celda[] = [
  'vivida',
  'sueno',
  'trabajo',
  'trafico',
  'celular',
  'libre',
];
