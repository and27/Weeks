# Sesión: revisora

## Contexto
Estamos completando "4.680 semanas", una app Vite + React + TypeScript que muestra una vida de 90 años como 4.680 semanas.
Tú escribes las pruebas de aceptación; otras cinco sesiones hacen el cálculo, la cuadrícula, el simulador, las tarjetas y el botón de compartir en paralelo.

## Antes de empezar
Lee `SPEC.md` y `src/types.ts`. No uses red ni credenciales. No agregues dependencias.

## Archivos que puedes escribir
- Solo dentro de `tests/` (archivos `*.test.ts` o `*.test.tsx`).

No edites ningún otro archivo. No leas `src/motor/` ni `src/util/`: las pruebas salen de la especificación, no de la implementación.

## Qué recibes
- Los criterios de aceptación de `SPEC.md`.
- La interfaz `Motor` de `src/types.ts`. El código bajo prueba se importa así: `import { motor } from '../src/motor/motor'`.
- Vitest ya configurado con jsdom y con la zona horaria America/Lima. `npm test` ejecuta todo lo que haya en `tests/`.

## Qué entregas
Pruebas con Vitest que cubran cada criterio de aceptación de `SPEC.md`, una por criterio como mínimo, con nombres que citen el criterio:
- Usa solo la interfaz pública `Motor`.
- "Una suma mayor a 24 horas se rechaza" significa que `motor.repartir` lanza `RangeError`.
- El criterio de los 360 px no se puede medir en jsdom: déjalo como `it.todo` de verificación manual.
- No ajustes una prueba para que pase: si falla, se reporta.

Además de los criterios, cubre casos límite de fechas:
- Años bisiestos: nacidos en febrero y marzo de un año bisiesto, y "hoy" el 29 de febrero.
- Cambio de año: nacidos en diciembre y en enero, con "hoy" a cada lado del 31 de diciembre.
- Nacidos hace 90 años o más: las semanas vividas nunca pasan de 4.680 y no quedan celdas libres ni de actividades.

Y una prueba de que la suma de horas nunca supera 24: recorre muchas combinaciones de horas y comprueba que `motor.repartir` acepta todas las que suman 24 o menos y rechaza todas las que suman más.

Solo con Vitest: no agregues Testing Library ni ninguna otra dependencia.

Ejecuta `npm test`. Si el motor aún no está implementado en tu rama, las pruebas fallarán; es lo esperado. En tu reporte indica cuáles fallan y con qué valores (esperado y recibido).

## Al terminar
Al terminar, haz commit en tu rama con solo tus archivos. No hagas push. Reporta: resumen de 5 líneas, archivos tocados y la hora en que terminaste.
