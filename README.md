# 24 días, 24 secretos, un único destino — Para Yaiza

Calendario de Adviento digital e interactivo (1 al 24 de diciembre de 2026, zona horaria `Europe/Madrid`), construido íntegramente con un **Motor Híbrido de Arte ASCII** sobre WebGL2 + Canvas 2D, React 19, TypeScript, Three.js y Vite.

- **Publicación en GitHub Pages:** [`https://aaleexgh.github.io/CalendarioAdviento/`](https://aaleexgh.github.io/CalendarioAdviento/)
- **Repositorio:** `https://github.com/aaleexGH/CalendarioAdviento.git`

## Arquitectura principal

- **Arte 100 % ASCII en tiempo real:** Las 24 ilustraciones combinan escenas 3D en Three.js, siluetas editoriales y láminas de partida (`public/art/sources/*.jpg`) mediante un pipeline WebGL2 de dos pasadas (`src/ascii-engine/webgl/WebGL2AsciiPipeline.ts`) y respaldo 2D adaptado a escritorio y móvil.
- **Mosaico editorial en cuatro actos (`src/calendar/`):** Estética oscura inspirada en el Día 01, con 24 miniaturas únicas, Día 2 compacto y Día 24 protagonista.
- **Revelación automática y progreso local (`src/hooks/useAdventProgress.ts`):** Al abrir cada día disponible se muestra la ilustración animada junto con su dedicatoria romántica y se guarda automáticamente el progreso en `localStorage` (`yaiza_ascii_advent_2026_v2`), con opción de exportar/restaurar en JSON desde el álbum. Al completar los 24 días a partir del 24 de diciembre se desbloquea la carta final.
- **Experiencia móvil y PWA (`public/manifest.webmanifest`, `public/sw.js`):** Rutas relativas `./`, iconos PNG (`180×180`, `192×192`, `512×512`) y estrategia *Network-First* para HTML con caché versionada que conserva intacto el progreso local.

## Desarrollo y compilación

```bash
npm install
npm run dev
```

```bash
npx tsc --noEmit
npm run build
```

## Despliegue automático en GitHub Pages

El workflow [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) ejecuta en cada `push` a `main`:

1. `npm ci` y verificación estricta de tipos (`npx tsc --noEmit`).
2. Comprobación de integridad del catálogo de 24 días (Día 2 `small`, Día 24 `panoramic` y 24 dedicatorias completas).
3. Compilación de producción (`npm run build`) y verificación de artefactos y ausencia de herramientas QA o componentes de acertijos retirados.
4. Despliegue oficial mediante `actions/configure-pages`, `actions/upload-pages-artifact` y `actions/deploy-pages`.
