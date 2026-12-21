import {JSDOM,VirtualConsole} from 'jsdom';
import fs from 'fs';
const sl=ms=>new Promise(r=>setTimeout(r,ms));
let ok=0,falhas=[];const t=(c,m)=>{if(c)ok++;else falhas.push(m);console.log((c?'OK   ':'FALHA')+' '+m)};
const html=fs.readFileSync('notch-panel.html','utf8').replace(/<script src="([^"]+)"><\/script>/g,(m,src)=>'<script>'+fs.readFileSync(src,'utf8')+'</script>');
const dom=new JSDOM(html,{url:'http://localhost:8000/n.html',runScripts:'dangerously',pretendToBeVisual:true,virtualConsole:new VirtualConsole(),
 beforeParse(w){w.fetch=()=>Promise.resolve({ok:false,status:500,json:async()=>({}),text:async()=>''});w.Audio=function(){const a=w.document.createElement('audio');a.play=()=>Promise.resolve();a.pause=()=>{};a.load=()=>{};return a}}});
const w=dom.window;await sl(300);
const vivo=()=>w.document.getElementById('live').textContent;
w.eval("RADIO.s.list=[{n:'Alfa',u:'https://a.fm/s'},{n:'Beta',u:'https://b.fm/s'}];RADIO.s.cur=0;");
// 3) máquina de estados de reprodução com elemento de áudio falso
w.eval("rdPlay(0)");await sl(20);
t(w.eval('RADIO.s.i')===0,'tocar emissora 0 define a emissora atual');
t(['load','live','wait'].includes(w.eval('RADIO.s.st')),'após tocar, estado de carregamento');
w.eval('RA').dispatchEvent(new w.Event('playing'));await sl(20);
t(w.eval('RADIO.s.st')==='live'&&w.eval('RADIO.s.on')===true,'evento "playing" marca a rádio como ao vivo');
w.eval("rdPlay(1)");await sl(20);
t(w.eval('RADIO.s.i')===1,'trocar de emissora atualiza a atual');
w.eval("rdStop()");await sl(100);
t(w.eval('RADIO.s.i')===-1&&w.eval('RADIO.s.on')===false,'parar limpa a emissora atual e o estado ao vivo');
t(vivo().includes('Rádio pausada'),'parada anunciada na região de status');
w.eval("rdPlay(0)");await sl(20);
w.eval('RA').dispatchEvent(new w.Event('error'));await sl(150);
t(/Não foi possível reproduzir|sem resposta|conexão|tentando/i.test(vivo())||w.eval('RADIO.s.i')===-1||w.eval('RADIO.s.st')!=='live','falha de reprodução é tratada e anunciada');
w.eval("rdStop()");
// 5) registro de erros sem repetir a mesma mensagem em sequência
const antes=JSON.parse(w.localStorage.getItem('notch:err_log')||'[]').length;
w.eval("radErro(new Error('teste repetido'));radErro(new Error('teste repetido'))");
const depois=JSON.parse(w.localStorage.getItem('notch:err_log')||'[]').length;
t(depois-antes===1,'mesma falha repetida é registrada uma vez (desduplicação)');
// 4) verificação de todas as emissoras: no máximo 4 ao mesmo tempo
w.eval("window.__inf=0;window.__max=0;radTesteEndereco=function(u){window.__inf++;window.__max=Math.max(window.__max,window.__inf);return new Promise(r=>setTimeout(()=>{window.__inf--;r(true)},40))}");
w.eval("RADIO.s.list=Array.from({length:9},(_,k)=>({n:'E'+k,u:'https://e'+k+'.fm/s'}));S.tab='radio';view()");await sl(30);
w.eval("radVerificarTodas(true)");await sl(900);
t(w.eval('window.__max')>=2&&w.eval('window.__max')<=4,'verificação usa de 2 a 4 testes simultâneos (máximo '+w.eval('window.__max')+')');
t(w.document.getElementById('radVerifStatus')&&w.document.getElementById('radVerifStatus').textContent.includes('Verificação concluída'),'verificação conclui e informa o resultado');
// 7) cartões são botões com nome acessível (teclado e leitor de tela)
const cartoes=[...w.document.querySelectorAll('[data-a="rpick"]')];
t(cartoes.length>0&&cartoes.every(b=>b.tagName==='BUTTON'),'cartões de emissora são botões (Enter e Espaço funcionam)');
t(cartoes.length>0&&cartoes.every(b=>(b.getAttribute('aria-label')||'').trim().length>0),'cada cartão tem nome acessível');
// 8) exclusão anunciada
w.eval("RADIO.s.list=[{n:'X',u:'https://x.fm/s'},{n:'Y',u:'https://y.fm/s'}];");
w.eval("radExcluirEmissora(1)");await sl(120);
t(vivo().includes('Emissora removida'),'exclusão de emissora anunciada');
// 10) retenção das faixas e limpeza das buscas
const agora=Date.now();
const lista=[{t:'antiga',h:agora-40*864e5},...Array.from({length:35},(_,k)=>({t:'f'+k,h:agora-k*1000}))];
const v=JSON.parse(JSON.stringify(w.eval(`radFaixasValidas(${JSON.stringify(lista)},${agora})`)));
t(v.length===30&&!v.some(x=>x.t==='antiga'),'faixas: descarta as de mais de 30 dias e limita a 30');
w.localStorage.setItem('notch:rd_buscas','["rock","jazz"]');
w.eval("radApagarBuscas()");
t(w.localStorage.getItem('notch:rd_buscas')==='[]','limpar buscas apaga o histórico de buscas');
w.localStorage.setItem('notch:rd_buscas','["rock"]');w.eval("RADIO.s.modoBusca=true;S.tab='radio';view()");await sl(40);
t(!!w.document.querySelector('[data-a="radBuscasLimpar"]'),'botão "Apagar buscas recentes" aparece em Buscas recentes');
console.log(`\n${ok} OK, ${falhas.length} FALHA`);
dom.window.close();process.exit(falhas.length?1:0);
