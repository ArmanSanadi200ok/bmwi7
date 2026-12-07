import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig, type Plugin} from 'vite';

const VIRTUAL_SEQUENCE_ID = 'virtual:sequence-status';
const RESOLVED_VIRTUAL_SEQUENCE_ID = '\0' + VIRTUAL_SEQUENCE_ID;

function sequenceStatusPlugin(): Plugin {
  return {
    name: 'sequence-status-detector',
    resolveId(id: string) {
      if (id === VIRTUAL_SEQUENCE_ID) {
        return RESOLVED_VIRTUAL_SEQUENCE_ID;
      }
      return null;
    },
    load(id: string) {
      if (id !== RESOLVED_VIRTUAL_SEQUENCE_ID) {
        return null;
      }
      const seqDir = path.resolve(__dirname, 'public/sequence');
      let detectedCount = 0;
      let hasFirstFrame = false;

      if (fs.existsSync(seqDir)) {
        const entries = fs.readdirSync(seqDir);
        const webpFrames = entries.filter((name) => /^frame_\d{4}\.webp$/i.test(name));
        detectedCount = webpFrames.length;
        hasFirstFrame = fs.existsSync(path.join(seqDir, 'frame_0001.webp'));
      }

      return `export const SEQUENCE_STATUS = ${JSON.stringify({
        hasLocalSequence: hasFirstFrame || detectedCount > 0,
        detectedCount,
        basePath: '/sequence',
        totalFrames: 439,
      })};`;
    },
  };
}

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      sequenceStatusPlugin(),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
