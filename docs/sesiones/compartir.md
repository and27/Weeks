# Sesión: compartir

## Contexto
Estamos completando "4.680 semanas", una app Vite + React + TypeScript que muestra una vida de 90 años como 4.680 semanas.
Tú haces la imagen para compartir; otras cinco sesiones hacen el cálculo, la cuadrícula, el simulador, las tarjetas y las pruebas en paralelo.

## Antes de empezar
Lee `SPEC.md` y `src/types.ts`. No uses red ni credenciales. No agregues dependencias.

## Archivos que puedes escribir
- Solo dentro de `src/compartir/` (puedes agregar archivos ahí, por ejemplo un CSS).

No edites ningún otro archivo.

## Qué recibes
- Un esqueleto en `src/compartir/Compartir.tsx` con la firma `Compartir({ celdas, vividas, libres }: PropsCompartir)`.
- Las props están definidas en `src/App.tsx` y son estas, sin cambios ni agregados:

  ```ts
  export type PropsCompartir = {
    /** Las 4.680 celdas, en el mismo orden que la cuadrícula. */
    celdas: Celda[];
    /** Semanas vividas. */
    vividas: number;
    /** Semanas libres que quedan: `reparto.libre`. */
    libres: Reparto['libre'];
  };
  ```

- `src/App.tsx` ya te llama así: `<Compartir celdas={celdas} vividas={vividas} libres={reparto.libre} />`. Mientras el motor no exista llegan un arreglo vacío y ceros, así que prueba con datos simulados.
- Los colores y etiquetas por tipo de celda en `src/colores.ts` (solo lectura: impórtalos, no los copies).

## Qué entregas
El componente `Compartir` terminado, con la misma firma y exportación:
- Genera una imagen tipo póster de 1080 × 1350 px, dibujada en un `<canvas>`.
- El póster lleva: el nombre "4.680 semanas", la cuadrícula (4.680 celdas, 52 por fila, un color por tipo), las semanas vividas y las semanas libres.
- Un botón que descarga el póster como PNG.
- Nunca incluye la fecha de nacimiento: el componente no la recibe y no debe pedirla ni leerla de ningún lado.
- Todo ocurre en el navegador: sin red, sin subir la imagen a ningún lado.
- Si `celdas` llega vacío, no se rompe.

Verifica con `npm run build` y pruébalo con `npm run dev`.

## Al terminar
Al terminar, haz commit en tu rama con solo tus archivos. No hagas push. Reporta: resumen de 5 líneas, archivos tocados y la hora en que terminaste.
