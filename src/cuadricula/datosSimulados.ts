// Datos simulados para probar la cuadrícula sin el motor real (solo los usa demo.tsx).
import { TOTAL_SEMANAS } from '../types';
import type { Actividad, Celda, Horas, Nacimiento } from '../types';

const ACTIVIDADES: Actividad[] = ['sueno', 'trabajo', 'trafico', 'celular'];

export function celdasSimuladas(vividas: number, horas: Horas): Celda[] {
  const v = Math.max(0, Math.min(TOTAL_SEMANAS, Math.floor(vividas)));
  const restantes = TOTAL_SEMANAS - v;
  const celdas: Celda[] = new Array(v).fill('vivida');
  for (const a of ACTIVIDADES) {
    const n = Math.floor((restantes * horas[a]) / 24);
    for (let i = 0; i < n; i++) celdas.push(a);
  }
  while (celdas.length < TOTAL_SEMANAS) celdas.push('libre');
  return celdas;
}

export function fechaSimulada(n: Nacimiento, indice: number): Date {
  const anio = n.anio + Math.floor(indice / 52);
  const base = new Date(anio, n.mes - 1, 1);
  base.setDate(base.getDate() + (indice % 52) * 7);
  return base;
}
