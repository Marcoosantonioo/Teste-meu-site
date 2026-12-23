import {JSDOM,VirtualConsole} from 'jsdom';
import fs from 'fs';
const radiosFontes=()=>fs.readdirSync('js').filter(f=>/^radio(?!-logica\.js$).*\.js$/.test(f)).sort().map(f=>fs.readFileSync('js/'+f,'utf8')).join('\n');
const sl=ms=>new Promise(r=>setTimeout(r,ms));
let ok=0,falhas=[];const t=(c,m)=>{if(c)ok++;else falhas.push(m);console.log((c?'OK   ':'FALHA')+' '+m)};
const html=fs.readFileSync('notch-panel.html','utf8').replace(/<script src="([^"]+)"><\/script>/g,(m,src)=>'<script>'+fs.readFileSync(src,'utf8')+'</script>');
const dom=new JSDOM(html,{url:'http://localhost:8000/n.html',runScripts:'dangerously',pretendToBeVisual:true,virtualConsole:new VirtualConsole(),
 beforeParse(w){w.fetch=()=>Promise.resolve({ok:false,status:500,json:async()=>({}),text:async()=>''});w.Audio=function(){const a=w.document.createElement('audio');a.play=()=>Promise.resolve();a.pause=()=>{};a.load=()=>{};return a};
  w.URL.createObjectURL=(b)=>{w.__blobs=(w.__blobs||[]).concat([b]);return 'blob:teste'};w.URL.revokeObjectURL=()=>{};}});
const w=dom.window,d=w.document;await sl(300);
w.eval("RADIO.s.list=[{n:'Um',u:'https://e1.fm/s'},{n:'Dois',u:'https://e2.fm/s'},{n:'Três',u:'https://e3.fm/s'}];RADIO.s.cur=0;S.tab='radio';view()");await sl(120);
// 5) temporizador: atalhos de 15, 30 e 60 minutos
const ctx=d.getElementById('view').innerHTML+d.body.innerHTML;
t(ctx.includes('data-ctx="sonoPick"')&&!ctx.includes('data-ctx="sono15"'),'menu do temporizador oferece Definir temporizador (atalhos retirados)');
w.eval("radioAct&&0");
w.eval("radSonoArmar(Date.now()+30*60000)");
t(w.eval('typeof radSonoArmar')==='function','função de armar o temporizador existe');
// 4) exportar favoritas em .m3u
w.eval("RADIO.s.list.forEach(x=>{});");
w.eval("RADIO.s.favs=['https://e2.fm/s'];RADIO.s.radSec='favs';S.tab='radio';view()");await sl(80);
const bExp=d.querySelector('[data-a="radExportM3u"]');
t(!!bExp,'lista de favoritas tem o botão de exportar .m3u');
if(bExp){bExp.click();await sl(60);
 const b=(w.__blobs||[]).pop();
 t(!!b&&b.type==='audio/x-mpegurl'&&b.size>0,'exportação gera um arquivo .m3u não vazio');}
// 6) título da faixa no cartão Agora
w.eval("RADIO.s.radSec='todas';RADIO.s.faixa='Faixa de teste';RADIO.s.i=0;S.tab='radio';view()");await sl(80);
const agora=d.querySelector('.rad-agora-txt');
t(!!agora&&agora.textContent.includes('Tocando: Faixa de teste'),'cartão Agora mostra o título da faixa');
// 8) estado da conexão
w.eval("RADIO.s.radSec='todas';RADIO.s.faixa=null;RADIO.s.on=false;RADIO.s.st='load';S.tab='radio';view()");await sl(80);
t((d.querySelector('.rad-agora-txt')||{textContent:''}).textContent.includes('Conectando'),'estado "Conectando…" aparece no cartão Agora');
w.eval("RADIO.s.st='err';view()");await sl(60);
t((d.querySelector('.rad-agora-txt')||{textContent:''}).textContent.includes('Falha ao conectar'),'estado "Falha ao conectar" aparece no cartão Agora');
// 7) teclado: setas trocam de emissora, espaço toca ou para
w.eval("RADIO.s.radSec='todas';RADIO.s.i=0;RADIO.s.on=false;RADIO.s.st='';S.tab='radio';view()");await sl(60);
d.body.dispatchEvent(new w.KeyboardEvent('keydown',{key:'ArrowDown',bubbles:true}));await sl(40);
t(w.eval('RADIO.s.i')===1,'seta para baixo passa para a próxima emissora');
d.body.dispatchEvent(new w.KeyboardEvent('keydown',{key:'ArrowUp',bubbles:true}));await sl(40);
t(w.eval('RADIO.s.i')===0,'seta para cima volta para a emissora anterior');
const bt=d.querySelector('[data-a="radExportM3u"]')||d.querySelector('.rad-card');
if(bt){bt.focus();bt.dispatchEvent(new w.KeyboardEvent('keydown',{key:'ArrowDown',bubbles:true}));await sl(30);
 t(w.eval('RADIO.s.i')===0,'teclas de seta não agem quando o foco está num botão');}
// 15) campos sem rótulo na aba Rádio
w.eval("S.tab='radio';view()");await sl(120);
const semRot=[...d.querySelectorAll('#view input,#view select,#view textarea')].filter(el=>!el.getAttribute('aria-label')&&!(el.id&&d.querySelector('label[for="'+el.id+'"]'))&&!el.closest('label'));
t(semRot.length===0,'todo campo da aba Rádio tem nome acessível ('+semRot.length+' sem nome)');
// 16) dois "Entendi" com nomes diferentes
const src=radiosFontes();
t(src.includes("Entendi: fechar esta dica")&&src.includes("Entendi: fechar dica do teclado"),'os dois "Entendi" têm nomes diferentes');
// 11 e 12) tokens de fonte e cor no CSS
const css=fs.readFileSync('estilo/radio.css','utf8');
const raw=css.replace(/:root\{[^}]*\}/,'');
t(!/font-size:\s*[\d.]+px/.test(raw),'tamanhos de fonte da aba Rádio vêm de tokens');
t(/--rad-fs-/.test(css)&&/--rad-c-/.test(css),'tokens de fonte e de cor definidos em :root');
// cartão Ouça agora aparece no primeiro carregamento (radSec ainda não definido)
{ const dom2=new JSDOM(html,{url:'http://localhost:8000/n.html',runScripts:'dangerously',pretendToBeVisual:true,virtualConsole:new VirtualConsole(),
   beforeParse(w2){w2.fetch=()=>Promise.resolve({ok:false,status:500,json:async()=>({}),text:async()=>''});w2.Audio=function(){const a=w2.document.createElement('audio');a.play=()=>Promise.resolve();a.pause=()=>{};a.load=()=>{};return a}}});
  const w2=dom2.window; await sl(300);
  w2.eval("RADIO.s.list=[{n:'Um',u:'https://e1.fm/s'},{n:'Dois',u:'https://e2.fm/s'}];RADIO.s.cur=0;S.tab='radio';view()"); await sl(120);
  t(!!w2.document.querySelector('.rad-agora-txt'),'cartão Ouça agora aparece sem radSec definido (primeiro carregamento)');
  dom2.window.close(); }
console.log(`\n${ok} OK, ${falhas.length} FALHA`);
dom.window.close();process.exit(falhas.length?1:0);
