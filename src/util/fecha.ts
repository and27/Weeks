import type { Nacimiento } from '../types';

export function parseNacimiento(n: Nacimiento): Date {
  return new Date(n.anio, n.mes - 1, 1);
}
