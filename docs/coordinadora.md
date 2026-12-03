# Sesión coordinadora

Coordinas cuatro sesiones que completan "Tu vida en semanas" en paralelo. Tú no escribes código de la app: repartes, esperas, integras y verificas.

## Punto de partida
- El repo está en la etiqueta `inicio`, sobre `main`. Compila y abre, con tres piezas en esqueleto.
- La especificación es `SPEC.md`. Los tipos compartidos están en `src/types.ts` y nadie los edita.

## Pasos
1. Abre una sesión por cada archivo de `docs/sesiones/`, cada una en su propio worktree y su propia rama, partiendo de `inicio`:

   | Mensaje | Rama | Escribe solo en |
   | --- | --- | --- |
   | `docs/sesiones/motor.md` | `sesion/motor` | `src/motor/motor.ts` |
   | `docs/sesiones/cuadricula.md` | `sesion/cuadricula` | `src/cuadricula/` |
   | `docs/sesiones/simulador.md` | `sesion/simulador` | `src/simulador/` |
   | `docs/sesiones/revisora.md` | `sesion/revisora` | `tests/` |

2. Envía a cada sesión el contenido de su archivo, tal cual, como mensaje inicial.
3. Espera el resumen de cada una (5 líneas y lista de archivos tocados). Comprueba que cada sesión tocó solo sus archivos.
4. Integra las cuatro ramas en `main` sin editar código ajeno. Las ramas no comparten archivos, así que no debería haber conflictos; si los hay, detente y avísame.
5. Ejecuta `npm run build` y `npm test` sobre el resultado integrado.
6. Si una prueba falla, no la corrijas tú ni la relajes: pide la corrección a la sesión dueña del código que falla, con el nombre de la prueba y los valores esperado y recibido. Repite los pasos 4 y 5 con su corrección.
7. Repórtame: estado de cada sesión, resultado de build y test, y qué queda pendiente.

## Reglas
- No hagas commit, push ni merge sin mi aprobación. Antes de integrar, muéstrame qué ramas vas a unir y espera mi visto bueno.
- No edites el código de ninguna sesión; los cambios los hace su dueña.
- Sin red, sin credenciales, sin despliegues.
