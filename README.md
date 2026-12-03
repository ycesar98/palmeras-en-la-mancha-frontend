# Palmeras en la Mancha Records

Cliente web del catálogo de discos. Utiliza HTML, CSS y JavaScript con módulos nativos. La demo arranca con 20 álbumes. Los cambios y el carrito se guardan en el almacenamiento local del navegador para la dirección y el puerto utilizados.

## Arranque local

Desde la raíz del repositorio, con Python 3 instalado:

```sh
python3 -m http.server 5501 --bind 127.0.0.1
```

Abre [la portada](http://127.0.0.1:5501/index.html). Para detener el servidor, pulsa Ctrl+C en esa terminal. La demo funciona sin variables de entorno ni instalación de paquetes. Las imágenes externas requieren acceso a internet.

## Catálogo conectado

Con FastAPI en marcha en el puerto 8000, abre el catálogo y pulsa **Ver catálogo de la API**. Esta vista consulta `GET /albums` con Axios y usa `skip`, `limit` y `q` para la paginación y la búsqueda. La dirección del servidor se configura en la etiqueta `api-base-url` de `pages/albums.html`. La vista conectada requiere internet para cargar Axios desde jsDelivr. **Volver a la demo local** abre el catálogo de 20 álbumes de este navegador.

## Recorrido de la demo local

- Busca por título, artista o formato desde la cabecera. En el catálogo puedes combinar la búsqueda con los filtros de artista, género y formato. Cada página muestra hasta 16 resultados.
- En **Nuevo álbum**, indica título, artista, género, año y al menos un precio. La portada y las canciones son opcionales. Un precio vacío indica que ese formato no está disponible. Cero indica que es gratuito.
- Desde la ficha puedes elegir una edición y añadirla al carrito. Añadir la misma edición incrementa su cantidad. El carrito muestra las líneas por formato, el total y la acción de quitar cada línea.
- La edición usa el mismo formulario y conserva los precios existentes. Eliminar un álbum requiere confirmación y también elimina sus líneas del carrito.

## Organización

| Ubicación | Responsabilidad |
| --- | --- |
| `index.html`, `js/home.js` | Portada y álbumes destacados. |
| `pages/albums.html`, `js/catalog.js`, `js/albums.js` | Lectura del catálogo de la API y gestión del catálogo local. |
| `pages/album-detail.html`, `js/album-detail.js` | Ficha, canciones y selección de edición. |
| `pages/album-edit.html`, `js/album-edit.js`, `js/album-form.js` | Alta, edición y validación de formularios. |
| `js/api.js`, `js/demo-storage.js`, `js/album-data.js` | Datos de muestra, precios en céntimos y guardado local en IndexedDB. |
| `js/header.js`, `js/ui.js`, `css/styles.css` | Cabecera, footer, carrito, utilidades de interfaz y estilos compartidos. |

## Contrato del servidor

El [portal de documentación](pages/api-docs.html), enlazado desde la portada, resume el modelo, rutas, parámetros y ejemplos de entrada y salida del [backend](https://github.com/JackCoi99/Palmeras-en-la-mancha-backend/tree/6e6a5f8). Para consultar Swagger, arranca ese servidor por separado y abre su ruta `/docs`. La lectura y búsqueda del catálogo ya están conectadas mediante Axios. La ficha y las operaciones de escritura siguen pendientes de integración. En la demo, los filtros de artista y género usan nombres locales. En la API se envían identificadores.
