import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

const iconsCjsDir = new URL('./node_modules/@fluentui/react-icons/lib-cjs/', import.meta.url);

const fluentIconsCjsPlugin = {
  name: 'fluent-icons-cjs-for-vitest',
  enforce: 'pre' as const,
  resolveId(source: string, importer?: string) {
    const norm = source.replace(/\\/g, '/');
    const imp = importer?.replace(/\\/g, '/') ?? '';
    if (norm === '@fluentui/react-icons/providers' || norm.endsWith('@fluentui/react-icons/lib/providers') || norm.endsWith('@fluentui/react-icons/lib/providers.js')) {
      return new URL('providers.cjs', iconsCjsDir).pathname;
    }
    if (norm === '@fluentui/react-icons' || norm === '@fluentui/react-icons/svg' || norm.endsWith('@fluentui/react-icons/lib/index') || norm.endsWith('@fluentui/react-icons/lib/index.js')) {
      return new URL('index.cjs', iconsCjsDir).pathname;
    }
    if (imp.includes('@fluentui/react-icons/lib/') && source.startsWith('.') && !norm.endsWith('.js') && !norm.endsWith('.cjs')) {
      return `${importer!.replace(/\\/g, '/')}/${source}.js`;
    }
    return null;
  },
};

export default defineConfig(({ mode }) => {
  const isTest = mode === 'test';
  return {
    plugins: [react(), ...(isTest ? [fluentIconsCjsPlugin] : [])],
    server: {
      host: true,
      allowedHosts: true,
      strictPort: false,
      proxy: {
        '/api': { target: 'http://localhost:8000', changeOrigin: true },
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
