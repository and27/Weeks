import { TOTAL_SEMANAS } from '../types';
import type { Actividad, Celda, Horas } from '../types';

// Datos de mentira para ver la cuadrícula mientras el motor no existe.
// Sigue la regla 4 de SPEC.md, pero NO es el motor: solo sirve para la demo.
const ACTIVIDADES: Actividad[] = ['sueno', 'trabajo', 'trafico', 'celular'];

export function celdasSimuladas(
  vividas = 30 * 52 + 17,
  horas: Horas = { sueno: 8, trabajo: 8, trafico: 2, celular: 3 },
): Celda[] {
  const celdas: Celda[] = Array.from({ length: Math.min(vividas, TOTAL_SEMANAS) }, () => 'vivida');
  const restantes = TOTAL_SEMANAS - celdas.length;
  for (const actividad of ACTIVIDADES) {
    const semanas = Math.floor((restantes * horas[actividad]) / 24);
    for (let i = 0; i < semanas; i++) celdas.push(actividad);
  }
  while (celdas.length < TOTAL_SEMANAS) celdas.push('libre');
  return celdas;
}
