# Palmeras en la Mancha Records

Cliente web del catálogo de discos. Utiliza HTML, CSS y JavaScript con módulos nativos. El catálogo conectado es la vista inicial. FastAPI conserva los álbumes y el navegador guarda el carrito de cada visitante.

## Arranque local

Desde la raíz del repositorio, con Python 3 instalado:

```sh
python3 -m http.server 5501 --bind 127.0.0.1
```

Abre [la portada](http://127.0.0.1:5501/index.html). Para detener el servidor, pulsa Ctrl+C en esa terminal. Arranca también el backend con la guía de su repositorio. Para este puerto, incluye `http://127.0.0.1:5501` en `CORS_ORIGINS` del backend. Axios y las portadas externas requieren acceso a internet.

## Catálogo conectado

La portada, el catálogo, los filtros combinados, la ficha y las recomendaciones consultan FastAPI con Axios. El formulario crea álbumes con POST y guarda los campos modificados con PATCH. El borrado requiere confirmación. El carrito conserva identificadores, formatos y cantidades en el navegador y consulta los precios actuales en la API al abrirse.

La API local se encuentra en `http://127.0.0.1:8000`. En un despliegue que sirva ambos componentes bajo el mismo dominio, enruta `/api` hacia FastAPI retirando ese prefijo, o configura la URL HTTPS del servidor en `js/backend-api.js` y permite el origen del frontend en el backend. **Ver demo local** abre una copia independiente en este navegador.


## Cargar el catálogo de la exposición

Arranca FastAPI con la base SQLite elegida. Desde la raíz del frontend, ejecuta `node scripts/import-albums.mjs`. El script lee los 20 álbumes de `js/album-data.js` y los carga mediante la API. Reutiliza artistas, géneros y formatos por nombre y omite los álbumes que ya existen con el mismo título y artista. Para elegir otro puerto local, pasa la dirección completa como argumento, por ejemplo `node scripts/import-albums.mjs http://127.0.0.1:8001`.

## Recorrido de la demo local

- Busca por título, artista o formato desde la cabecera. En el catálogo puedes combinar la búsqueda con los filtros de artista, género y formato. Cada página muestra hasta 16 resultados.
- En **Nuevo álbum**, indica título, artista, género y año. La portada, las canciones y los formatos son opcionales. Escribe el precio de cada formato disponible. Un campo vacío omite ese formato y un precio de cero indica que es gratuito.
- Desde la ficha puedes elegir una edición y añadirla al carrito. Añadir la misma edición incrementa su cantidad. El carrito muestra las líneas por formato, el total y la acción de quitar cada línea.
- La edición usa el mismo formulario y conserva los precios existentes. Eliminar un álbum requiere confirmación y también elimina sus líneas del carrito.

## Organización

| Ubicación | Responsabilidad |
| --- | --- |
| `index.html`, `js/home.js` | Portada y álbumes destacados. |
| `pages/albums.html`, `js/catalog.js`, `js/albums.js` | Catálogo de la API y alternativa de demostración local. |
| `pages/album-detail.html`, `js/album-detail.js` | Ficha, canciones y selección de edición. |
| `pages/album-edit.html`, `js/album-edit.js`, `js/album-form.js` | Alta, edición y validación de formularios. |
| `js/api.js`, `js/demo-storage.js`, `js/album-data.js` | Datos de muestra, precios en céntimos y guardado local en IndexedDB. |
| `js/backend-api.js`, `js/album-source.js`, `js/cart.js` | Peticiones a FastAPI, selección del origen y carrito por navegador. |
| `js/header.js`, `js/ui.js`, `css/styles.css` | Cabecera, footer, carrito, utilidades de interfaz y estilos compartidos. |

## Contrato del servidor

El [portal de documentación](pages/api-docs.html), enlazado desde la portada, resume el modelo, rutas, parámetros y ejemplos de entrada y salida del [backend](https://github.com/JackCoi99/Palmeras-en-la-mancha-backend/tree/6e6a5f8). Para consultar Swagger, arranca ese servidor por separado y abre su ruta `/docs`. El catálogo conectado envía las lecturas y escrituras mediante Axios. En la demo, los filtros de artista y género usan nombres locales. En la API se envían identificadores.
