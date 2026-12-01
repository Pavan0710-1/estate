import { defineConfig } from 'vite';

export default defineConfig({
  base: process.env.ESTATE_BASE || '/estate/',
});
