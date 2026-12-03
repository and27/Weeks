export type Nacimiento = { anio: number; mes: number }; // mes 1 a 12
export type Actividad = 'sueno' | 'trabajo' | 'trafico' | 'celular';
export type Horas = Record<Actividad, number>;
export type Celda = 'vivida' | Actividad | 'libre';
export type Reparto = Record<Actividad | 'libre', number>;

export const TOTAL_SEMANAS = 4680;

export interface Motor {
  semanasVividas(n: Nacimiento, hoy: Date): number;
  fechaDeSemana(n: Nacimiento, indice: number): Date;
  repartir(restantes: number, horas: Horas): Reparto;
  construirCeldas(vividas: number, r: Reparto): Celda[];
}
