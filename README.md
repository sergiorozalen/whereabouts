# Whereabouts

Juego diario de geografía, en inglés (por defecto) y español: cinco preguntas mezcladas al día. Es de Iramala Games, hermano de [¿De qué libro es?](https://github.com/sergiorozalen/de-que-libro-es).

Web estática, sin compilación. El progreso y la racha se guardan en el navegador; la clasificación, en Supabase.

- **Probarlo en local:** abre `index.html`.
- **La ronda:** cada día hay un mapa, una lengua, una población, uno de tres (capital, falsa capital, vecinos) y otro de tres (río, monte, país misterioso). La función `ronda` está en `juego.js`. Es la misma para todos y en los dos idiomas.
- **Cambiar o añadir preguntas:** edita `fuente/datos.cjs` y ejecuta `fuente/genera.cjs`, que escribe `paises.js` y `preguntas.js`. Volver a generarlas cambia el orden de los días siguientes.
- **Mapas:** `mapa.js` sale de `fuente/geo.cjs`.
- **Clasificación:** `fuente/clasificacion.sql`, en el proyecto de Supabase FootballVerdict, esquema `whereabouts`. Guarda un código al azar, el apodo, el día y los puntos. Ni correo ni IP. Quitarla: `drop schema whereabouts cascade` y las tres funciones `public.wa_*`.
- **Borrar un apodo o un resultado:** en el editor SQL de Supabase, `delete from whereabouts.player where name = '...'`.
- **Aspecto:** `ink.css` e `ink.js`, los mismos en todos los juegos.

## Fuentes

- Fronteras y ríos: [Natural Earth](https://www.naturalearthdata.com) 1:50m, dominio público. Crimea, Somalilandia y el norte de Chipre van como en los mapas de la ONU.
- Población: Banco Mundial, SP.POP.TOTL, estimación de 2025 (CC BY 4.0), vía [datasets/population](https://github.com/datasets/population).
- Países, capitales y vecinos: [mledoze/countries](https://github.com/mledoze/countries) (ODbL).
- Lenguas: artículo 1 de la Declaración Universal de Derechos Humanos, vía el paquete [udhr](https://www.npmjs.com/package/udhr) (MIT).
- Montes: Wikipedia, lista de puntos extremos por país (consultada en diciembre de 2026).
- Los países misteriosos y la lista de ríos están escritos a mano.

- **Compartir en español:** `/es/` da la vista previa en español y abre el juego en español. Imágenes: `share.png` y `share-es.png`.
