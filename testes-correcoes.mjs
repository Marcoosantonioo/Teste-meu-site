import {JSDOM,VirtualConsole} from 'jsdom';
import fs from 'fs';
const sl=ms=>new Promise(r=>setTimeout(r,ms));
let ok=0,falhas=[];const t=(c,m)=>{if(c)ok++;else falhas.push(m);console.log((c?'OK   ':'FALHA')+' '+m)};
const base='./';
const html=fs.readFileSync('notch-panel.html','utf8').replace(/<script src="([^"]+)"><\/script>/g,(m,src)=>'<script>'+fs.readFileSync(base+src,'utf8')+'</script>');
const vc=new VirtualConsole();const errs=[];vc.on('jsdomError',e=>{if(!/Not implemented|Could not load/.test(e.message))errs.push(e.message)});
const dom=new JSDOM(html,{url:'http://localhost:8000/n.html',runScripts:'dangerously',pretendToBeVisual:true,virtualConsole:vc,
 beforeParse(w){w.fetch=()=>Promise.resolve({ok:false,status:500,json:async()=>({}),text:async()=>''});
   w.Audio=function(){const a=w.document.createElement('audio');a.play=()=>Promise.resolve();a.pause=()=>{};a.load=()=>{};return a};
   w.addEventListener('error',e=>errs.push(e.message))}});
const w=dom.window,d=w.document;
await sl(400);
const pill=d.querySelector('#pill'),n=d.querySelector('#notch');
// 1) fechar e abrir pelo botão
t(n.dataset.open==='true' && pill.getAttribute('aria-expanded')==='true','estado inicial: aberto, aria-expanded=true');
pill.click();await sl(30);
t(n.dataset.open==='false' && pill.getAttribute('aria-expanded')==='false','clique no notch fecha: data-open=false e aria-expanded=false');
pill.click();await sl(30);
t(n.dataset.open==='true' && pill.getAttribute('aria-expanded')==='true','novo clique reabre: data-open=true e aria-expanded=true');
// 2) setOpen com argumento explícito
w.eval('setOpen(false)');await sl(20);
t(n.dataset.open==='false','setOpen(false) fecha (antes era ignorado)');
w.eval('setOpen(true)');await sl(20);
t(n.dataset.open==='true','setOpen(true) abre');
// 3) abas com padrão tablist
const tl=d.querySelector('#tabs .tabs-lista');
t(!!tl&&tl.getAttribute('role')==='tablist','container das abas tem role=tablist');
t(!d.querySelector('#tabs [role="tablist"]')||d.querySelector('#tabs [role="tablist"]')===tl,'um único tablist');
const tabs=[...d.querySelectorAll('#tabs .tab')];
t(tabs.length>0 && tabs.every(b=>b.getAttribute('role')==='tab'),'todas as abas têm role=tab');
t(tabs.filter(b=>b.getAttribute('aria-selected')==='true').length===1,'exatamente uma aba com aria-selected=true');
t(!!d.querySelector('#tabs .sp')&&d.querySelector('#tabs .sp').getAttribute('role')==='presentation','separador com role=presentation');
// 4) backup: link http é descartado, https mantido
const r=w.eval(`bkClean({links:JSON.stringify([{id:'a1',n:'ok',u:'https://exemplo.com/x'},{id:'a2',n:'mal',u:'http://exemplo.com'},{id:'a3',n:'js',u:'javascript:alert(1)'}])}).links`);
const lk=JSON.parse(r);
t(lk.length===1 && lk[0].u==='https://exemplo.com/x','backup: só o link https sobrevive (http e javascript: descartados)');
// 5) linha digitável gera o código de barras correto
const B='3419'+'7'+'1000'+'0000012345'+'1234567890123456789012345';
const L=B.slice(0,4)+B.slice(19,24)+'0'+B.slice(24,34)+'0'+B.slice(34,44)+'0'+B.slice(4,5)+B.slice(5,19);
t(w.eval(`boletoLer('${L}').cod`)===B,'boleto de 47 dígitos volta ao código de barras de 44');
// 6) erros de JavaScript durante o uso
t(errs.length===0,'nenhum erro de JavaScript na página ('+errs.length+')');
console.log(`\n${ok} OK, ${falhas.length} FALHA`);
dom.window.close();
process.exit(falhas.length?1:0);
