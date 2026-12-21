import {JSDOM,VirtualConsole} from 'jsdom';
import fs from 'fs';
const sl=ms=>new Promise(r=>setTimeout(r,ms));
let ok=0,falhas=[];const t=(c,m)=>{if(c)ok++;else falhas.push(m);console.log((c?'OK   ':'FALHA')+' '+m)};
const html=fs.readFileSync('notch-panel.html','utf8').replace(/<script src="([^"]+)"><\/script>/g,(m,src)=>'<script>'+fs.readFileSync(src,'utf8')+'</script>');
const dom=new JSDOM(html,{url:'http://localhost:8000/n.html',runScripts:'dangerously',pretendToBeVisual:true,virtualConsole:new VirtualConsole(),
 beforeParse(w){w.fetch=()=>Promise.resolve({ok:false,status:500,json:async()=>({}),text:async()=>''});w.Audio=function(){const a=w.document.createElement('audio');a.play=()=>Promise.resolve();a.pause=()=>{};a.load=()=>{};return a};
   w.localStorage.setItem('notch:rd_falhas',JSON.stringify(['https://e2.fm/s']));}});
const w=dom.window,d=w.document;await sl(300);
w.eval("RADIO.s.list=[{n:'Um',u:'https://e1.fm/s'},{n:'Dois',u:'https://e2.fm/s'},{n:'Três',u:'https://e3.fm/s'},{n:'Quatro',u:'https://e4.fm/s'}];RADIO.s.cur=0;S.tab='radio';view()");await sl(120);
const idsDaGrade=()=>{const g=d.querySelectorAll('#view .rad-todas .rad-card');const lista=g.length?g:d.querySelectorAll('#view .rad-card');return [...lista].map(c=>c.getAttribute('data-i'))};
const ordem=idsDaGrade();
t(ordem.length>=4,'grade mostra as emissoras');
t(ordem[ordem.length-1]==='1' || ordem.indexOf('1')>=ordem.length-1 || ordem.indexOf('1')===ordem.length-1,'emissora fora do ar (índice 1) vai para o fim');
t(JSON.stringify(ordem.filter(x=>x!=='1').slice(0,3))==='["0","2","3"]','as demais mantêm a ordem original');
const btn=d.querySelector('[data-a="radOcultarFora"]');
t(!!btn&&btn.getAttribute('aria-pressed')==='false','botão "Ocultar emissoras fora do ar" aparece com aria-pressed=false');
btn.click();await sl(120);
t(d.querySelector('[data-a="radOcultarFora"]').getAttribute('aria-pressed')==='true','ao tocar, aria-pressed vira true');
t(!idsDaGrade().includes('1'),'emissora fora do ar some quando oculta');
t(idsDaGrade().length===3,'só as emissoras no ar continuam na grade');
w.eval("rdPlay(2)");await sl(30);
t(w.eval('RADIO.s.i')===2,'tocar outra emissora usa o índice real (a ordem exibida não muda os índices)');
t(w.localStorage.getItem('notch:rd_ocultar_fora')==='1','preferência de ocultar fica salva');
// volta a mostrar no fim
d.querySelector('[data-a="radOcultarFora"]').click();await sl(120);
t(idsDaGrade().includes('1')&&idsDaGrade()[idsDaGrade().length-1]==='1','ao desmarcar, a emissora volta ao fim da lista');
// sem falhas, o botão não aparece
w.localStorage.setItem('notch:rd_falhas','[]');w.eval("view()");await sl(60);
t(!d.querySelector('[data-a="radOcultarFora"]'),'sem emissora fora do ar, o botão não aparece');
console.log(`\n${ok} OK, ${falhas.length} FALHA`);
dom.window.close();process.exit(falhas.length?1:0);
