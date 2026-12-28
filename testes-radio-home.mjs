import {JSDOM,VirtualConsole} from 'jsdom';
import fs from 'fs';
const sl=ms=>new Promise(r=>setTimeout(r,ms));
let ok=0,falhas=[];const t=(c,m)=>{if(c)ok++;else falhas.push(m);console.log((c?'OK   ':'FALHA')+' '+m)};
const html=fs.readFileSync('notch-panel.html','utf8').replace(/<script src="([^"]+)"><\/script>/g,(m,src)=>'<script>'+fs.readFileSync(src,'utf8')+'</script>');
const dom=new JSDOM(html,{url:'http://localhost:8000/n.html',runScripts:'dangerously',pretendToBeVisual:true,virtualConsole:new VirtualConsole(),
 beforeParse(w){w.fetch=()=>Promise.resolve({ok:false,status:500,json:async()=>({}),text:async()=>''});w.Audio=function(){const a=w.document.createElement('audio');a.play=()=>Promise.resolve();a.pause=()=>{};a.load=()=>{};return a};
  w.localStorage.setItem('notch:rd_hist',JSON.stringify(['https://e3.fm/s']));}});
const w=dom.window,d=w.document;await sl(300);
w.eval("RADIO.s.list=[{n:'Um',u:'https://e1.fm/s',g:'Rock'},{n:'Dois',u:'https://e2.fm/s',g:'Pop'},{n:'Três',u:'https://e3.fm/s',g:'MPB'},{n:'Quatro',u:'https://e4.fm/s',g:'Rock'}];RADIO.s.cur=0;RADIO.s.favs=['https://e2.fm/s'];RADIO.s.radSec='todas';S.tab='radio';view()");await sl(150);
t(!d.querySelector('#view .rad-carrossel')&&!d.querySelector('#view .rad-favs-home'),'tela inicial não tem mais carrosséis de destaques nem de favoritas');
const chips=[...d.querySelectorAll('[data-a^="radFiltro"]')].map(b=>b.textContent.trim());
t(JSON.stringify(chips)===JSON.stringify(['Todas as estações','Favoritas','Ouvidas recentemente']),'três filtros: Todas as estações, Favoritas, Ouvidas recentemente');
const ids=[...d.querySelectorAll('#view .rad-todas .rad-card')].map(c=>c.getAttribute('data-i'));
t(ids.length===4&&new Set(ids).size===4,'cada emissora aparece uma vez na grade (4 de 4)');
t(d.querySelector('[data-a="radFiltroTodas"]').getAttribute('aria-pressed')==='true','filtro ativo indica o estado com aria-pressed');
d.querySelector('[data-a="radFiltroFavs"]').click();await sl(120);
const favIds=[...d.querySelectorAll('#view .rad-card')].map(c=>c.getAttribute('data-i'));
t(JSON.stringify(favIds)==='["1"]','filtro Favoritas mostra só as favoritas');
// sem favoritas: o filtro explica em vez de mostrar tela vazia
w.eval("RADIO.s.favs=[];RADIO.s.radSec='favs';view()");await sl(120);
t((d.querySelector('.rad-favs-vazio')||{textContent:''}).textContent.includes('Nenhuma emissora favorita'),'filtro Favoritas sem favoritas explica o que fazer');
w.eval("RADIO.s.favs=['https://e2.fm/s','https://e4.fm/s'];RADIO.s.radSec='favs';view()");await sl(120);
// menu: mover para o fim das favoritas
w.eval("RADIO.s.favs=['https://e2.fm/s','https://e4.fm/s'];RADIO.s.radSec='favs';view()");await sl(120);
const mais=d.querySelector('#view .rad-mais');
t(!!mais,'favoritas têm o botão Mais opções');
if(mais){mais.click();await sl(60);
 const sobe=d.querySelector('[data-ctx="favSobe"]');t(!!sobe&&!!d.querySelector('[data-ctx="favDesce"]'),'menu da favorita tem Mover para cima e para baixo');const desce=d.querySelector('[data-ctx="favDesce"]');if(desce){desce.click();await sl(80);const ord=JSON.parse(w.localStorage.getItem('notch:rd_fav_ord')||'[]');t(Array.isArray(ord)&&ord.length>=2,'mover para baixo grava a nova ordem das favoritas');}}
// Ajustes: atalho abre o bloco de configurações do rádio
w.eval("S.tab='set';view()");await sl(120);
const atalho=d.querySelector('[data-a="abrirRadioCfg"]');
t(!!atalho,'Ajustes tem o atalho para as configurações do rádio');
if(atalho){atalho.click();await sl(160);
 t(w.eval('S.tab')==='radio','atalho leva à aba Rádio');
 const cfg=d.querySelector('#view details.rad-config');
 t(!!cfg&&cfg.open===true,'o bloco de configurações abre');}
// menu da emissora: só o que faz sentido no estado atual
{ const ops=()=>[...d.querySelectorAll('.rad-ctx [data-ctx]')].map(b=>b.dataset.ctx);
  w.eval("RADIO.s.favs=[];RADIO.s.on=false;RADIO.s.i=-1;RADIO.s.radSec='todas';RADIO.s.list=[{n:'Um',u:'https://e1.fm/s',g:'Rock'},{n:'Dois',u:'https://e2.fm/s',g:'Pop'}];localStorage.removeItem('notch:rd_hist');localStorage.removeItem('notch:rd_sono_fim');radSonoFim=0;radMenuContexto(0)");await sl(40);
  let o=ops();
  t(o.includes('tocar')&&o.includes('fav')&&o.includes('radShare')&&o.includes('sonoPick')&&o.includes('radExcluir')&&o.includes('fechar'),'emissora comum: tem Tocar, Favoritar, Compartilhar, Definir temporizador, Excluir, Cancelar');
  t(!['favSobe','favDesce','histRem','sonoMais','sonoCancel','sono15','radTocAbre','radVolAbre'].some(k=>o.includes(k)),'emissora comum: não mostra opções que não se aplicam');
  d.querySelectorAll('.rad-ctx').forEach(e=>e.remove());
  w.eval("RADIO.s.favs=['https://e1.fm/s'];RADIO.s.on=true;RADIO.s.i=0;localStorage.setItem('notch:rd_hist',JSON.stringify(['https://e1.fm/s']));radSonoFim=Date.now()+600000;radMenuContexto(0)");await sl(40);
  o=ops();
  t(o.includes('favSobe')&&o.includes('favDesce')&&o.includes('histRem')&&o.includes('sonoMais')&&o.includes('sonoCancel'),'favorita tocando com temporizador ativo: mostra mover, histórico e temporizador');
  t(!o.includes('tocar'),'emissora que já está tocando não mostra Tocar agora');
  w.eval("radSonoFim=0");
}
// topo da tela inicial: atalhos e grade "Todas as estações" antes de Parecidas
{ w.localStorage.setItem('notch:rd_hist',JSON.stringify(['https://e3.fm/s']));
  w.eval("RADIO.s.favs=['https://e2.fm/s'];RADIO.s.radSec='todas';S.tab='radio';view()");await sl(120);
  const mm=d.querySelector('#view .rad-menu > section.mus-main');
  const kids=[...mm.children];
  const pos=(sel)=>kids.findIndex(c=>c.matches&&c.matches(sel));
  const iAg=pos('.rad-agora'), iAt=pos('.rad-atalhos'), iTo=pos('.rad-todas'), iPa=pos('.rad-parecidas');
  t(iAt>iAg&&iTo>iAt,'atalhos ficam logo depois de Ouça agora, e a grade vem em seguida');
  t(iPa<0||iPa>iTo,'Parecidas fica depois da grade');
  const atalhos=[...d.querySelectorAll('#view .rad-atalhos [data-a="rpick"]')];
  t(atalhos.length>=2,'há atalhos de favoritas e de ouvidas recentemente');
  const fav=atalhos.find(b=>b.dataset.i==='1');
  t(!!fav,'atalho de uma favorita existe');
  w.eval("window.__rp=[];const _p2=rdPlay;rdPlay=function(i){window.__rp.push(i);return _p2.apply(this,arguments)}");
  if(fav){fav.click();await sl(80);t(w.eval('window.__rp').includes(1),'tocar um atalho toca a emissora');}
  w.localStorage.removeItem('notch:rd_hist');
  w.eval("RADIO.s.favs=[];S.tab='radio';view()");await sl(120);
  t(!d.querySelector('#view .rad-atalhos'),'sem favoritas e sem histórico, não há bloco de atalhos');
  const css=fs.readFileSync('estilo/radio.css','utf8');
  t(/focus-visible/.test(css)&&/padding-bottom:7rem/.test(css),'CSS tem foco visível e espaço para a barra do player');
}
// montagem em um só ponto: sem observador próprio no rádio, e radPagina idempotente
{ const radioSrc=['radio.js','radio-secoes.js','radio-grade.js','radio-menus.js','radio-config.js','radio-player.js'].map(f=>fs.readFileSync('js/'+f,'utf8')).join('\n');
  t(!/new MutationObserver/.test(radioSrc),'o rádio não cria mais observador próprio (um só laço, em notch.js)');
  const notchSrc=fs.readFileSync('js/notch.js','utf8');
  t(/RADIO\.radPagina\(\$\('#view'\)\)\}/.test(notchSrc),'o laço da #view chama radPagina como última etapa');
  w.eval("RADIO.s.list=[{n:'Um',u:'https://e1.fm/s',g:'Rock'},{n:'Dois',u:'https://e2.fm/s',g:'Pop'},{n:'Três',u:'https://e3.fm/s',g:'MPB'}];RADIO.s.cur=0;RADIO.s.radSec='todas';S.tab='radio';view()");await sl(150);
  const sig=()=>[...d.querySelectorAll('#view .rad-menu > section.mus-main')[0].children].map(c=>c.className+':'+c.tagName).join('|');
  const antes=sig();
  w.eval("RADIO.radPagina(document.getElementById('view'));RADIO.radPagina(document.getElementById('view'))");await sl(40);
  t(sig()===antes,'chamar radPagina de novo não muda a ordem (idempotente)');
  t(d.querySelectorAll('#view .rad-filtros').length===1&&d.querySelectorAll('#view .rad-todas').length===1,'nada é duplicado pela montagem (um filtro, uma grade)');
}
console.log(`\n${ok} OK, ${falhas.length} FALHA`);
dom.window.close();process.exit(falhas.length?1:0);
