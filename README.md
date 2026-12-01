# Guía de conciertos punk 2027

Web publicada: https://guia-punk-2027.pages.dev (Cloudflare Pages; también sigue activa la copia en https://guia-punk-2027.xs4com.workers.dev). Se despliega en cada push a main.

Web estática (una sola página) con el calendario 2027 de conciertos y festivales de los grupos seguidos.

- `data.json`: los datos (grupos, conciertos, festivales). **Es lo único que hay que editar.**
- `template.html`: diseño y lógica de la página.
- `build.py`: genera `index.html` a partir de `template.html` + `data.json` (`python3 build.py`).
- `index.html`: la página publicada (generada, no editar a mano).

Edición: pestaña «✏️ Editar» de la propia web (guarda en este repo vía API de GitHub con un token fine-grained con permiso Contents: Read and write). Permite añadir/editar grupos, subir fotos (carpeta `img/`) y añadir conciertos o festivales. Lo añadido a mano lleva `"manual": true`.

Publicación: Cloudflare Pages conectado a este repositorio xs4com-MMDX/-guia-punk-2027 (rama `main`, sin comando de build, directorio de salida `/`). Cada push a `main` se publica solo.

## Actualización cada 2 días

1. Buscar fechas nuevas de 2027 para cada grupo de `data.json` y para los festivales: primero en las webs oficiales de los grupos (campo `web`) y de los festivales, después en La Ganzúa, conciertos.club y prensa musical.
   Cada concierto/festival lleva `tickets` (enlace de compra, el más directo posible) + `tickets_label` (vendedor) y `source` (página de información).
2. Añadir solo fechas con fuente enlazable; no inventar ni estimar. Quitar fechas canceladas.
3. Actualizar `updated` con la fecha del día, ejecutar `python3 build.py` y hacer commit + push a `main`.

4. Nunca borrar ni sobrescribir elementos con `"manual": true` ni el campo `photo` de los grupos; sí se pueden completar campos vacíos (entradas, precio, info). Los grupos añadidos a mano se buscan igual que el resto.
