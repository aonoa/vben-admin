import { resolve } from 'node:path';
import process from 'node:process';

import { build } from 'vite';

const [framework, output] = process.argv.slice(2);
if (!['react', 'vue'].includes(framework) || !output) {
  throw new Error(
    'Usage: node scripts/build-crm.mjs vue|react <output-directory>',
  );
}

await build({
  configFile: false,
  publicDir: false,
  define: { 'process.env.NODE_ENV': JSON.stringify('production') },
  build: {
    emptyOutDir: false,
    lib: {
      entry: resolve(
        import.meta.dirname,
        `../src/module-host/examples/crm-${framework}.ts`,
      ),
      fileName: () => 'remoteEntry.js',
      formats: ['es'],
    },
    outDir: resolve(output),
  },
});
