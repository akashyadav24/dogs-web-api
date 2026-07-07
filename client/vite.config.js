import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// During local dev, the React app runs on :5173 and proxies /api calls
// to the Express server on :4000. In production the client is served by
// Express from the same origin, so the relative /api path just works.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://localhost:4000',
    },
  },
});
