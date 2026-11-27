# 24 días, 24 secretos, un único destino — Para Yaiza

Calendario de Adviento digital e interactivo (1 al 24 de diciembre de 2026, zona horaria `Europe/Madrid`), construido íntegramente con un **Motor Híbrido de Arte ASCII** sobre WebGL2 + Canvas 2D, React 19, TypeScript, Three.js y Vite.

- **Publicación exclusiva en GitHub Pages:** [`https://aaleexgh.github.io/CalendarioAdviento/`](https://aaleexgh.github.io/CalendarioAdviento/)
- **Repositorio de origen:** `https://github.com/aaleexGH/CalendarioAdviento.git`

## Arquitectura principal

- **Arte 100 % ASCII en tiempo real:** Las 24 escenas combinan fuentes 3D en Three.js, siluetas editoriales e ilustraciones de partida (`public/art/sources/*.jpg`) con un pipeline WebGL2 de dos pasadas (`src/ascii-engine/renderers/WebGL2AsciiPipeline.ts`) y respaldo 2D adaptado a escritorio y móvil.
- **Mosaico de 24 días (`src/calendar/`):** Disposición irregular con identidad editorial en paleta oscura/carmesí/oro champagne.
- **Progreso y criptografía (`src/puzzles/`, `src/hooks/useAdventProgress.ts`):** Cada día desbloquea una escena y un enigma ASCII que revela una letra hasta completar la carta final. El progreso local se conserva en `localStorage` (`yaiza_ascii_advent_2026_v2`) y puede exportarse/importarse en JSON desde el álbum.
- **Experiencia móvil y PWA (`public/manifest.webmanifest`, `public/sw.js`):** Configurada con alcance `/CalendarioAdviento/`, iconos PNG (`180x180`, `192x192`, `512x512`) y estrategia segura de actualización *Network-First* para HTML sin alterar el progreso almacenado en el navegador.

## Desarrollo local

```bash
npm install
npm run dev
```

Compilación de producción y comprobación de tipos:

```bash
npx tsc --noEmit
npm run build
```

La configuración de fechas, dedicatorias y parámetros visuales se encuentra centralizada en [`src/configuration/masterConfig.ts`](src/configuration/masterConfig.ts) y la ruta base de Vite está fijada en `base: '/CalendarioAdviento/'` dentro de [`vite.config.ts`](vite.config.ts).

## Despliegue en GitHub Pages

El flujo [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) ejecuta con permisos mínimos (`contents: read`, `pages: write`, `id-token: write`) en cada `push` a `main`:

1. Instalación limpia (`npm ci`) y verificación estricta de tipos (`npx tsc --noEmit`).
2. Validación íntegra de los 24 días del catálogo y verificación criptográfica por hash.
3. Compilación `npm run build` hacia `dist/` y comprobación de activos requeridos (`.nojekyll`, `404.html`, `manifest.webmanifest`, `sw.js`, iconos PNG y fuentes en `/CalendarioAdviento/art/sources/`).
4. Publicación oficial mediante `actions/configure-pages`, `actions/upload-pages-artifact` y `actions/deploy-pages`.

## Nota de privacidad y alcance de seguridad

- El documento incluye directivas `noindex, nofollow` para evitar la indexación automática en buscadores y excluye herramientas internas de desarrollo (`src/components/qa/`) del código publicado y del bundle de producción.
- **Limitación técnica del alojamiento estático:** Al ejecutarse íntegramente en el navegador sin servidor backend propio, la lógica de desbloqueo por fecha y las comprobaciones de los enigmas forman parte del código cliente; si el repositorio permanece público en GitHub, cualquier usuario con acceso al repositorio o a las herramientas de desarrollo del navegador puede inspeccionar dicho código fuente.
