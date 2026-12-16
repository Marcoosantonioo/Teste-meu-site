/* Treino — aba Treinos (separada de notch.js).
   Usa funções globais de notch.js: ls, S, say, view, esc, livNorm, gj, msOn, msEnsure, guiaHtml, cardioHtml,
   pesoHtml, cardioLista, pesoLista, diaLista, WX, GUIA_PASSO, TR_PLANO, TR_CASA, TR_MUSC, feriadoChave, hm,
   erroCatch, syncMarcarOk, syncMarcarErro, syncOk.
   Chaves treino_* são sincronizadas com o OneDrive: o notch.js agenda a sincronização sozinho ao gravá-las.
   Chaves trc_* são só deste aparelho (rascunhos, unidade, último sincronismo) e não disparam sincronização. */

const TR_PAGINA=30;
const TR_DESFAZER_MS=6000;
const TR_RETENCAO_MS=365*864e5;
const TR_KG_LB=0.45359237;
const TR_LB_KG=2.20462262;
const TR_SEGMENTOS=[['hoje','Hoje'],['evolucao','Evolução'],['historico','Histórico'],['plano','Planejamento']];
const TR_METRICAS=[['carga','Carga máxima'],['volume','Volume total'],['1rm','1RM estimado'],['reps','Repetições totais']];
const TR_METRICAS_TXT={carga:'Maior carga usada em um treino.',volume:'Soma de repetições × carga de todas as séries do exercício.',"1rm":'Estimativa da carga máxima de 1 repetição pela fórmula de Epley (carga × (1 + repetições ÷ 30)). Funciona melhor com 1 a 10 repetições.',reps:'Soma das repetições do exercício em cada treino.'};
const TR_PERIODOS=[['10','Últimas 10 sessões'],['30','Últimos 30 dias'],['90','Últimos 90 dias'],['todos','Todo o histórico']];
const TR_CHAVES=['treino_hist','treino_ex','treino_atual','treino_del','treino_ex_del','treino_reaberto','treino_metas','treino_modelos','trc_ex_info'];
const TR_DESTRUTIVAS={trsessdel:'Treino apagado do histórico.',trexdel:'Exercício removido da lista.',trsetdel:'Série removida.'};
const TR_MUSC_ALL=[].concat(...Object.values(TR_MUSC));

let trSyncEmAndamento=false;
let trAtualizacaoPronta=false;
let trMemoHist={chave:'',html:''};
let trMemoRec={chave:'',mapa:{}};

/* ---------- utilitários ---------- */

function trE(v){return esc(String(v==null?'':v))}

function trEx(){try{return JSON.parse(ls.get('treino_ex')||'[]')||[]}catch(_){return []}}

function trHist(){try{return JSON.parse(ls.get('treino_hist')||'[]')||[]}catch(_){return []}}

function trAtual(){try{return JSON.parse(ls.get('treino_atual')||'null')||{nome:'',data:feriadoChave(new Date()),series:[]}}catch(_){return {nome:'',data:feriadoChave(new Date()),series:[]}}}

function trSalvarAtual(a){ls.set('treino_atual',JSON.stringify(Object.assign({},a,{em:Date.now()})))}

function trVolume(series){return (series||[]).reduce((t,x)=>t+((+x.reps||0)*(+x.kg||0)),0)}

function trCartao(titulo,corpo){return '<section class="tr-card"><h2 class="tr-h">'+titulo+'</h2>'+corpo+'</section>'}

function trDetalhes(titulo,html){return '<details class="dt tr-det-bloco"><summary>'+titulo+'</summary>'+html+'</details>'}

function trISO(t){return t.getFullYear()+'-'+String(t.getMonth()+1).padStart(2,'0')+'-'+String(t.getDate()).padStart(2,'0')}

function trDataBR(iso){return String(iso||'').split('-').reverse().join('/')}

function trOrdenar(a,b){const da=a.data||'',db=b.data||'';return da<db?-1:da>db?1:((a.id||0)-(b.id||0))}

function trUnidade(){return ls.get('trc_unidade')==='lb'?'lb':'kg'}

function trConv(kg){const v=+kg||0;return Math.round((trUnidade()==='lb'?v*TR_LB_KG:v)*10)/10}

function trKgEntrada(v){return Math.round(v*TR_KG_LB*100)/100}

function trSerieTxt(x){const kg=+x.kg||0;const rpe=x.rpe!=null?' · RPE '+x.rpe:'';return kg?(x.reps+' × '+trConv(kg)+' '+trUnidade()+rpe):(x.reps+' reps · sem carga'+rpe)}


function trRascunho(){try{const o=JSON.parse(ls.get('trc_rascunho')||'{}');return o&&typeof o==='object'?o:{}}catch(_){return {}}}

function trRascunhoSalvar(k,v){const o=trRascunho();o[k]=v;ls.set('trc_rascunho',JSON.stringify(o))}

function trRascunhoLimpar(keys){const o=trRascunho();keys.forEach(k=>{delete o[k]});ls.set('trc_rascunho',JSON.stringify(o))}

function trReaberto(){try{return JSON.parse(ls.get('treino_reaberto')||'null')||null}catch(_){return null}}

function trModelos(){try{const a=JSON.parse(ls.get('treino_modelos')||'[]');return Array.isArray(a)?a:[]}catch(_){return []}}

function trModeloAtivo(){const id=ls.get('trc_modelo_ativo');return trModelos().find(m=>String(m.id)===String(id))||null}

function trDelLista(){try{const o=JSON.parse(ls.get('treino_del')||'{}');return o&&typeof o==='object'?o:{}}catch(_){return {}}}

function trExDelLista(){try{const o=JSON.parse(ls.get('treino_ex_del')||'{}');return o&&typeof o==='object'?o:{}}catch(_){return {}}}

function trMetas(){try{const o=JSON.parse(ls.get('treino_metas')||'{}');return o&&typeof o==='object'?o:{}}catch(_){return {}}}

function trMetaTxt(ex){const m=trMetas()[ex]||{};const s=m.s||3,r=m.r||'6 a 12';return ex+' · '+s+' séries · '+r+' repetições'+(m.kg?' · '+m.kg+' kg':'')}

/* ---------- desfazer e confirmação ---------- */

function trSnap(){const o={};TR_CHAVES.forEach(k=>{o[k]=ls.get(k)});return o}

function trMudou(snap){return TR_CHAVES.some(k=>ls.get(k)!==snap[k])}

function trRestaurarSnap(snap){TR_CHAVES.forEach(k=>{const v=snap[k];if(v==null)ls.del(k);else ls.set(k,v)})}

function trEsconderToast(){const t=document.getElementById('trToast');if(t)t.hidden=true}

function trToast(msg,comDesfazer){
  let t=document.getElementById('trToast');
  if(!t){t=document.createElement('div');t.id='trToast';t.className='tr-toast';t.setAttribute('role','status');document.body.appendChild(t)}
  t.innerHTML='<span>'+trE(msg)+'</span>'+(comDesfazer?'<button type="button" class="chip on tr-mini" data-tr="desfazer">Desfazer</button>':'');
  t.hidden=false;
  clearTimeout(window._trToastT);
  window._trToastT=setTimeout(trEsconderToast,comDesfazer?TR_DESFAZER_MS:4000);
}

function trMostrarDesfazer(msg,snap){window._trUndo={snap:snap,ate:Date.now()+TR_DESFAZER_MS};trToast(msg,true)}

function trDesfazer(){
  const u=window._trUndo;window._trUndo=null;clearTimeout(window._trToastT);trEsconderToast();
  if(!u||Date.now()>u.ate)return;
  trRestaurarSnap(u.snap);S.trEdit=null;view();say('Ação desfeita');
}

// confirmação em dois toques para botões que não têm confirmação nativa
function trConfirmarBotao(btn,fn,rotulo){
  if(!btn){fn();return}
  if(btn.dataset.trOk==='1'){btn.dataset.trOk='';clearTimeout(btn._trT);fn();return}
  btn.dataset.trOk='1';btn.dataset.trTxt=btn.textContent;btn.textContent=rotulo||'Confirmar?';btn.classList.add('tr-confirmar');
  trAnuncia('Toque de novo para confirmar: '+(rotulo||'Confirmar?'));
  btn._trT=setTimeout(()=>{btn.dataset.trOk='';btn.textContent=btn.dataset.trTxt||'';btn.classList.remove('tr-confirmar')},4000);
}

// versão para botões de notch.js: na primeira vez impede a ação; na segunda deixa passar
function trConfirmouBotao(e,b){
  if(b.dataset.trOk==='1'){b.dataset.trOk='';clearTimeout(b._trT);return true}
  e.stopImmediatePropagation();e.preventDefault();
  trConfirmarBotao(b,()=>{});
  return false;
}

// captura antes do notch.js: ajusta o peso (lb → kg), foco, rascunho e desfazer
function trCapturar(e){
  const b=e.target&&e.target.closest?e.target.closest('button[data-a]'):null;
  if(!b)return;
  const a=b.dataset.a;
  if(a==='histMais'){e.stopImmediatePropagation();e.preventDefault();S.histLim=(S.histLim||TR_PAGINA)+TR_PAGINA;view();return}
  if(TR_DESTRUTIVAS[a]){
    // exclusões: confirmação em dois toques e execução aqui; o notch.js não é chamado para elas
    if(!trConfirmouBotao(e,b))return;
    const i=parseInt(b.dataset.i,10);
    const snap=trSnap();
    if(a==='trsessdel')trExcluirSessao(i);
    else if(a==='trexdel')trExcluirExercicio(i);
    else trExcluirSerie(i);
    e.stopImmediatePropagation();
    trMostrarDesfazer(TR_DESTRUTIVAS[a],snap);
    trAtualizaTela();
    return;
  }
  if(a==='trset'||a==='trsetsave'){
    if(!trValidaFormulario(e))return;
    const sc=document.getElementById('trSemCarga');
    const kgEl=document.getElementById('trKg');
    if(sc&&sc.checked&&kgEl)kgEl.value='0';
    else if(trUnidade()==='lb'&&kgEl&&kgEl.value!==''){const v=parseFloat(String(kgEl.value).replace(',','.'));if(isFinite(v))kgEl.value=String(trKgEntrada(v))}
    const rpeEl=document.getElementById('trRpe');
    ls.set('trc_rpe_pendente',rpeEl&&rpeEl.value!==''?rpeEl.value:'');
    window._trFocar={id:'trReps',ate:Date.now()+2000};
    const n=trAtual().series.length;
    setTimeout(()=>{
      if(trAtual().series.length>n){trRpeAplicar();if(a==='trset')trDescansoIniciar()}
      else ls.del('trc_rpe_pendente');
      trRascunhoLimpar(['reps','kg','rpe']);
    },0);
    return;
  }
  if(a==='trfim'){
    const n=trHist().length;
    const obsEl=document.getElementById('trObs');
    ls.set('trc_obs_pendente',obsEl?obsEl.value:'');
    setTimeout(()=>{
      if(trHist().length>n){
        trFinalizarEdicao();
        trObsAplicar();
        trRascunhoLimpar(['nome','data','reps','kg','ex','rpe','obs','semCarga']);
      }else ls.del('trc_obs_pendente');
    },0);
    return;
  }
  if(a==='trexadd')setTimeout(()=>trRascunhoLimpar(['novoEx']),0);
}

/* ---------- catálogo de exercícios (wger, em português; dados CC-BY-SA 4.0) ----------
   Nomes, descrições e imagens vêm da API pública do wger (idioma 7 = português).
   O catálogo é guardado em IndexedDB: o sw.js apaga caches antigos a cada atualização. */

const TR_WGER_IDIOMA=7; // português no wger
const TR_WGER_URL='https://wger.de/api/v2/exerciseinfo/?language='+TR_WGER_IDIOMA+'&limit=100&format=json';
const TR_CAT_LIMITE=40;
const TR_CAT_CHAVE='catalogo_wger';

function trIdbAbrir(){return new Promise((ok,err)=>{
  if(typeof indexedDB==='undefined')return err(new Error('sem IndexedDB'));
  const r=indexedDB.open('treino-catalogo',1);
  r.onupgradeneeded=()=>{r.result.createObjectStore('kv')};
  r.onsuccess=()=>ok(r.result);
  r.onerror=()=>err(r.error);
})}

function trIdbLer(k){return trIdbAbrir().then(db=>new Promise((ok,err)=>{const q=db.transaction('kv').objectStore('kv').get(k);q.onsuccess=()=>ok(q.result||null);q.onerror=()=>err(q.error)}))}

function trIdbGravar(k,v){return trIdbAbrir().then(db=>new Promise((ok,err)=>{const t=db.transaction('kv','readwrite');t.objectStore('kv').put(v,k);t.oncomplete=()=>ok();t.onerror=()=>err(t.error)}))}

// Converte um item do wger para o formato usado na lista. Sem tradução em português, devolve null.
function trCatNormaliza(x){
  const trad=(x.translations||[]).find(t=>String(t.language)===String(TR_WGER_IDIOMA));
  const nome=trad&&trad.name?String(trad.name).trim():'';
  if(!nome)return null;
  const desc=trad&&trad.description?String(trad.description).replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim().slice(0,600):'';
  const imgs=Array.isArray(x.images)?x.images:[];
  const principal=imgs.find(i=>i&&i.is_main)||imgs[0];
  return {
    id:x.id,
    name:nome,
    muscles:(x.muscles||[]).map(m=>m&&m.name).filter(Boolean),
    equipment:(x.equipment||[]).map(e=>e&&e.name).filter(Boolean),
    image:principal&&principal.image?String(principal.image):'',
    instructions:desc?[desc]:[]
  };
}

// Baixa todas as páginas (seguindo o campo next) e devolve a lista normalizada
async function trCatBaixarTudo(btn){
  const lista=[];let url=TR_WGER_URL,paginas=0;
  while(url&&paginas<50){
    let r;
    try{r=await fetch(url)}catch(e){const err=new Error('rede');err.tipo='rede';throw err}
    if(!r.ok){const err=new Error('HTTP '+r.status);err.tipo='http';err.status=r.status;throw err}
    let d;
    try{d=await r.json()}catch(e){const err=new Error('json');err.tipo='formato';throw err}
    if(!d||!Array.isArray(d.results)){const err=new Error('formato');err.tipo='formato';throw err}
    d.results.forEach(x=>{const it=trCatNormaliza(x);if(it)lista.push(it)});
    url=d.next||null;paginas++;
    if(btn)btn.textContent='Baixando… '+lista.length;
  }
  return lista;
}

function trCatCarregar(){
  if(window._trCatMem||window._trCatChecado)return trCatAtualizar();
  if(window._trCatCarregando)return;
  window._trCatCarregando=true;
  trIdbLer(TR_CAT_CHAVE)
    .then(c=>{if(c&&Array.isArray(c.lista))window._trCatMem=c})
    .catch(()=>{})
    .then(()=>{window._trCatChecado=true;window._trCatCarregando=false;trCatAtualizar()});
}

function trCatBaixar(btn){
  if(btn){btn.disabled=true;btn.textContent='Baixando…'}
  trCatBaixarTudo(btn)
    .then(lista=>{
      if(!lista.length){const err=new Error('vazio');err.tipo='vazio';throw err}
      const cat={baixadoEm:Date.now(),lista:lista};
      window._trCatMem=cat;window._trCatChecado=true;
      return trIdbGravar(TR_CAT_CHAVE,cat)
        .catch(()=>say('Catálogo disponível só nesta sessão: o aparelho não permitiu guardá-lo'))
        .then(()=>{say('Catálogo pronto: '+lista.length+' exercícios em português');view()});
    })
    .catch(e=>{
      const t=e&&e.tipo;
      const msg=t==='rede'?'Não foi possível acessar o wger. Verifique a conexão. Se a conexão estiver boa, o navegador pode estar bloqueando o acesso ao site (CORS).'
        :t==='http'?'O wger respondeu com erro '+e.status+'. Tente mais tarde.'
        :t==='formato'?'O wger respondeu em um formato inesperado. Avise o desenvolvedor.'
        :t==='vazio'?'Nenhum exercício em português foi encontrado.'
        :'Não foi possível baixar o catálogo.';
      say(msg);
      if(btn){btn.disabled=false;btn.textContent='Baixar catálogo'}
    });
}

function trCatAdicionar(id){
  const cat=window._trCatMem;if(!cat)return;
  const e=cat.lista.find(x=>String(x.id)===String(id));
  if(!e||!e.name)return;
  const lista=trEx();
  if(lista.some(x=>String(x).toLowerCase()===e.name.toLowerCase())){say('Esse exercício já está na lista');return}
  lista.push(e.name);
  ls.set('treino_ex',JSON.stringify(lista));
  trExInfoSalvar(e.name,{m:e.muscles||[],e:e.equipment||[]});
  trExDesmarcar(e.name);
  say('"'+e.name+'" adicionado a Meus exercícios');
  view();
}

function trCatItemHtml(e,naLista){
  const detalhes=[(e.muscles||[]).join(', '),(e.equipment||[]).join(', ')].filter(Boolean).join(' · ');
  const img=e.image?'<img class="tr-cat-img" src="'+trE(e.image)+'" alt="Imagem de '+trE(e.name)+'" loading="lazy">':'';
  const instr=(e.instructions||[]).length?'<details class="dt"><summary>Descrição</summary><ol class="tr-passos">'+e.instructions.map(x=>'<li>'+trE(x)+'</li>').join('')+'</ol></details>':'';
  return '<li class="tr-item tr-cat-item"><div class="tr-item-corpo"><b>'+trE(e.name)+'</b>'+(detalhes?'<div class="sub tr-meta">'+trE(detalhes)+'</div>':'')+img+instr+'</div><div class="tr-item-acoes">'+
    (naLista?'<span class="sub">Na sua lista</span>':'<button type="button" class="chip tr-mini tr-txt-btn" data-tr="cat-add" data-v="'+trE(e.id)+'">Adicionar</button>')+'</div></li>';
}

function trCatAtualizar(){
  const box=document.getElementById('trCatBox');if(!box)return;
  const cat=window._trCatMem;
  if(!cat&&!window._trCatChecado){box.innerHTML='<p class="sub">Verificando catálogo…</p>';return}
  if(!cat){box.innerHTML='<p class="sub">O catálogo ainda não foi baixado. Ele vem do wger, com nomes, descrições e imagens em português. Depois de baixado, a busca funciona sem internet (as imagens continuam precisando de internet).</p><div class="tr-acoes"><button type="button" class="chip on" data-tr="cat-baixar">Baixar catálogo</button></div>';return}
  // preenche o filtro de músculos com os valores do catálogo
  const sel=document.getElementById('trCatGrupo');
  if(sel&&sel.options.length<=1){
    const musc=[...new Set(cat.lista.flatMap(e=>e.muscles||[]))].sort((a,b)=>a.localeCompare(b,'pt-BR'));
    sel.innerHTML='<option value="">Todos</option>'+musc.map(m=>'<option value="'+trE(m)+'">'+trE(m)+'</option>').join('');
  }
  const st=S.trCat||{};
  const q=livNorm(st.q||''),g=st.g||'';
  const naLista=new Set(trEx().map(x=>String(x).toLowerCase()));
  const filtrados=cat.lista.filter(e=>(!q||livNorm(e.name||'').includes(q))&&(!g||(e.muscles||[]).includes(g)));
  const mostrados=filtrados.slice(0,TR_CAT_LIMITE);
  const data=new Date(cat.baixadoEm).toLocaleDateString('pt-BR');
  const velho=Date.now()-cat.baixadoEm>30*864e5;
  box.innerHTML=(velho?'<p class="sub" role="status">O catálogo tem mais de 30 dias. Toque em Atualizar.</p>':'')+'<p class="sub tr-meta">Catálogo com '+cat.lista.length+' exercícios, baixado em '+trE(data)+'. Fonte: wger (CC-BY-SA 4.0). <button type="button" class="chip tr-mini tr-txt-btn" data-tr="cat-baixar">Atualizar</button></p>'+
    (mostrados.length?'<ul class="tr-lista tr-cat">'+mostrados.map(e=>trCatItemHtml(e,naLista.has(String(e.name||'').toLowerCase()))).join('')+'</ul>':'<p class="sub">Nenhum exercício encontrado com esses filtros.</p>')+
    (filtrados.length>TR_CAT_LIMITE?'<p class="sub">Mostrando '+TR_CAT_LIMITE+' de '+filtrados.length+'. Refine a busca.</p>':'');
  box.querySelectorAll('img').forEach(im=>im.addEventListener('error',()=>{im.hidden=true}));
}

function trCatalogoHtml(){
  const st=S.trCat||{};
  return trCartao('Catálogo de exercícios','<div class="tr-form"><label>Buscar pelo nome<input id="trCatBusca" type="search" value="'+trE(st.q||'')+'" placeholder="Ex.: supino, remada" autocomplete="off"></label><label>Músculo<select id="trCatGrupo"><option value="">Todos</option></select></label></div><div id="trCatBox" class="tr-cat-box" aria-live="polite"><p class="sub">Carregando…</p></div>');
}

/* ---------- ações da aba ---------- */

function trRepetirSessao(id,btn){
  const s=trHist().find(x=>String(x.id)===String(id));if(!s)return;
  const exec=()=>{
    const snap=trSnap();
    trSalvarAtual({nome:s.nome||'Treino',data:feriadoChave(new Date()),series:(s.series||[]).map(x=>({ex:x.ex,reps:x.reps,kg:x.kg}))});
    S.trEdit=null;S.trSeg='hoje';view();
    trMostrarDesfazer('Treino copiado para Hoje.',snap);
  };
  if(trAtual().series.length)trConfirmarBotao(btn,exec,'Substituir hoje?');else exec();
}

function trEditarSessao(id,btn){
  const h=trHist();const s=h.find(x=>String(x.id)===String(id));if(!s)return;
  const exec=()=>{
    const snap=trSnap();
    // o original continua no histórico até o novo treino ser salvo (trFinalizarEdicao remove)
    ls.set('treino_reaberto',JSON.stringify({id:s.id,n:h.length}));
    trSalvarAtual({nome:s.nome||'',data:s.data||feriadoChave(new Date()),series:(s.series||[]).map(x=>({ex:x.ex,reps:x.reps,kg:x.kg}))});
    S.trEdit=null;S.trSeg='hoje';view();
    trMostrarDesfazer('Treino aberto em Hoje. O original continua no histórico até você salvar.',snap);
  };
  if(trAtual().series.length)trConfirmarBotao(btn,exec,'Substituir hoje?');else exec();
}

// Depois que o novo treino foi gravado no histórico, remove o original que estava em edição
function trFinalizarEdicao(){
  const r=trReaberto();
  if(!r)return;
  if(trHist().length<=(r.n||0))return; // nenhum treino novo foi gravado desde que a edição começou
  const h=trHist().filter(x=>String(x.id)!==String(r.id));
  ls.set('treino_hist',JSON.stringify(h));
  trDelMarcar(r.id);
  ls.del('treino_reaberto');
}

// Descarta a edição em andamento; o original continua no histórico
function trDescartarEdicao(btn){
  if(!trReaberto())return;
  trConfirmarBotao(btn,()=>{
    const snap=trSnap();
    ls.del('treino_reaberto');
    trSalvarAtual({nome:'',data:feriadoChave(new Date()),series:[]});
    S.trEdit=null;view();
    trMostrarDesfazer('Edição descartada. O treino original continua no histórico.',snap);
  },'Descartar?');
}

function trSelecionarEx(nome){
  const sel=document.getElementById('trEx');if(!sel)return;
  if(!Array.from(sel.options).some(o=>o.value===nome))return;
  sel.value=nome;trRascunhoSalvar('ex',nome);
  const r=document.getElementById('trReps');if(r)r.focus();
}

function trModeloUsar(id){
  const m=trModelos().find(x=>String(x.id)===String(id));if(!m)return;
  ls.set('trc_modelo_ativo',String(m.id));
  const a=trAtual();if(!a.series.length)trSalvarAtual(Object.assign({},a,{nome:m.nome}));
  view();say('Modelo "'+m.nome+'" em uso. Os exercícios aparecem como atalhos em Treino de hoje');
}

function trModeloSalvar(){
  const nome=((document.getElementById('trModNome')||{}).value||'').trim();
  const marc=Array.from(document.querySelectorAll('input[data-tr-mod-ex]:checked')).map(i=>i.value);
  if(!nome){say('Dê um nome ao modelo');return}
  if(!marc.length){say('Escolha ao menos um exercício');return}
  const lista=trModelos();lista.push({id:Date.now(),nome:nome.slice(0,60),exs:marc});
  ls.set('treino_modelos',JSON.stringify(lista));
  trRascunhoLimpar(['modNome']);view();say('Modelo salvo');
}

function trModeloExcluir(id,btn){
  trConfirmarBotao(btn,()=>{
    ls.set('treino_modelos',JSON.stringify(trModelos().filter(x=>String(x.id)!==String(id))));
    if(String(ls.get('trc_modelo_ativo'))===String(id))ls.del('trc_modelo_ativo');
    view();say('Modelo excluído');
  });
}

function trFiltrarBiblioteca(q){
  const n=livNorm(q||'');
  document.querySelectorAll('.tr-lib li[data-nome]').forEach(li=>{li.hidden=!!n&&!livNorm(li.dataset.nome).includes(n)});
}

function trCsvTexto(h){
  const linhas=[['data','treino','exercicio','serie','repeticoes','carga_kg','rpe']];
  h.slice().sort(trOrdenar).forEach(s=>(s.series||[]).forEach((x,i)=>linhas.push([s.data||'',s.nome||'Treino',x.ex,i+1,x.reps,x.kg,x.rpe==null?'':x.rpe])));
  return linhas.map(l=>l.map(c=>{const t=String(c==null?'':c);return /[";\r\n]/.test(t)?'"'+t.replace(/"/g,'""')+'"':t}).join(';')).join('\r\n');
}

function trExportarCSV(){
  try{
    const blob=new Blob(['\ufeff'+trCsvTexto(trHist())],{type:'text/csv;charset=utf-8'});
    const url=URL.createObjectURL(blob);
    const a=document.createElement('a');a.href=url;a.download='treinos-'+feriadoChave(new Date())+'.csv';
    document.body.appendChild(a);a.click();
    setTimeout(()=>{URL.revokeObjectURL(url);a.remove()},1000);
    say('Arquivo CSV gerado');
  }catch(_){say('Não foi possível exportar o CSV neste navegador')}
}

/* ---------- cálculos ---------- */

function trSemanaDeDate(dt){const t=new Date(dt.getFullYear(),dt.getMonth(),dt.getDate());const wd=(t.getDay()+6)%7;t.setDate(t.getDate()-wd);return trISO(t)}

function trSemanaDe(data){if(!data)return '';const p=String(data).split('-').map(Number);if(p.length<3||!p[0])return '';return trSemanaDeDate(new Date(p[0],p[1]-1,p[2]))}

function trSemanaAnterior(key){const p=key.split('-').map(Number);return trISO(new Date(p[0],p[1]-1,p[2]-7))}

function trPeriodo(lista,per){
  if(per==='todos')return lista;
  if(per==='10')return lista.slice(-10);
  const c=new Date();c.setDate(c.getDate()-(per==='90'?90:30));
  const corte=trISO(c);
  return lista.filter(s=>(s.data||'')>=corte);
}

function trMetricaValor(s,ex,met){
  const ser=(s.series||[]).filter(x=>x.ex===ex);
  if(!ser.length)return 0;
  if(met==='reps')return ser.reduce((t,x)=>t+(+x.reps||0),0);
  if(met==='volume')return ser.reduce((t,x)=>t+(+x.reps||0)*(+x.kg||0),0);
  if(met==='1rm')return Math.max(...ser.map(x=>(+x.kg||0)*(1+(+x.reps||0)/30)));
  return Math.max(...ser.map(x=>+x.kg||0));
}

function trMetricaTxt(v,met){
  if(met==='reps')return Math.round(v)+' reps';
  const c=trConv(v);
  return (met==='volume'?Math.round(c):c)+' '+trUnidade();
}

// recordes pessoais: sessões em que a carga máxima de um exercício superou todas as anteriores
function trRecordes(h){
  const chave=h.map(s=>s.id).join(',');
  if(trMemoRec.chave===chave)return trMemoRec.mapa;
  const melhor={},mapa={};
  h.slice().sort(trOrdenar).forEach(s=>{
    const porEx={};
    (s.series||[]).forEach(x=>{const kg=+x.kg||0;if(kg>0)porEx[x.ex]=Math.max(porEx[x.ex]||0,kg)});
    Object.keys(porEx).forEach(ex=>{
      if(melhor[ex]!=null&&porEx[ex]>melhor[ex]){(mapa[s.id]=mapa[s.id]||[]).push({ex:ex,kg:porEx[ex]})}
      melhor[ex]=Math.max(melhor[ex]||0,porEx[ex]);
    });
  });
  trMemoRec={chave:chave,mapa:mapa};
  return mapa;
}

/* ---------- seções da aba ---------- */

function trSegmentosHtml(seg){
  return '<nav class="tr-seg" aria-label="Seções de Treinos">'+TR_SEGMENTOS.map(([k,l])=>{const on=k===seg;return '<button type="button" class="chip'+(on?' on':'')+'" data-tr="seg" data-v="'+k+'" aria-pressed="'+on+'">'+l+'</button>'}).join('')+'</nav>';
}

function trUltimaSync(){return S.trSyncAt||Number(ls.get('trc_sync_at')||0)||0}

function trStatusHtml(){
  if(!msOn())return '<p class="sub tr-status">Backup OneDrive desativado: os treinos ficam só neste aparelho.</p>';
  if(trSyncEmAndamento)return '<p class="sub tr-status" role="status">Sincronizando…</p>';
  if(S.trSyncErr)return '<p class="sub tr-status" role="status">A última sincronização falhou. Toque em Sincronizar em Planejamento.</p>';
  const u=trUltimaSync();
  return '<p class="sub tr-status">'+(u?'Sincronizado às '+hm(u):'Ainda não sincronizado.')+'</p>';
}

function trOpcoesEx(ex,sel){
  const rec={};
  trHist().forEach(s=>(s.series||[]).forEach(x=>{const t=+s.id||0;if(!rec[x.ex]||t>rec[x.ex])rec[x.ex]=t}));
  const ord=ex.slice().sort((a,b)=>((rec[b]||0)-(rec[a]||0))||a.localeCompare(b,'pt-BR'));
  const usados=ord.filter(e=>rec[e]),outros=ord.filter(e=>!rec[e]);
  const op=e=>'<option value="'+trE(e)+'"'+(e===sel?' selected':'')+'>'+trE(e)+'</option>';
  return (usados.length?'<optgroup label="Usados recentemente">'+usados.map(op).join('')+'</optgroup>':'')+(outros.length?'<optgroup label="Demais exercícios">'+outros.map(op).join('')+'</optgroup>':'');
}

function trChipsModeloHtml(ex){
  const m=trModeloAtivo();if(!m||!m.exs||!m.exs.length)return '';
  const exs=m.exs.filter(e=>ex.includes(e));if(!exs.length)return '';
  return '<div class="tr-chips" role="group" aria-label="Exercícios do modelo '+trE(m.nome)+'"><span class="sub">Modelo '+trE(m.nome)+':</span>'+exs.map(e=>'<button type="button" class="chip tr-mini" data-tr="ex-chip" data-v="'+trE(e)+'">'+trE(e)+'</button>').join('')+'</div>';
}

function trHojeHtml(ex,a,h){
  const editando=(S.trEdit!=null&&a.series[S.trEdit])||null;
  const d=trRascunho(),ult=S.trUltima,unit=trUnidade();
  const nome=d.nome!=null?d.nome:(a.nome||'');
  const data=d.data||a.data||feriadoChave(new Date());
  const reps=editando?editando.reps:(d.reps!=null&&d.reps!==''?d.reps:(ult?ult.reps:10));
  const kg=editando?trConv(editando.kg):(d.kg!=null&&d.kg!==''?d.kg:(ult?trConv(ult.kg):0));
  const exSel=editando?editando.ex:(d.ex||(ult?ult.ex:''));
  const semCarga=!!d.semCarga;
  const unidadeLinha='<div class="tr-acoes tr-unidade"><button type="button" class="chip" data-tr="unidade">Usar '+(unit==='kg'?'lb':'kg')+'</button><span class="sub">Peso em '+unit+'. Os valores são guardados em kg.</span></div>';
  const formNome='<div class="tr-form"><label>Nome do treino<input id="trNome" value="'+trE(nome)+'" placeholder="Ex.: Peito e tríceps" autocomplete="off"></label><label>Data<input id="trData" type="date" value="'+trE(data)+'"></label></div>';
  const bloco=ex.length
    ?'<div class="tr-form"><label>Exercício<select id="trEx">'+trOpcoesEx(ex,exSel)+'</select></label><label>Repetições<input id="trReps" type="number" inputmode="numeric" min="1" max="200" value="'+trE(reps)+'"></label><label id="trKgWrap"'+(semCarga?' hidden':'')+'>Peso ('+unit+')<input id="trKg" type="number" inputmode="decimal" min="0" step="0.5" value="'+trE(kg)+'" placeholder="0 = sem carga"></label><label>Esforço (RPE 1 a 10)<input id="trRpe" type="number" inputmode="decimal" min="1" max="10" step="0.5" value="'+trE(d.rpe||'')+'" placeholder="opcional"></label></div>'
      +'<div class="tr-acoes"><label class="tr-check"><input type="checkbox" id="trSemCarga"'+(semCarga?' checked':'')+'> Exercício de peso corporal</label></div>'
      +trChipsModeloHtml(ex)
    :'<div class="tr-vazio"><p class="sub">Cadastre seus exercícios para registrar séries.</p><button type="button" class="chip on" data-tr="seg" data-v="plano" data-foco="trNovoEx">Cadastrar exercício</button></div>';
  const acoes=!ex.length?'':(editando
    ?'<div class="tr-acoes"><button type="button" class="chip on" data-a="trsetsave">Salvar alteração</button><button type="button" class="chip" data-a="trsetcancel">Cancelar edição</button></div>'
    :'<div class="tr-acoes"><button type="button" class="chip on tr-so-desk" data-a="trset">Adicionar série</button>'+(a.series.length?'<button type="button" class="chip" data-a="trRepetir">Repetir última série</button>':'')+'</div>');
  const series=a.series.map((x,i)=>'<li class="tr-set"><span class="tr-sx">'+trE(trNome(x.ex))+'</span><span class="tr-carga">'+trE(trSerieTxt(x))+'</span><button type="button" class="chip tr-mini" data-a="trsetedit" data-i="'+i+'" aria-label="Editar série de '+trE(trNome(x.ex))+'">Editar</button><button type="button" class="chip tr-mini" data-a="trsetdel" data-i="'+i+'" aria-label="Remover série de '+trE(trNome(x.ex))+'">×</button></li>').join('');
  const vol=trConv(trVolume(a.series));
  const estado=a.series.length?'Em andamento: '+a.series.length+' série(s) neste aparelho. Este treino ainda não foi salvo no histórico.':(S.trSalvoEm&&Date.now()-S.trSalvoEm<6e5?'Concluído: treino salvo no histórico.':'Nenhuma série registrada.');
  const obs='<label class="tr-obs">Observações do treino (opcional)<textarea id="trObs" rows="2" placeholder="Ex.: senti o ombro no supino">'+trE(d.obs||'')+'</textarea></label>';
  const salvar=a.series.length?'<div class="tr-acoes tr-so-desk"><button type="button" class="chip on" data-a="trfim">Salvar treino</button></div>':'';
  const reab=!editando&&trReaberto()?'<div class="tr-acoes"><button type="button" class="chip" data-tr="restaurar">Descartar edição</button></div><p class="sub tr-estado">Este treino está em edição. O original continua no histórico até você salvar.</p>':'';
  const novo=trCartao('Treino de hoje',unidadeLinha+formNome+bloco+acoes+
    '<ol class="tr-sets" aria-label="Séries registradas">'+(series||'<li class="sub">Nenhuma série ainda.</li>')+'</ol>'+
    '<p class="sub tr-estado" role="status">'+trE(estado)+'</p>'+
    '<div class="tr-resumo"><span><b>'+a.series.length+'</b> séries</span><span title="Soma de repetições × carga. Séries sem carga não entram no cálculo."><b>'+Math.round(vol)+'</b> '+unit+' (volume)</span></div>'+
    trDescansoHtml()+obs+salvar+reab);
  const barra=(!editando&&(ex.length||a.series.length))?'<div class="tr-barra-acao" role="group" aria-label="Ações do treino de hoje">'+(ex.length?'<button type="button" class="chip on" data-a="trset">Adicionar série</button>':'')+'<button type="button" class="chip on" data-a="trfim"'+(a.series.length?'':' disabled')+'>Salvar treino</button></div>':'';
  return '<p class="sub tr-intro">Registre exercícios, repetições e peso. Seus dados ficam salvos no aparelho.</p>'+trConflitoHtml()+'<div class="tr-grid">'+novo+cardioHtml()+pesoHtml()+'</div>'+barra+trDetalhes('Guia de uso',guiaHtml());
}

// Conflito do treino em andamento: mostra a versão que perdeu a mesclagem
function trConflitoHtml(){
  let c=null;try{c=JSON.parse(ls.get('trc_conflito')||'null')}catch(_){}
  if(!c||!Array.isArray(c.series)||!c.series.length)return '';
  return '<section class="tr-card tr-conflito" role="status"><h2 class="tr-h">Treino em andamento em outro aparelho</h2><p class="sub">Outro aparelho tinha um treino em andamento com '+c.series.length+' série(s). O treino deste aparelho foi mantido. Você pode usar o outro ou descartá-lo.</p><div class="tr-acoes"><button type="button" class="chip on" data-tr="conflito-usar">Usar o outro treino</button><button type="button" class="chip" data-tr="conflito-juntar">Juntar as séries</button><button type="button" class="chip" data-tr="conflito-descartar">Descartar</button></div></section>';
}

function trConflitoUsar(){
  let c=null;try{c=JSON.parse(ls.get('trc_conflito')||'null')}catch(_){}
  if(!c)return;
  const atualAgora=trAtual();
  trSalvarAtual(c);
  ls.set('trc_conflito',JSON.stringify(atualAgora));
  view();say('Treino trocado. O anterior ficou disponível para trocar de novo');
}

function trConflitoDescartar(){ls.del('trc_conflito');view()}

// Temporizador de descanso
function trFmtTempo(s){const m=Math.floor(s/60),r=s%60;return m+':'+(r<10?'0':'')+r}
function trDescansoPadrao(){return parseInt(ls.get('trc_descanso')||'90',10)||90}
function trDescansoHtml(){
  const run=window._trDescanso;
  const txt=run?'Descanso: '+trFmtTempo(Math.max(0,Math.ceil((run.fim-Date.now())/1000))):'Descanso: '+trFmtTempo(trDescansoPadrao());
  return '<div class="tr-descanso"><span id="trDescansoTxt" class="tr-descanso-txt">'+txt+'</span><div class="tr-acoes tr-descanso-acoes">'+
    [60,90,120].map(v=>'<button type="button" class="chip tr-mini" data-tr="descanso-tempo" data-v="'+v+'" aria-label="Descanso de '+v+' segundos">'+v+' s</button>').join('')+
    (run?'<button type="button" class="chip" data-tr="descanso-parar">Parar</button>':'')+'</div></div>';
}
function trDescansoIniciar(seg){
  const s=seg||trDescansoPadrao();
  window._trDescanso={fim:Date.now()+s*1000,total:s};
  clearInterval(window._trDescansoT);
  window._trDescansoT=setInterval(trDescansoTick,1000);
  trDescansoTick();
}
function trDescansoTick(){
  const r=window._trDescanso;
  const el=document.getElementById('trDescansoTxt');
  if(!r){if(el)el.textContent='Descanso: '+trFmtTempo(trDescansoPadrao());return}
  const falta=Math.max(0,Math.ceil((r.fim-Date.now())/1000));
  if(el)el.textContent=falta>0?'Descanso: '+trFmtTempo(falta):'Descanso terminado';
  if(falta<=0){
    clearInterval(window._trDescansoT);window._trDescanso=null;
    if(typeof navigator!=='undefined'&&navigator&&typeof navigator.vibrate==='function')navigator.vibrate([200,100,200]);
    say('Descanso terminado');
  }
}
function trDescansoParar(){clearInterval(window._trDescansoT);window._trDescanso=null;view()}

// Validação antes de registrar uma série (bloqueia a ação do notch.js quando inválida)
function trValidaFormulario(e){
  const bloqueia=(msg,foco)=>{if(foco&&typeof foco.focus==='function')foco.focus();say(msg);e.stopImmediatePropagation();e.preventDefault();return false};
  const ex=document.getElementById('trEx');
  if(!ex||!ex.value)return bloqueia('Escolha um exercício',ex);
  const reps=document.getElementById('trReps');
  const r=parseFloat(reps?reps.value:'');
  if(!Number.isInteger(r)||r<1||r>200)return bloqueia('Repetições: use um número inteiro entre 1 e 200',reps);
  const sc=document.getElementById('trSemCarga');
  if(!(sc&&sc.checked)){
    const kg=document.getElementById('trKg');
    const k=parseFloat(kg?kg.value:'');
    if(!isFinite(k)||k<0||k>1000)return bloqueia('Peso: use um valor entre 0 e 1000, ou marque Exercício de peso corporal',kg);
  }
  const rpe=document.getElementById('trRpe');
  if(rpe&&rpe.value!==''){const p=parseFloat(rpe.value);if(!isFinite(p)||p<1||p>10)return bloqueia('Esforço: use um valor entre 1 e 10, ou deixe em branco',rpe)}
  return true;
}

// Aplica o RPE informado à última série adicionada
function trRpeAplicar(){
  const v=ls.get('trc_rpe_pendente')||'';ls.del('trc_rpe_pendente');
  if(!v)return;
  const a=trAtual();if(!a.series.length)return;
  const p=parseFloat(v);if(!isFinite(p))return;
  a.series[a.series.length-1].rpe=p;
  trSalvarAtual(a);
}

// Aplica as observações do treino ao registro recém-salvo
function trObsAplicar(){
  const o=ls.get('trc_obs_pendente')||'';ls.del('trc_obs_pendente');
  if(!o.trim())return;
  const h=trHist();if(!h.length)return;
  h.sort((x,y)=>(y.id||0)-(x.id||0));
  h[0].obs=o.trim().slice(0,500);
  ls.set('treino_hist',JSON.stringify(h));
}

// Informações do exercício vindas do catálogo (músculo e equipamento), guardadas só neste aparelho
function trExInfo(){try{return JSON.parse(ls.get('trc_ex_info')||'{}')||{}}catch(_){return {}}}
function trExInfoSalvar(nome,info){const o=trExInfo();o[nome]=info;ls.set('trc_ex_info',JSON.stringify(o))}

// Nome exibido: o nome salvo (já em português quando veio do catálogo)
function trNome(n){return String(n==null?'':n)}

// Anúncio para leitores de tela (região com role="status" fora da tela)
function trAnuncia(txt){
  let el=document.getElementById('trAnuncio');
  if(!el){el=document.createElement('div');el.id='trAnuncio';el.className='tr-sr';el.setAttribute('role','status');document.body.appendChild(el)}
  el.textContent=txt;
}

// Altura da barra de navegação medida em tempo de execução
function trAjustaNav(){
  try{
    const nav=typeof document.querySelector==='function'?document.querySelector('.nav-baixo'):null;
    const h=nav&&nav.offsetHeight?nav.offsetHeight:0;
    if(h&&document.documentElement&&document.documentElement.style)document.documentElement.style.setProperty('--tr-nav-h',h+'px');
  }catch(_){}
}
function trMetricaSelectHtml(lista,v){return lista.map(([k,l])=>'<option value="'+k+'"'+(k===v?' selected':'')+'>'+l+'</option>').join('')}

function trEvolucaoHtml(ex,h){
  const sel=S.trProg&&ex.includes(S.trProg)?S.trProg:(ex[0]||'');
  const met=S.trProgMet||'carga',per=S.trProgPer||'10';
  const exOpts=ex.map(e=>'<option value="'+trE(e)+'"'+(e===sel?' selected':'')+'>'+trE(e)+'</option>').join('');
  const controles='<div class="tr-form"><label>Exercício<select data-a="trprogsel">'+exOpts+'</select></label><label>Medida<select id="trProgMet">'+trMetricaSelectHtml(TR_METRICAS,met)+'</select></label><label>Período<select id="trProgPer">'+trMetricaSelectHtml(TR_PERIODOS,per)+'</select></label></div>';
  const explica='<p class="sub tr-explica">'+trE(TR_METRICAS_TXT[met])+'</p>';
  return '<div class="tr-grid">'+trCartao('Evolução de carga',controles+explica+trProgressoHtml(sel,h,met,per))+trCartao('Frequência semanal',trFrequenciaHtml(h))+'</div>';
}

function trProgressoHtml(sel,h,met,per){
  sel=sel||S.trProg||(trEx()[0]||'');h=h||trHist();met=met||S.trProgMet||'carga';per=per||S.trProgPer||'10';
  if(!sel)return '<p class="sub">Cadastre um exercício em Planejamento e registre séries para ver a evolução.</p>';
  const todas=h.filter(s=>Array.isArray(s.series)&&s.series.some(x=>x.ex===sel)).sort(trOrdenar);
  if(!todas.length)return '<p class="sub">Ainda não há registros de '+trE(sel)+'.</p>';
  const sess=trPeriodo(todas,per);
  if(!sess.length)return '<p class="sub">Nenhum treino de '+trE(sel)+' neste período.</p>';
  const vals=sess.map(s=>trMetricaValor(s,sel,met));
  const max=Math.max(1,...vals);
  const si=Math.min(sess.length-1,S.trProgPt==null?sess.length-1:S.trProgPt);
  const sd=sess[si];
  const nomeMet=(TR_METRICAS.find(m=>m[0]===met)||TR_METRICAS[0])[1];
  const det='<p class="sub" role="status" style="margin:0.5rem 0 0">Treino de '+trE(trDataBR(sd.data))+': '+sd.series.filter(x=>x.ex===sel).map(trSerieTxt).map(trE).join(', ')+'.</p>';
  const barras=sess.map((s,k)=>{const v=vals[k],txt=trMetricaTxt(v,met);return '<div role="listitem"><button type="button" class="tr-bar" data-a="trprogpt" data-i="'+k+'" aria-pressed="'+(k===si)+'" aria-label="Treino de '+trE(trDataBR(s.data))+': '+trE(txt)+'"><span class="tr-bv">'+trE(txt)+'</span><span class="tr-bb" style="height:'+Math.max(6,Math.round(v/max*100))+'%"></span><span class="tr-bd">'+trE(trDataBR(s.data).slice(0,5))+'</span></button></div>'}).join('');
  const tabela='<details class="dt" style="margin:0.5rem 0 0"><summary>Ver em tabela</summary><div class="tr-tabwrap"><table class="tr-tab"><thead><tr><th scope="col">Data</th><th scope="col">'+trE(nomeMet)+'</th></tr></thead><tbody>'+sess.map((s,k)=>'<tr><th scope="row">'+trE(trDataBR(s.data))+'</th><td>'+trE(trMetricaTxt(vals[k],met))+'</td></tr>').join('')+'</tbody></table></div></details>';
  return '<div class="tr-grafico"><div class="tr-eixo" aria-hidden="true"><span>'+trE(trMetricaTxt(max,met))+'</span><span>'+trE(trMetricaTxt(max/2,met))+'</span><span>0</span></div><div class="tr-bars" role="list" tabindex="0" aria-label="'+trE(nomeMet)+' por treino de '+trE(sel)+'">'+barras+'</div></div>'+det+tabela;
}

function trFrequenciaHtml(h){
  const agora=new Date();const cont={};
  h.forEach(s=>{const k=trSemanaDe(s.data);if(k)cont[k]=(cont[k]||0)+1});
  const atual=trSemanaDeDate(agora);
  const semanas=[];for(let i=7;i>=0;i--){const t=new Date(agora);t.setDate(t.getDate()-7*i);semanas.push(trSemanaDeDate(t))}
  const max=Math.max(1,...semanas.map(k=>cont[k]||0));
  let seq=0,k=cont[atual]?atual:trSemanaAnterior(atual);
  while(cont[k]){seq++;k=trSemanaAnterior(k)}
  const barras=semanas.map(k=>{const n=cont[k]||0;const p=k.split('-');return '<div role="listitem" class="tr-bar tr-bar-fixa"><span class="tr-bv">'+n+'</span><span class="tr-bb" style="height:'+(n?Math.max(10,Math.round(n/max*100)):2)+'%"></span><span class="tr-bd">'+p[2]+'/'+p[1]+'</span></div>'}).join('');
  return '<p class="sub" style="margin:0 0 0.5rem">Sequência atual: <b>'+seq+'</b> semana(s) seguida(s) com treino.</p><div class="tr-bars" role="list" aria-label="Treinos por semana, últimas 8 semanas">'+barras+'</div><p class="sub" style="margin:0.4rem 0 0">Cada barra é uma semana, começando na segunda-feira. O número mostra quantos treinos foram salvos.</p>';
}

function trHistHtml(h){
  const lim=S.histLim||TR_PAGINA;
  const q=livNorm(S.trHistBusca||'');
  const per=S.trHistPer||'todos';
  const reab=trReaberto();
  const chave=[lim,q,per,trUnidade(),h.map(s=>s.id+':'+(s.obs||'').length).join(','),(reab&&reab.id)||''].join('|');
  if(trMemoHist.chave===chave)return trMemoHist.html;
  const corte=Date.now()-30*864e5;
  const rec=trRecordes(h);
  const filtrado=h.map((s,i)=>[s,i]).filter(([s])=>(per==='todos'||(typeof s.id==='number'&&s.id>=corte))&&(!q||(s.series||[]).some(x=>livNorm(x.ex).includes(q))));
  const itens=filtrado.slice(0,lim).map(([s,i])=>{
    const pr=rec[s.id]?'<span class="tr-pr">Recorde: '+rec[s.id].map(p=>trE(p.ex)+' '+trE(trConv(p.kg))+' '+trUnidade()).join(', ')+'</span>':'';
    const dt=trE(trDataBR(s.data));
    const emEdicao=!!(reab&&String(reab.id)===String(s.id));
    return '<li class="tr-item"><div class="tr-item-corpo"><b>'+trE(s.nome||'Treino')+'</b> '+(emEdicao?'<span class="tr-pr">Em edição</span> ':'')+pr+
      '<div class="sub tr-meta">'+dt+' · '+(s.series||[]).length+' séries · '+Math.round(trConv(trVolume(s.series)))+' '+trUnidade()+' (volume)</div>'+
      (s.obs?'<p class="sub tr-meta">Obs.: '+trE(s.obs)+'</p>':'')+'<details class="dt"><summary>Ver séries</summary><ul class="sub tr-sublista">'+(s.series||[]).map(x=>'<li>'+trE(x.ex)+' · '+trE(trSerieTxt(x))+'</li>').join('')+'</ul></details></div>'+
      '<div class="tr-item-acoes"><button type="button" class="chip tr-mini tr-txt-btn" data-tr="repetir" data-id="'+trE(s.id)+'" aria-label="Repetir treino de '+dt+' em Hoje">Repetir</button>'+
      '<button type="button" class="chip tr-mini tr-txt-btn" data-tr="editar" data-id="'+trE(s.id)+'" aria-label="Editar treino de '+dt+'"'+(emEdicao?' disabled':'')+'>Editar</button>'+
      '<button type="button" class="chip tr-mini" data-a="trsessdel" data-i="'+i+'" aria-label="Apagar treino de '+dt+'">×</button></div></li>';
  }).join('');
  const controles='<div class="tr-form tr-form-hist"><label>Buscar exercício<input type="search" value="'+trE(S.trHistBusca||'')+'" data-a="trHistBusca"></label><label>Período<select data-a="trHistPer"><option value="todos"'+(per==='todos'?' selected':'')+'>Todo o histórico</option><option value="30"'+(per==='30'?' selected':'')+'>Últimos 30 dias</option></select></label></div><div class="tr-acoes"><button type="button" class="chip" data-tr="csv">Exportar CSV</button></div>';
  const mais=filtrado.length>lim?'<div class="tr-acoes"><button type="button" class="chip" data-a="histMais">Mostrar mais '+Math.min(TR_PAGINA,filtrado.length-lim)+' (de '+filtrado.length+')</button></div>':'';
  const corpo=h.length
    ?controles+(itens?'<ul class="tr-lista tr-hist">'+itens+'</ul>':'<p class="sub">Nenhum treino corresponde a este filtro.</p>')+mais
    :'<div class="tr-vazio"><p class="sub">Nenhum treino salvo ainda. Monte o Treino de hoje e toque em Salvar treino.</p><button type="button" class="chip on" data-tr="seg" data-v="hoje" data-foco="trNome">Registrar primeiro treino</button></div>';
  const html=trCartao('Histórico',corpo);
  trMemoHist={chave:chave,html:html};
  return html;
}

function trModelosHtml(ex){
  const modelos=trModelos();const ativo=String(ls.get('trc_modelo_ativo')||'');
  const lista=modelos.length
    ?'<ul class="tr-lista">'+modelos.map(m=>'<li><span><b>'+trE(m.nome)+'</b> · '+(m.exs||[]).length+' exercício(s)'+(String(m.id)===ativo?' · <span class="tr-pr">em uso</span>':'')+'</span><span class="tr-acoes-inline"><button type="button" class="chip tr-mini tr-txt-btn" data-tr="modelo-usar" data-id="'+trE(m.id)+'">Usar</button><button type="button" class="chip tr-mini" data-tr="modelo-del" data-id="'+trE(m.id)+'" aria-label="Excluir modelo '+trE(m.nome)+'">×</button></span></li>').join('')+'</ul>'
    :'<p class="sub">Nenhum modelo ainda.</p>';
  const checks=ex.length?ex.map(e=>'<label class="tr-check"><input type="checkbox" data-tr-mod-ex value="'+trE(e)+'"> '+trE(e)+'</label>').join(''):'<p class="sub">Cadastre exercícios antes de criar um modelo.</p>';
  return trCartao('Modelos de treino',lista+
    '<p class="sub">Um modelo reúne os exercícios de um dia de treino (ex.: Treino A). Ao usar um modelo, os exercícios dele viram atalhos em Treino de hoje.</p>'+
    '<div class="tr-form"><label>Nome do modelo<input id="trModNome" maxlength="60" placeholder="Ex.: Treino A" autocomplete="off" value="'+trE(trRascunho().modNome||'')+'"></label></div>'+
    '<fieldset class="tr-checks"><legend>Exercícios do modelo</legend>'+checks+'</fieldset>'+
    '<div class="tr-acoes"><button type="button" class="chip on" data-tr="modelo-salvar">Salvar modelo</button></div>');
}

function trPlanejamentoHtml(ex){
  const info=trExInfo();
  const porGrupo={};
  ex.forEach(e=>{
    const g=(info[e]&&info[e].m&&info[e].m[0])||Object.keys(TR_MUSC).find(k=>TR_MUSC[k].includes(e))||'Outros';
    (porGrupo[g]=porGrupo[g]||[]).push(e);
  });
  const ordem=Object.keys(porGrupo).sort((a,b)=>a==='Outros'?1:b==='Outros'?-1:a.localeCompare(b,'pt-BR'));
  const grupos=ordem.map(g=>[g,porGrupo[g]]);
  const lib=grupos.map(([g,l])=>'<h3 class="tr-grupo">'+trE(g)+'</h3><ul class="tr-lista tr-lib">'+l.map(e=>'<li data-nome="'+trE(e.toLowerCase())+'"><span>'+trE(e)+'</span><button type="button" class="chip tr-mini" data-a="trexdel" data-i="'+ex.indexOf(e)+'" aria-label="Remover '+trE(e)+'">×</button></li>').join('')+'</ul>').join('');
  const biblioteca=trCartao('Meus exercícios','<div class="tr-form"><label>Novo exercício<input id="trNovoEx" placeholder="Ex.: Supino reto" autocomplete="off" value="'+trE(trRascunho().novoEx||'')+'"></label><label>Buscar na lista<input id="trBuscaEx" type="search" placeholder="Parte do nome" autocomplete="off"></label></div><div class="tr-acoes"><button type="button" class="chip" data-a="trexadd">Adicionar exercício</button></div>'+trRenomearHtml(ex)+(lib||'<p class="sub">Nenhum exercício cadastrado ainda.</p>'));
  return '<p class="sub tr-intro">Cadastre exercícios, modelos de treino e metas. Esta seção muda menos que o treino do dia.</p><div class="tr-grid">'+biblioteca+trCatalogoHtml()+trModelosHtml(ex)+trSyncHtml()+'</div>'+trDetalhes('Metas por exercício',trMetasHtml())+trExemplosHtml();
}

function trTopoReps(r){const n=(String(r||'').match(/\d+/g)||[]).map(Number);return n.length?Math.max(...n):12}

function trSugestaoCarga(ex,hist){hist=hist||trHist();const m=trMetas()[ex]||{};const sets=m.s||3,topo=trTopoReps(m.r);const ult=hist.find(s=>Array.isArray(s.series)&&s.series.some(x=>x.ex===ex));if(!ult)return null;const ser=ult.series.filter(x=>x.ex===ex);const kg=Math.max(...ser.map(x=>+x.kg||0));const ok=ser.length>=sets&&ser.slice(0,sets).every(x=>(+x.reps||0)>=topo);return {kg,topo,sets,sugerido:ok?Math.round((kg+GUIA_PASSO)*10)/10:null}}

function trExemplosHtml(){return '<details class="dt" id="trExemplos" style="margin:0.5rem 0"><summary>Exemplos de plano semanal e treino em casa</summary><p class="sub" style="margin:0.25rem 0 0.5rem">Exemplos fixos como ponto de partida. Adapte às suas necessidades e limitações.</p>'+trPlanoHtml()+trCasaHtml()+'</details>'}

function trPlanoHtml(){return trCartao('Exemplo de plano semanal','<div class="tr-tabwrap"><table class="tr-tab"><caption class="sub" style="text-align:left;margin-bottom:0.4rem">Rotina da semana</caption><thead><tr><th scope="col">Dia</th><th scope="col">Treino</th><th scope="col">Como fazer</th></tr></thead><tbody>'+TR_PLANO.map(([d,t,c])=>'<tr><th scope="row">'+trE(d)+'</th><td data-label="Treino">'+trE(t)+'</td><td data-label="Como fazer">'+trE(c)+'</td></tr>').join('')+'</tbody></table></div>')}

function trCasaHtml(){const lista=a=>'<ol class="tr-passos">'+a.map(x=>'<li>'+trE(x)+'</li>').join('')+'</ol>';
  return trCartao(trE(TR_CASA.titulo),'<p class="sub">'+trE(TR_CASA.nota)+'</p><details class="tr-det" open><summary><b>Treino A (corpo inteiro, terça)</b></summary>'+lista(TR_CASA.A)+'</details><details class="tr-det" open><summary><b>Treino B (corpo inteiro, quinta)</b></summary>'+lista(TR_CASA.B)+'</details><details class="tr-det"><summary><b>Cardio silencioso (substitui esteira e pular corda)</b></summary>'+lista(TR_CASA.cardio)+'</details>')}

function trMetasLista(){const ex=trEx();return [...TR_MUSC_ALL,...ex.filter(e=>!TR_MUSC_ALL.includes(e))].filter((e,i,arr)=>arr.indexOf(e)===i)}

function trMetasHtml(){
  const m=trMetas();const lista=trMetasLista();
  return trCartao('Séries, repetições e carga','<p class="sub" style="margin:0 0 0.5rem">Valores usados na lista de exercícios do Treino de hoje. Deixe em branco para usar o padrão (3 séries, 6 a 12 repetições).</p><div class="tr-tabwrap"><table class="tr-tab"><thead><tr><th scope="col">Exercício</th><th scope="col">Séries</th><th scope="col">Repetições</th><th scope="col">Carga (kg)</th></tr></thead><tbody>'+lista.map((ex,i)=>{const v=m[ex]||{};return '<tr><th scope="row">'+trE(ex)+'</th><td data-label="Séries"><input id="mtS'+i+'" type="number" inputmode="numeric" min="1" max="10" value="'+trE(v.s||'')+'" placeholder="3" aria-label="Séries de '+trE(ex)+'"></td><td data-label="Repetições"><input id="mtR'+i+'" value="'+trE(v.r||'')+'" placeholder="6 a 12" aria-label="Repetições de '+trE(ex)+'"></td><td data-label="Carga (kg)"><input id="mtK'+i+'" type="number" inputmode="decimal" min="0" step="0.5" value="'+trE(v.kg||'')+'" placeholder="0" aria-label="Carga de '+trE(ex)+'"></td></tr>'}).join('')+'</tbody></table></div><div class="tr-acoes"><button type="button" class="chip" data-tr="metas-salvar">Salvar metas</button></div>');
}

function trMetasSalvar(){
  const lista=trMetasLista();const m={};
  lista.forEach((ex,i)=>{
    const s=parseInt((document.getElementById('mtS'+i)||{}).value,10);
    const r=((document.getElementById('mtR'+i)||{}).value||'').trim();
    const k=parseFloat((document.getElementById('mtK'+i)||{}).value);
    const o={};
    if(isFinite(s)&&s>0)o.s=Math.min(10,s);
    if(r)o.r=r.slice(0,20);
    if(isFinite(k)&&k>0)o.kg=k;
    if(Object.keys(o).length)m[ex]=o;
  });
  ls.set('treino_metas',JSON.stringify(m));
  say('Metas salvas');view();
}

function trSyncHtml(){
  const on=msOn();const u=trUltimaSync();
  const tam=(ls.get('treino_hist')||'').length;
  const aviso=tam>3000000?'<p class="sub" role="status">O histórico está grande. Exporte um CSV como cópia de segurança.</p>':'';
  return trCartao('Sincronização','<p class="sub" style="margin:0 0 0.5rem">'+(on
      ?'Sincroniza com o OneDrive o histórico, os exercícios, o cardio, as metas, os modelos e as exclusões, mesclando entre aparelhos. Ao salvar um treino, a sincronização acontece sozinha.'
      :'Para sincronizar, ative o backup OneDrive em Ajustes. Os treinos continuam salvos neste aparelho.')+
    (trSyncEmAndamento?' Sincronizando…':(u?' Última sincronização às '+hm(u)+'.':(on?' Ainda não sincronizado.':'')))+
    (S.trSyncErr?' Falha na última sincronização. Tente novamente.':'')+'</p>'+aviso+
    '<div class="tr-acoes" style="margin:0"><button type="button" class="chip" data-a="trsync"'+(on?'':' disabled')+'>Sincronizar treinos</button><button type="button" class="chip" data-tr="sync-diagnostico"'+(on?'':' disabled')+'>Testar conexão</button>'+(on?'':'<button type="button" class="chip" data-a="irAjustes">Abrir Ajustes</button>')+'</div>');
}

function treinoView(){
  trAplicarTema();
  setTimeout(()=>{trPosRender();trAjustaNav()},0);
  if(S.trSeg==='plano')setTimeout(trCatCarregar,0);
  const ex=trEx(),a=trAtual(),h=trHist(),seg=S.trSeg||'hoje';
  return '<h1 class="ttl">Treinos</h1>'+trStatusHtml()+trBannerAtualizacao()+trSegmentosHtml(seg)+'<div class="tr-secao tr-secao-'+seg+'">'+trCorpoSecao(ex,a,h,seg)+'</div>';
}

function trCorpoSecao(ex,a,h,seg){
  if(seg==='evolucao')return trEvolucaoHtml(ex,h);
  if(seg==='historico')return trHistHtml(h);
  if(seg==='plano')return trPlanejamentoHtml(ex);
  return trHojeHtml(ex,a,h);
}

function trPosRender(){
  const f=window._trFocar;window._trFocar=null;
  if(!f||Date.now()>f.ate)return;
  const el=document.getElementById(f.id);
  if(el&&typeof el.focus==='function')el.focus();
}

/* ---------- dados e sincronização ---------- */

function trExDesmarcar(n){const o=trExDelLista();delete o[n];ls.set('treino_ex_del',JSON.stringify(o))}

function trExDelMarcar(n){const o=trExDelLista();o[n]=Date.now();ls.set('treino_ex_del',JSON.stringify(o))}

function trDelMarcar(id){
  const o=trDelLista();o[String(id)]=Date.now();
  const lim=Date.now()-TR_RETENCAO_MS;
  Object.keys(o).forEach(k=>{if(o[k]<lim)delete o[k]});
  ls.set('treino_del',JSON.stringify(o));
}

function trMesclar(loc,rem){
  const arr=v=>Array.isArray(v)?v:[];
  const obj=v=>(v&&typeof v==='object'&&!Array.isArray(v))?v:{};
  // exclusões mais antigas que o prazo de retenção são descartadas (sem limite de quantidade)
  const del=Object.assign({},obj(loc.del),obj(rem.del));
  const lim=Date.now()-TR_RETENCAO_MS;
  const delVivo={};Object.keys(del).forEach(k=>{if(+del[k]>=lim)delVivo[k]=del[k]});
  const vivo=x=>x&&x.id!=null&&!delVivo[String(x.id)];
  const uniao=(a,b)=>{const m=new Map();[...arr(a),...arr(b)].forEach(x=>{if(vivo(x)&&!m.has(String(x.id)))m.set(String(x.id),x)});return [...m.values()]};
  const hist=uniao(loc.hist,rem.hist).sort((a,b)=>(b.id||0)-(a.id||0));
  const cardio=uniao(loc.cardio,rem.cardio);
  const exDel=Object.assign({},obj(loc.exDel),obj(rem.exDel));
  const ex=[...new Set([...arr(loc.ex),...arr(rem.ex)])].filter(n=>!exDel[n]);
  const emOf=x=>(x&&+x.em)||0;
  const pm=new Map();[...arr(loc.peso),...arr(rem.peso)].forEach(x=>{if(!x||!x.d)return;const c=pm.get(x.d);if(!c||emOf(x)>emOf(c))pm.set(x.d,x)});
  const peso=[...pm.values()].sort((a,b)=>a.d<b.d?-1:1);
  const mL=obj(loc.metas),mR=obj(rem.metas);
  const metas={};new Set([...Object.keys(mL),...Object.keys(mR)]).forEach(k=>{const a=mL[k],b=mR[k];metas[k]=!b?a:!a?b:(emOf(b)>emOf(a)?b:a)});
  const mdM=new Map();[...arr(loc.modelos),...arr(rem.modelos)].forEach(m=>{if(m&&m.id!=null&&!mdM.has(String(m.id)))mdM.set(String(m.id),m)});
  const aL=obj(loc.atual),aR=(rem.atual&&typeof rem.atual==='object')?rem.atual:null;
  const atual=!aR?aL:(emOf(aR)>emOf(aL)?aR:aL);
  return {hist,ex,cardio,del:delVivo,exDel,peso,metas,atual,modelos:[...mdM.values()]};
}

// Chamada própria ao Microsoft Graph para treinos.json. Diferente de gj(), não entra na fila offline:
// um PUT antigo nunca é reenviado depois com dados desatualizados.
const TR_GRAPH='https://graph.microsoft.com/v1.0';
async function trGraph(path,o){
  o=o||{};
  const h=Object.assign({Authorization:'Bearer '+S.ms},o.headers||{});
  if(o.body)h['Content-Type']='application/json';
  let r;
  try{r=await fetch(TR_GRAPH+path,{method:o.method||'GET',body:o.body,headers:h})}
  catch(e){return {ok:false,status:0,j:null,erro:e}}
  let j=null;try{const tx=await r.text();j=tx?JSON.parse(tx):null}catch(_){}
  return {ok:r.ok,status:r.status,j:j};
}

async function trSyncNuvem(auto){
  if(!msOn()||trSyncEmAndamento)return;
  trSyncEmAndamento=true;window._trBusy=true;
  const ARQ='/me/drive/special/approot:/treinos.json';
  try{
    if(!await msEnsure())return;
    let concluiu=false;
    for(let tent=0;tent<3&&!concluiu;tent++){
      // eTag do arquivo atual: a gravação só entra se ninguém tiver alterado o arquivo desde a leitura
      const meta=await trGraph(ARQ);
      const etag=(meta&&meta.ok&&meta.j)?(meta.j.eTag||meta.j['@odata.etag']||''):'';
      const r=await trGraph(ARQ+':/content');
      if(!r.ok&&r.status!==404){
        S.trSyncErr=true;syncMarcarErro('Não foi possível ler os treinos do OneDrive');
        if(!auto)say('Falha ao ler os treinos do OneDrive. Nada foi alterado. Tente novamente.');
        return;
      }
      // arquivo existente sem eTag: não há como proteger a gravação, então tenta de novo
      if(r.ok&&!etag)continue;
      const rem=(r.ok&&r.j&&typeof r.j==='object')?r.j:{};
      const aLocal0=trAtual();
      const m=trMesclar({hist:trHist(),ex:trEx(),cardio:cardioLista(),del:trDelLista(),exDel:trExDelLista(),peso:pesoLista(),metas:trMetas(),atual:trAtual(),modelos:trModelos()},rem);
      ls.set('treino_hist',JSON.stringify(m.hist));ls.set('treino_ex',JSON.stringify(m.ex));ls.set('treino_cardio',JSON.stringify(m.cardio));
      ls.set('treino_del',JSON.stringify(m.del));ls.set('treino_ex_del',JSON.stringify(m.exDel));ls.set('peso',JSON.stringify(m.peso));
      ls.set('treino_metas',JSON.stringify(m.metas));ls.set('treino_atual',JSON.stringify(m.atual));ls.set('treino_modelos',JSON.stringify(m.modelos));
      const cab={'Content-Type':'application/json'};
      if(r.ok&&etag)cab['If-Match']=etag;             // arquivo existente: só grava se não mudou desde a leitura
      else if(r.status===404)cab['If-None-Match']='*'; // criação: não sobrescreve um arquivo criado por outro aparelho
      const w=await trGraph(ARQ+':/content',{method:'PUT',body:JSON.stringify({hist:m.hist,ex:m.ex,cardio:m.cardio,del:m.del,exDel:m.exDel,peso:m.peso,metas:m.metas,atual:m.atual,modelos:m.modelos}),headers:cab});
      if(w.status===412)continue; // outro aparelho gravou no meio: relê e mescla de novo
      if(!w.ok){if(!auto)say('Ative o backup OneDrive em Ajustes para sincronizar os treinos');return}
      if(rem.atual&&Array.isArray(rem.atual.series)&&rem.atual.series.length&&Array.isArray(aLocal0.series)&&aLocal0.series.length&&JSON.stringify(rem.atual.series)!==JSON.stringify(aLocal0.series)){
        const venceu=JSON.stringify(m.atual.series||[])===JSON.stringify(aLocal0.series);
        ls.set('trc_conflito',JSON.stringify(venceu?rem.atual:aLocal0));
      }
      concluiu=true;
    }
    if(!concluiu){S.trSyncErr=true;if(!auto)say('Outro aparelho alterou os treinos ao mesmo tempo. Toque em Sincronizar de novo.');return}
    S.trSyncAt=Date.now();S.trSyncErr=false;ls.set('trc_sync_at',String(S.trSyncAt));
    syncMarcarOk();if(!auto)syncOk('Treinos sincronizados');
  }catch(e){S.trSyncErr=true;syncMarcarErro(erroCatch(e,'os treinos'));if(!auto)say(erroCatch(e,'os treinos'))}
  finally{trSyncEmAndamento=false;window._trBusy=false;if(S.tab==='treino')view()}
}

/* ---------- alertas de clima ---------- */

function trLimparAlertas(){
  try{
    const hoje=feriadoChave(new Date());const apagar=[];
    for(let i=0;i<localStorage.length;i++){
      const k=localStorage.key(i);if(!k||k.indexOf('tcl_')<0)continue;
      const m=/(\d{4}-\d{2}-\d{2})T/.exec(k);
      if(m&&m[1]<hoje)apagar.push(k);
    }
    apagar.forEach(k=>localStorage.removeItem(k));
  }catch(_){}
}

function treinoAlertaClima(){
  trLimparAlertas();
  try{
    const d=WX.data;if(!d||!d.hourly||!d.hourly.time)return;const agora=new Date();
    diaLista().filter(it=>(it.tipo==='cardio'||it.tipo==='exercicio')&&it.h).forEach(it=>{
      const [hh,mm]=it.h.split(':').map(Number);const alvo=new Date();alvo.setHours(hh,mm||0,0,0);
      const dt=(alvo-agora)/60000;if(dt<0||dt>180)return;
      const k=feriadoChave(alvo)+'T'+String(hh).padStart(2,'0')+':00';
      const i=d.hourly.time.indexOf(k);if(i<0)return;
      const p=(d.hourly.precipitation_probability||[])[i];
      if(p>=50){const chave='tcl_'+it.id+'_'+k;if(!ls.get(chave)){ls.set(chave,'1');say('Chuva prevista perto de '+it.h+' ('+p+'%). Considere treinar em ambiente fechado')}}
    });
  }catch(e){console.warn('Alerta de clima indisponível',e)}
}

/* ---------- tema da aba ---------- */

function trLuminancia(cor){
  const m=/rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)/i.exec(String(cor||''));
  if(!m)return null;
  return (0.2126*(+m[1])+0.7152*(+m[2])+0.0722*(+m[3]))/255;
}

function trAplicarTema(){
  try{
    const notch=document.getElementById('notch')||document.body;
    let cor=getComputedStyle(notch).backgroundColor;
    if(/rgba\(\s*0,\s*0,\s*0,\s*0\s*\)|transparent/.test(cor))cor=getComputedStyle(document.body).backgroundColor;
    const L=trLuminancia(cor);
    document.documentElement.dataset.trTema=(L!==null&&L>0.6)?'claro':'escuro';
  }catch(_){document.documentElement.dataset.trTema='escuro'}
}

/* ---------- atualização do painel ---------- */

function trBannerAtualizacao(){
  if(!trAtualizacaoPronta)return '';
  return '<div class="tr-atualiza" role="status"><p class="sub">Nova versão do painel disponível. Atualize para usar as correções mais recentes.</p><button type="button" class="chip on" data-tr="upd">Atualizar agora</button></div>';
}

function trAtualizarAgora(btn){
  if(btn){btn.disabled=true;btn.textContent='Atualizando…'}
  if(!('serviceWorker' in navigator)){location.reload();return}
  navigator.serviceWorker.getRegistration().then(reg=>{
    if(reg&&reg.waiting){window._trAtualizando=true;reg.waiting.postMessage('skip')}
    else location.reload();
  }).catch(()=>location.reload());
}

function trMonitorarAtualizacao(){
  if(!('serviceWorker' in navigator))return;
  const mostrar=()=>{trAtualizacaoPronta=true;if(typeof view==='function'&&typeof S!=='undefined'&&S.tab==='treino')view()};
  navigator.serviceWorker.ready.then(reg=>{
    if(reg.waiting&&navigator.serviceWorker.controller)mostrar();
    reg.addEventListener('updatefound',()=>{
      const nova=reg.installing;if(!nova)return;
      nova.addEventListener('statechange',()=>{if(nova.state==='installed'&&navigator.serviceWorker.controller)mostrar()});
    });
  }).catch(()=>{});
  navigator.serviceWorker.addEventListener('controllerchange',()=>{if(window._trAtualizando)location.reload()});
}

/* ---------- ações padronizadas: exclusões, juntar, renomear, diagnóstico ---------- */

function trExcluirSessao(i){
  const h=trHist();const alvo=h[i];if(!alvo)return;
  h.splice(i,1);
  ls.set('treino_hist',JSON.stringify(h));
  trDelMarcar(alvo.id);
  const r=trReaberto();if(r&&String(r.id)===String(alvo.id))ls.del('treino_reaberto');
}

function trExcluirExercicio(i){
  const lista=trEx();const nome=lista[i];if(nome==null)return;
  lista.splice(i,1);
  ls.set('treino_ex',JSON.stringify(lista));
  trExDelMarcar(nome);
  trExInfoRemover(nome);
}

function trExcluirSerie(i){
  const a=trAtual();if(!a.series||!a.series[i])return;
  a.series.splice(i,1);
  S.trEdit=null;
  trSalvarAtual(a);
}

function trExInfoRemover(nome){const o=trExInfo();if(o[nome]){delete o[nome];ls.set('trc_ex_info',JSON.stringify(o))}}

// Atualiza só o corpo da seção, sem refazer a aba inteira
function trAtualizaTela(){
  const sec=typeof document.querySelector==='function'?document.querySelector('.tr-secao'):null;
  if(!sec){view();return}
  const ex=trEx(),a=trAtual(),h=trHist(),seg=S.trSeg||'hoje';
  sec.innerHTML=trCorpoSecao(ex,a,h,seg);
  setTimeout(()=>{trPosRender();trAjustaNav();if(seg==='plano')trCatCarregar()},0);
}

function trConflitoJuntar(){
  let c=null;try{c=JSON.parse(ls.get('trc_conflito')||'null')}catch(_){}
  if(!c||!Array.isArray(c.series))return;
  const a=trAtual();
  a.series=(Array.isArray(a.series)?a.series:[]).concat(c.series);
  trSalvarAtual(a);
  ls.del('trc_conflito');
  trAtualizaTela();say('Séries juntadas ao treino de hoje');
}

function trRenomearHtml(ex){
  if(!ex.length)return '';
  return '<details class="dt tr-det-bloco"><summary>Renomear exercício</summary><div class="tr-form" style="margin-top:0.5rem"><label>Exercício<select id="trRenSel">'+ex.map(e=>'<option value="'+trE(e)+'">'+trE(e)+'</option>').join('')+'</select></label><label>Novo nome<input id="trRenNovo" maxlength="60" placeholder="Nome em português" autocomplete="off"></label></div><div class="tr-acoes"><button type="button" class="chip" data-tr="renomear">Renomear</button></div><p class="sub">Troca o nome em todos os treinos, metas e modelos.</p></details>';
}

function trRenomear(){
  const sel=document.getElementById('trRenSel'),inp=document.getElementById('trRenNovo');
  const antigo=sel?sel.value:'',novo=((inp&&inp.value)||'').trim().slice(0,60);
  if(!antigo){say('Escolha o exercício');return}
  if(!novo){say('Digite o novo nome');return}
  if(novo===antigo){say('O nome é o mesmo');return}
  if(trEx().some(x=>String(x).toLowerCase()===novo.toLowerCase())){say('Já existe um exercício com esse nome');return}
  const snap=trSnap();
  trRenomearExercicio(antigo,novo);
  trMostrarDesfazer('Exercício renomeado para "'+novo+'".',snap);
  trAtualizaTela();
}

function trRenomearExercicio(antigo,novo){
  const sub=v=>v===antigo?novo:v;
  ls.set('treino_ex',JSON.stringify(trEx().map(sub)));
  const h=trHist().map(x=>Object.assign({},x,{series:(x.series||[]).map(y=>Object.assign({},y,{ex:sub(y.ex)}))}));
  ls.set('treino_hist',JSON.stringify(h));
  const a=trAtual();
  if(Array.isArray(a.series)&&a.series.length){a.series=a.series.map(y=>Object.assign({},y,{ex:sub(y.ex)}));trSalvarAtual(a)}
  const m=trMetas();
  if(Object.prototype.hasOwnProperty.call(m,antigo)){m[novo]=m[antigo];delete m[antigo];ls.set('treino_metas',JSON.stringify(m))}
  const mods=trModelos().map(x=>Object.assign({},x,{exs:(x.exs||[]).map(sub)}));
  ls.set('treino_modelos',JSON.stringify(mods));
  const info=trExInfo();
  if(info[antigo]){info[novo]=info[antigo];delete info[antigo];ls.set('trc_ex_info',JSON.stringify(info))}
  trMemoHist={chave:'',html:''};
  trMemoRec={chave:'',mapa:{}};
}

// Diagnóstico de conexão: consulta só o arquivo de treinos, sem gravar nada
async function trSyncDiagnostico(btn){
  if(!msOn()){say('Ative o backup OneDrive em Ajustes primeiro');return}
  if(btn)btn.disabled=true;
  try{
    if(!await msEnsure()){say('Não foi possível confirmar a conta Microsoft. Entre de novo em Ajustes.');return}
    const r=await trGraph('/me/drive/special/approot:/treinos.json');
    if(r.ok)say('Conexão com o OneDrive OK. Arquivo de treinos encontrado.');
    else if(r.status===404)say('Conexão com o OneDrive OK. Ainda não há arquivo de treinos; ele será criado na primeira sincronização.');
    else if(r.status===401||r.status===403)say('Sem permissão no OneDrive (código '+r.status+'). Entre de novo na conta Microsoft.');
    else if(r.status===0)say('Sem conexão com o OneDrive. Verifique a internet.');
    else say('O OneDrive respondeu com erro '+r.status+'. Tente mais tarde.');
  }catch(e){say('Falha no diagnóstico: '+(e&&e.message?e.message:'erro desconhecido'))}
  finally{if(btn)btn.disabled=false}
}

/* ---------- eventos ---------- */

window.addEventListener('click',trCapturar,true);

document.addEventListener('click',e=>{
  const b=e.target&&e.target.closest?e.target.closest('[data-tr]'):null;
  if(!b)return;
  const t=b.dataset.tr;
  if(t==='upd'){trAtualizarAgora(b);return}
  if(t==='seg'){S.trSeg=b.dataset.v;if(b.dataset.foco)window._trFocar={id:b.dataset.foco,ate:Date.now()+2000};view();return}
  if(t==='desfazer'){trDesfazer();return}
  if(t==='unidade'){ls.set('trc_unidade',trUnidade()==='lb'?'kg':'lb');trRascunhoLimpar(['kg']);view();return}
  if(t==='csv'){trExportarCSV();return}
  if(t==='repetir'){trRepetirSessao(b.dataset.id,b);return}
  if(t==='editar'){trEditarSessao(b.dataset.id,b);return}
  if(t==='restaurar'){trDescartarEdicao(b);return}
  if(t==='ex-chip'){trSelecionarEx(b.dataset.v);return}
  if(t==='modelo-usar'){trModeloUsar(b.dataset.id);return}
  if(t==='modelo-salvar'){trModeloSalvar();return}
  if(t==='modelo-del'){trModeloExcluir(b.dataset.id,b);return}
  if(t==='conflito-usar'){trConflitoUsar();return}
  if(t==='conflito-descartar'){trConflitoDescartar();return}
  if(t==='descanso-tempo'){trDescansoIniciar(parseInt(b.dataset.v,10));view();return}
  if(t==='descanso-parar'){trDescansoParar();return}
  if(t==='metas-salvar'){trMetasSalvar();return}
  if(t==='conflito-juntar'){trConflitoJuntar();return}
  if(t==='renomear'){trRenomear();return}
  if(t==='sync-diagnostico'){trSyncDiagnostico(b);return}
  if(t==='cat-baixar'){trCatBaixar(b);return}
  if(t==='cat-add'){trCatAdicionar(b.dataset.v);return}
});

document.addEventListener('change',e=>{
  const t=e.target;if(!t||!t.id)return;
  if(t.id==='trProgMet'){S.trProgMet=t.value;S.trProgPt=null;window._trFocar={id:t.id,ate:Date.now()+2000};view();return}
  if(t.id==='trProgPer'){S.trProgPer=t.value;S.trProgPt=null;window._trFocar={id:t.id,ate:Date.now()+2000};view();return}
  if(t.id==='trSemCarga'){trRascunhoSalvar('semCarga',t.checked);const k=document.getElementById('trKgWrap');if(k)k.hidden=t.checked;return}
  if(t.id==='trCatGrupo'){S.trCat=Object.assign({},S.trCat,{g:t.value});trCatAtualizar();return}
  if(t.id==='trEx'){trRascunhoSalvar('ex',t.value);return}
  if(t.id==='trData'){trRascunhoSalvar('data',t.value);return}
});

document.addEventListener('input',e=>{
  const t=e.target;if(!t||!t.id)return;
  const mapa={trNome:'nome',trReps:'reps',trKg:'kg',trNovoEx:'novoEx',trModNome:'modNome',trRpe:'rpe',trObs:'obs'};
  if(mapa[t.id]!==undefined){trRascunhoSalvar(mapa[t.id],t.value);return}
  if(t.id==='trBuscaEx')trFiltrarBiblioteca(t.value);
  if(t.id==='trCatBusca'){S.trCat=Object.assign({},S.trCat,{q:t.value});trCatAtualizar()}
});

trMonitorarAtualizacao();
