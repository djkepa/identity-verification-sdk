import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@skyrent/identity-sdk': resolve(__dirname, '../../packages/identity-sdk/src/index.ts'),
    },
  },
});
