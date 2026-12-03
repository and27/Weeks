// Casos límite de fechas: bisiestos, cambio de año y vidas de 90 años o más.
// Zona horaria America/Lima. Solo interfaz pública `Motor`.
import { describe, expect, it } from 'vitest'
import { motor } from '../src/motor/motor'
import { TOTAL_SEMANAS } from '../src/types'
import type { Horas } from '../src/types'

const mediodia = (anio: number, mes: number, dia: number) =>
  new Date(anio, mes - 1, dia, 12, 0, 0)
const dia = (f: Date) => [f.getFullYear(), f.getMonth() + 1, f.getDate()]

describe('Años bisiestos', () => {
  it('nacido en febrero de 2024, hoy 29/2/2024: 28 días = 4 semanas', () => {
    expect(motor.semanasVividas({ anio: 2024, mes: 2 }, mediodia(2024, 2, 29))).toBe(4)
  })
  it('nacido en febrero de 2024: la semana 4 empieza el 29/2/2024 y la 5 el 7/3/2024', () => {
    expect(dia(motor.fechaDeSemana({ anio: 2024, mes: 2 }, 4))).toEqual([2024, 2, 29])
    expect(dia(motor.fechaDeSemana({ anio: 2024, mes: 2 }, 5))).toEqual([2024, 3, 7])
  })
  it('nacido en febrero de 2024: la semana 52 empieza el 1/2/2025', () => {
    expect(dia(motor.fechaDeSemana({ anio: 2024, mes: 2 }, 52))).toEqual([2025, 2, 1])
  })
  it('nacido en febrero de 2024, hoy 28/2/2025: 1 año y 3 semanas = 55', () => {
    expect(motor.semanasVividas({ anio: 2024, mes: 2 }, mediodia(2025, 2, 28))).toBe(55)
  })
  it('nacido en febrero de 2020, hoy 29/2/2024: 4 años y 4 semanas = 212', () => {
    expect(motor.semanasVividas({ anio: 2020, mes: 2 }, mediodia(2024, 2, 29))).toBe(212)
  })
  it('nacido en marzo de 2024, hoy 29/2/2024: aún no nace, 0', () => {
    expect(motor.semanasVividas({ anio: 2024, mes: 3 }, mediodia(2024, 2, 29))).toBe(0)
  })
  it('nacido en marzo de 2020, hoy 29/2/2024: 365 días desde el aniversario se recortan a 51 → 3 × 52 + 51 = 207', () => {
    expect(motor.semanasVividas({ anio: 2020, mes: 3 }, mediodia(2024, 2, 29))).toBe(207)
  })
  it('nacido en marzo de 2020, hoy 1/3/2024: aniversario, 4 × 52 = 208', () => {
    expect(motor.semanasVividas({ anio: 2020, mes: 3 }, mediodia(2024, 3, 1))).toBe(208)
  })
  it('nacido en marzo de 2023: la semana 52 es el 1/3/2024 aunque el año tenga 29 de febrero', () => {
    expect(dia(motor.fechaDeSemana({ anio: 2023, mes: 3 }, 52))).toEqual([2024, 3, 1])
    expect(dia(motor.fechaDeSemana({ anio: 2023, mes: 3 }, 51))).toEqual([2024, 2, 21])
  })
})

describe('Cambio de año', () => {
  it('nacido en diciembre de 2025, hoy 31/12/2025: 4 semanas', () => {
    expect(motor.semanasVividas({ anio: 2025, mes: 12 }, mediodia(2025, 12, 31))).toBe(4)
  })
  it('nacido en diciembre de 2025, hoy 1/1/2026: 4 semanas', () => {
    expect(motor.semanasVividas({ anio: 2025, mes: 12 }, mediodia(2026, 1, 1))).toBe(4)
  })
  it('nacido en diciembre de 2025, hoy 5/1/2026: 5 semanas', () => {
    expect(motor.semanasVividas({ anio: 2025, mes: 12 }, mediodia(2026, 1, 5))).toBe(5)
  })
  it('nacido en diciembre de 2025: la semana 4 es el 29/12/2025 y la 5 el 5/1/2026', () => {
    expect(dia(motor.fechaDeSemana({ anio: 2025, mes: 12 }, 4))).toEqual([2025, 12, 29])
    expect(dia(motor.fechaDeSemana({ anio: 2025, mes: 12 }, 5))).toEqual([2026, 1, 5])
  })
  it('nacido en diciembre de 2024, hoy 31/12/2025 y 1/1/2026: 52 + 4 = 56', () => {
    expect(motor.semanasVividas({ anio: 2024, mes: 12 }, mediodia(2025, 12, 31))).toBe(56)
    expect(motor.semanasVividas({ anio: 2024, mes: 12 }, mediodia(2026, 1, 1))).toBe(56)
  })
  it('nacido en enero de 2025, hoy 31/12/2025: 364 días se recortan a 51', () => {
    expect(motor.semanasVividas({ anio: 2025, mes: 1 }, mediodia(2025, 12, 31))).toBe(51)
  })
  it('nacido en enero de 2025, hoy 1/1/2026: un año exacto, 52', () => {
    expect(motor.semanasVividas({ anio: 2025, mes: 1 }, mediodia(2026, 1, 1))).toBe(52)
  })
  it('nacido en enero de 2026, hoy 31/12/2025: aún no nace, 0', () => {
    expect(motor.semanasVividas({ anio: 2026, mes: 1 }, mediodia(2025, 12, 31))).toBe(0)
  })
  it('nacido en enero de 2026, hoy 1/1/2026 a las 00:00: 0', () => {
    expect(motor.semanasVividas({ anio: 2026, mes: 1 }, new Date(2026, 0, 1))).toBe(0)
  })
  it('nacido en enero de 2025: la semana 52 empieza el 1/1/2026', () => {
    expect(dia(motor.fechaDeSemana({ anio: 2025, mes: 1 }, 52))).toEqual([2026, 1, 1])
  })
})

describe('Nacidos hace 90 años o más', () => {
  const horas: Horas = { sueno: 8, trabajo: 8, trafico: 2, celular: 3 }
  const casos: Array<[string, number, number, Date]> = [
    ['hace 90 años exactos (12/1936, hoy 1/12/2026)', 1936, 12, mediodia(2026, 12, 1)],
    ['hace 90 años y algo (1/1936, hoy 3/12/2026)', 1936, 1, mediodia(2026, 12, 3)],
    ['hace 100 años (12/1926, hoy 3/12/2026)', 1926, 12, mediodia(2026, 12, 3)],
    ['hace 126 años (1/1900, hoy 3/12/2026)', 1900, 1, mediodia(2026, 12, 3)],
  ]
  for (const [nombre, anio, mes, hoy] of casos) {
    it(`${nombre}: 4.680 vividas, sin celdas libres ni de actividades`, () => {
      const vividas = motor.semanasVividas({ anio, mes }, hoy)
      expect(vividas).toBe(TOTAL_SEMANAS)
      const r = motor.repartir(TOTAL_SEMANAS - vividas, horas)
      expect(r).toEqual({ sueno: 0, trabajo: 0, trafico: 0, celular: 0, libre: 0 })
      const celdas = motor.construirCeldas(vividas, r)
      expect(celdas).toHaveLength(TOTAL_SEMANAS)
      expect(celdas.every((x) => x === 'vivida')).toBe(true)
    })
  }
  it('un día antes de los 90 (1/1937, hoy 31/12/2026): 89 × 52 + 51 = 4.679', () => {
    expect(motor.semanasVividas({ anio: 1937, mes: 1 }, mediodia(2026, 12, 31))).toBe(4679)
  })
  it('las semanas vividas nunca pasan de 4.680 para ningún mes desde 1850', () => {
    const hoy = mediodia(2026, 12, 3)
    for (let anio = 1850; anio <= 1937; anio++)
      for (let mes = 1; mes <= 12; mes++) {
        const v = motor.semanasVividas({ anio, mes }, hoy)
        expect(v).toBeLessThanOrEqual(TOTAL_SEMANAS)
        expect(v).toBeGreaterThanOrEqual(0)
      }
  })
})
