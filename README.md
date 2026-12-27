# Catálogo K-pop

**[Ver la muestra en vivo →](https://nobody2077.github.io/catalogo-kpop/)**

Muestra de un catálogo web para una tienda de productos de K-pop, BL y danmei. Se busca por grupo o por tipo de producto y se pregunta por WhatsApp con el mensaje ya escrito. No tiene precios ni carrito.

![Recorrido por el catálogo en celular, tableta y computadora](media/demo.gif)

[Ver el video completo, con sonido](media/demo.mp4)

## Qué hace
- **Portada** con carrusel de grupos y videos en bucle.
- **Buscador** por grupo, integrante o producto (prueba «felix»).
- **Filtros** por categoría dentro de cada grupo.
- **Segunda foto** al pasar el mouse; en el celular, deslizando.
- **Botón de WhatsApp** con el producto, el grupo y el enlace en el mensaje.
- **Adaptable** a celular, tableta y computadora. Respeta la opción de reducir movimiento.

| Computadora | Celular |
|---|---|
| ![Seis partes de la página en computadora](media/pc.jpg) | ![Ocho pantallas en celular](media/celular.jpg) |

## Cómo verlo
Descarga el repositorio y abre `index.html`. No hay que instalar nada.

## Cómo está hecho
HTML, CSS y JavaScript, sin frameworks.

| Archivo | Para qué |
|---|---|
| `js/datos.js` | Tienda, grupos, categorías y productos. Agregar un producto es agregar una línea |
| `js/main.js` | Rutas, pantallas, carruseles, buscador y filtros |
| `js/dibujos.js` | Dibujo de reemplazo para lo que aún no tiene foto |
| `css/estilo.css` | Diseño, primero para celular |
| `herramientas/` | Pruebas con Playwright y el video, hecho con Blender y ffmpeg |

Para el video, `v2_grabar.js` graba la página real cuadro por cuadro, `v2_blender.py` la pone en las pantallas 3D y `v2_montar.js` crea el sonido y une todo. Los scripts usan las variables `PLAYWRIGHT` y `BLENDER` si esos programas no están en la ruta del sistema.

## Avisos
- Es una **muestra**: el nombre, los productos y la lista de grupos son provisionales.
- Las imágenes de productos son **de ejemplo, generadas con IA** (Gemini). No representan productos oficiales.
- Los nombres de grupos y obras pertenecen a sus dueños. Este proyecto no está afiliado a ellos.
- Letra: [Bricolage Grotesque](css/fuentes/LICENCIA-bricolage.txt), licencia OFL.
