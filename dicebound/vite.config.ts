import { readFileSync, readdirSync } from 'node:fs';
import { defineConfig, type Plugin } from 'vite';

/** Copies web/ (home-screen manifest + icons) into the build; publicDir is taken by the processed art. */
function webFiles(): Plugin {
  const dir = new URL('./web/', import.meta.url);
  return {
    name: 'dicebound-web-files',
    apply: 'build',
    generateBundle() {
      for (const fileName of readdirSync(dir)) this.emitFile({ type: 'asset', fileName, source: readFileSync(new URL(fileName, dir)) });
    },
  };
}

export default defineConfig({
  // Relative base so the built index.html works from file:// inside Electron.
  base: './',
  // Processed art (atlases, images, manifest.json) is served from the site root.
  publicDir: 'assets',
  plugins: [webFiles()],
  server: { port: 5173, strictPort: true },
  build: {
    outDir: 'dist',
    target: 'es2022',
    // The Pixel Lab and Skill Lab dev pages ship with the site (served at /pixellab.html, /skilllab.html) so they can be checked on the deploy.
    rolldownOptions: { input: { main: 'index.html', pixellab: 'pixellab.html', skilllab: 'skilllab.html' } },
  },
});
