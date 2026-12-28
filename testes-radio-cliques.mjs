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
w.eval("window.__rp=[];const _p=rdPlay;rdPlay=function(i){window.__rp.push(i);return _p.apply(this,arguments)}");
const ev=(tipo,el,x=0)=>{const e=new w.Event(tipo,{bubbles:true,cancelable:true});Object.defineProperty(e,'clientX',{value:x});Object.defineProperty(e,'pointerType',{value:'touch'});el.dispatchEvent(e)};
const filtro=(a)=>{d.querySelector('[data-a="'+a+'"]').click();return sl(120)};
// toque numa emissora da grade "Todas"
const primeiro=d.querySelector('#view .rad-card');
ev('pointerdown',primeiro,100);ev('pointerup',primeiro,100);
t(!d.querySelector('.arrastando'),'após soltar um toque simples, nada fica marcado como arrastando');
primeiro.click();await sl(80);
t(w.eval('window.__rp').length===1,'toque numa emissora da grade toca a emissora');
// filtro Favoritas: toque numa favorita
w.eval("window.__rp=[]");await filtro('radFiltroFavs');
const fav=d.querySelector('#view .rad-card');
t(!!fav&&fav.getAttribute('data-i')==='1','filtro Favoritas mostra só a favorita');
ev('pointerdown',fav,100);ev('pointerup',fav,100);fav.click();await sl(80);
t(w.eval('window.__rp').includes(1),'toque numa favorita toca a emissora');
// filtro Ouvidas recentemente: a emissora ouvida (índice 2) vem primeiro
w.eval("window.__rp=[]");await filtro('radFiltroOuvidas');
const ouv=d.querySelector('#view .rad-card');
t(!!ouv&&ouv.getAttribute('data-i')==='2','Ouvidas recentemente mostra a emissora ouvida primeiro');
ouv.click();await sl(80);
t(w.eval('window.__rp').includes(2),'toque numa ouvida recente toca a emissora');
console.log(`\n${ok} OK, ${falhas.length} FALHA`);
dom.window.close();process.exit(falhas.length?1:0);
