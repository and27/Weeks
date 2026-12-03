import { TOTAL_SEMANAS } from '../types';
import type { Actividad, Celda, Horas, Motor, Nacimiento, Reparto } from '../types';
import { parseNacimiento } from '../util/fecha';

const SEMANAS_POR_ANIO = 52;
const MS_POR_DIA = 86_400_000;
const ACTIVIDADES: Actividad[] = ['sueno', 'trabajo', 'trafico', 'celular'];

// Regla 1: el nacimiento es el día 1 del mes elegido en hora local.
// `parseNacimiento` devuelve la medianoche UTC de ese día, que en zonas al
// oeste de Greenwich (p. ej. America/Lima) cae en el mes anterior. Por eso se
// leen sus campos UTC (el año y mes elegidos) y se reconstruye en hora local.
function anioYMes(n: Nacimiento): { anio: number; mes: number } {
  const d = parseNacimiento(n);
  return { anio: d.getUTCFullYear(), mes: d.getUTCMonth() };
}

// Días de calendario entre dos fechas locales, sin que el horario de verano
// (días de 23 o 25 horas) altere la cuenta.
function diasEntre(desde: Date, hasta: Date): number {
  const a = Date.UTC(desde.getFullYear(), desde.getMonth(), desde.getDate());
  const b = Date.UTC(hasta.getFullYear(), hasta.getMonth(), hasta.getDate());
  return Math.round((b - a) / MS_POR_DIA);
}

function semanasVividas(n: Nacimiento, hoy: Date): number {
  const { anio, mes } = anioYMes(n);

  // Años cumplidos: el aniversario cae el día 1 del mes de nacimiento.
  let anios = hoy.getFullYear() - anio;
  if (hoy.getMonth() < mes) anios -= 1;
  if (anios < 0) return 0;

  const aniversario = new Date(anio + anios, mes, 1);
  const semanas = Math.min(
    SEMANAS_POR_ANIO - 1,
    Math.floor(diasEntre(aniversario, hoy) / 7),
  );

  const total = anios * SEMANAS_POR_ANIO + semanas;
  return Math.max(0, Math.min(TOTAL_SEMANAS, total));
}

function fechaDeSemana(n: Nacimiento, indice: number): Date {
  const { anio, mes } = anioYMes(n);
  const anios = Math.floor(indice / SEMANAS_POR_ANIO);
  const semana = indice - anios * SEMANAS_POR_ANIO;
  return new Date(anio + anios, mes, 1 + semana * 7);
}

function repartir(restantes: number, horas: Horas): Reparto {
  const suma = ACTIVIDADES.reduce((s, a) => s + horas[a], 0);
  // Tolerancia mínima para sumas con decimales (p. ej. pasos de 0,1 h).
  if (suma > 24 + 1e-9) {
    throw new RangeError(`La suma de horas (${suma}) supera 24.`);
  }

  const r: Reparto = { sueno: 0, trabajo: 0, trafico: 0, celular: 0, libre: 0 };
  let usadas = 0;
  for (const a of ACTIVIDADES) {
    // El redondeo evita que un error de coma flotante (7,999999…) pierda una semana.
    const exacto = Math.round((restantes * horas[a] * 1e6) / 24) / 1e6;
    r[a] = Math.max(0, Math.floor(exacto));
    usadas += r[a];
  }
  r.libre = Math.max(0, restantes - usadas);
  return r;
}

function construirCeldas(vividas: number, r: Reparto): Celda[] {
  const celdas: Celda[] = [];
  const agregar = (tipo: Celda, cantidad: number) => {
    for (let i = 0; i < cantidad && celdas.length < TOTAL_SEMANAS; i++) {
      celdas.push(tipo);
    }
  };

  agregar('vivida', vividas);
  for (const a of ACTIVIDADES) agregar(a, r[a]);
  agregar('libre', r.libre);
  // Garantiza siempre 4.680 celdas aunque el reparto no cuadre con las vividas.
  agregar('libre', TOTAL_SEMANAS - celdas.length);
  return celdas;
}

export const motor: Motor = {
  semanasVividas,
  fechaDeSemana,
  repartir,
  construirCeldas,
};
