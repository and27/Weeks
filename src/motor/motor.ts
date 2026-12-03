import type { Actividad, Celda, Horas, Motor, Nacimiento, Reparto } from '../types';
import { TOTAL_SEMANAS } from '../types';
import { parseNacimiento } from '../util/fecha';

const SEMANAS_POR_ANIO = 52;
const ACTIVIDADES: Actividad[] = ['sueno', 'trabajo', 'trafico', 'celular'];
const MS_POR_DIA = 24 * 60 * 60 * 1000;

// Aniversario número `k` del nacimiento, en hora local (siempre día 1 del mes).
function aniversario(n: Nacimiento, k: number): Date {
  const nac = parseNacimiento(n);
  return new Date(nac.getFullYear() + k, nac.getMonth(), 1);
}

// Días de calendario entre dos fechas locales, sin que el horario de verano los altere.
function diasEntre(desde: Date, hasta: Date): number {
  const a = Date.UTC(desde.getFullYear(), desde.getMonth(), desde.getDate());
  const b = Date.UTC(hasta.getFullYear(), hasta.getMonth(), hasta.getDate());
  return Math.floor((b - a) / MS_POR_DIA);
}

export const motor: Motor = {
  // Regla 2.
  semanasVividas(n, hoy) {
    const nac = parseNacimiento(n);
    if (hoy.getTime() < nac.getTime()) return 0;
    let anios = hoy.getFullYear() - nac.getFullYear();
    if (hoy.getMonth() < nac.getMonth()) anios -= 1;
    const semanas = Math.min(51, Math.floor(diasEntre(aniversario(n, anios), hoy) / 7));
    const total = anios * SEMANAS_POR_ANIO + semanas;
    return Math.max(0, Math.min(TOTAL_SEMANAS, total));
  },

  // Regla 3.
  fechaDeSemana(n, indice) {
    const base = aniversario(n, Math.floor(indice / SEMANAS_POR_ANIO));
    return new Date(
      base.getFullYear(),
      base.getMonth(),
      base.getDate() + (indice % SEMANAS_POR_ANIO) * 7,
    );
  },

  // Reglas 4 y 5.
  repartir(restantes: number, horas: Horas): Reparto {
    const suma = ACTIVIDADES.reduce((s, a) => s + horas[a], 0);
    if (suma > 24) throw new RangeError(`La suma de horas (${suma}) supera 24`);
    for (const a of ACTIVIDADES) {
      if (!Number.isFinite(horas[a]) || horas[a] < 0) {
        throw new RangeError(`Horas inválidas para ${a}: ${horas[a]}`);
      }
    }
    const r: Reparto = { sueno: 0, trabajo: 0, trafico: 0, celular: 0, libre: 0 };
    let usadas = 0;
    for (const a of ACTIVIDADES) {
      r[a] = Math.floor((restantes * horas[a]) / 24);
      usadas += r[a];
    }
    r.libre = restantes - usadas;
    return r;
  },

  // Orden: vividas, sueño, trabajo, tráfico, celular, libres. Siempre 4.680 celdas.
  construirCeldas(vividas: number, r: Reparto): Celda[] {
    const celdas: Celda[] = [];
    const agregar = (c: Celda, k: number) => {
      for (let i = 0; i < k && celdas.length < TOTAL_SEMANAS; i++) celdas.push(c);
    };
    agregar('vivida', Math.max(0, vividas));
    for (const a of ACTIVIDADES) agregar(a, r[a]);
    agregar('libre', r.libre);
    while (celdas.length < TOTAL_SEMANAS) celdas.push('libre');
    return celdas;
  },
};
