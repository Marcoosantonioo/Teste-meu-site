import {JSDOM,VirtualConsole} from 'jsdom';
import fs from 'fs';
import assert from 'node:assert/strict';
const sl=ms=>new Promise(r=>setTimeout(r,ms));
let ok=0,falhas=[];const t=(c,m)=>{if(c)ok++;else falhas.push(m);console.log((c?'OK   ':'FALHA')+' '+m)};
const erros=[];const vc=new VirtualConsole();vc.on('jsdomError',e=>erros.push(String(e.message)));
const html=fs.readFileSync('diario.html','utf8').replace(/<link rel="stylesheet" href="([^"]+)">/g,'').replace('<script src="js/mescla-registros.js"></script>','<script>'+fs.readFileSync('js/mescla-registros.js','utf8')+'</script>').replace('<script src="js/diario.js"></script>','<script>'+fs.readFileSync('js/diario.js','utf8')+'</script>');
const dom=new JSDOM(html,{url:'http://localhost:8000/diario.html',runScripts:'dangerously',pretendToBeVisual:true,virtualConsole:vc,
 beforeParse(w){Object.defineProperty(w,'crypto',{value:globalThis.crypto,configurable:true});w.TextEncoder=TextEncoder;w.TextDecoder=TextDecoder;w.URL.createObjectURL=(b)=>{w.__blob=b;return 'blob:x'};w.URL.revokeObjectURL=()=>{};}});
const w=dom.window,d=w.document;await sl(250);
const btn=d.getElementById('settingsBtn'),card=d.getElementById('settingsCard');
t(btn.getAttribute('aria-expanded')===null||btn.getAttribute('aria-expanded')==='false','botão começa com o cartão fechado');
btn.click(); await sl(60);
t(card.hidden===false,'clique abre o cartão de configurações');
t(btn.getAttribute('aria-expanded')==='true','botão informa aria-expanded=true');
t(d.activeElement&&d.activeElement.id==='settings-title','foco vai para o título do cartão de configurações');
btn.click(); await sl(40);
t(card.hidden===true&&btn.getAttribute('aria-expanded')==='false','segundo clique fecha e atualiza aria-expanded');
t(erros.length===0,'nenhum erro de execução ao abrir e fechar');
// sincronização: falhas automáticas deixam motivo registrado (fiação)
const n=fs.readFileSync('js/notch-funcoes-05-agrupamento-utilidades.js','utf8');
t((n.match(/diarioErro\(/g)||[]).length>=6,'as falhas da sincronização registram o motivo');
t(/Última sincronização falhou/.test(n),'o estado da sincronização mostra a última falha');
t(/diario_sync_erro'\,''\)/.test(n),'um sincronismo bem-sucedido limpa a falha anterior');
// exportação cifrada: erros e sucesso aparecem ao lado dos botões
{ const st=d.getElementById('backupStatus');
  d.getElementById('backupPass').value='curta';
  d.getElementById('exportEnc').click(); await sl(60);
  t(/10 caracteres/.test(st.textContent),'senha curta mostra o erro ao lado do botão');
  t(st.className.indexOf('error')>=0,'erro do backup vem marcado como erro');
  d.getElementById('backupPass').value='senha-forte-123';
  w.__blob=null; d.getElementById('exportEnc').click(); await sl(400);
  t(st.textContent==='Backup cifrado gerado.','senha válida mostra a confirmação ao lado do botão');
  t(!!w.__blob,'exportação cifrada gera o arquivo para download');
}
console.log(`\n${ok} OK, ${falhas.length} FALHA`);
dom.window.close(); process.exit(falhas.length?1:0);
