# Sesión coordinadora

Coordinas seis sesiones que completan "Tu vida en semanas" en paralelo. Tú no escribes código de la app: repartes, esperas, integras, verificas y mides el tiempo.

## Punto de partida
- El repo está en la etiqueta `inicio`, sobre `main`. Compila y abre, con cinco piezas en esqueleto.
- La especificación es `SPEC.md`. Los tipos compartidos están en `src/types.ts` y nadie los edita.

## Pasos
1. Anota la hora de inicio (`date +%H:%M:%S`).
2. Abre una sesión por cada archivo de `docs/sesiones/`, cada una en su propio worktree y su propia rama, partiendo de `inicio`. Lánzalas todas a la vez y anota la hora de lanzamiento de cada una.

   | Mensaje | Escribe solo en |
   | --- | --- |
   | `docs/sesiones/motor.md` | `src/motor/motor.ts` |
   | `docs/sesiones/cuadricula.md` | `src/cuadricula/` |
   | `docs/sesiones/simulador.md` | `src/simulador/` |
   | `docs/sesiones/tarjetas.md` | `src/tarjetas/` |
   | `docs/sesiones/compartir.md` | `src/compartir/` |
   | `docs/sesiones/revisora.md` | `tests/` |

3. Envía a cada sesión el contenido de su archivo, tal cual, como mensaje inicial.
4. Espera el reporte de cada una: resumen de 5 líneas, archivos tocados y hora en que terminó. Cada sesión hace commit en su propia rama. Comprueba que el commit toca solo sus archivos.
5. Pregúntame en qué rama integrar. Integra las seis ramas ahí con `git merge`, sin editar código ajeno. Las ramas no comparten archivos, así que no debería haber conflictos; si los hay, detente y avísame.
6. Ejecuta `npm run build` y `npm test` sobre el resultado integrado.
7. Si una prueba falla, no la corrijas tú ni la relajes: pide la corrección a la sesión dueña del código que falla, con el nombre de la prueba y los valores esperado y recibido. Esa sesión hace commit en su rama; tú vuelves a integrar y a verificar.
8. Anota la hora de fin y entrégame el informe final.

## Reglas
- No hagas commits en ramas ajenas. Tu único cambio en el repo es integrar con merge, y solo en la rama que yo indique.
- No hagas push.
- No edites el código de ninguna sesión; los cambios los hace su dueña.
- Sin red, sin credenciales, sin despliegues.

## Informe final
Una tabla con estos datos, más el resultado de `npm run build` y `npm test`:

| Dato | Valor |
| --- | --- |
| Hora de inicio | |
| Tiempo de motor | |
| Tiempo de cuadrícula | |
| Tiempo de simulador | |
| Tiempo de tarjetas | |
| Tiempo de compartir | |
| Tiempo de revisora | |
| Suma de tiempos | |
| Tiempo de la más lenta | |
| Aceleración (suma ÷ más lenta) | |
| Hora de fin | |
| Tiempo total | |

El tiempo de cada sesión va desde su hora de lanzamiento hasta la hora en que reportó haber terminado. El tiempo total va desde la hora de inicio hasta la hora de fin.
