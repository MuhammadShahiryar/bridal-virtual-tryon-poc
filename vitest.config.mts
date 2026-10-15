import { defineConfig } from 'vitest/config';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('.', import.meta.url));
export default defineConfig({ resolve: { alias: { '@': path.resolve(root, 'src'), 'server-only': path.resolve(root, 'src/test/server-only.ts') } }, test: { environment: 'node', setupFiles: ['./src/test/setup.ts'], include: ['src/**/*.test.{ts,tsx}'], clearMocks: true, env: { TRYON_PROVIDER_MODE: 'mock', FASHN_API_KEY: '', DEMO_SESSION_SECRET: '' } } });
