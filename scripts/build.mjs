import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { build } from 'esbuild'

await mkdir('public', { recursive: true })

await build({
  entryPoints: ['src/auth-bridge.ts'],
  bundle: true,
  format: 'esm',
  minify: true,
  target: ['es2022'],
  outfile: 'public/auth-bridge.js',
})

const html = await readFile('SupFlow.html', 'utf8')
const tag = '  <script type="module" src="/auth-bridge.js"></script>\n</body>'
const out = html.includes('auth-bridge.js') ? html : html.replace('</body>', tag)
await writeFile('public/index.html', out, 'utf8')
console.log('Build SupFlow terminé : public/index.html et public/auth-bridge.js générés.')
