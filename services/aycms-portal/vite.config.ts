import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

const rootDir = path.dirname(fileURLToPath(import.meta.url));
const iconsCjsDir = path.join(rootDir, 'node_modules/@fluentui/react-icons/lib-cjs');

const fluentIconsCjsPlugin = {
  name: 'fluent-icons-cjs-for-vitest',
  enforce: 'pre' as const,
  resolveId(source: string, importer?: string) {
    const norm = source.replace(/\\/g, '/');
    const imp = importer?.replace(/\\/g, '/') ?? '';
    if (norm === '@fluentui/react-icons/providers' || norm.endsWith('@fluentui/react-icons/lib/providers') || norm.endsWith('@fluentui/react-icons/lib/providers.js')) {
      return path.join(iconsCjsDir, 'providers.js');
    }
    if (norm === '@fluentui/react-icons' || norm === '@fluentui/react-icons/svg' || norm.endsWith('@fluentui/react-icons/lib/index') || norm.endsWith('@fluentui/react-icons/lib/index.js')) {
      return path.join(iconsCjsDir, 'index.js');
    }
    if (imp.includes('@fluentui/react-icons/lib/') && source.startsWith('.') && !path.extname(source)) {
      return path.resolve(path.dirname(importer!), `${source}.js`);
    }
    return null;
  },
};

export default defineConfig(({ mode }) => {
  const isTest = mode === 'test' || Boolean(process.env.VITEST);
  return {
    plugins: [react(), ...(isTest ? [fluentIconsCjsPlugin] : [])],
    server: {
      host: true,
      allowedHosts: true,
      strictPort: false,
      proxy: {
        '/api': { target: process.env.VITE_API_PROXY_TARGET ?? 'http://localhost:8000', changeOrigin: true },
      },
    },
    test: {
      environment: 'jsdom',
      setupFiles: './src/test/setup.ts',
      server: {
        deps: {
          inline: [/@fluentui\//],
        },
      },
    },
  };
});
