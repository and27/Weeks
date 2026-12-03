// Pruebas de aceptación de "Tu vida en semanas".
// Salen de SPEC.md y de la interfaz pública `Motor` (src/types.ts), no de la implementación.
// `npm test` fija TZ=America/Lima, la zona de los criterios.
import { describe, expect, it } from 'vitest';
import { motor } from '../src/motor/motor';
import { TOTAL_SEMANAS } from '../src/types';
import type { Actividad, Celda, Horas, Nacimiento, Reparto } from '../src/types';

const ACTIVIDADES: Actividad[] = ['sueno', 'trabajo', 'trafico', 'celular'];
const SIN_HORAS: Horas = { sueno: 0, trabajo: 0, trafico: 0, celular: 0 };
const DIA_MS = 24 * 60 * 60 * 1000;

const horas = (parcial: Partial<Horas>): Horas => ({ ...SIN_HORAS, ...parcial });

const sumaReparto = (r: Reparto): number =>
  r.sueno + r.trabajo + r.trafico + r.celular + r.libre;

const contar = (celdas: Celda[]): Record<Celda, number> => {
  const cuenta: Record<Celda, number> = {
    vivida: 0,
    sueno: 0,
    trabajo: 0,
    trafico: 0,
    celular: 0,
    libre: 0,
  };
  for (const c of celdas) cuenta[c] += 1;
  return cuenta;
};

describe('Entorno de los criterios', () => {
  it('las pruebas corren en la zona horaria America/Lima (UTC-5)', () => {
    expect(Intl.DateTimeFormat().resolvedOptions().timeZone).toBe('America/Lima');
    expect(new Date(2026, 11, 1).getTimezoneOffset()).toBe(300);
  });
});

describe('Criterio: "La semana 0 empieza el día 1 del mes de nacimiento, hora local"', () => {
  const casos: Nacimiento[] = [
    { anio: 1991, mes: 1 },
    { anio: 1996, mes: 2 },
    { anio: 2000, mes: 12 },
    { anio: 2026, mes: 12 },
  ];

  it.each(casos)('nacido en $mes/$anio: semana 0 = día 1, 00:00 hora local', (n) => {
    const inicio = motor.fechaDeSemana(n, 0);
    expect(inicio.getTime()).toBe(new Date(n.anio, n.mes - 1, 1).getTime());
    expect(inicio.getFullYear()).toBe(n.anio);
    expect(inicio.getMonth()).toBe(n.mes - 1);
    expect(inicio.getDate()).toBe(1);
    expect(inicio.getHours()).toBe(0);
    expect(inicio.getMinutes()).toBe(0);
  });

  it('en America/Lima la semana 0 es 05:00 UTC del día 1', () => {
    const inicio = motor.fechaDeSemana({ anio: 1990, mes: 6 }, 0);
    expect(inicio.toISOString()).toBe('1990-06-01T05:00:00.000Z');
  });

  it('nacido en 1/1990 (Perú adelantó el reloj a las 00:00 del 1 de enero): semana 0 = primer instante del día 1', () => {
    // Las 00:00 locales del 1/1/1990 no existen: tras las 23:59:59 del 31/12/1989 (UTC-5)
    // viene la 01:00 del 1/1/1990 (UTC-4). El día 1 empieza en ese instante.
    const inicio = motor.fechaDeSemana({ anio: 1990, mes: 1 }, 0);
    expect(inicio.toISOString()).toBe('1990-01-01T05:00:00.000Z');
    expect(inicio.getFullYear()).toBe(1990);
    expect(inicio.getMonth()).toBe(0);
    expect(inicio.getDate()).toBe(1);
    expect(inicio.getHours()).toBe(1);
    expect(inicio.getMinutes()).toBe(0);
    const instanteAnterior = new Date(inicio.getTime() - 1);
    expect(instanteAnterior.getFullYear()).toBe(1989);
    expect(instanteAnterior.getDate()).toBe(31);
  });

  it('regla 3: la semana i empieza en el aniversario floor(i/52) más (i%52)×7 días', () => {
    const n: Nacimiento = { anio: 1990, mes: 6 };
    expect(motor.fechaDeSemana(n, 1).getTime()).toBe(new Date(1990, 5, 8).getTime());
    expect(motor.fechaDeSemana(n, 51).getTime()).toBe(new Date(1990, 5, 1 + 51 * 7).getTime());
    expect(motor.fechaDeSemana(n, 52).getTime()).toBe(new Date(1991, 5, 1).getTime());
    expect(motor.fechaDeSemana(n, 53).getTime()).toBe(new Date(1991, 5, 8).getTime());
    expect(motor.fechaDeSemana(n, 4679).getTime()).toBe(
      new Date(1990 + 89, 5, 1 + 51 * 7).getTime(),
    );
  });
});

describe('Criterio: "Nacido este mes: 0 semanas vividas. Nacido hace un año exacto: 52"', () => {
  it('nacido este mes: 0 semanas vividas (día 1, 00:00)', () => {
    expect(motor.semanasVividas({ anio: 2026, mes: 12 }, new Date(2026, 11, 1))).toBe(0);
  });

  it('nacido este mes: 0 semanas vividas (día 2 del mes)', () => {
    expect(motor.semanasVividas({ anio: 2026, mes: 12 }, new Date(2026, 11, 2, 15, 30))).toBe(0);
  });

  it('nacido hace un año exacto: 52 semanas vividas', () => {
    expect(motor.semanasVividas({ anio: 2025, mes: 12 }, new Date(2026, 11, 1))).toBe(52);
  });

  it('regla 2: una semana completa después del nacimiento cuenta 1', () => {
    const n: Nacimiento = { anio: 2026, mes: 12 };
    expect(motor.semanasVividas(n, new Date(2026, 11, 7, 23, 59))).toBe(0);
    expect(motor.semanasVividas(n, new Date(2026, 11, 8))).toBe(1);
  });

  it('regla 2: las semanas desde el último aniversario no pasan de 51', () => {
    // 30 de noviembre de 2026: 364 días desde el 1 de diciembre de 2025 (52 semanas completas).
    expect(motor.semanasVividas({ anio: 2025, mes: 12 }, new Date(2026, 10, 30))).toBe(51);
  });

  it('regla 2: años cumplidos × 52 + semanas completas desde el último aniversario', () => {
    // 36 años cumplidos el 1/6/2026; del 1/6 al 2/12 hay 184 días = 26 semanas completas.
    expect(motor.semanasVividas({ anio: 1990, mes: 6 }, new Date(2026, 11, 2))).toBe(36 * 52 + 26);
  });

  it('regla 2: nunca menos de 0 (nacimiento en el futuro)', () => {
    expect(motor.semanasVividas({ anio: 2027, mes: 6 }, new Date(2026, 11, 2))).toBe(0);
  });

  it('regla 2: nunca más de 4.680 (más de 90 años)', () => {
    expect(motor.semanasVividas({ anio: 1936, mes: 12 }, new Date(2026, 11, 1))).toBe(TOTAL_SEMANAS);
    expect(motor.semanasVividas({ anio: 1900, mes: 1 }, new Date(2026, 11, 2))).toBe(TOTAL_SEMANAS);
  });
});

describe('Criterio: "Vividas + actividades + libres = 4.680 siempre"', () => {
  const hoy = new Date(2026, 11, 2);
  const nacimientos: Nacimiento[] = [
    { anio: 2026, mes: 12 }, // recién nacido
    { anio: 2025, mes: 12 },
    { anio: 1990, mes: 6 },
    { anio: 1961, mes: 2 },
    { anio: 1937, mes: 1 }, // casi 90 años
    { anio: 1930, mes: 3 }, // más de 90 años
    { anio: 2030, mes: 1 }, // futuro
  ];
  const repartos: Horas[] = [
    SIN_HORAS,
    { sueno: 8, trabajo: 8, trafico: 2, celular: 4 },
    { sueno: 7.5, trabajo: 9, trafico: 1.5, celular: 3.5 },
    { sueno: 6, trabajo: 6, trafico: 6, celular: 6 },
    { sueno: 5, trabajo: 5, trafico: 5, celular: 5 },
    { sueno: 0.5, trabajo: 0.5, trafico: 0.5, celular: 0.5 },
    { sueno: 24, trabajo: 0, trafico: 0, celular: 0 },
  ];
  const casos = nacimientos.flatMap((n) => repartos.map((h) => ({ n, h })));

  it.each(casos)(
    'nacido $n.mes/$n.anio con horas $h: la suma es 4.680',
    ({ n, h }) => {
      const vividas = motor.semanasVividas(n, hoy);
      const restantes = TOTAL_SEMANAS - vividas;
      const r = motor.repartir(restantes, h);

      for (const clave of [...ACTIVIDADES, 'libre'] as const) {
        expect(Number.isInteger(r[clave]), `${clave} es entero`).toBe(true);
        expect(r[clave], `${clave} no es negativo`).toBeGreaterThanOrEqual(0);
      }
      expect(vividas + sumaReparto(r)).toBe(TOTAL_SEMANAS);

      const celdas = motor.construirCeldas(vividas, r);
      expect(celdas).toHaveLength(TOTAL_SEMANAS);
      expect(contar(celdas)).toEqual({ vivida: vividas, ...r });
    },
  );

  it('regla 4: semanas de una actividad = parte entera de restantes × horas / 24; libres el resto', () => {
    const r = motor.repartir(1000, { sueno: 8, trabajo: 7, trafico: 1, celular: 3 });
    expect(r).toEqual({
      sueno: 333, // 333,33
      trabajo: 291, // 291,67
      trafico: 41, // 41,67
      celular: 125,
      libre: 210,
    });
  });

  it('las celdas vividas son las primeras de la lista (semanas 0 a vividas − 1)', () => {
    const vividas = 1898;
    const r = motor.repartir(TOTAL_SEMANAS - vividas, { sueno: 8, trabajo: 8, trafico: 2, celular: 4 });
    const celdas = motor.construirCeldas(vividas, r);
    expect(celdas.slice(0, vividas).every((c) => c === 'vivida')).toBe(true);
    expect(celdas.slice(vividas).includes('vivida')).toBe(false);
  });
});

describe('Criterio: "24 horas en una actividad dejan 0 libres; 0 horas en todo deja todo libre"', () => {
  it.each(ACTIVIDADES)('24 horas en %s dejan 0 libres', (actividad) => {
    const restantes = 2782;
    const r = motor.repartir(restantes, horas({ [actividad]: 24 }));
    expect(r.libre).toBe(0);
    expect(r[actividad]).toBe(restantes);
    for (const otra of ACTIVIDADES.filter((a) => a !== actividad)) {
      expect(r[otra]).toBe(0);
    }
  });

  it('24 horas en una actividad: ninguna celda queda libre', () => {
    const vividas = 1898;
    const r = motor.repartir(TOTAL_SEMANAS - vividas, horas({ sueno: 24 }));
    const cuenta = contar(motor.construirCeldas(vividas, r));
    expect(cuenta.libre).toBe(0);
    expect(cuenta.sueno).toBe(TOTAL_SEMANAS - vividas);
    expect(cuenta.vivida).toBe(vividas);
  });

  it('0 horas en todo deja todo libre', () => {
    const restantes = 2782;
    expect(motor.repartir(restantes, SIN_HORAS)).toEqual({
      sueno: 0,
      trabajo: 0,
      trafico: 0,
      celular: 0,
      libre: restantes,
    });
  });

  it('0 horas en todo: todas las celdas no vividas son libres', () => {
    const vividas = 1898;
    const celdas = motor.construirCeldas(vividas, motor.repartir(TOTAL_SEMANAS - vividas, SIN_HORAS));
    const cuenta = contar(celdas);
    expect(cuenta.libre).toBe(TOTAL_SEMANAS - vividas);
    expect(cuenta.vivida).toBe(vividas);
    expect(celdas.slice(vividas).every((c) => c === 'libre')).toBe(true);
  });

  it('0 horas en todo y 0 semanas vividas: las 4.680 celdas son libres', () => {
    const celdas = motor.construirCeldas(0, motor.repartir(TOTAL_SEMANAS, SIN_HORAS));
    expect(celdas).toHaveLength(TOTAL_SEMANAS);
    expect(celdas.every((c) => c === 'libre')).toBe(true);
  });
});

describe('Criterio: "Una suma mayor a 24 horas se rechaza"', () => {
  const excesos: Horas[] = [
    { sueno: 25, trabajo: 0, trafico: 0, celular: 0 },
    { sueno: 8, trabajo: 8, trafico: 8, celular: 1 },
    { sueno: 6, trabajo: 6, trafico: 6, celular: 6.5 },
    { sueno: 24, trabajo: 24, trafico: 24, celular: 24 },
  ];

  it.each(excesos)('repartir lanza RangeError con horas $sueno + $trabajo + $trafico + $celular', (h) => {
    expect(() => motor.repartir(2782, h)).toThrow(RangeError);
  });

  it('una suma de exactamente 24 horas no se rechaza', () => {
    expect(() =>
      motor.repartir(2782, { sueno: 8, trabajo: 8, trafico: 4, celular: 4 }),
    ).not.toThrow();
  });
});

describe('Criterio: "La cuadrícula se ve completa, sin desplazamiento horizontal, a 360 px"', () => {
  it.todo(
    'verificación manual: a 360 px de ancho la cuadrícula se ve completa y sin desplazamiento horizontal (jsdom no calcula el diseño)',
  );
});
