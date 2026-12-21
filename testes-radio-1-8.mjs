import {JSDOM,VirtualConsole} from 'jsdom';
import fs from 'fs';
const sl=ms=>new Promise(r=>setTimeout(r,ms));
let ok=0,falhas=[];const t=(c,m)=>{if(c)ok++;else falhas.push(m);console.log((c?'OK   ':'FALHA')+' '+m)};
const html=fs.readFileSync('notch-panel.html','utf8').replace(/<script src="([^"]+)"><\/script>/g,(m,src)=>'<script>'+fs.readFileSync(src,'utf8')+'</script>');
const dom=new JSDOM(html,{url:'http://localhost:8000/n.html',runScripts:'dangerously',pretendToBeVisual:true,virtualConsole:new VirtualConsole(),
 beforeParse(w){w.fetch=()=>Promise.resolve({ok:false,status:500,json:async()=>({}),text:async()=>''});w.Audio=function(){const a=w.document.createElement('audio');a.play=()=>Promise.resolve();a.pause=()=>{};a.load=()=>{};return a}}});
const w=dom.window;await sl(300);
// 1) backup: configurações do rádio entram; histórico não
w.localStorage.setItem('notch:rd_ordem','["a","b"]');w.localStorage.setItem('notch:rd_buscas','["x"]');
const snap=JSON.parse(w.eval('bkSnapshot()'));
t(snap.data.rd_ordem==='["a","b"]','backup inclui a ordem das emissoras');
t(!('rd_buscas' in snap.data),'backup não inclui o histórico de buscas');
// 2) escuta desligada por padrão: nada é enviado
t(w.eval('escutaNuvemOn()')===false,'escuta entre aparelhos desligada por padrão');
// 3) aviso visível na busca
w.eval("S.tab='radio';view()");await sl(60);
t(w.document.body.textContent.includes('serviço de terceiros'),'aviso de serviço de terceiros aparece na busca');
// 4) funções novas presentes
t(typeof w.eval('radErro')==='function' && typeof w.eval('radMotivo')==='function','registro e motivo de falha existem');
// 5) motivo de falha: sem conexão
const ol=w.navigator.onLine;Object.defineProperty(w.navigator,'onLine',{value:false,configurable:true});
t(w.eval('radMotivo()').includes('Sem conexão'),'motivo: sem conexão com a internet');
Object.defineProperty(w.navigator,'onLine',{value:true,configurable:true});
// 6) parada anunciada
w.eval("RADIO.s.i=0;RADIO.s.on=true;rdStop()");await sl(80);
t(w.document.getElementById('live').textContent.includes('Rádio pausada'),'parada da rádio é anunciada (status)');
// 7) diálogo próprio existe; sem <dialog> cai no confirm
t(typeof w.eval('radPerguntar')==='function','diálogo de exclusão existe');
// 8) sonda por áudio retorna Promise
const p=w.eval("radTesteEndereco('https://exemplo.invalido/x.mp3')");
t(p&&typeof p.then==='function','sonda de endereço é assíncrona (áudio)');
console.log(`\n${ok} OK, ${falhas.length} FALHA`);
dom.window.close();process.exit(falhas.length?1:0);
