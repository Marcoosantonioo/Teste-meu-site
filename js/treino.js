/* Treino — funções da aba Treino (separadas de notch.js).
   Usa as funções globais de notch.js (ls, say, view, gj, msOn...). As chaves de armazenamento
   (treino_*) são as mesmas de antes, por isso os dados registrados continuam disponíveis. */

function trEx(){try{return JSON.parse(ls.get('treino_ex')||'[]')||[]}catch(_){return []}}

function trHist(){try{return JSON.parse(ls.get('treino_hist')||'[]')||[]}catch(_){return []}}

function trAtual(){try{return JSON.parse(ls.get('treino_atual')||'null')||{nome:'',data:feriadoChave(new Date()),series:[]}}catch(_){return {nome:'',data:feriadoChave(new Date()),series:[]}}}

function trSalvarAtual(a){ls.set('treino_atual',JSON.stringify(Object.assign({},a,{em:Date.now()})))}

function trVolume(series){return series.reduce((t,x)=>t+(x.reps*x.kg),0)}

function trCartao(titulo,corpo){return '<section class="tr-card"><h2 class="tr-h">'+titulo+'</h2>'+corpo+'</section>'}

function trProgressoHtml(){const ex=S.trProg||(trEx()[0]||'');if(!ex)return '<p class="sub">Cadastre um exercício na lista de exercícios e registre séries para ver a evolução.</p>';
 const sess=trHist().filter(s=>s.series.some(x=>x.ex===ex)).sort((a,b)=>((a.data||'')<(b.data||'')?-1:(a.data||'')>(b.data||'')?1:((a.id||0)-(b.id||0)))).slice(-10);
 if(!sess.length)return '<p class="sub">Ainda não há registros de '+esc(ex)+'.</p>';
 const max=Math.max(...sess.map(s=>Math.max(...s.series.filter(x=>x.ex===ex).map(x=>x.kg))),1);
 const sel=Math.min(sess.length-1,S.trProgPt==null?sess.length-1:S.trProgPt);const sd=sess[sel];const sdSer=sd.series.filter(x=>x.ex===ex);
  const det='<p class="sub" role="status" style="margin:0.5rem 0 0">Treino de '+esc(sd.data.split('-').reverse().join('/'))+': '+sdSer.length+' série(s): '+sdSer.map(x=>x.reps+'×'+x.kg+' kg').join(', ')+'. Maior carga: '+Math.max(...sdSer.map(x=>x.kg))+' kg.</p>';
  return '<div class="tr-bars" role="list" tabindex="0" aria-label="Carga máxima por treino de '+esc(ex)+'">'+sess.map((s,k)=>{const kg=Math.max(...s.series.filter(x=>x.ex===ex).map(x=>x.kg));return '<div role="listitem"><button type="button" class="tr-bar" data-a="trprogpt" data-i="'+k+'" aria-pressed="'+(k===sel)+'" aria-label="Treino de '+esc(s.data)+': maior carga '+kg+' kg"><span class="tr-bv">'+kg+' kg</span><span class="tr-bb" style="height:'+Math.max(6,Math.round(kg/max*100))+'%"></span><span class="tr-bd">'+esc(s.data.slice(5))+'</span></button></div>'}).join('')+'</div>'+det}

function trHistHtml(h){const lim=S.histLim||30;const q=livNorm(S.trHistBusca||'');const per=S.trHistPer||'todos';const corte=Date.now()-30*864e5;
 const filtrado=h.map((s,i)=>[s,i]).filter(([s])=>(per==='todos'||(typeof s.id==='number'&&s.id>=corte))&&(!q||s.series.some(x=>livNorm(x.ex).includes(q))));
 const lista=filtrado.slice(0,lim).map(([s,i])=>'<li><div><b>'+esc(s.nome||'Treino')+'</b><div class="sub" style="font-size:0.8rem">'+esc(s.data)+' · '+s.series.length+' séries · '+Math.round(trVolume(s.series))+' kg</div><details class="dt"><summary>Ver séries</summary><ul class="sub" style="font-size:0.8rem;margin:0.25rem 0 0 1rem">'+s.series.map(x=>'<li>'+esc(x.ex)+' · '+x.reps+' reps · '+x.kg+' kg</li>').join('')+'</ul></details></div><button type="button" class="chip tr-mini" data-a="trsessdel" data-i="'+i+'" aria-label="Apagar treino de '+esc(s.data)+'">×</button></li>').join('');
 const controles='<div class="tr-form" style="margin:0 0 0.5rem"><label>Buscar exercício<input type="search" value="'+esc(S.trHistBusca||'')+'" data-a="trHistBusca"></label><label>Período<select data-a="trHistPer"><option value="todos"'+(per==='todos'?' selected':'')+'>Todo o histórico</option><option value="30"'+(per==='30'?' selected':'')+'>Últimos 30 dias</option></select></label></div>';
 const mais=filtrado.length>lim?'<div class="tr-acoes"><button type="button" class="chip" data-a="histMais">Mostrar mais '+Math.min(30,filtrado.length-lim)+' (de '+filtrado.length+')</button></div>':'';
 return trCartao('Histórico',h.length?controles+(lista?'<ul class="tr-lista">'+lista+'</ul>':'<p class="sub">Nenhum treino corresponde a este filtro.</p>')+mais:'<p class="sub">Nenhum treino salvo ainda. Adicione séries em Treino de hoje e toque em Salvar treino.</p>')}

function trDetalhes(titulo,html){return '<details class="dt" style="margin:0.5rem 0"><summary>'+titulo+'</summary>'+html+'</details>'}

function trExemplosHtml(){return '<details class="dt" id="trExemplos"><summary>Exemplos de plano semanal e treino em casa</summary><p class="sub" style="margin:0.25rem 0 0.5rem">Exemplos fixos como ponto de partida. Adapte às suas necessidades e limitações.</p>'+trPlanoHtml()+trCasaHtml()+'</details>'}

/* Tema da aba Treinos: classifica pelo fundo realmente pintado na tela (não pela configuração),
   para que os tokens --tr-txt/--tr-mute/--tr-card sempre combinem com o fundo (WCAG 1.4.3). */
function trLuminancia(cor){
  const m=/rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)/i.exec(String(cor||''));
  if(!m)return null;
  return (0.2126*(+m[1])+0.7152*(+m[2])+0.0722*(+m[3]))/255;
}

function trAplicarTema(){
  try{
    const notch=document.getElementById('notch')||document.body;
    let cor=getComputedStyle(notch).backgroundColor;
    // fundo transparente: usa o fundo do body
    if(/rgba\(\s*0,\s*0,\s*0,\s*0\s*\)|transparent/.test(cor))cor=getComputedStyle(document.body).backgroundColor;
    const L=trLuminancia(cor);
    document.documentElement.dataset.trTema=(L!==null&&L>0.6)?'claro':'escuro';
  }catch(_){document.documentElement.dataset.trTema='escuro'}
}

function treinoView(){trAplicarTema();const ex=trEx(),a=trAtual(),h=trHist();const editando=(S.trEdit!=null&&a.series[S.trEdit])||null;
 const opts=ex.map((e,_i)=>'<option value="'+esc(e)+'">'+esc(e)+'</option>').join('');
 const series=a.series.map((x,i)=>'<li class="tr-set"><span class="tr-sx">'+esc(x.ex)+'</span><span>'+x.reps+' reps</span><span>'+x.kg+' kg</span><button type="button" class="chip tr-mini" data-a="trsetedit" data-i="'+i+'" aria-label="Editar série de '+esc(x.ex)+'">Editar</button><button type="button" class="chip tr-mini" data-a="trsetdel" data-i="'+i+'" aria-label="Remover série">×</button></li>').join('');
 const vol=trVolume(a.series);
 const novo=trCartao('Treino de hoje','<div class="tr-form"><label>Nome do treino<input id="trNome" value="'+esc(a.nome)+'" placeholder="Ex.: Peito e tríceps" autocomplete="off"></label><label>Data<input id="trData" type="date" value="'+esc(a.data)+'"></label></div>'+
   (ex.length?'<div class="tr-form"><label>Exercício<select id="trEx">'+(S.trUltima?opts.replace('value="'+esc(S.trUltima.ex)+'"','value="'+esc(S.trUltima.ex)+'" selected'):opts)+'</select></label><label>Repetições<input id="trReps" type="number" inputmode="numeric" min="1" max="200" value="'+(editando?editando.reps:(S.trUltima?S.trUltima.reps:10))+'"></label><label>Peso (kg)<input id="trKg" type="number" inputmode="decimal" min="0" step="0.5" value="'+(editando?editando.kg:(S.trUltima?S.trUltima.kg:0))+'"></label></div><div class="tr-acoes">'+(editando?'<button type="button" class="chip" data-a="trsetsave">Salvar alteração</button><button type="button" class="chip" data-a="trsetcancel">Cancelar edição</button>':'<button type="button" class="chip" data-a="trset">Adicionar série</button>')+''+(a.series.length?'<button type="button" class="chip" data-a="trRepetir">Repetir última série</button>':'')+'</div>':'<p class="sub">Cadastre seus exercícios abaixo para registrar séries.</p>')+
   '<ol class="tr-sets" aria-label="Séries registradas">'+(series||'<li class="sub">Nenhuma série ainda.</li>')+'</ol><p class="sub" role="status" style="margin:0.25rem 0">'+(a.series.length?'Em andamento: '+a.series.length+' série(s) registrada(s) neste aparelho. Pendente: este treino ainda não foi salvo no histórico.':(S.trSalvoEm&&Date.now()-S.trSalvoEm<6e5?'Concluído: treino salvo no histórico.':'Nenhuma série registrada.'))+'</p><div class="tr-resumo"><span><b>'+a.series.length+'</b> séries</span><span title="Soma de repetições × carga informada. Séries com 0 kg não entram no cálculo."><b>'+Math.round(vol)+'</b> kg (repetições × carga)</span></div><div class="tr-acoes"><button type="button" class="chip" data-a="trfim" '+(a.series.length?'':'disabled')+'>Salvar treino</button></div>');
 const biblioteca=trCartao('Meus exercícios','<div class="tr-form"><label>Novo exercício<input id="trNovoEx" placeholder="Ex.: Supino reto" autocomplete="off"></label></div><div class="tr-acoes"><button type="button" class="chip" data-a="trexadd">Adicionar exercício</button></div><ul class="tr-lista">'+(ex.map((e,i)=>'<li><span>'+esc(e)+'</span><button type="button" class="chip tr-mini" data-a="trexdel" data-i="'+i+'" aria-label="Remover '+esc(e)+'">×</button></li>').join('')||'<li class="sub">Nenhum exercício cadastrado.</li>')+'</ul>');
 const prog=trCartao('Evolução de carga','<div class="tr-form"><label>Exercício<select id="trProgEx" data-a="trprogsel">'+ex.map(e=>'<option value="'+esc(e)+'"'+(e===(S.trProg||ex[0])?' selected':'')+'>'+esc(e)+'</option>').join('')+'</select></label></div><p class="sub" style="margin:0 0 0.4rem">Maior carga registrada por treino (até 10 sessões).</p>'+trProgressoHtml());
  const hist=trHistHtml(h);
return '<h1 class="ttl">Treinos</h1><p class="sub tr-intro">Registre exercícios, repetições e peso. Seus dados ficam salvos no aparelho.</p><div class="tr-grid">'+guiaHtml()+novo+cardioHtml()+pesoHtml()+prog+hist+trDetalhes('Metas por exercício',trMetasHtml())+trDetalhes('Lista de exercícios',biblioteca)+trExemplosHtml()+trSyncHtml()+'</div>'}

function trTopoReps(r){const n=(String(r||'').match(/\d+/g)||[]).map(Number);return n.length?Math.max(...n):12}

function trSugestaoCarga(ex,hist){hist=hist||trHist();const m=trMetas()[ex]||{};const sets=m.s||3,topo=trTopoReps(m.r);const ult=hist.find(s=>Array.isArray(s.series)&&s.series.some(x=>x.ex===ex));if(!ult)return null;const ser=ult.series.filter(x=>x.ex===ex);const kg=Math.max(...ser.map(x=>+x.kg||0));const ok=ser.length>=sets&&ser.slice(0,sets).every(x=>(+x.reps||0)>=topo);return {kg,topo,sets,sugerido:ok?Math.round((kg+GUIA_PASSO)*10)/10:null}}

function trDelLista(){try{const o=JSON.parse(ls.get('treino_del')||'{}');return o&&typeof o==='object'?o:{}}catch(_){return {}}}

function trExDelLista(){try{const o=JSON.parse(ls.get('treino_ex_del')||'{}');return o&&typeof o==='object'?o:{}}catch(_){return {}}}

function trExDelMarcar(n){const o=trExDelLista();o[n]=Date.now();ls.set('treino_ex_del',JSON.stringify(o))}

function trExDesmarcar(n){const o=trExDelLista();delete o[n];ls.set('treino_ex_del',JSON.stringify(o))}

function trMesclar(loc,rem){const arr=v=>Array.isArray(v)?v:[];
 const del=Object.assign({},(loc.del&&typeof loc.del==='object')?loc.del:{},(rem.del&&typeof rem.del==='object')?rem.del:{});
 const vivo=x=>x&&x.id!=null&&!del[String(x.id)];
 const uniao=(a,b)=>{const m=new Map();[...arr(a),...arr(b)].forEach(x=>{if(vivo(x)&&!m.has(String(x.id)))m.set(String(x.id),x)});return [...m.values()]};
 const hist=uniao(loc.hist,rem.hist).sort((a,b)=>(b.id||0)-(a.id||0)).slice(0,300);
 const cardio=uniao(loc.cardio,rem.cardio).slice(0,500);
 const exDel=Object.assign({},(loc.exDel&&typeof loc.exDel==='object')?loc.exDel:{},(rem.exDel&&typeof rem.exDel==='object')?rem.exDel:{});
 const ex=[...new Set([...arr(loc.ex),...arr(rem.ex)])].filter(n=>!exDel[n]);
 const emOf=x=>(x&&+x.em)||0;
  const pm=new Map();[...arr(loc.peso),...arr(rem.peso)].forEach(x=>{if(!x||!x.d)return;const c=pm.get(x.d);if(!c||emOf(x)>emOf(c))pm.set(x.d,x)});
  const peso=[...pm.values()].sort((a,b)=>a.d<b.d?-1:1).slice(-365);
  const mL=(loc.metas&&typeof loc.metas==='object')?loc.metas:{},mR=(rem.metas&&typeof rem.metas==='object')?rem.metas:{};
  const metas={};new Set([...Object.keys(mL),...Object.keys(mR)]).forEach(k=>{const a=mL[k],b=mR[k];metas[k]=!b?a:!a?b:(emOf(b)>emOf(a)?b:a)});
  const aL=(loc.atual&&typeof loc.atual==='object')?loc.atual:{},aR=(rem.atual&&typeof rem.atual==='object')?rem.atual:null;
  const atual=!aR?aL:(emOf(aR)>emOf(aL)?aR:aL);
  return {hist,ex,cardio,del,exDel,peso,metas,atual}}

function trDelMarcar(id){const o=trDelLista();o[String(id)]=Date.now();const k=Object.keys(o);if(k.length>2000)k.sort((a,b)=>o[a]-o[b]).slice(0,k.length-2000).forEach(x=>delete o[x]);ls.set('treino_del',JSON.stringify(o))}

let trSyncEmAndamento=false;

function trSyncHtml(){const on=msOn();return trCartao('Sincronização','<p class="sub" style="margin:0 0 0.5rem">'+(on?'Sincroniza com o OneDrive o histórico de treinos, a lista de exercícios, o cardio e as exclusões, mesclando entre aparelhos.':'Para sincronizar, ative o backup OneDrive em Ajustes. Os treinos continuam salvos neste aparelho.')+(trSyncEmAndamento?' Sincronizando…':(S.trSyncAt?' Última sincronização às '+hm(S.trSyncAt)+'.':(on?' Ainda não sincronizado nesta sessão.':'')))+(S.trSyncErr?' Falha na última sincronização. Tente novamente.':'')+'</p><div class="tr-acoes" style="margin:0"><button type="button" class="chip" data-a="trsync"'+(on?'':' disabled')+'>Sincronizar treinos</button>'+(on?'':'<button type="button" class="chip" data-a="irAjustes">Abrir Ajustes</button>')+'</div>')}

async function trSyncNuvem(auto){if(!msOn()||trSyncEmAndamento)return;trSyncEmAndamento=true;window._trBusy=true;
 try{if(!await msEnsure())return;
  const r=await gj('/me/drive/special/approot:/treinos.json:/content');
  if(!r.ok&&r.status!==404){S.trSyncErr=true;syncMarcarErro('Não foi possível ler os treinos do OneDrive');if(!auto)say('Falha ao ler os treinos do OneDrive. Nada foi alterado. Tente novamente.');if(S.tab==='treino')view();return}
  const rem=(r.ok&&r.j&&typeof r.j==='object')?r.j:{};
  const {hist,ex,cardio,del,exDel,peso,metas,atual}=trMesclar({hist:trHist(),ex:trEx(),cardio:cardioLista(),del:trDelLista(),exDel:trExDelLista(),peso:pesoLista(),metas:trMetas(),atual:trAtual()},rem);
  ls.set('treino_hist',JSON.stringify(hist));ls.set('treino_ex',JSON.stringify(ex));ls.set('treino_cardio',JSON.stringify(cardio));ls.set('treino_del',JSON.stringify(del));ls.set('treino_ex_del',JSON.stringify(exDel));ls.set('peso',JSON.stringify(peso));ls.set('treino_metas',JSON.stringify(metas));ls.set('treino_atual',JSON.stringify(atual));
  const w=await gj('/me/drive/special/approot:/treinos.json:/content',{method:'PUT',body:JSON.stringify({hist,ex,cardio,del,exDel,peso,metas,atual}),headers:{'Content-Type':'application/json'}});
  if(!w.ok){if(!auto)say('Ative o backup OneDrive em Ajustes para sincronizar os treinos');return}
  S.trSyncAt=Date.now();S.trSyncErr=false;syncMarcarOk();if(S.tab==='treino')view();if(!auto)syncOk('Treinos sincronizados')
 }catch(e){S.trSyncErr=true;syncMarcarErro(erroCatch(e,'os treinos'));if(!auto)say(erroCatch(e,'os treinos'))}finally{trSyncEmAndamento=false;window._trBusy=false;if(S.tab==='treino')view()}}

function trPlanoHtml(){return trCartao('Exemplo de plano semanal','<div class="tr-tabwrap"><table class="tr-tab"><caption class="sub" style="text-align:left;margin-bottom:0.4rem">Rotina da semana</caption><thead><tr><th scope="col">Dia</th><th scope="col">Treino</th><th scope="col">Como fazer</th></tr></thead><tbody>'+TR_PLANO.map(([d,t,c])=>'<tr><th scope="row">'+esc(d)+'</th><td>'+esc(t)+'</td><td>'+esc(c)+'</td></tr>').join('')+'</tbody></table></div>')}

function trCasaHtml(){const lista=a=>'<ol class="tr-passos">'+a.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ol>';
 return trCartao(esc(TR_CASA.titulo),'<p class="sub">'+esc(TR_CASA.nota)+'</p><details class="tr-det" open><summary><b>Treino A (corpo inteiro, terça)</b></summary>'+lista(TR_CASA.A)+'</details><details class="tr-det" open><summary><b>Treino B (corpo inteiro, quinta)</b></summary>'+lista(TR_CASA.B)+'</details><details class="tr-det"><summary><b>Cardio silencioso (substitui esteira e pular corda)</b></summary>'+lista(TR_CASA.cardio)+'</details>')}

const TR_MUSC_ALL=[].concat(...Object.values(TR_MUSC));

function trMetas(){try{const o=JSON.parse(ls.get('treino_metas')||'{}');return o&&typeof o==='object'?o:{}}catch(_){return {}}}

function trMetaTxt(ex){const m=trMetas()[ex]||{};const s=m.s||3,r=m.r||'6 a 12';return ex+' · '+s+' séries · '+r+' repetições'+(m.kg?' · '+m.kg+' kg':'')}

function trMetasHtml(){const m=trMetas();return trCartao('Séries, repetições e carga','<p class="sub" style="margin:0 0 0.5rem">Valores usados na lista de exercícios do Meu dia. Deixe em branco para usar o padrão (3 séries, 6 a 12 repetições).</p><div class="tr-tabwrap"><table class="tr-tab"><thead><tr><th scope="col">Exercício</th><th scope="col">Séries</th><th scope="col">Repetições</th><th scope="col">Carga (kg)</th></tr></thead><tbody>'+TR_MUSC_ALL.map((ex,i)=>{const v=m[ex]||{};return '<tr><th scope="row">'+esc(ex)+'</th><td><input id="mtS'+i+'" type="number" inputmode="numeric" min="1" max="10" value="'+esc(v.s||'')+'" placeholder="3" aria-label="Séries de '+esc(ex)+'"></td><td><input id="mtR'+i+'" value="'+esc(v.r||'')+'" placeholder="6 a 12" aria-label="Repetições de '+esc(ex)+'"></td><td><input id="mtK'+i+'" type="number" inputmode="decimal" min="0" step="0.5" value="'+esc(v.kg||'')+'" placeholder="0" aria-label="Carga de '+esc(ex)+'"></td></tr>'}).join('')+'</tbody></table></div><div class="tr-acoes"><button type="button" class="chip" data-a="metasSalvar">Salvar metas</button></div>')}

function treinoAlertaClima(){try{const d=WX.data;if(!d||!d.hourly||!d.hourly.time)return;const agora=new Date();
 diaLista().filter(it=>(it.tipo==='cardio'||it.tipo==='exercicio')&&it.h).forEach(it=>{const [hh,mm]=it.h.split(':').map(Number);const alvo=new Date();alvo.setHours(hh,mm||0,0,0);const dt=(alvo-agora)/60000;if(dt<0||dt>180)return;
  const k=feriadoChave(alvo)+'T'+String(hh).padStart(2,'0')+':00';const i=d.hourly.time.indexOf(k);if(i<0)return;const p=(d.hourly.precipitation_probability||[])[i];
  if(p>=50){const chave='tcl_'+it.id+'_'+k;if(!ls.get(chave)){ls.set(chave,'1');say('Chuva prevista perto de '+it.h+' ('+p+'%). Considere treinar em ambiente fechado')}}})}catch(_){}}
