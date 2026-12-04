import type { Actividad, Celda, Horas, Motor, Nacimiento, Reparto } from '../types';
import { TOTAL_SEMANAS } from '../types';
import { parseNacimiento } from '../util/fecha';

const SEMANAS_POR_ANIO = 52;
const ACTIVIDADES: Actividad[] = ['sueno', 'trabajo', 'trafico', 'celular'];
const MS_POR_DIA = 86_400_000;

// Días de calendario entre dos fechas locales, sin depender de la hora ni del horario de verano.
function diasEntre(desde: Date, hasta: Date): number {
  const a = Date.UTC(desde.getFullYear(), desde.getMonth(), desde.getDate());
  const b = Date.UTC(hasta.getFullYear(), hasta.getMonth(), hasta.getDate());
  return Math.round((b - a) / MS_POR_DIA);
}

// Aniversario número `k` del nacimiento, en hora local (regla 1).
function aniversario(nacimiento: Date, k: number): Date {
  return new Date(nacimiento.getFullYear() + k, nacimiento.getMonth(), nacimiento.getDate());
}

function acotar(x: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, x));
}

export const motor: Motor = {
  // Regla 2.
  semanasVividas(n: Nacimiento, hoy: Date): number {
    const nacimiento = parseNacimiento(n);
    if (diasEntre(nacimiento, hoy) < 0) return 0;

    let anios = hoy.getFullYear() - nacimiento.getFullYear();
    if (diasEntre(aniversario(nacimiento, anios), hoy) < 0) anios -= 1;

    const semanas = Math.min(51, Math.floor(diasEntre(aniversario(nacimiento, anios), hoy) / 7));
    return acotar(anios * SEMANAS_POR_ANIO + semanas, 0, TOTAL_SEMANAS);
  },

  // Regla 3.
  fechaDeSemana(n: Nacimiento, indice: number): Date {
    const nacimiento = parseNacimiento(n);
    const anios = Math.floor(indice / SEMANAS_POR_ANIO);
    const semana = indice - anios * SEMANAS_POR_ANIO;
    return new Date(
      nacimiento.getFullYear() + anios,
      nacimiento.getMonth(),
      nacimiento.getDate() + semana * 7,
    );
  },

  // Reglas 4 y 5.
  repartir(restantes: number, horas: Horas): Reparto {
    const h = ACTIVIDADES.map((a) => Math.max(0, horas[a] ?? 0));
    if (h.some((x) => !Number.isFinite(x))) {
      throw new RangeError('Las horas deben ser números finitos.');
    }
    const suma = h.reduce((s, x) => s + x, 0);
    if (suma > 24) {
      throw new RangeError(`La suma de horas (${suma}) supera 24.`);
    }

    const total = Math.max(0, Math.floor(restantes));
    // El epsilon evita que 4680 × 8 / 24 dé 1559.9999… por redondeo binario.
    const partes = h.map((x) => Math.floor((total * x) / 24 + 1e-9));
    const reparto: Reparto = { sueno: 0, trabajo: 0, trafico: 0, celular: 0, libre: 0 };
    ACTIVIDADES.forEach((a, i) => {
      reparto[a] = partes[i];
    });
    reparto.libre = total - partes.reduce((s, x) => s + x, 0);
    return reparto;
  },

  // Orden: vividas, sueño, trabajo, tráfico, celular, libres.
  construirCeldas(vividas: number, r: Reparto): Celda[] {
    const celdas: Celda[] = [];
    const agregar = (celda: Celda, cantidad: number) => {
      const n = Math.min(Math.max(0, Math.floor(cantidad)), TOTAL_SEMANAS - celdas.length);
      for (let i = 0; i < n; i++) celdas.push(celda);
    };
    agregar('vivida', vividas);
    for (const a of ACTIVIDADES) agregar(a, r[a]);
    agregar('libre', r.libre);
    // Siempre 4.680 celdas: lo que falte es libre.
    agregar('libre', TOTAL_SEMANAS - celdas.length);
    return celdas;
  },
};
