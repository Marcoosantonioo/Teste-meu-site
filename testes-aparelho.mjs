import fs from 'node:fs';
import vm from 'node:vm';
let ok=0,falhas=[];const t=(c,m)=>{if(c)ok++;else falhas.push(m);console.log((c?'OK   ':'FALHA')+' '+m)};
const store={};
const ctx={localStorage:{getItem:k=>(k in store?store[k]:null),setItem:(k,v)=>{store[k]=String(v)}},crypto:{randomUUID:()=>'uuid-1'},console};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync('js/mescla-registros.js','utf8'),ctx);
const {mesclaRegistros,dispositivoLocal}=ctx;
// identificador do aparelho: criado uma vez e reutilizado
t(dispositivoLocal()==='uuid-1','identificador do aparelho é criado');
t(store['diario_dispositivo_v1']==='uuid-1','identificador fica guardado no armazenamento local');
ctx.crypto.randomUUID=()=>'uuid-outro';
t(dispositivoLocal()==='uuid-1','identificador existente é reutilizado');
// trocas de outro aparelho
const local=[{id:'x',date:'2026-01-01',time:'10:00',updatedAt:'2026-01-01T10:00:00Z',history:[],dispositivo:'A'}];
const remotoNovoB=[{id:'x',date:'2026-01-01',time:'10:00',updatedAt:'2026-02-01T00:00:00Z',history:[],dispositivo:'B'}];
let r=mesclaRegistros(local,remotoNovoB,{dispositivoLocal:'A',validar:x=>!!(x&&x.id)});
t(JSON.stringify(r.deOutroAparelho)===JSON.stringify(['x']),'edição mais nova de outro aparelho entra na lista de avisos');
t(r.lista[0].dispositivo==='B','a versão de outro aparelho substitui a local');
r=mesclaRegistros(local,[{...remotoNovoB[0],dispositivo:'A'}],{dispositivoLocal:'A',validar:x=>!!(x&&x.id)});
t(r.deOutroAparelho.length===0,'edição do mesmo aparelho não gera aviso');
r=mesclaRegistros(local,[{id:'x',date:'2026-01-01',time:'10:00',updatedAt:'2026-02-01T00:00:00Z',history:[]}],{dispositivoLocal:'A',validar:x=>!!(x&&x.id)});
t(r.deOutroAparelho.length===0,'registro antigo, sem identificação, não gera aviso');
r=mesclaRegistros(local,[{...remotoNovoB[0],updatedAt:'2025-01-01T00:00:00Z'}],{dispositivoLocal:'A',validar:x=>!!(x&&x.id)});
t(r.deOutroAparelho.length===0&&r.lista[0].dispositivo==='A','versão mais antiga de outro aparelho não substitui nem avisa');
r=mesclaRegistros(local,remotoNovoB,{validar:x=>!!(x&&x.id)});
t(r.deOutroAparelho.length===0,'sem identificador do aparelho local, não há aviso');
// fiação: o diário marca cada alteração e a sincronização avisa
const diarioSrc=fs.readFileSync('js/diario.js','utf8');
const painelSrc=fs.readFileSync('js/notch-funcoes-05-agrupamento-utilidades.js','utf8');
t(/data\.dispositivo = dispositivoLocal\(\)/.test(diarioSrc),'diário marca cada alteração com o aparelho');
t(/deOutroAparelho\.length\)say\(/.test(painelSrc),'sincronização avisa quando há edição de outro aparelho');
console.log(`\n${ok} OK, ${falhas.length} FALHA`);
process.exit(falhas.length?1:0);
