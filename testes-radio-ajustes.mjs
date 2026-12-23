import {JSDOM,VirtualConsole} from 'jsdom';
import fs from 'fs';
import * as acorn from 'acorn';
const sl=ms=>new Promise(r=>setTimeout(r,ms));
let ok=0,falhas=[];const t=(c,m)=>{if(c)ok++;else falhas.push(m);console.log((c?'OK   ':'FALHA')+' '+m)};
// 8) divisão do radio.js
const radioTopo=acorn.parse(fs.readFileSync('js/radio.js','utf8'),{ecmaVersion:2022,sourceType:'script'});
t(radioTopo.body.filter(n=>n.type==='FunctionDeclaration').length===0,'radio.js não declara mais funções (só código de execução)');
const html=fs.readFileSync('notch-panel.html','utf8');
const pos=f=>html.indexOf('src="js/'+f+'"');
t(['radio-config.js','radio-player.js','radio-grade.js'].every(f=>fs.existsSync('js/'+f)&&pos(f)>0&&pos(f)<pos('radio.js')),'três arquivos do rádio carregam antes de radio.js');
const sourceHtml=html.replace(/<script src="([^"]+)"><\/script>/g,(m,src)=>'<script>'+fs.readFileSync(src,'utf8')+'</script>');
const dom=new JSDOM(sourceHtml,{url:'http://localhost:8000/n.html',runScripts:'dangerously',pretendToBeVisual:true,virtualConsole:new VirtualConsole(),
 beforeParse(w){w.fetch=()=>Promise.resolve({ok:false,status:500,json:async()=>({}),text:async()=>''});w.Audio=function(){const a=w.document.createElement('audio');a.play=()=>Promise.resolve();a.pause=()=>{};a.load=()=>{};return a};
  w.URL.createObjectURL=(b)=>{w.__blobs=(w.__blobs||[]).concat([b]);return 'blob:x'};w.URL.revokeObjectURL=()=>{};
  w.localStorage.setItem('notch:rd_hist',JSON.stringify(['https://e3.fm/s']));}});
const w=dom.window,d=w.document;await sl(300);
w.eval("RADIO.s.list=[{n:'Um',u:'https://e1.fm/s',g:'Rock'},{n:'Dois',u:'https://e2.fm/s',g:'Pop'},{n:'Três',u:'https://e3.fm/s',g:'MPB'},{n:'Quatro',u:'https://e4.fm/s',g:'Rock'}];RADIO.s.cur=0;RADIO.s.favs=['https://e2.fm/s'];RADIO.s.radSec='todas';S.tab='radio';view()");await sl(150);
// 4) exportar no cabeçalho das favoritas
d.querySelector('[data-a="radFiltroFavs"]').click();await sl(120);
const bExp=d.querySelector('[data-a="radExportM3u"]');
t(!!bExp,'botão Exportar (.m3u) aparece no filtro de favoritas');
if(bExp){bExp.click();await sl(60);const b=(w.__blobs||[]).pop();t(!!b&&b.size>0,'exportar gera o arquivo');}
// 2) nomes sem repetição: cada cartão tem nome distinto e diz em qual seção está
d.querySelector('[data-a="radFiltroTodas"]').click();await sl(120);
const nomes=[...d.querySelectorAll('#view .rad-card')].map(c=>c.getAttribute('aria-label'));
t(new Set(nomes).size===nomes.length,'nenhum cartão repete o mesmo nome acessível ('+nomes.length+' cartões)');
const nomesTodas=[...d.querySelectorAll('#view .rad-todas .rad-card')].map(c=>c.getAttribute('aria-label')||'');
t(nomesTodas.length>0&&nomesTodas.every(n=>/Todas as estações/.test(n)),'na grade Todas, cada nome diz a seção (Todas as estações)');
d.querySelector('[data-a="radFiltroFavs"]').click();await sl(120);
t([...d.querySelectorAll('#view .rad-card')].every(c=>/Estações favoritas|Suas favoritas/.test(c.getAttribute('aria-label')||'')),'no filtro de favoritas, cada nome diz a seção');
d.querySelector('[data-a="radFiltroTodas"]').click();await sl(120);
const maisNomes=[...d.querySelectorAll('#view .rad-mais')].map(b=>b.getAttribute('aria-label')||'');
t(maisNomes.length>0&&new Set(maisNomes).size===maisNomes.length,'botões "Mais opções" têm nomes distintos');
// 5) configurações recolhidas num único bloco
const cfg=d.querySelector('#view details.rad-config');
t(!!cfg,'configurações do rádio estão num único bloco recolhível');
t(!!cfg&&!cfg.open,'bloco de configurações começa fechado');
t(!!cfg&&/Estatísticas e programação/.test(cfg.textContent)&&/Dados e backup/.test(cfg.textContent)&&/Conexão e sincronização/.test(cfg.textContent),'o bloco reúne as três seções de configuração');
t(!!cfg&&!!cfg.querySelector('summary')&&/Configurações do rádio/.test(cfg.querySelector('summary').textContent),'o resumo do bloco diz "Configurações do rádio"');
// 7) ordem das seções da tela inicial não muda com as ações
const ordem=()=>{const mm=d.querySelector('#view .rad-menu > section.mus-main');return [...mm.children].map(c=>c.classList.contains('rad-agora')?'agora':c.classList.contains('rad-favs-home')?'favs':c.classList.contains('rad-todas')?'todas':c.classList.contains('rad-config')?'config':'').filter(Boolean)};
const antes=ordem();
t(antes.indexOf('agora')>=0&&antes.indexOf('todas')>antes.indexOf('agora')&&!antes.includes('favs'),'ordem inicial: Ouça agora e a grade única, sem carrosséis');
w.eval("rdPlay(1)");await sl(80);
t(JSON.stringify(ordem())===JSON.stringify(antes),'a ordem continua a mesma depois de tocar uma emissora');
w.eval("view()");await sl(80);
t(JSON.stringify(ordem())===JSON.stringify(antes),'a ordem continua a mesma depois de redesenhar a aba');
// 10) só o arrasto desliga o toque nos cartões
const css=fs.readFileSync('estilo/radio.css','utf8');
const regras=[...css.matchAll(/([^{}]+)\{[^{}]*pointer-events:\s*none[^{}]*\}/g)].map(m=>m[1].split('*/').pop().trim());
const bloqueiam=regras.filter(r=>/\.rad-card\s*$|\.rad-mais\s*$|\.rad-card\s*,|\.rad-card\s*\{/.test(r.split(',').map(x=>x.trim()).find(x=>/\.rad-card|\.rad-mais/.test(x))||''));
t(bloqueiam.length===0,'nenhuma regra desliga o toque num cartão (arrasto removido) ('+bloqueiam.length+' regra)');
console.log(`\n${ok} OK, ${falhas.length} FALHA`);
dom.window.close();process.exit(falhas.length?1:0);
