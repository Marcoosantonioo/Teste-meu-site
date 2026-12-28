import {JSDOM,VirtualConsole} from 'jsdom';
import fs from 'fs';
const sl=ms=>new Promise(r=>setTimeout(r,ms));
let ok=0,falhas=[];const t=(c,m)=>{if(c)ok++;else falhas.push(m);console.log((c?'OK   ':'FALHA')+' '+m)};
const html=fs.readFileSync('notch-panel.html','utf8').replace(/<script src="([^"]+)"><\/script>/g,(m,src)=>'<script>'+fs.readFileSync(src,'utf8')+'</script>');
const dom=new JSDOM(html,{url:'http://localhost:8000/n.html',runScripts:'dangerously',pretendToBeVisual:true,virtualConsole:new VirtualConsole(),
 beforeParse(w){w.fetch=()=>Promise.resolve({ok:false,status:500,json:async()=>({}),text:async()=>''});w.Audio=function(){const a=w.document.createElement('audio');a.play=()=>Promise.resolve();a.pause=()=>{};a.load=()=>{};return a};
  w.localStorage.setItem('notch:rd_hist',JSON.stringify(['https://e1.fm/s','https://gone.fm/s']));}});
const w=dom.window,d=w.document;await sl(300);
// funções puras
t(w.eval("radDuplicatasProvaveis([{n:'Antena 1 São Paulo',u:'https://a/1'},{n:'Antena 1 FM',u:'https://a/2'},{n:'Kiss FM',u:'https://k/1'}]).length")===1,'duplicata provável: mesmas duas primeiras palavras, endereços diferentes');
t(w.eval("radDuplicatasProvaveis([{n:'Antena 1',u:'https://a/1'},{n:'Antena 1',u:'https://a/1'}]).length")===0,'mesmo endereço não é duplicata provável (já é tratado como repetição)');
// grade: 24 por vez e Mostrar mais
const L=[];for(let k=1;k<=30;k++)L.push(`{n:'Emissora ${k}',u:'https://e${k}.fm/s',g:'${['Rock','Pop','MPB'][k%3]}'}`);
w.eval("RADIO.s.list=["+L.join(',')+"];RADIO.s.cur=0;RADIO.s.favs=[];RADIO.s.radSec='todas';RADIO.s.gradeLimite=undefined;S.tab='radio';view()");await sl(150);
const cards=()=>d.querySelectorAll('#view .rad-todas .rad-card').length;
t(cards()===24,'grade mostra 24 emissoras por vez ('+cards()+')');
const mais=d.querySelector('[data-a="radMaisGrade"]');
t(!!mais&&mais.textContent.includes('(6)'),'botão "Mostrar mais (6)" aparece');
if(mais){mais.click();await sl(150);t(cards()===30,'"Mostrar mais" mostra o restante e o botão some');t(!d.querySelector('[data-a="radMaisGrade"]'),'botão some quando não há mais');}
// tooltip de subgêneros e Parecidas sem atalhos
w.eval("RADIO.s.list=[{n:'Lo A',u:'https://la/1',g:'Lo-fi · beats'},{n:'Lo B',u:'https://lb/1',g:'Lo-fi · foco'},{n:'Atual',u:'https://at/1',g:'Lo-fi · beats'},{n:'Par Favorita',u:'https://pf/1',g:'Lo-fi · beats'},{n:'Par Outra',u:'https://po/1',g:'Lo-fi · beats'}];RADIO.s.cur=2;RADIO.s.i=2;RADIO.s.on=true;RADIO.s.favs=['https://pf/1'];RADIO.s.radSec='todas';S.tab='radio';view()");await sl(150);
const lofi=[...d.querySelectorAll('#view .rad-gen-tabs [data-a="radGen"]')].find(b=>b.dataset.g==='Lo-fi');
t(!!lofi&&/beats/.test(lofi.getAttribute('title')||'')&&/foco/.test(lofi.getAttribute('title')||''),'chip Lo-fi mostra os subgêneros no tooltip');
const parec=[...d.querySelectorAll('#view .rad-parecidas-lista .chip')].map(c=>c.textContent.trim());
t(!parec.includes('Par Favorita'),'Parecidas não repete a favorita que já está nos atalhos');
t(parec.includes('Par Outra'),'Parecidas continua mostrando as demais');
// ouvidas: aviso e limpeza de emissora indisponível
w.eval("RADIO.s.list=[{n:'Um',u:'https://e1.fm/s',g:'Rock'},{n:'Dois',u:'https://e2.fm/s',g:'Pop'}];RADIO.s.favs=[];RADIO.s.radSec='ouvidas';S.tab='radio';view()");await sl(150);
t(!!d.querySelector('#view .rad-aviso-ouv'),'ouvidas avisa emissora do histórico que sumiu da lista');
const lim=d.querySelector('[data-a="radLimpaOuvidas"]');
if(lim){lim.click();await sl(120);
 const h=JSON.parse(w.localStorage.getItem('notch:rd_hist')||'[]');
 t(JSON.stringify(h)===JSON.stringify(['https://e1.fm/s']),'limpar remove do histórico só a emissora que não existe mais');}
// configurações: possíveis duplicatas aparecem, sem remover nada
w.eval("RADIO.s.list=[{n:'Antena 1 São Paulo',u:'https://a/1',g:'Notícias'},{n:'Antena 1 FM',u:'https://a/2',g:'Notícias'},{n:'Um',u:'https://e1.fm/s',g:'Rock'}];RADIO.s.radSec='todas';S.tab='radio';view()");await sl(150);
const cfg=d.querySelector('#view details.rad-config');
t(!!cfg&&/Possíveis duplicatas/.test(cfg.textContent),'configurações mostram possíveis duplicatas para revisar');
t(w.eval('RADIO.s.list.length')===3,'nenhuma emissora é removida pela revisão');
// manifesto de integridade
const man=JSON.parse(fs.readFileSync('MANIFESTO.json','utf8'));
t(man.total===man.arquivos.length&&man.arquivos.every(a=>/^[a-f0-9]{64}$/.test(a.sha256)),'MANIFESTO.json lista todos os arquivos com SHA-256');
// ordem final da seção: cabeçalho, Ouça agora, atalhos, Todas, Parecidas, gêneros, rodapé; nenhum nó perdido
{ w.eval("RADIO.s.list=[{n:'Um',u:'https://e1.fm/s',g:'Rock'},{n:'Dois',u:'https://e2.fm/s',g:'Pop'},{n:'Três',u:'https://e3.fm/s',g:'Rock'},{n:'Quatro',u:'https://e4.fm/s',g:'Pop'}];RADIO.s.cur=0;RADIO.s.i=0;RADIO.s.on=true;RADIO.s.favs=['https://e2.fm/s'];RADIO.s.radSec='todas';S.tab='radio';view()");await sl(150);
  const mm=d.querySelector('#view .rad-menu > section.mus-main');
  const kids=[...mm.children];
  const at=(sel)=>kids.findIndex(c=>c.matches&&c.matches(sel));
  const iHead=at('.rad-head'),iAg=at('.rad-agora'),iAt=at('.rad-atalhos'),iTo=at('.rad-todas'),iGen=at('.rad-gen-tabs'),iPa=at('#radParecidas'),iDica=at('.rad-dica'),iRvol=at('.rvol');
  t(iHead>=0&&iHead<iAg&&iAg<iAt&&iAt<iTo,'cabeçalho, Ouça agora, atalhos e grade nessa ordem');
  t(iPa<0||(iTo<iPa&&(iGen<0||iPa<iGen)),'Parecidas depois da grade e antes dos gêneros');
  t(iGen<0||iGen<(iDica<0?Infinity:iDica),'gêneros antes do rodapé');
  t(iRvol<0||iDica<0||iDica<iRvol,'rodapé (dica) antes do volume');
  const ids=kids.map(c=>c.id||c.className);
  t(new Set(kids).size===kids.length,'nenhum elemento duplicado na seção');
  t(w.eval("RADIO.radPagina(document.getElementById('view'))")===undefined && [...mm.children].length===kids.length,'chamar de novo não perde nem duplica elementos');
}
console.log(`\n${ok} OK, ${falhas.length} FALHA`);
dom.window.close();process.exit(falhas.length?1:0);
