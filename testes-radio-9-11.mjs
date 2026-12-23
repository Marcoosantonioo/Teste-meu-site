import {JSDOM,VirtualConsole} from 'jsdom';
import * as espree from 'espree';
import {analyze} from 'eslint-scope';
import fs from 'fs';
const radiosFontes=()=>fs.readdirSync('js').filter(f=>/^radio(?!-logica\.js$).*\.js$/.test(f)).sort().map(f=>fs.readFileSync('js/'+f,'utf8')).join('\n');
const sl=ms=>new Promise(r=>setTimeout(r,ms));
let ok=0,falhas=[];const t=(c,m)=>{if(c)ok++;else falhas.push(m);console.log((c?'OK   ':'FALHA')+' '+m)};
// 1) lógica pura: radio-logica.js
const logica=fs.readFileSync('js/radio-logica.js','utf8'), radio=radiosFontes();
t(/function radHM\(/.test(logica)&&/function radMesclaLista\(/.test(logica),'radHM e radMesclaLista estão em radio-logica.js');
t(!/function radHM\(|function radMesclaLista\(/.test(radio),'radio.js não declara essas funções de novo');
const html=fs.readFileSync('notch-panel.html','utf8').replace(/<script src="([^"]+)"><\/script>/g,(m,src)=>'<script>'+fs.readFileSync(src,'utf8')+'</script>');
const dom=new JSDOM(html,{url:'http://localhost:8000/n.html',runScripts:'dangerously',pretendToBeVisual:true,virtualConsole:new VirtualConsole(),
 beforeParse(w){w.fetch=()=>Promise.resolve({ok:false,status:500,json:async()=>({}),text:async()=>''});w.Audio=function(){const a=w.document.createElement('audio');a.play=()=>Promise.resolve();a.pause=()=>{};a.load=()=>{};return a}}});
const w=dom.window;await sl(300);
t(w.eval("radHM('09:30')")===570,'radHM: 09:30 vira 570 minutos');
t(w.eval("radHM('1:05')")===65,'radHM: 1:05 vira 65 minutos');
t(w.eval("radHM(null)")===0,'radHM: valor vazio vira 0');
t(JSON.stringify(w.eval("radMesclaLista(['x','y'],['y','z'])"))===JSON.stringify(['y','z','x']),'radMesclaLista: une sem repetir, com b antes de a');
t(JSON.stringify(w.eval("radMesclaLista(null,null)"))==='[]','radMesclaLista: entradas vazias dão lista vazia');
// 2) timers da carga movidos para radIniciarTimers, chamada pela inicialização
const ast=espree.parse(radio,{ecmaVersion:2022,sourceType:'script',range:true});
const topo=ast.body.filter(n=>n.type==='ExpressionStatement'&&/setInterval|setTimeout/.test(radio.slice(n.range[0],n.range[1]))&&!/^document\.addEventListener/.test(radio.slice(n.range[0],n.range[0]+30)));
t(topo.length===0,'radio.js não tem timers rodando na carga');
t(/function radIniciarTimers\(\)/.test(radio),'radIniciarTimers existe em radio.js');
const notch=fs.readdirSync('js').filter(f=>/^notch.*\.js$/.test(f)||f==='radio-logica.js').map(f=>fs.readFileSync('js/'+f,'utf8')).join('\n');
t((notch.match(/radIniciarTimers\(\);/g)||[]).length===1,'notch.js chama radIniciarTimers exatamente uma vez');
t(!/setInterval\(\(\)=>\{try\{radFaixaLer/.test(radio),'verificação de emissoras usa agendar()');
t(typeof w.eval('radIniciarTimers')==='function','radIniciarTimers está disponível no navegador');
// 3) contrato: as dependências do rádio são exatamente as declaradas em RADIO_DEPENDE_DE
function externos(src){const a=espree.parse(src,{ecmaVersion:2022,sourceType:'script',range:true});const sm=analyze(a,{ecmaVersion:2022,sourceType:'script'});const g=sm.scopes.find(s=>s.type==='global');
 const nat=new Set(['window','document','navigator','console','Math','JSON','Date','Object','Array','String','Number','Boolean','Promise','Set','Map','RegExp','Error','Symbol','Intl','setTimeout','clearTimeout','setInterval','clearInterval','URL','Audio','Blob','AbortController','fetch','localStorage','sessionStorage','Infinity','NaN','undefined','isNaN','parseInt','parseFloat','encodeURIComponent','decodeURIComponent','HTMLElement','Element','Node','Event','CustomEvent','requestAnimationFrame','cancelAnimationFrame','Notification','alert','confirm','prompt','getComputedStyle','matchMedia','globalThis','self','location','history','Hls','Image','FileReader','TextEncoder','TextDecoder','crypto','HTMLDialogElement','MediaMetadata','Uint8Array','isFinite','MutationObserver','RADIO']);
 const decl=new Set();for(const n of a.body){if(n.type==='FunctionDeclaration')decl.add(n.id.name);if(n.type==='VariableDeclaration')for(const d of n.declarations)if(d.id.type==='Identifier')decl.add(d.id.name)}
 return [...new Set(g.through.map(r=>r.identifier.name))].filter(x=>!nat.has(x)&&!decl.has(x))}
const reais=[...new Set([...externos(radio),...externos(logica)])].sort();
const declarado=w.eval('RADIO_DEPENDE_DE').slice().sort();
t(JSON.stringify(reais)===JSON.stringify(declarado),'contrato: dependências reais = RADIO_DEPENDE_DE ('+reais.length+' nomes)');
if(JSON.stringify(reais)!==JSON.stringify(declarado)){console.log('   reais sem contrato:',reais.filter(x=>!declarado.includes(x)),'| contrato sem uso:',declarado.filter(x=>!reais.includes(x)))}
const faltaEmNotch=declarado.filter(n=>!new RegExp('(^|\\n)((async\\s+)?function\\s+'+n+'\\s*\\(|(const|let|var)\\s+'+n+'\\b)').test(notch)&&!['S','ls','esc','$','view','say','RA'].includes(n)&&!/^(S|ls|esc|\$|view|say|RA)$/.test(n));
t(faltaEmNotch.length===0,'todo nome do contrato é declarado nos arquivos do painel ('+faltaEmNotch.join(', ')+')');
console.log(`\n${ok} OK, ${falhas.length} FALHA`);
dom.window.close();process.exit(falhas.length?1:0);
