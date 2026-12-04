// Pruebas de aceptación de SPEC.md. Salen de la especificación, no de la implementación.
// Zona horaria: America/Lima (la fija `npm test`).
import { describe, expect, it } from 'vitest';
import { motor } from '../src/motor/motor';
import { TOTAL_SEMANAS } from '../src/types';
import type { Actividad, Celda, Horas, Nacimiento, Reparto } from '../src/types';

const ACTIVIDADES: Actividad[] = ['sueno', 'trabajo', 'trafico', 'celular'];

/** Fecha local a mediodía, para no depender de la hora exacta del día. */
const dia = (anio: number, mes: number, d: number, hora = 12): Date =>
  new Date(anio, mes - 1, d, hora);

/** [año, mes 1-12, día] de una fecha en hora local. */
const amd = (f: Date): [number, number, number] => [f.getFullYear(), f.getMonth() + 1, f.getDate()];

const horas = (sueno = 0, trabajo = 0, trafico = 0, celular = 0): Horas => ({
  sueno,
  trabajo,
  trafico,
  celular,
});

const sumaReparto = (r: Reparto): number =>
  r.sueno + r.trabajo + r.trafico + r.celular + r.libre;

const contar = (celdas: Celda[]): Record<Celda, number> => {
  const c: Record<Celda, number> = { vivida: 0, sueno: 0, trabajo: 0, trafico: 0, celular: 0, libre: 0 };
  for (const x of celdas) c[x]++;
  return c;
};

describe('Criterio: "La semana 0 empieza el día 1 del mes de nacimiento, hora local" (ej. enero de 1990)', () => {
  const enero1990: Nacimiento = { anio: 1990, mes: 1 };

  it('nacido en enero de 1990: la semana 0 cae el 1 de enero de 1990 en hora local', () => {
    const f = motor.fechaDeSemana(enero1990, 0);
    expect(amd(f)).toEqual([1990, 1, 1]);
    // "hora local": el mismo instante que construye el calendario local para el día 1.
    expect(f.getTime()).toBe(new Date(1990, 0, 1).getTime());
  });

  it('la semana 0 cae el día 1 en hora local para cada mes de un año', () => {
    for (let mes = 1; mes <= 12; mes++) {
      const f = motor.fechaDeSemana({ anio: 2001, mes }, 0);
      expect(amd(f), `mes ${mes}`).toEqual([2001, mes, 1]);
      expect(f.getTime(), `mes ${mes}`).toBe(new Date(2001, mes - 1, 1).getTime());
    }
  });

  it('regla 3: la semana i empieza en el aniversario floor(i/52) más (i % 52) × 7 días', () => {
    expect(amd(motor.fechaDeSemana(enero1990, 1))).toEqual([1990, 1, 8]);
    expect(amd(motor.fechaDeSemana(enero1990, 51))).toEqual(amd(new Date(1990, 0, 1 + 51 * 7)));
    expect(amd(motor.fechaDeSemana(enero1990, 52))).toEqual([1991, 1, 1]);
    expect(amd(motor.fechaDeSemana(enero1990, 53))).toEqual([1991, 1, 8]);
    expect(amd(motor.fechaDeSemana(enero1990, 52 * 36 + 10))).toEqual(amd(new Date(2026, 0, 1 + 70)));
    expect(amd(motor.fechaDeSemana(enero1990, TOTAL_SEMANAS - 1))).toEqual(
      amd(new Date(2079, 0, 1 + 51 * 7)),
    );
  });

  it('el inicio de la semana i cuenta exactamente i semanas vividas, y el día anterior i − 1', () => {
    const indices = [0, 1, 7, 51, 52, 53, 103, 104, 520, 1000, 2600, 4679];
    for (const n of [enero1990, { anio: 1988, mes: 2 }, { anio: 2000, mes: 3 }, { anio: 1975, mes: 12 }]) {
      for (const i of indices) {
        const inicio = motor.fechaDeSemana(n, i);
        const a = new Date(inicio.getFullYear(), inicio.getMonth(), inicio.getDate(), 12);
        expect(motor.semanasVividas(n, a), `${n.anio}-${n.mes} semana ${i}`).toBe(i);
        if (i > 0) {
          const antes = new Date(inicio.getFullYear(), inicio.getMonth(), inicio.getDate() - 1, 12);
          expect(motor.semanasVividas(n, antes), `${n.anio}-${n.mes} víspera de ${i}`).toBe(i - 1);
        }
      }
    }
  });
});

describe('Criterio: "Nacido este mes: 0 semanas vividas. Nacido hace un año exacto: 52"', () => {
  it('nacido este mes: 0 semanas vividas (con la fecha real de hoy)', () => {
    const hoy = new Date();
    const n = { anio: hoy.getFullYear(), mes: hoy.getMonth() + 1 };
    expect(motor.semanasVividas(n, hoy)).toBe(0);
  });

  it('nacido este mes: 0 semanas vividas el primer y el último día del mes', () => {
    const n = { anio: 2026, mes: 12 };
    expect(motor.semanasVividas(n, new Date(2026, 11, 1, 0, 0, 0))).toBe(0);
    expect(motor.semanasVividas(n, dia(2026, 12, 3))).toBe(0);
    expect(motor.semanasVividas(n, dia(2026, 12, 7))).toBe(0);
    // Durante el mes de nacimiento solo se puede llegar a 4 semanas, nunca a 52.
    expect(motor.semanasVividas(n, new Date(2026, 11, 31, 23, 59))).toBe(4);
  });

  it('nacido hace un año exacto: 52 semanas vividas', () => {
    expect(motor.semanasVividas({ anio: 2025, mes: 12 }, new Date(2026, 11, 1, 0, 0, 0))).toBe(52);
    expect(motor.semanasVividas({ anio: 2025, mes: 12 }, dia(2026, 12, 3))).toBe(52);
    expect(motor.semanasVividas({ anio: 1990, mes: 1 }, dia(1991, 1, 1))).toBe(52);
  });

  it('nacido hace un año exacto (con la fecha real de hoy): 52', () => {
    const hoy = new Date();
    const n = { anio: hoy.getFullYear() - 1, mes: hoy.getMonth() + 1 };
    expect(motor.semanasVividas(n, hoy)).toBe(52);
  });

  it('regla 2: nunca menos de 0 (nacimiento en el futuro)', () => {
    expect(motor.semanasVividas({ anio: 2030, mes: 6 }, dia(2026, 12, 3))).toBe(0);
    expect(motor.semanasVividas({ anio: 2027, mes: 1 }, dia(2026, 12, 31))).toBe(0);
  });
});

describe('Criterio: "Vividas + actividades + libres = 4.680 siempre"', () => {
  const nacimientos: Nacimiento[] = [
    { anio: 2026, mes: 12 },
    { anio: 2025, mes: 12 },
    { anio: 2000, mes: 2 },
    { anio: 1990, mes: 1 },
    { anio: 1960, mes: 7 },
    { anio: 1936, mes: 12 },
    { anio: 1900, mes: 1 },
    { anio: 2030, mes: 1 },
  ];
  const combinaciones: Horas[] = [
    horas(),
    horas(8, 8, 2, 4),
    horas(7, 9, 1.5, 3),
    horas(24),
    horas(0, 0, 0, 24),
    horas(6, 6, 6, 6),
    horas(5, 7, 3, 5),
    horas(1, 1, 1, 1),
    horas(23, 0, 0, 1),
    horas(8.5, 0, 0.5, 0),
  ];
  const hoy = dia(2026, 12, 3);

  it('la suma del reparto más las vividas da 4.680 y la lista tiene 4.680 celdas que lo reflejan', () => {
    for (const n of nacimientos) {
      for (const h of combinaciones) {
        const etiqueta = `${n.anio}-${n.mes} ${JSON.stringify(h)}`;
        const vividas = motor.semanasVividas(n, hoy);
        const r = motor.repartir(TOTAL_SEMANAS - vividas, h);
        expect(vividas + sumaReparto(r), etiqueta).toBe(TOTAL_SEMANAS);
        for (const k of [...ACTIVIDADES, 'libre'] as const) {
          expect(Number.isInteger(r[k]) && r[k] >= 0, `${etiqueta} ${k}=${r[k]}`).toBe(true);
        }

        const celdas = motor.construirCeldas(vividas, r);
        expect(celdas, etiqueta).toHaveLength(TOTAL_SEMANAS);
        const c = contar(celdas);
        expect(c.vivida, etiqueta).toBe(vividas);
        for (const a of ACTIVIDADES) expect(c[a], `${etiqueta} ${a}`).toBe(r[a]);
        expect(c.libre, etiqueta).toBe(r.libre);
        // Las semanas vividas son las primeras de la cuadrícula.
        expect(celdas.slice(0, vividas).every((x) => x === 'vivida'), etiqueta).toBe(true);
        expect(celdas.slice(vividas).includes('vivida'), etiqueta).toBe(false);
      }
    }
  });

  it('regla 4: cada actividad recibe la parte entera de restantes × horas / 24 y libres el resto', () => {
    const r = motor.repartir(100, horas(8, 9, 2, 3));
    expect(r.sueno).toBe(33); // 100 × 8 / 24 = 33,3
    expect(r.trabajo).toBe(37); // 100 × 9 / 24 = 37,5
    expect(r.trafico).toBe(8); // 100 × 2 / 24 = 8,3
    expect(r.celular).toBe(12); // 100 × 3 / 24 = 12,5
    expect(r.libre).toBe(10);

    const r2 = motor.repartir(1820, horas(8, 8, 2, 4));
    expect(r2).toEqual({ sueno: 606, trabajo: 606, trafico: 151, celular: 303, libre: 154 });
  });
});

describe('Criterio: "24 horas en una actividad dejan 0 libres; 0 horas en todo deja todo libre"', () => {
  it.each(ACTIVIDADES)('24 horas en %s dejan 0 libres', (a) => {
    for (const restantes of [0, 1, 52, 1819, 2600, TOTAL_SEMANAS]) {
      const h = horas();
      h[a] = 24;
      const r = motor.repartir(restantes, h);
      expect(r.libre, `restantes ${restantes}`).toBe(0);
      expect(r[a], `restantes ${restantes}`).toBe(restantes);
      for (const otra of ACTIVIDADES) if (otra !== a) expect(r[otra]).toBe(0);
      const c = contar(motor.construirCeldas(TOTAL_SEMANAS - restantes, r));
      expect(c.libre).toBe(0);
      expect(c[a]).toBe(restantes);
    }
  });

  it('0 horas en todo deja todo libre', () => {
    for (const restantes of [0, 1, 52, 1819, 2600, TOTAL_SEMANAS]) {
      const r = motor.repartir(restantes, horas());
      expect(r).toEqual({ sueno: 0, trabajo: 0, trafico: 0, celular: 0, libre: restantes });
      const celdas = motor.construirCeldas(TOTAL_SEMANAS - restantes, r);
      const c = contar(celdas);
      expect(c.libre).toBe(restantes);
      expect(c.vivida).toBe(TOTAL_SEMANAS - restantes);
    }
  });
});

describe('Criterio: "Una suma mayor a 24 horas se rechaza" (motor.repartir lanza RangeError)', () => {
  it('una suma mayor a 24 horas lanza RangeError', () => {
    expect(() => motor.repartir(1000, horas(8, 9, 4, 4))).toThrow(RangeError); // 25
    expect(() => motor.repartir(1000, horas(24, 0, 0, 1))).toThrow(RangeError); // 25
    expect(() => motor.repartir(1000, horas(24, 24, 24, 24))).toThrow(RangeError); // 96
    expect(() => motor.repartir(1000, horas(12, 12, 0.5, 0))).toThrow(RangeError); // 24,5
    expect(() => motor.repartir(0, horas(10, 10, 5, 0))).toThrow(RangeError); // aunque no queden semanas
  });

  it('una suma de exactamente 24 horas no se rechaza', () => {
    expect(() => motor.repartir(1000, horas(8, 8, 4, 4))).not.toThrow();
    expect(() => motor.repartir(1000, horas(12, 12, 0, 0))).not.toThrow();
  });

  it('regla 5: recorre todas las combinaciones enteras de 0 a 24 horas; acepta ≤ 24 y rechaza > 24', () => {
    const restantes = 2600;
    const fallos: string[] = [];
    let aceptadas = 0;
    let rechazadas = 0;
    for (let s = 0; s <= 24; s++)
      for (let t = 0; t <= 24; t++)
        for (let tr = 0; tr <= 24; tr++)
          for (let c = 0; c <= 24; c++) {
            const suma = s + t + tr + c;
            const h = horas(s, t, tr, c);
            let error: unknown = null;
            let r: Reparto | null = null;
            try {
              r = motor.repartir(restantes, h);
            } catch (e) {
              error = e;
            }
            if (suma <= 24) {
              if (error) fallos.push(`suma ${suma} ${JSON.stringify(h)}: lanzó ${String(error)}`);
              else if (r && sumaReparto(r) !== restantes)
                fallos.push(`suma ${suma} ${JSON.stringify(h)}: reparto suma ${sumaReparto(r)}`);
              else aceptadas++;
            } else {
              if (!(error instanceof RangeError))
                fallos.push(`suma ${suma} ${JSON.stringify(h)}: no lanzó RangeError (${String(error)})`);
              else rechazadas++;
            }
            if (fallos.length > 20) break;
          }
    expect(fallos).toEqual([]);
    expect(aceptadas).toBe(20475); // combinaciones de 4 enteros ≥ 0 con suma ≤ 24: C(28, 4)
    expect(rechazadas).toBe(25 ** 4 - 20475);
  });

  it('regla 5: recorre medias horas cerca del límite; acepta ≤ 24 y rechaza > 24', () => {
    const fallos: string[] = [];
    const valores = [0, 0.5, 1, 1.5, 2, 2.5, 3, 4, 5.5, 6, 7.5, 8, 10, 11.5, 12, 16, 23.5, 24];
    for (const s of valores)
      for (const t of valores)
        for (const tr of valores)
          for (const c of valores) {
            const suma = s + t + tr + c;
            const h = horas(s, t, tr, c);
            let error: unknown = null;
            try {
              motor.repartir(500, h);
            } catch (e) {
              error = e;
            }
            if (suma <= 24 && error) fallos.push(`suma ${suma} ${JSON.stringify(h)}: lanzó`);
            if (suma > 24 && !(error instanceof RangeError))
              fallos.push(`suma ${suma} ${JSON.stringify(h)}: no lanzó RangeError`);
            if (fallos.length > 20) break;
          }
    expect(fallos).toEqual([]);
  });
});

describe('Criterio: "La cuadrícula se ve completa, sin desplazamiento horizontal, a 360 px"', () => {
  it.todo(
    'verificación manual: a 360 px de ancho la cuadrícula se ve completa y sin desplazamiento horizontal (jsdom no mide el diseño)',
  );
});
