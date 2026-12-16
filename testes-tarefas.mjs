import {JSDOM,VirtualConsole} from 'jsdom';
import fs from 'fs';
const sl=ms=>new Promise(r=>setTimeout(r,ms));
let ok=0,falhas=[];const t=(c,m)=>{if(c)ok++;else falhas.push(m);console.log((c?'OK   ':'FALHA')+' '+m)};
const html=fs.readFileSync('notch-panel.html','utf8').replace(/<script src="([^"]+)"><\/script>/g,(m,src)=>'<script>'+fs.readFileSync(src,'utf8')+'</script>');
function abrir(pre){
 const vc=new VirtualConsole();const errs=[];vc.on('jsdomError',e=>{if(!/Not implemented|Could not load/.test(e.message))errs.push(e.message)});
 const dom=new JSDOM(html,{url:'http://localhost:8000/n.html',runScripts:'dangerously',pretendToBeVisual:true,virtualConsole:vc,
  beforeParse(w){w.fetch=()=>Promise.resolve({ok:false,status:500,json:async()=>({}),text:async()=>''});w.Audio=function(){const a=w.document.createElement('audio');a.play=()=>Promise.resolve();a.pause=()=>{};a.load=()=>{};return a};
   if(pre)pre(w)}});
 return {w:dom.window,d:dom.window.document,dom,errs};
}
// 1) tarefa nova com caracteres especiais aparece igual no Kanban
{const {w,d,dom,errs}=abrir();await sl(300);
 w.eval("S.tasks.unshift({id:'zz1',t:'Ana & Bia <3 \"aspas\"',w:'',c:0,d:false,mod:Date.now()}); S.tab='kanban'; view();");await sl(50);
 const card=d.querySelector('.kb-card[data-kb="T:zz1"] .kb-ct');
 t(card&&card.textContent==='Ana & Bia <3 "aspas"','Kanban mostra "Ana & Bia <3 \\"aspas\\"" sem duplo escape');
 w.eval('save()');t(w.localStorage.getItem('notch:tasks').includes('Ana & Bia')&&!w.localStorage.getItem('notch:tasks').includes('&amp;'),'armazenamento guarda texto puro');
 t(errs.length===0,'sem erro de JavaScript ('+errs.length+')');
 dom.window.close();}
// 2) tarefa antiga (escapada no formato anterior) é migrada uma vez ao abrir
{const antiga=JSON.stringify([{id:'old1',t:'Ana &amp; Bia &lt;3',w:'',c:0,d:false,mod:1}]);
 const {w,d,dom}=abrir(w=>{w.localStorage.setItem('notch:tasks',antiga)});await sl(300);
 t(w.eval('S.tasks[0].t')==='Ana & Bia <3','tarefa antiga migrada para texto puro');
 t(w.localStorage.getItem('notch:tasks_raw')==='1','marca de migração gravada');
 w.eval("S.tab='kanban';view()");await sl(40);
 const card=d.querySelector('.kb-card[data-kb="T:old1"] .kb-ct');
 t(card&&card.textContent==='Ana & Bia <3','tarefa migrada aparece certa no Kanban');
 dom.window.close();}
// 3) a migração não roda de novo (não desfaz texto que o usuário escreveu com &amp;)
{const nova=JSON.stringify([{id:'n1',t:'literal &amp; digitado',w:'',c:0,d:false,mod:1}]);
 const {w,dom}=abrir(w=>{w.localStorage.setItem('notch:tasks',nova);w.localStorage.setItem('notch:tasks_raw','1')});await sl(300);
 t(w.eval('S.tasks[0].t')==='literal &amp; digitado','depois da migração o texto não é decodificado de novo');
 dom.window.close();}
// 4) seletor do Pomodoro escapa o texto
{const {w,dom}=abrir();await sl(300);
 w.eval("S.tasks.unshift({id:'p9',t:'<b>x</b>',w:'',c:0,d:false,mod:Date.now()});S.p.task='';");
 const html=w.eval("taskSel()");
 t(!html.includes('<b>x</b>')&&html.includes('&lt;b&gt;x&lt;/b&gt;'),'seletor do Pomodoro não interpreta HTML do texto');
 dom.window.close();}
console.log(`\n${ok} OK, ${falhas.length} FALHA`);
process.exit(falhas.length?1:0);
