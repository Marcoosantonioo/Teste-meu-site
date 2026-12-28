import {JSDOM,VirtualConsole} from 'jsdom';
import fs from 'fs';
const sl=ms=>new Promise(r=>setTimeout(r,ms));
let ok=0,falhas=[];const t=(c,m)=>{if(c)ok++;else falhas.push(m);console.log((c?'OK   ':'FALHA')+' '+m)};
const html=fs.readFileSync('diario.html','utf8').replace(/<link rel="stylesheet" href="([^"]+)">/g,'').replace('<script src="js/diario.js"></script>','<script>'+fs.readFileSync('js/mescla-registros.js','utf8')+'</script><script>'+fs.readFileSync('js/diario.js','utf8')+'</script>');
const vencedor={id:'r1',date:'2026-01-05',time:'10:00',place:'Versao antiga',createdAt:'2026-01-05T10:00:00Z',updatedAt:'2026-01-05T10:00:00Z',history:[]};
const dom=new JSDOM(html,{url:'http://localhost:8000/diario.html',runScripts:'dangerously',pretendToBeVisual:true,virtualConsole:new VirtualConsole(),
 beforeParse(w){Object.defineProperty(w,'crypto',{value:globalThis.crypto,configurable:true});w.TextEncoder=TextEncoder;w.TextDecoder=TextDecoder;w.localStorage.setItem('diario_registros_v1',JSON.stringify([vencedor]));w.localStorage.setItem('diario_lixeira_v1',JSON.stringify([{entry:{id:'t1',date:'2026-01-01',time:'08:00',place:'Apagada',createdAt:'2026-01-01T08:00:00Z',updatedAt:'2026-01-01T08:00:00Z',history:[]},deletedAt:new Date().toISOString()}]));w.URL.createObjectURL=(b)=>{w.__blob=b;return 'blob:teste'};w.URL.revokeObjectURL=()=>{};}});
const w=dom.window,d=w.document;await sl(200);
const importa=async(arr)=>{const f=new w.File([JSON.stringify(arr)],'b.json',{type:'application/json'});const inp=d.getElementById('importFile');Object.defineProperty(inp,'files',{value:[f],configurable:true});inp.dispatchEvent(new w.Event('change'));await sl(200);};
const mapa=()=>JSON.parse(w.localStorage.getItem('diario_registros_v1')||'[]');
// 2) edição mais recente no backup atualiza; a antiga é ignorada; nova entra
await importa([
  {...vencedor,place:'Versao nova',updatedAt:'2026-02-01T00:00:00Z',history:[{at:'2026-02-01T00:00:00Z',campos:['place']}]},
  {id:'r2',date:'2026-03-01',time:'09:00',place:'Nova',updatedAt:'2026-03-01T00:00:00Z',history:[]}
]);
let e=mapa();
t(e.find(x=>x.id==='r1').place==='Versao nova','backup com edição mais recente atualiza o lançamento');
t(e.some(x=>x.id==='r2'),'lançamento novo do backup é adicionado');
await importa([{...vencedor,place:'Versao velha',updatedAt:'2025-01-01T00:00:00Z'}]);
e=mapa();
t(e.find(x=>x.id==='r1').place==='Versao nova','backup com versão mais antiga não sobrescreve a atual');
// 4) resumo com contagens
const st=d.getElementById('formStatus');
t(!!st&&/adicionado/.test(st.textContent)&&/atualizado/.test(st.textContent)&&/ignorado/.test(st.textContent),'importação mostra resumo: adicionados, atualizados e ignorados');
t(/1 adicionado/.test(st.textContent)===false,'resumo do último import (sem novos) mostra 0 adicionados');
await importa([{id:'semdata'},{...vencedor,updatedAt:'2026-02-01T00:00:00Z'}]);
t(/ignorado/.test(d.getElementById('formStatus').textContent)&&/\b[1-9]\d* ignorado/.test(d.getElementById('formStatus').textContent),'entradas sem data são contadas como ignoradas');
// 5) aviso no backup geral quando o diário vai em claro
const aj=fs.readFileSync('js/notch-funcoes-01-inicio.js','utf8');
t(/Atenção: o diário está neste arquivo sem cifragem/.test(aj),'backup geral avisa quando o diário está no arquivo sem cifragem');
const importa2=async(f)=>{const inp=d.getElementById('importFile');Object.defineProperty(inp,'files',{value:[f],configurable:true});inp.dispatchEvent(new w.Event('change'));};
// lixeira no backup e ida e volta (item 1), e backup comum sem marcar lastBackup (item 3)
const lerBlob=(b)=>new Promise(r=>{const fr=new w.FileReader();fr.onload=()=>r(fr.result);fr.readAsText(b)});
{ const cfgAntes=JSON.parse(w.localStorage.getItem('diario_config_v1')||'{}');
  d.getElementById('exportJson')&&d.getElementById('exportJson').click();
  await sl(120);
  const comum=JSON.parse(await lerBlob(w.__blob));
  t(comum.formato==='diario-backup-v2'&&Array.isArray(comum.lancamentos)&&Array.isArray(comum.lixeira)&&comum.lixeira.length===1,'backup comum traz lançamentos e lixeira (formato v2)');
  t(!(JSON.parse(w.localStorage.getItem('diario_config_v1')||'{}').lastBackup),'backup comum não marca a data do último backup');
}
{ d.getElementById('backupPass').value='senha-forte-123';
  d.getElementById('exportEnc').click();
  await sl(500);
  const cif=JSON.parse(await lerBlob(w.__blob));
  t(cif.formato==='diario-cifrado-v1','backup cifrado gera o formato cifrado');
  // aparelho novo: página nova, armazenamento vazio
  const dom2=new JSDOM(html,{url:'http://localhost:8000/diario.html',runScripts:'dangerously',pretendToBeVisual:true,virtualConsole:new VirtualConsole(),
    beforeParse(w2){Object.defineProperty(w2,'crypto',{value:globalThis.crypto,configurable:true});w2.TextEncoder=TextEncoder;w2.TextDecoder=TextDecoder;w2.URL.createObjectURL=()=>'blob:x';w2.URL.revokeObjectURL=()=>{};}});
  const w2=dom2.window,d2=w2.document;await sl(200);
  d2.getElementById('backupPass').value='senha-forte-123';
  const inp2=d2.getElementById('importFile');Object.defineProperty(inp2,'files',{value:[new w2.File([JSON.stringify(cif)],'cifrado.json',{type:'application/json'})],configurable:true});inp2.dispatchEvent(new w2.Event('change'));
  await sl(700);
  const lix=JSON.parse(w2.localStorage.getItem('diario_lixeira_v1')||'[]');
  const lan=JSON.parse(w2.localStorage.getItem('diario_registros_v1')||'[]');
  t(lan.some(x=>x.id==='r1'),'ida e volta cifrada em aparelho novo: lançamentos voltam');
  t(lix.some(x=>x.entry&&x.entry.id==='t1'),'ida e volta cifrada em aparelho novo: a lixeira volta');
  t(/lixeira/.test(d2.getElementById('formStatus').textContent),'resumo da importação menciona a lixeira');
  dom2.window.close();
}
// item 2: limite de tamanho e validação por lançamento
{ const antes=w.localStorage.getItem('diario_registros_v1');
  const grande=new w.File([new Uint8Array(2*1024*1024+10)],'grande.json',{type:'application/json'});
  const inpG=d.getElementById('importFile');Object.defineProperty(inpG,'files',{value:[grande],configurable:true});inpG.dispatchEvent(new w.Event('change'));
  await sl(200);
  t(/maior que 2 MB/.test(d.getElementById('formError').textContent),'arquivo acima de 2 MB é recusado com mensagem');
  t(w.localStorage.getItem('diario_registros_v1')===antes,'arquivo recusado não altera os lançamentos');
}
{ await importa([
    {id:'v1',date:'2026-04-01',time:'10:00',place:'Valido',createdAt:'2026-04-01T10:00:00Z',updatedAt:'2026-04-01T10:00:00Z',history:[]},
    {id:'v2',date:'2026-04-02',time:'11:00',place:'Historico quebrado',updatedAt:'2026-04-02T11:00:00Z',history:'quebrado'}
  ]);
  const e=JSON.parse(w.localStorage.getItem('diario_registros_v1')||'[]');
  t(e.some(x=>x.id==='v1'),'lançamento válido é importado');
  t(!e.some(x=>x.id==='v2'),'lançamento com histórico inválido é ignorado, sem derrubar a tela');
  t(/1 ignorado/.test(d.getElementById('formStatus').textContent),'o resumo conta o lançamento ignorado');
}
// item 1: lixeira antiga é removida do armazenamento ao abrir a página
{ const velha={entry:{id:'antiga',date:'2026-01-01',time:'08:00',place:'Velha',createdAt:'2026-01-01T08:00:00Z',updatedAt:'2026-01-01T08:00:00Z',history:[]},deletedAt:new Date(Date.now()-40*864e5).toISOString()};
  const recente={entry:{id:'recente',date:'2026-01-02',time:'08:00',place:'Recente',createdAt:'2026-01-02T08:00:00Z',updatedAt:'2026-01-02T08:00:00Z',history:[]},deletedAt:new Date().toISOString()};
  const dom3=new JSDOM(html,{url:'http://localhost:8000/diario.html',runScripts:'dangerously',pretendToBeVisual:true,virtualConsole:new VirtualConsole(),
    beforeParse(w3){Object.defineProperty(w3,'crypto',{value:globalThis.crypto,configurable:true});w3.TextEncoder=TextEncoder;w3.TextDecoder=TextDecoder;w3.localStorage.setItem('diario_lixeira_v1',JSON.stringify([velha,recente]));}});
  const w3=dom3.window; await sl(300);
  const lixa=JSON.parse(w3.localStorage.getItem('diario_lixeira_v1')||'[]');
  t(!lixa.some(x=>x.entry.id==='antiga'),'lixeira: item com mais de 30 dias sai do armazenamento ao abrir');
  t(lixa.some(x=>x.entry.id==='recente'),'lixeira: item recente continua');
  t(/apagados/.test(w3.document.getElementById('formStatus').textContent),'o usuário é avisado quantos itens foram apagados');
  dom3.window.close();
}
console.log(`\n${ok} OK, ${falhas.length} FALHA`);
dom.window.close();process.exit(falhas.length?1:0);
