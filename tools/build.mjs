// Construye todas las carpetas con deck.md.
// Uso: node tools/build.mjs [carpeta...]
import { readdirSync, statSync, mkdirSync, cpSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';

const IGNORAR = new Set(['node_modules', 'dist', 'tools', 'partes', '.git', '.vscode']);
const FORMATOS = ['pdf', 'html', 'pptx'];
const pedidas = process.argv.slice(2).filter((a) => !a.startsWith('-'));

const decks = readdirSync('.').filter(
  (d) => !IGNORAR.has(d) && !d.startsWith('.') && statSync(d).isDirectory()
);
const objetivos = pedidas.length ? decks.filter((d) => pedidas.includes(d)) : decks;

const corre = (cmd, args) => {
  console.log(`> ${cmd} ${args.join(' ')}`);
  const r = spawnSync(cmd, args, { stdio: 'inherit', shell: process.platform === 'win32' });
  if (r.status !== 0) process.exit(r.status ?? 1);
};

// --allow-local-files es obligatorio para que las imagenes locales salgan en PDF y PPTX.
// NO usar --pptx-editable: descarta las notas del ponente.
const exporta = (fuente, carpeta, nombre, ext) =>
  corre('npx', [
    'marp', '--no-stdin', fuente,
    '--theme-set', 'tools/deck.css',
    '--allow-local-files',
    '-o', join(carpeta, `${nombre}.${ext}`),
  ]);

for (const deck of objetivos) {
  const src = join(deck, 'deck.md');
  const audiencia = join(deck, '.audiencia.md');
  const estudio = join(deck, '.estudio.md');
  const out = join('dist', deck);
  mkdirSync(out, { recursive: true });

  if (existsSync(join(deck, 'img'))) {
    cpSync(join(deck, 'img'), join(out, 'img'), { recursive: true });
  }

  corre('node', ['tools/filtra.mjs', src, 'audiencia', audiencia]);
  for (const ext of FORMATOS) exporta(audiencia, out, 'audiencia', ext);

  corre('node', ['tools/filtra.mjs', src, 'estudio', estudio]);
  for (const ext of FORMATOS) exporta(estudio, out, 'estudio', ext);
  corre('npx', ['marp', '--no-stdin', estudio, '--notes', '-o', join(out, 'estudio-notas.txt')]);
}

console.log(`Listo: ${objetivos.length} deck(s).`);
