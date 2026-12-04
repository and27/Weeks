// Datos simulados para desarrollar la cuadrícula sin el motor real.
// Solo los usa la página de prueba `demo.html`; la app no los importa.
import type { Actividad, Celda, Horas } from '../types';
import { TOTAL_SEMANAS } from '../types';

const ACTIVIDADES: Actividad[] = ['sueno', 'trabajo', 'trafico', 'celular'];

/** Celdas con la misma forma que entregará el motor: vividas, actividades y libres. */
export function celdasSimuladas(vividas: number, horas: Horas): Celda[] {
  const v = Math.max(0, Math.min(TOTAL_SEMANAS, Math.floor(vividas)));
  const restantes = TOTAL_SEMANAS - v;
  const celdas: Celda[] = Array.from({ length: v }, () => 'vivida' as const);
  let usadas = 0;
  for (const a of ACTIVIDADES) {
    const n = Math.floor((restantes * horas[a]) / 24);
    for (let i = 0; i < n; i++) celdas.push(a);
    usadas += n;
  }
  for (let i = 0; i < restantes - usadas; i++) celdas.push('libre');
  return celdas;
}

/** Fecha simulada de la semana `indice` para alguien nacido el 1 de `mes` de `anio`. */
export function fechaSimulada(anio: number, mes: number) {
  return (indice: number) => {
    const aniversario = new Date(anio + Math.floor(indice / 52), mes - 1, 1);
    aniversario.setDate(aniversario.getDate() + (indice % 52) * 7);
    return aniversario;
  };
}
