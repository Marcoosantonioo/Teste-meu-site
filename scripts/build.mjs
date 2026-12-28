/* global process, console */
// Build do painel: confere as referências e gera dist/ com os arquivos do site.
// Falha (código 1) se algum arquivo citado pelo HTML, pelo manifesto ou pelo cache do sw.js não existir.
import {readFileSync, existsSync, mkdirSync, copyFileSync, rmSync} from 'node:fs';
import {join, dirname} from 'node:path';

const raiz = process.cwd();
const ler = f => readFileSync(join(raiz, f), 'utf8');
const erros = [];

const html = ler('notch-panel.html');
const sw = ler('sw.js');
const manifesto = JSON.parse(ler('manifest.webmanifest'));

// 1) recursos locais citados no HTML (script, link, img)
const doHtml = [...html.matchAll(/(?:src|href)="([^"]+)"/g)].map(m => m[1])
  .filter(u => !/^(https?:|data:|#|mailto:)/.test(u));

// 2) lista de cache do service worker
const arr = sw.match(/const ARQUIVOS = \[([\s\S]*?)\];/);
if (!arr) erros.push('sw.js: lista ARQUIVOS não encontrada');
const cache = arr ? [...arr[1].matchAll(/'([^']+)'/g)].map(m => m[1]) : [];

// 3) ícones do manifesto
const icones = (manifesto.icons || []).map(i => i.src);

const alvos = [...new Set([...doHtml, ...cache, ...icones])].filter(u => u !== './');
for (const u of alvos) {
  const p = u.replace(/^\.\//, '');
  if (!existsSync(join(raiz, p))) erros.push('arquivo referenciado não existe: ' + u);
}

if (erros.length) {
  console.error('Build interrompido:');
  for (const e of erros) console.error('  - ' + e);
  process.exit(1);
}

// 4) dist/ com os arquivos publicados
const destino = join(raiz, 'dist');
rmSync(destino, {recursive: true, force: true});
const publicar = [...new Set(['notch-panel.html', 'sw.js', 'manifest.webmanifest', ...alvos.map(u => u.replace(/^\.\//, ''))])];
for (const p of publicar) {
  const de = join(raiz, p), para = join(destino, p);
  mkdirSync(dirname(para), {recursive: true});
  copyFileSync(de, para);
}
console.log(`dist/ gerado com ${publicar.length} arquivos.`);
