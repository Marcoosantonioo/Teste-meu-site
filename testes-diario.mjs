import {JSDOM,VirtualConsole} from 'jsdom';
import fs from 'fs';
const sl=ms=>new Promise(r=>setTimeout(r,ms));
let ok=0,falhas=[];const t=(c,m)=>{if(c)ok++;else falhas.push(m);console.log((c?'OK   ':'FALHA')+' '+m)};
// 1) estrutura e mudanças de código
const html=fs.readFileSync('diario.html','utf8');
t(!/<script(?![^>]*\bsrc=)[^>]*>/.test(html)&&!/<style/.test(html),'diario.html sem script nem estilo embutidos');
t(fs.existsSync('js/diario.js')&&fs.existsSync('estilo/diario.css'),'js/diario.js e estilo/diario.css existem');
const js=fs.readFileSync('js/diario.js','utf8');
t(js.includes('changed.length ? new Date()'),'data de alteração só muda quando há alteração');
t(js.includes('slice(-50)'),'histórico limitado a 50 itens');
t(js.includes('pass.length < 10'),'senha do backup cifrado tem mínimo de 10');
t(js.includes('function checkPin')&&js.includes('hashPinV2')&&js.includes('PBKDF2'),'PIN usa PBKDF2 com migração');
t(js.includes('diario_pin_falhas'),'limite de tentativas do PIN guardado no aparelho');
t(!js.includes('confirm("Apagar'),'esvaziar lixeira não usa confirm() nativo');
t(html.includes('id="liveRegion"')&&html.includes('role="status"'),'região de status viva presente');
const nf=fs.readFileSync('js/notch-funcoes-05-agrupamento-utilidades.js','utf8');
t(nf.includes('s1.length<10'),'senha de sincronização tem mínimo de 10');
// 2) comportamento no navegador
const legado=(salt,pin)=>{const s=salt+'|'+pin;let h=5381;for(let i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))|0;return (h>>>0).toString(36)};
const page=html.replace(/<link rel="stylesheet" href="([^"]+)">/g,'').replace('<script src="js/diario.js"></script>','<script>'+js+'</script>');
const cfg0={pinHash:legado('sal123','1234'),pinSalt:'sal123'};
const registro={id:'r1',date:'2026-01-05',time:'10:00',place:'LugarTesteXYZ',duration:'',createdAt:'2026-01-05T10:00:00Z',updatedAt:'2026-01-05T10:00:00Z',history:[]};
const vc=new VirtualConsole();const erros=[];vc.on('jsdomError',e=>erros.push(String(e.message)));
const dom=new JSDOM(page,{url:'http://localhost:8000/diario.html',runScripts:'dangerously',pretendToBeVisual:true,virtualConsole:vc,
 beforeParse(w){Object.defineProperty(w,'crypto',{value:globalThis.crypto,configurable:true});w.TextEncoder=TextEncoder;w.localStorage.setItem('diario_config_v1',JSON.stringify(cfg0));w.localStorage.setItem('diario_registros_v1',JSON.stringify([registro]))}});
const w=dom.window,d=w.document;await sl(300);
t(!d.getElementById('lock').hidden,'diário com PIN antigo começa bloqueado');
d.getElementById('unlockPin').value='9999';d.getElementById('unlockForm').dispatchEvent(new w.Event('submit',{cancelable:true}));await sl(600);
t(d.getElementById('unlockMsg').textContent==='PIN incorreto.','PIN errado mostra mensagem');
d.getElementById('unlockPin').value='1234';d.getElementById('unlockForm').dispatchEvent(new w.Event('submit',{cancelable:true}));await sl(900);
t(d.getElementById('lock').hidden===true,'PIN certo desbloqueia');
const cfg1=JSON.parse(w.localStorage.getItem('diario_config_v1'));
t(cfg1.pinV===2&&cfg1.pinHash!==cfg0.pinHash,'PIN antigo é convertido para PBKDF2 no primeiro acerto');
t(!w.localStorage.getItem('diario_pin_falhas'),'contador de tentativas zerado após acerto');
// bloqueio após 5 erros
w.localStorage.setItem('diario_config_v1',JSON.stringify(cfg1));
d.getElementById('lock').hidden=false;
for(let k=0;k<5;k++){d.getElementById('unlockPin').value='0000';d.getElementById('unlockForm').dispatchEvent(new w.Event('submit',{cancelable:true}));await sl(450);}
d.getElementById('unlockPin').value='1234';d.getElementById('unlockForm').dispatchEvent(new w.Event('submit',{cancelable:true}));await sl(450);
t(/Muitas tentativas/.test(d.getElementById('unlockMsg').textContent),'após 5 erros, o PIN certo fica bloqueado por um tempo');
// 3) atualização entre janelas
w.localStorage.setItem('diario_registros_v1',JSON.stringify([registro,{...registro,id:'r2',place:'OutroLugarABC'}]));
w.dispatchEvent(new w.StorageEvent('storage',{key:'diario_registros_v1'}));await sl(80);
t(d.body.textContent.includes('OutroLugarABC'),'mudança feita em outra janela aparece sem recarregar');
t(d.getElementById('liveRegion')!==null,'região de status existe na página');
t(erros.length===0,'sem erro de JavaScript na página ('+erros.length+')');
console.log(`\n${ok} OK, ${falhas.length} FALHA`);
dom.window.close();process.exit(falhas.length?1:0);
