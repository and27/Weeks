# Sesión: tarjetas

## Contexto
Estamos completando "4.680 semanas", una app Vite + React + TypeScript que muestra una vida de 90 años como 4.680 semanas.
Tú haces las tarjetas de tiempo libre; otras cinco sesiones hacen el cálculo, la cuadrícula, el simulador, la imagen para compartir y las pruebas en paralelo.

## Antes de empezar
Lee `SPEC.md` y `src/types.ts`. No uses red ni credenciales. No agregues dependencias.

## Archivos que puedes escribir
- Solo dentro de `src/tarjetas/` (puedes agregar archivos ahí, por ejemplo un CSS).

No edites ningún otro archivo.

## Qué recibes
- Un esqueleto en `src/tarjetas/Tarjetas.tsx` con la firma `Tarjetas({ libres }: PropsTarjetas)`.
- Las props están definidas en `src/App.tsx` y son estas, sin cambios ni agregados:

  ```ts
  export type PropsTarjetas = {
    /** Semanas libres que quedan: `reparto.libre`. */
    libres: Reparto['libre'];
  };
  ```

- `src/App.tsx` ya te llama así: `<Tarjetas libres={reparto.libre} />`. Mientras el motor no exista llega 0, así que prueba con valores simulados.
- Los colores en `src/colores.ts` (solo lectura).

## Qué entregas
El componente `Tarjetas` terminado, con la misma firma y exportación. Muestra exactamente tres tarjetas, calculadas con el tiempo libre:
- Libros que podrías leer: horas libres ÷ 6.
- Películas que podrías ver: horas libres ÷ 2.
- Viajes de una semana que podrías hacer: uno por semana libre.

Horas libres = semanas libres × 168. No agregues ninguna otra tarjeta.

Además:
- Se actualizan en vivo cuando cambian los deslizadores: `libres` llega nuevo en cada movimiento, así que no guardes copias en estado propio.
- Números enteros, redondeados hacia abajo, con separador de miles.
- Con 0 semanas libres no se rompe ni muestra números negativos.
- Una columna a 360 px de ancho y tres columnas en laptop.

Verifica con `npm run build` y míralo con `npm run dev`.

## Al terminar
Al terminar, haz commit en tu rama con solo tus archivos. No hagas push. Reporta: resumen de 5 líneas, archivos tocados y la hora en que terminaste.
