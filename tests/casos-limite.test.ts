// Casos límite de fechas, derivados de las reglas 1 a 3 de SPEC.md.
// Regla 2: vividas = años cumplidos × 52 + semanas completas desde el último aniversario (máx. 51),
// entre 0 y 4.680. El nacimiento es el día 1 del mes, hora local (America/Lima).
import { describe, expect, it } from 'vitest';
import { motor } from '../src/motor/motor';
import { TOTAL_SEMANAS } from '../src/types';
import type { Actividad, Celda, Horas } from '../src/types';

const ACTIVIDADES: Actividad[] = ['sueno', 'trabajo', 'trafico', 'celular'];

const dia = (anio: number, mes: number, d: number, hora = 12): Date =>
  new Date(anio, mes - 1, d, hora);

const amd = (f: Date): [number, number, number] => [f.getFullYear(), f.getMonth() + 1, f.getDate()];

const horas = (sueno = 0, trabajo = 0, trafico = 0, celular = 0): Horas => ({
  sueno,
  trabajo,
  trafico,
  celular,
});

const contar = (celdas: Celda[]): Record<Celda, number> => {
  const c: Record<Celda, number> = { vivida: 0, sueno: 0, trabajo: 0, trafico: 0, celular: 0, libre: 0 };
  for (const x of celdas) c[x]++;
  return c;
};

describe('Años bisiestos', () => {
  it('nacido en febrero de 2024 (bisiesto), hoy 29 de febrero de 2024: 4 semanas', () => {
    // 28 días desde el 1 de febrero.
    expect(motor.semanasVividas({ anio: 2024, mes: 2 }, dia(2024, 2, 29))).toBe(4);
  });

  it('nacido en febrero de 2024, hoy 29 de febrero de 2028: 4 × 52 + 4 = 212', () => {
    expect(motor.semanasVividas({ anio: 2024, mes: 2 }, dia(2028, 2, 29))).toBe(212);
  });

  it('nacido en febrero de 2024: un día antes y el día del primer aniversario', () => {
    // 2024-02-01 → 2025-01-31 son 365 días: 52 semanas completas, pero el máximo es 51.
    expect(motor.semanasVividas({ anio: 2024, mes: 2 }, dia(2025, 1, 31))).toBe(51);
    expect(motor.semanasVividas({ anio: 2024, mes: 2 }, dia(2025, 2, 1))).toBe(52);
  });

  it('nacido en marzo de 2024 (después del 29 de febrero): 51 el 28 de febrero de 2025 y 52 el 1 de marzo', () => {
    expect(motor.semanasVividas({ anio: 2024, mes: 3 }, dia(2025, 2, 28))).toBe(51);
    expect(motor.semanasVividas({ anio: 2024, mes: 3 }, dia(2025, 3, 1))).toBe(52);
  });

  it('nacido en marzo de 2020, hoy 29 de febrero de 2024: 3 × 52 + 51 = 207; al día siguiente 208', () => {
    // 2023-03-01 → 2024-02-29 son 365 días: el máximo de 51 semanas se respeta.
    expect(motor.semanasVividas({ anio: 2020, mes: 3 }, dia(2024, 2, 29))).toBe(207);
    expect(motor.semanasVividas({ anio: 2020, mes: 3 }, dia(2024, 3, 1))).toBe(208);
  });

  it('nacido en enero de 2024, hoy 29 de febrero de 2024: 59 días son 8 semanas', () => {
    expect(motor.semanasVividas({ anio: 2024, mes: 1 }, dia(2024, 2, 29))).toBe(8);
  });

  it('fechaDeSemana cruza el 29 de febrero contando días de calendario', () => {
    // Nacido en febrero de 2024: semana 4 = 1 feb + 28 días = 29 feb; semana 5 = 7 de marzo.
    expect(amd(motor.fechaDeSemana({ anio: 2024, mes: 2 }, 4))).toEqual([2024, 2, 29]);
    expect(amd(motor.fechaDeSemana({ anio: 2024, mes: 2 }, 5))).toEqual([2024, 3, 7]);
    // El aniversario de quien nació en febrero de un bisiesto sigue siendo el día 1.
    expect(amd(motor.fechaDeSemana({ anio: 2024, mes: 2 }, 52))).toEqual([2025, 2, 1]);
    expect(amd(motor.fechaDeSemana({ anio: 2024, mes: 3 }, 52))).toEqual([2025, 3, 1]);
  });
});

describe('Cambio de año', () => {
  it('nacido en diciembre de 2023: hoy 31 de diciembre de 2023 → 4; hoy 1 de enero de 2024 → 4; 5 de enero → 5', () => {
    const n = { anio: 2023, mes: 12 };
    expect(motor.semanasVividas(n, dia(2023, 12, 31))).toBe(4); // 30 días
    expect(motor.semanasVividas(n, dia(2024, 1, 1))).toBe(4); // 31 días
    expect(motor.semanasVividas(n, dia(2024, 1, 5))).toBe(5); // 35 días
  });

  it('nacido en diciembre de 2022: hoy 31 de diciembre de 2023 → 56; hoy 1 de enero de 2024 → 56', () => {
    const n = { anio: 2022, mes: 12 };
    expect(motor.semanasVividas(n, dia(2023, 12, 31))).toBe(56);
    expect(motor.semanasVividas(n, dia(2024, 1, 1))).toBe(56);
  });

  it('nacido en enero de 2024: hoy 31 de diciembre de 2023 → 0 (aún no nace); hoy 1 de enero de 2024 → 0', () => {
    const n = { anio: 2024, mes: 1 };
    expect(motor.semanasVividas(n, dia(2023, 12, 31))).toBe(0);
    expect(motor.semanasVividas(n, dia(2024, 1, 1))).toBe(0);
    expect(motor.semanasVividas(n, dia(2024, 1, 8))).toBe(1);
  });

  it('nacido en enero de 2023: hoy 31 de diciembre de 2023 → 51; hoy 1 de enero de 2024 → 52', () => {
    const n = { anio: 2023, mes: 1 };
    expect(motor.semanasVividas(n, dia(2023, 12, 31))).toBe(51);
    expect(motor.semanasVividas(n, dia(2024, 1, 1))).toBe(52);
  });

  it('la medianoche del 1 de enero cuenta: 23:59 del 31 de diciembre y 00:00 del 1 de enero', () => {
    const n = { anio: 2023, mes: 1 };
    expect(motor.semanasVividas(n, new Date(2023, 11, 31, 23, 59, 59))).toBe(51);
    expect(motor.semanasVividas(n, new Date(2024, 0, 1, 0, 0, 0))).toBe(52);
  });

  it('fechaDeSemana de diciembre cruza al año siguiente', () => {
    // Nacido en diciembre de 2023: semana 5 = 1 dic + 35 días = 5 de enero de 2024.
    expect(amd(motor.fechaDeSemana({ anio: 2023, mes: 12 }, 5))).toEqual([2024, 1, 5]);
    expect(amd(motor.fechaDeSemana({ anio: 2023, mes: 12 }, 52))).toEqual([2024, 12, 1]);
  });
});

describe('Nacidos hace 90 años o más', () => {
  const hoy = dia(2026, 12, 3);
  const casos = [
    { anio: 1936, mes: 12 }, // exactamente 90 años este mes
    { anio: 1936, mes: 1 },
    { anio: 1920, mes: 6 },
    { anio: 1900, mes: 1 },
  ];

  it.each(casos)('nacido en $mes/$anio: las semanas vividas no pasan de 4.680', (n) => {
    expect(motor.semanasVividas(n, hoy)).toBe(TOTAL_SEMANAS);
  });

  it('un día antes de cumplir 90 son 89 × 52 + 51 = 4.679; ese día, 4.680', () => {
    const n = { anio: 1936, mes: 12 };
    expect(motor.semanasVividas(n, dia(2026, 11, 30))).toBe(4679);
    expect(motor.semanasVividas(n, dia(2026, 12, 1))).toBe(TOTAL_SEMANAS);
  });

  it('las semanas vividas nunca pasan de 4.680, ni con 150 años', () => {
    for (let anio = 1850; anio <= 1940; anio += 7) {
      for (const mes of [1, 2, 6, 12]) {
        const v = motor.semanasVividas({ anio, mes }, hoy);
        expect(v, `${mes}/${anio}`).toBeLessThanOrEqual(TOTAL_SEMANAS);
        expect(v, `${mes}/${anio}`).toBeGreaterThanOrEqual(0);
      }
    }
  });

  it.each(casos)('nacido en $mes/$anio: no quedan celdas libres ni de actividades', (n) => {
    const vividas = motor.semanasVividas(n, hoy);
    for (const h of [horas(), horas(8, 8, 2, 4), horas(24), horas(0, 0, 0, 24)]) {
      const r = motor.repartir(TOTAL_SEMANAS - vividas, h);
      expect(r).toEqual({ sueno: 0, trabajo: 0, trafico: 0, celular: 0, libre: 0 });
      const celdas = motor.construirCeldas(vividas, r);
      expect(celdas).toHaveLength(TOTAL_SEMANAS);
      const c = contar(celdas);
      expect(c.vivida).toBe(TOTAL_SEMANAS);
      expect(c.libre).toBe(0);
      for (const a of ACTIVIDADES) expect(c[a]).toBe(0);
    }
  });
});
