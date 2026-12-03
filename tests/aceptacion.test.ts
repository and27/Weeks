// Pruebas de aceptación de SPEC.md. Salen de la especificación, no de la
// implementación: solo se usa la interfaz pública `Motor`.
import { describe, expect, it } from 'vitest'
import { motor } from '../src/motor/motor'
import { TOTAL_SEMANAS } from '../src/types'
import type { Celda, Horas, Nacimiento, Reparto } from '../src/types'

const ACTIVIDADES = ['sueno', 'trabajo', 'trafico', 'celular'] as const
const CERO: Horas = { sueno: 0, trabajo: 0, trafico: 0, celular: 0 }

/** Fecha local (America/Lima) a mediodía, para que la hora no decida nada. */
const mediodia = (anio: number, mes: number, dia: number) =>
  new Date(anio, mes - 1, dia, 12, 0, 0)

const contar = (celdas: Celda[]) => {
  const c: Record<string, number> = {}
  for (const x of celdas) c[x] = (c[x] ?? 0) + 1
  return c
}

const sumaReparto = (r: Reparto) =>
  r.sueno + r.trabajo + r.trafico + r.celular + r.libre

describe('entorno de prueba', () => {
  it('corre en America/Lima (UTC-5, sin horario de verano)', () => {
    expect(new Date(2026, 0, 1).getTimezoneOffset()).toBe(300)
    expect(new Date(2026, 6, 1).getTimezoneOffset()).toBe(300)
  })
})

describe('Criterio: "La semana 0 empieza el día 1 del mes de nacimiento, hora local."', () => {
  const casos: Nacimiento[] = [
    { anio: 1990, mes: 1 },
    { anio: 2000, mes: 6 },
    { anio: 2024, mes: 2 },
    { anio: 2025, mes: 12 },
  ]
  for (const n of casos) {
    it(`nacido ${n.mes}/${n.anio}: semana 0 = 1/${n.mes}/${n.anio} 00:00 local`, () => {
      const f = motor.fechaDeSemana(n, 0)
      expect(f.getFullYear()).toBe(n.anio)
      expect(f.getMonth()).toBe(n.mes - 1)
      expect(f.getDate()).toBe(1)
      // Medianoche local o, si no existe (Lima pasó a horario de verano a las
      // 00:00 del 1/1/1990), la primera hora válida del día: un milisegundo
      // antes ya es el día anterior.
      const antes = new Date(f.getTime() - 1)
      expect(antes.getDate()).not.toBe(1)
      expect(f.getTime()).toBe(new Date(n.anio, n.mes - 1, 1).getTime())
    })
  }
})

describe('Regla 3: la semana i empieza en el aniversario floor(i/52) más (i % 52) × 7 días', () => {
  const n: Nacimiento = { anio: 1990, mes: 5 }
  for (const i of [1, 7, 51, 52, 53, 103, 104, 4679]) {
    it(`semana ${i}`, () => {
      const esperado = new Date(n.anio + Math.floor(i / 52), n.mes - 1, 1 + (i % 52) * 7)
      expect(motor.fechaDeSemana(n, i).getTime()).toBe(esperado.getTime())
    })
  }
})

describe('Criterio: "Nacido este mes: 0 semanas vividas. Nacido hace un año exacto: 52."', () => {
  it('nacido este mes (hoy 3/12/2026, nacido 12/2026): 0 semanas vividas', () => {
    expect(motor.semanasVividas({ anio: 2026, mes: 12 }, mediodia(2026, 12, 3))).toBe(0)
  })
  it('nacido este mes, hoy el día 1 a las 00:00: 0 semanas vividas', () => {
    expect(motor.semanasVividas({ anio: 2026, mes: 12 }, new Date(2026, 11, 1))).toBe(0)
  })
  it('nacido este mes, hoy el último día del mes: 4 semanas vividas', () => {
    expect(motor.semanasVividas({ anio: 2026, mes: 12 }, mediodia(2026, 12, 31))).toBe(4)
  })
  it('nacido hace un año exacto (12/2025, hoy 1/12/2026): 52', () => {
    expect(motor.semanasVividas({ anio: 2025, mes: 12 }, new Date(2026, 11, 1))).toBe(52)
    expect(motor.semanasVividas({ anio: 2025, mes: 12 }, mediodia(2026, 12, 1))).toBe(52)
  })
  it('nacido hace un año exacto en otro mes (6/2025, hoy 1/6/2026): 52', () => {
    expect(motor.semanasVividas({ anio: 2025, mes: 6 }, mediodia(2026, 6, 1))).toBe(52)
  })
})

describe('Regla 2: años × 52 + semanas completas desde el aniversario (máx. 51), entre 0 y 4.680', () => {
  const n: Nacimiento = { anio: 2000, mes: 3 }
  it('6 días después del nacimiento: 0 semanas completas', () => {
    expect(motor.semanasVividas(n, mediodia(2000, 3, 7))).toBe(0)
  })
  it('7 días después del nacimiento: 1 semana completa', () => {
    expect(motor.semanasVividas(n, mediodia(2000, 3, 8))).toBe(1)
  })
  it('el día antes del aniversario no pasa de 51 semanas en el año', () => {
    // 1/3/2000 → 28/2/2001 son 364 días = 52 semanas, que se recortan a 51.
    expect(motor.semanasVividas(n, mediodia(2001, 2, 28))).toBe(51)
  })
  it('10 años y 3 semanas', () => {
    expect(motor.semanasVividas(n, mediodia(2010, 3, 22))).toBe(10 * 52 + 3)
  })
  it('nacimiento en el futuro: nunca menos de 0', () => {
    expect(motor.semanasVividas({ anio: 2027, mes: 1 }, mediodia(2026, 12, 3))).toBe(0)
    expect(motor.semanasVividas({ anio: 2030, mes: 6 }, mediodia(2026, 12, 3))).toBe(0)
  })
})

describe('Criterio: "Vividas + actividades + libres = 4.680 siempre."', () => {
  const nacimientos: Nacimiento[] = [
    { anio: 2026, mes: 12 },
    { anio: 2025, mes: 12 },
    { anio: 1990, mes: 7 },
    { anio: 1960, mes: 1 },
    { anio: 1936, mes: 12 },
    { anio: 1900, mes: 1 },
  ]
  const horarios: Horas[] = [
    CERO,
    { sueno: 8, trabajo: 8, trafico: 2, celular: 3 },
    { sueno: 7, trabajo: 9, trafico: 3, celular: 5 },
    { sueno: 24, trabajo: 0, trafico: 0, celular: 0 },
    { sueno: 5.5, trabajo: 10.25, trafico: 1.75, celular: 6 },
    { sueno: 1, trabajo: 1, trafico: 1, celular: 1 },
  ]
  const hoy = mediodia(2026, 12, 3)
  for (const n of nacimientos) {
    for (const h of horarios) {
      it(`nacido ${n.mes}/${n.anio}, horas ${JSON.stringify(h)}`, () => {
        const vividas = motor.semanasVividas(n, hoy)
        const r = motor.repartir(TOTAL_SEMANAS - vividas, h)
        expect(vividas + sumaReparto(r)).toBe(TOTAL_SEMANAS)
        for (const a of [...ACTIVIDADES, 'libre'] as const) {
          expect(Number.isInteger(r[a])).toBe(true)
          expect(r[a]).toBeGreaterThanOrEqual(0)
        }
        const celdas = motor.construirCeldas(vividas, r)
        expect(celdas).toHaveLength(TOTAL_SEMANAS)
        const c = contar(celdas)
        expect(c.vivida ?? 0).toBe(vividas)
        for (const a of [...ACTIVIDADES, 'libre'] as const) expect(c[a] ?? 0).toBe(r[a])
        // Las vividas son las primeras semanas de la vida.
        expect(celdas.slice(0, vividas).every((x) => x === 'vivida')).toBe(true)
        expect(celdas.slice(vividas).includes('vivida')).toBe(false)
      })
    }
  }
})

describe('Regla 4: semanas de una actividad = parte entera de restantes × horas / 24; libres el resto', () => {
  it('restantes 1000 con 8/8/2/3 horas', () => {
    expect(motor.repartir(1000, { sueno: 8, trabajo: 8, trafico: 2, celular: 3 })).toEqual({
      sueno: 333,
      trabajo: 333,
      trafico: 83,
      celular: 125,
      libre: 126,
    })
  })
  it('restantes 4680 con 8/8/2/3 horas', () => {
    expect(motor.repartir(4680, { sueno: 8, trabajo: 8, trafico: 2, celular: 3 })).toEqual({
      sueno: 1560,
      trabajo: 1560,
      trafico: 390,
      celular: 585,
      libre: 585,
    })
  })
  it('restantes 7 con 1 hora en cada actividad: todo redondea a 0', () => {
    expect(motor.repartir(7, { sueno: 1, trabajo: 1, trafico: 1, celular: 1 })).toEqual({
      sueno: 0,
      trabajo: 0,
      trafico: 0,
      celular: 0,
      libre: 7,
    })
  })
})

describe('Criterio: "24 horas en una actividad dejan 0 libres; 0 horas en todo deja todo libre."', () => {
  for (const a of ACTIVIDADES) {
    it(`24 horas de ${a} dejan 0 libres`, () => {
      for (const restantes of [0, 1, 52, 2000, 4680]) {
        const r = motor.repartir(restantes, { ...CERO, [a]: 24 })
        expect(r.libre).toBe(0)
        expect(r[a]).toBe(restantes)
      }
    })
  }
  it('0 horas en todo deja todo libre', () => {
    for (const restantes of [0, 1, 52, 2000, 4680]) {
      expect(motor.repartir(restantes, CERO)).toEqual({
        sueno: 0,
        trabajo: 0,
        trafico: 0,
        celular: 0,
        libre: restantes,
      })
    }
  })
  it('0 horas en todo, nacido este mes: las 4.680 celdas son libres', () => {
    const vividas = motor.semanasVividas({ anio: 2026, mes: 12 }, mediodia(2026, 12, 3))
    const celdas = motor.construirCeldas(vividas, motor.repartir(TOTAL_SEMANAS - vividas, CERO))
    expect(celdas).toHaveLength(TOTAL_SEMANAS)
    expect(celdas.every((x) => x === 'libre')).toBe(true)
  })
})

describe('Criterio: "Una suma mayor a 24 horas se rechaza. Si la suma de horas supera 24, motor.repartir lanza RangeError."', () => {
  it('25 horas lanzan RangeError', () => {
    expect(() => motor.repartir(4680, { sueno: 10, trabajo: 10, trafico: 3, celular: 2 })).toThrow(RangeError)
  })
  it('24,25 horas lanzan RangeError', () => {
    expect(() => motor.repartir(4680, { sueno: 8, trabajo: 8, trafico: 4, celular: 4.25 })).toThrow(RangeError)
  })
  it('una sola actividad con 25 horas lanza RangeError', () => {
    expect(() => motor.repartir(100, { ...CERO, celular: 25 })).toThrow(RangeError)
  })
  it('exactamente 24 horas repartidas se aceptan', () => {
    expect(() => motor.repartir(4680, { sueno: 8, trabajo: 8, trafico: 4, celular: 4 })).not.toThrow()
  })
  it('también con 0 semanas restantes, más de 24 horas lanza RangeError', () => {
    expect(() => motor.repartir(0, { sueno: 12, trabajo: 12, trafico: 1, celular: 0 })).toThrow(RangeError)
  })
})

describe('Propiedad: la suma de horas nunca supera 24 (motor.repartir acepta ≤ 24 y rechaza > 24)', () => {
  it('todas las combinaciones de horas enteras de 0 a 25 en las cuatro actividades', () => {
    const malAceptadas: number[][] = []
    const malRechazadas: number[][] = []
    for (let s = 0; s <= 25; s++)
      for (let t = 0; t <= 25; t++)
        for (let tr = 0; tr <= 25; tr++)
          for (let c = 0; c <= 25; c++) {
            const suma = s + t + tr + c
            let lanzo: unknown = null
            try {
              motor.repartir(1000, { sueno: s, trabajo: t, trafico: tr, celular: c })
            } catch (e) {
              lanzo = e
            }
            if (suma <= 24 && lanzo !== null) malRechazadas.push([s, t, tr, c])
            if (suma > 24 && !(lanzo instanceof RangeError)) malAceptadas.push([s, t, tr, c])
          }
    expect(malRechazadas.slice(0, 5), `${malRechazadas.length} combinaciones ≤ 24 rechazadas`).toEqual([])
    expect(malAceptadas.slice(0, 5), `${malAceptadas.length} combinaciones > 24 aceptadas`).toEqual([])
  })

  it('20.000 combinaciones al azar en cuartos de hora (semilla fija)', () => {
    let semilla = 4680
    const azar = () => {
      semilla = (semilla * 1103515245 + 12345) % 2147483648
      return semilla / 2147483648
    }
    const cuarto = (max: number) => Math.floor(azar() * (max * 4 + 1)) / 4
    const fallos: string[] = []
    for (let k = 0; k < 20000; k++) {
      const h: Horas = { sueno: cuarto(14), trabajo: cuarto(14), trafico: cuarto(6), celular: cuarto(10) }
      const suma = h.sueno + h.trabajo + h.trafico + h.celular
      let lanzo: unknown = null
      let r: Reparto | null = null
      try {
        r = motor.repartir(4680, h)
      } catch (e) {
        lanzo = e
      }
      if (suma <= 24) {
        if (lanzo !== null) fallos.push(`rechazó ${JSON.stringify(h)} (suma ${suma})`)
        else if (r && sumaReparto(r) !== 4680) fallos.push(`reparto no suma 4680 con ${JSON.stringify(h)}`)
      } else if (!(lanzo instanceof RangeError)) {
        fallos.push(`aceptó ${JSON.stringify(h)} (suma ${suma})`)
      }
    }
    expect(fallos.slice(0, 5), `${fallos.length} fallos`).toEqual([])
  })
})

describe('Criterio: "La cuadrícula se ve completa, sin desplazamiento horizontal, a 360 px."', () => {
  it.todo('verificación manual: a 360 px de ancho la cuadrícula se ve completa y sin desplazamiento horizontal (jsdom no mide el diseño)')
})
