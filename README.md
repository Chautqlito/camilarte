# Camilarte

Sitio web estático de Camilarte, una cocina artesanal de Berón de Astrada,
Corrientes. El catálogo permite seleccionar productos y enviar el pedido por
WhatsApp.

## Vista local

No hay dependencias ni pasos de compilación. Desde la raíz del repositorio,
podés levantar el sitio con cualquier servidor HTTP estático:

```sh
python3 -m http.server 4173
```

Luego abrí `http://localhost:4173`.

## Archivos principales

- `index.html`: estructura, metadatos SEO y contenido del sitio.
- `styles.css`: estilos y adaptación responsive.
- `app.js`: carrito local, animaciones y mensaje de pedido por WhatsApp.
- `_headers`: cabeceras de seguridad y caché para un hosting compatible.
- `404.html`, `robots.txt` y `sitemap.xml`: páginas y metadatos de publicación.
- `img/`: imágenes y iconos utilizados por el sitio.
- `manifest.webmanifest`: metadatos PWA.

## Publicación

Este repositorio no incluye scripts de construcción ni genera archivos de salida:
la raíz del proyecto es el sitio publicado.

Para Cloudflare Pages, configurá:

- Directorio raíz: `/`
- Comando de compilación: vacío
- Directorio de salida: `/`

El dominio y las URL canónicas configuradas actualmente son
`https://camilarte.pages.dev/`. Al usar otro dominio, reemplazá esa URL en:

- `index.html`
- `robots.txt`
- `sitemap.xml`
- las referencias públicas a `OG` y `Twitter Card` dentro de `index.html`

## Configuración

El número de WhatsApp y teléfono está centralizado en `PHONE` dentro de
`app.js`, como `5493781403104`. También aparece en enlaces `tel:` y `wa.me`
de `index.html`; si cambia el contacto, actualizá todos esos valores.

Los precios visibles están en `index.html` y su disponibilidad se confirma por
WhatsApp. `app.js` construye el texto del pedido, pero no fija ni cobra precios.
