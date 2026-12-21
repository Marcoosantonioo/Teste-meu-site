import {JSDOM,VirtualConsole} from 'jsdom';
import fs from 'fs';
const sl=ms=>new Promise(r=>setTimeout(r,ms));
let ok=0,falhas=[];const t=(c,m)=>{if(c)ok++;else falhas.push(m);console.log((c?'OK   ':'FALHA')+' '+m)};
const html=fs.readFileSync('notch-panel.html','utf8').replace(/<script src="([^"]+)"><\/script>/g,(m,src)=>'<script>'+fs.readFileSync(src,'utf8')+'</script>');
const dom=new JSDOM(html,{url:'http://localhost:8000/n.html',runScripts:'dangerously',pretendToBeVisual:true,virtualConsole:new VirtualConsole(),
 beforeParse(w){w.fetch=()=>Promise.resolve({ok:false,status:500,json:async()=>({}),text:async()=>''});w.Audio=function(){return w.document.createElement('audio')};
   w.localStorage.setItem('diario_registros_v1',JSON.stringify([{id:'a1',date:'2026-01-01',time:'10:00',createdAt:'2026-01-01T10:00:00Z',updatedAt:'2026-01-02T00:00:00Z',history:[]}]));
   w.localStorage.setItem('diario_config_v1',JSON.stringify({pinHash:'SEGREDO',pinSalt:'SAL'}));}});
const w=dom.window;await sl(300);
// 1) backup inclui o diário (chave bruta) e exclui a configuração com PIN
const snap=JSON.parse(w.eval('bkSnapshot()'));
t(!!snap.data.diario_registros_v1 && snap.data.diario_registros_v1.includes('"a1"'),'backup inclui os lançamentos do diário');
t(!('diario_config_v1' in snap.data) && !JSON.stringify(snap).includes('SEGREDO'),'backup não inclui o PIN do diário');
// 2) restauração grava na chave bruta que o diario.html lê
w.eval("bkGrava('diario_registros_v1', JSON.stringify([{id:'b2',date:'2026-02-02',time:'09:00',updatedAt:'2026-02-02T00:00:00Z',history:[]}]))");
t(w.localStorage.getItem('diario_registros_v1').includes('"b2"'),'restauração grava na chave bruta do diário');
t(w.localStorage.getItem('notch:diario_registros_v1')===null,'nenhuma cópia com prefixo notch: é criada');
// 3) mesclagem: a versão com data mais recente vence, mesmo com menos histórico
const m=JSON.parse(JSON.stringify(w.eval("diarioMesclar({registros:[{id:'x',updatedAt:'2026-03-01T00:00:00Z',history:[]}],lixeira:[],config:{}},{registros:[{id:'x',updatedAt:'2026-02-01T00:00:00Z',history:[{},{},{}]}],lixeira:[],config:{}}).registros")));
t(m.length===1&&m[0].updatedAt==='2026-03-01T00:00:00Z','mesclagem: a edição mais recente vence (mesmo sem histórico extra)');
// 4) mesclagem: sem data, o histórico continua decidindo (comportamento anterior)
const m2=JSON.parse(JSON.stringify(w.eval("diarioMesclar({registros:[{id:'y',history:[{}]}],lixeira:[],config:{}},{registros:[{id:'y',history:[{},{}]}],lixeira:[],config:{}}).registros")));
t(m2[0].history.length===2,'sem data de alteração, vale o histórico mais longo');
// 5) ntfy: tópico curto é recusado; o gerador produz nome longo aceito
w.eval("S.tab='set';view()");await sl(40);
const inp=w.document.querySelector('#nfTopico');
if(inp){inp.value='curto';w.document.querySelector('[data-a="ntfySalvar"]').click();await sl(20);
 t(w.localStorage.getItem('notch:ntfy_topic')===null,'tópico com menos de 16 caracteres não é salvo');
 w.document.querySelector('[data-a="ntfyGerar"]').click();await sl(20);
 const gerado=w.document.querySelector('#nfTopico').value;
 t(gerado.length>=16&&/^[a-z0-9-]+$/.test(gerado),'gerador preenche um nome longo e válido ('+gerado.length+' caracteres)');
 w.document.querySelector('[data-a="ntfySalvar"]').click();await sl(20);
 t(w.localStorage.getItem('notch:ntfy_topic')===gerado,'tópico gerado é salvo');
} else t(false,'campo do tópico não apareceu em Ajustes');
// 6) importação por arquivo existe e valida
t(w.eval("typeof bkErr")==='function' && w.eval("document.getElementById('impf')")!==null,'importação: campo e função de mensagem presentes');
console.log(`\n${ok} OK, ${falhas.length} FALHA`);
dom.window.close();process.exit(falhas.length?1:0);
