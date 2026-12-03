import type { Nacimiento } from '../types';

export function parseNacimiento(n: Nacimiento): Date {
  const mes = String(n.mes).padStart(2, '0');
  return new Date(`${n.anio}-${mes}`);
}
