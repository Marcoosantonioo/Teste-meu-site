/* global process, console */
// Gera MANIFESTO.json com o SHA-256 de cada arquivo do projeto, para conferir a entrega no repositório.
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
const raiz=process.cwd();
const EXCL=new Set(['node_modules','dist','.git']);
const IGN=new Set(['MANIFESTO.json','testes-local.mjs']);
const arquivos=[];
(function walk(dir){for(const f of fs.readdirSync(dir)){if(EXCL.has(f))continue;const full=path.join(dir,f);const st=fs.statSync(full);if(st.isDirectory())walk(full);else if(!IGN.has(f)&&!f.endsWith('-tmp.mjs'))arquivos.push(path.relative(raiz,full).split(path.sep).join('/'))}})(raiz);
const itens=arquivos.sort().map(rel=>({arquivo:rel,sha256:crypto.createHash('sha256').update(fs.readFileSync(path.join(raiz,rel))).digest('hex')}));
const versao=(fs.readFileSync(path.join(raiz,'sw.js'),'utf8').match(/const VERSAO = '([^']+)'/)||[])[1]||'desconhecida';
fs.writeFileSync(path.join(raiz,'MANIFESTO.json'),JSON.stringify({versao,total:itens.length,arquivos:itens},null,2)+'\n');
console.log('MANIFESTO.json gerado:',itens.length,'arquivos, versão',versao);
