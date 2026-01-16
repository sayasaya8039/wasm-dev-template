import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [sveltekit()],
  
  server: {
    headers: {
      // Cross-Origin Isolation headers for SharedArrayBuffer
      // Required for: ffmpeg.wasm, pyodide
      'Cross-Origin-Opener-Policy': 'same-origin',
      'Cross-Origin-Embedder-Policy': 'require-corp'
    },
    fs: {
      // Allow serving files from node_modules (for Wasm files)
      allow: ['..']
    }
  },
  
  preview: {
    headers: {
      'Cross-Origin-Opener-Policy': 'same-origin',
      'Cross-Origin-Embedder-Policy': 'require-corp'
    }
  },
  
  optimizeDeps: {
    exclude: [
      // Exclude Wasm packages from pre-bundling
      '@ffmpeg/ffmpeg',
      '@ffmpeg/util',
      'sql.js',
      'pyodide'
    ]
  },
  
  build: {
    target: 'esnext'
  },
  
  worker: {
    format: 'es'
  }
});
