import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  optimizeDeps: {
    exclude: ['@tensorflow/tfjs', '@tensorflow-models/universal-sentence-encoder']
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'tensorflow': ['@tensorflow/tfjs'],
          'ml-models': ['@tensorflow-models/universal-sentence-encoder', 'compromise']
        }
      }
    }
  },
  server: {
    port: 5173,
    host: true
  }
});
