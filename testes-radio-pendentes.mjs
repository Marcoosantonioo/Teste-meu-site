import {JSDOM,VirtualConsole} from 'jsdom';
import fs from 'fs';
const sl=ms=>new Promise(r=>setTimeout(r,ms));
let ok=0,falhas=[];const t=(c,m)=>{if(c)ok++;else falhas.push(m);console.log((c?'OK   ':'FALHA')+' '+m)};
const html=fs.readFileSync('notch-panel.html','utf8').replace(/<script src="([^"]+)"><\/script>/g,(m,src)=>'<script>'+fs.readFileSync(src,'utf8')+'</script>');
const dom=new JSDOM(html,{url:'http://localhost:8000/n.html',runScripts:'dangerously',pretendToBeVisual:true,virtualConsole:new VirtualConsole(),
 beforeParse(w){w.fetch=()=>Promise.resolve({ok:false,status:500,json:async()=>({}),text:async()=>''});w.Audio=function(){const a=w.document.createElement('audio');a.play=()=>Promise.resolve();a.pause=()=>{};a.load=()=>{};return a}}});
const w=dom.window,d=w.document;await sl(300);
// funções puras
t(w.eval("radGeneroBase('Lo-fi · beats')")==='Lo-fi','gênero "Lo-fi · beats" vira "Lo-fi"');
t(w.eval("radGeneroBase('Rock, Pop')")==='Rock','gênero com vírgula usa o primeiro');
t(w.eval("radGeneroBase('')")==='','gênero vazio fica vazio');
t(w.eval("radUnicos([[{n:'A',u:'https://x/1'},0],[{n:'B',u:'https://x/1'},1],[{n:'C',u:'https://x/2'},2]]).length")===2,'mesmo endereço aparece uma vez');
t(w.eval("radUnicos([[{n:'Rádio Luz',u:'https://x/1'},0],[{n:'radio luz',u:'https://x/2'},1]]).length")===1,'mesmo nome (sem acento e maiúsculas) aparece uma vez');
t(w.eval("radUnicos([[{n:'Antena 1',u:'https://x/1'},0],[{n:'Antena 1 FM',u:'https://x/2'},1]]).length")===2,'nomes diferentes com endereços diferentes são mantidos');
// lista com nove gêneros
const gens=['Rock','Pop','MPB','Notícias','Lo-fi · beats','Lo-fi · foco','Jazz','Clássica','Sertanejo'];
w.eval("RADIO.s.list=["+gens.map((g,k)=>`{n:'E${k}',u:'https://e${k}.fm/s',g:'${g}'}`).join(',')+"];RADIO.s.cur=0;RADIO.s.favs=[];RADIO.s.radSec='todas';RADIO.s.genTodos=false;S.tab='radio';view()");await sl(150);
const gt=d.querySelector('#view .rad-gen-tabs');
t(!!gt,'faixa de gêneros existe');
const chips=gt?[...gt.querySelectorAll('.chip')]:[];
t(chips.filter(c=>c.dataset.a==='radGen').length<=7,'mostra no máximo 6 gêneros e "Todos os gêneros"');
t(!chips.some(c=>c.dataset.a==='radSec'&&c.dataset.s==='favs'),'a faixa de gêneros não repete o botão Favoritas');
t(!!gt&&!!gt.querySelector('[data-a="radGenMais"]'),'há o botão "Ver todos os gêneros"');
const labels=chips.filter(c=>c.dataset.a==='radGen').map(c=>c.textContent.trim());
t(labels.includes('Todos os gêneros')&&!labels.includes('Todas'),'o primeiro chip é "Todos os gêneros", sem repetir "Todas"');
t(labels.includes('Lo-fi')&&!labels.some(l=>l.includes('beats')),'subgêneros Lo-fi aparecem como um só gênero');
const mais=gt&&gt.querySelector('[data-a="radGenMais"]');
if(mais){mais.click();await sl(120);
 const ag=d.querySelector('#view .rad-gen-tabs [data-a="radGenMais"]');
 t(!!ag&&ag.getAttribute('aria-expanded')==='true','"Ver todos" expande e marca aria-expanded');
 t(d.querySelectorAll('#view .rad-gen-tabs [data-a="radGen"]').length>=8,'depois de expandir, mostra todos os gêneros');}
// Parecidas: sem repetição e com nome completo no título
w.eval("RADIO.s.list=[{n:'Alfa Rock',u:'https://a.fm/s',g:'Rock'},{n:'Alfa Rock',u:'https://a2.fm/s',g:'Rock'},{n:'Beta Rock',u:'https://a.fm/s',g:'Rock'},{n:'Gama Rock Muito Longo Nome Da Emissora Para Testar',u:'https://g.fm/s',g:'Rock'},{n:'Atual',u:'https://atual.fm/s',g:'Rock'}];RADIO.s.cur=4;RADIO.s.i=4;RADIO.s.on=true;S.tab='radio';view()");await sl(150);
const pl=[...d.querySelectorAll('#view .rad-parecidas-lista .chip')];
const nomesP=pl.map(c=>c.textContent.trim());
t(new Set(pl.map(c=>c.dataset.i)).size===pl.length,'Parecidas não repete a mesma emissora');
t(!(nomesP.filter(n=>n==='Alfa Rock').length>1),'Parecidas não repete o mesmo nome');
const longo=pl.find(c=>/Gama/.test(c.textContent));
t(!!longo&&longo.getAttribute('title')==='Gama Rock Muito Longo Nome Da Emissora Para Testar','nome longo tem o nome completo no título');
const css=fs.readFileSync('estilo/radio.css','utf8');
t(/rad-parecidas-lista \.chip\{[^}]*text-overflow:ellipsis/.test(css),'CSS tem reticências nos chips de Parecidas');
console.log(`\n${ok} OK, ${falhas.length} FALHA`);
dom.window.close();process.exit(falhas.length?1:0);
