/* Contrato do rádio: nomes usados aqui e definidos fora dele (notch.js e demais arquivos).
   testes-radio-9-11.mjs confere que esta lista é exatamente o conjunto de dependências. Ao criar uma dependência nova, inclua o nome aqui. */
const RADIO_DEPENDE_DE=["$", "RA", "RB", "RD_DEF", "RD_ESTADOS", "RD_GENEROS", "RS_PAISES", "RS_PRE", "S", "agendar", "dayKey", "esc", "gj", "ic", "isFav", "isHls", "livNorm", "loadHls", "logErr", "ls", "msEnsure", "msOn", "musPontosIcone", "notifyBg", "nrm", "radFaixasValidas", "radHM", "radMesclaLista", "rbFetch", "rbPorUrl", "rdName", "rdPlaying", "rdg", "savedBox", "say", "spApi", "toggleFav", "view"];
/* Aba Rádio: funções da tela de rádio (carregado antes de notch.js). Mesmo escopo global do painel. */


































/* Aba Rádio · Todas as estações: destaques (mais ouvidas) + grade com 4 linhas visíveis (rolagem) + gêneros em abas */
/* Rádio (player): favorito e aleatório ficam na pílula, depois da emissora (como na Música) */
/* Últimos 7 dias por emissora: acordeom fechado por padrão, na página Explorar */



/* Rádio · ajustes de layout: filtro curto, destaques com "Ver todas", estado vazio com ação, total da semana e toque longo para favoritar */

/* Rádio · acessibilidade e experiência (itens 20–26): dica do toque longo, atalho F, anúncio ao vivo, atalhos de teclado,
   erro e carregamento visíveis, e retorno do foco à tela de origem */
let radUltimoAnuncio=null,radTextoAnuncio='';
/* Rádio · itens 8, 10, 13 e 14: menu de contexto, confirmação HUD, cor de destaque e estados vazios */


/* 10 · cor de destaque tirada da emissora (campo de cor da emissora, ou da arte quando o navegador permite) */
const radCorCache={};

/* 14 · favoritas vazias: estado com ícone, mensagem e ação (padrão "Conteúdo indisponível") */

/* Rádio · padrão Apple (itens 1–7): título grande que encolhe ao rolar, lista ou grade, folha com alça, hierarquia,
   volume fixo com ícones nas extremidades e menu "…" para as ações secundárias */
const RAD_SPK_LO='<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M11 5L6 9H2v6h4l5 4V5z"/></svg>';
const RAD_SPK_HI='<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M11 5L6 9H2v6h4l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M19 5a10 10 0 0 1 0 14"/></svg>';

document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-a="rvolsave"]');if(b)radToast('Volume salvo para esta emissora')},true);
/* alça da folha: arrasto para baixo de mais de 60 px fecha a tela de reprodução */
let radAlcaY=null;
document.addEventListener('pointerdown',e=>{const a=e.target.closest&&e.target.closest('.rad-alca');radAlcaY=a?e.clientY:null},true);
document.addEventListener('pointerup',e=>{if(radAlcaY!==null&&e.clientY-radAlcaY>60){radAlcaY=null;const a=document.querySelector('#view .rad-alca');if(a)a.click()}else radAlcaY=null},true);
/* Rádio · padrão Apple (itens 1–5): cartões coloridos, setas de carrossel, chevron nos títulos e pílula de player flutuante */
const RAD_PALETA=['#c2185b','#7b1fa2','#1565c0','#00727d','#2e7d32','#b34700','#b71c1c','#4e342e','#37474f','#8a5a00'];

/* Rádio · itens 6–7: botão "…" em cada emissora (menu de ações) e rodapé da aba */

document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('.rad-mais');if(!b)return;e.stopPropagation();radMenuContexto(+b.dataset.i)},true);
/* Rádio · hierarquia e organização (itens 2–6, 13–15): nomes claros na barra lateral, sem duplicações,
   destaques honestos quando não há dados, dica visível do toque longo */

/* Rádio · item 1 da lista de descoberta: ordem da página
   título e busca > Ouça agora > Suas favoritas > Ouvidas recentemente > Explore por gênero > Todas as estações.
   Seções vazias viram uma mensagem útil. Só mexe na aba de menu "Todas as estações". */
/* Rádio · acabamento (itens 2, 3, 4 e 5 da análise):
   seções de gerenciamento dentro do painel, grade mais compacta, favorita e estação em reprodução marcadas,
   "Ouça agora" com a cor da emissora, pílula com favorita e estado "Pausada", e ordenação da grade. */
let radUltimaTocada=-1;
const RAD_CORACAO_CHEIO='<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true" focusable="false"><path d="M12 21s-7.5-4.6-9.6-9.1C.9 8.6 2.9 5 6.6 5c2 0 3.6 1.2 4.4 2.5C11.8 6.2 13.4 5 15.4 5c3.7 0 5.7 3.6 4.2 6.9C19.5 16.4 12 21 12 21z"/></svg>';
/* Rádio · busca como destino (padrão Apple): "Buscar" na barra lateral, com lupa.
   Em modo busca, a tela mostra só o campo de busca e a lista filtrada; fora dele, a busca não aparece na página. */
const RAD_LUPA='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>';

/* Rádio · polimento de texto e layout (itens 1, 3, 5, 6, 7 e 8 da lista) */

/* Acabamento de DOM (pílula, ícones sem logo, contagem de gêneros): roda depois de cada desenho da aba */


document.addEventListener('change',e=>{const s=e.target.closest&&e.target.closest('#radOrdem');if(!s)return;ls.set('rd_ordem',s.value);view()},true);
/* Rádio · temporizador de encerramento, controles do sistema, histórico e buscas recentes */
let radSonoFim=0,radSonoT=null,radSonoI=null,radMidiaOk=false;
const RAD_ICONE_RADIO='<svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="2.2"/><path d="M7.8 7.8a6 6 0 0 0 0 8.4M16.2 7.8a6 6 0 0 1 0 8.4M4.9 4.9a10 10 0 0 0 0 14.2M19.1 4.9a10 10 0 0 1 0 14.2"/></svg>';























document.addEventListener('change',e=>{if(e.target&&e.target.id==='radAltSel'){const s=RADIO.s.list[+e.target.value]||{};const i=document.getElementById('radAltUrl');if(i)i.value=s.u2||''}});

let PV=null,pvT=null;























/* Rádio · sincronização do histórico, da ordem das favoritas e da última emissora pelo OneDrive (radio.json) */
let radSyncEm=false,radSyncT=null;





document.addEventListener('focusout',e=>{const t=e.target;if(t&&t.dataset&&t.dataset.a==='radBusca')radSalvaBusca(t.value)},true);
/* iPad: "Ouça agora" mostra uma fileira de emissoras (como a seção de rádio da Apple) em vez de um cartão único */
const RAD_ICO_GRANDE='<svg viewBox="0 0 24 24" width="40" height="40" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="2"/><path d="M16.2 7.8a6 6 0 0 1 0 8.4M7.8 16.2a6 6 0 0 1 0-8.4M19.1 4.9a10 10 0 0 1 0 14.2M4.9 19.1a10 10 0 0 1 0-14.2"/></svg>';



document.addEventListener('input',e=>{if(e.target&&e.target.id==='rfVolR'){const q=+e.target.value;RADIO.s.vol=q;RADIO.s.mudo=false;const o=document.getElementById('rfVolOut');if(o)o.textContent=Math.round(q*100)+'%';try{RA.volume=q;ls.set('rd_vol',String(q))}catch(e){radErro(e)}}});



document.addEventListener('change',e=>{if(e.target&&e.target.id==='radGradeSel'){const s=RADIO.s.list[+e.target.value]||{};const t=document.getElementById('radGradeTxt');if(t)t.value=(s.grade||[]).map(g=>g.a+'-'+g.b+'; '+g.n).join('\n')}});


/* iPad (toque, largura de tablet): as cores dos cartões vêm do CSS, não de estilos fixos no elemento */


/* 3 · setas: rolam o carrossel de destaques */

/* 21 · atalho F: favorita a emissora com foco; 23 · Espaço e setas controlam a reprodução fora dos campos de texto */
document.addEventListener('keydown',e=>{
 if(!S||S.tab!=='radio')return;const t=e.target;const campo=t&&(/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)||t.isContentEditable);if(campo)return;if(t&&t.closest&&t.closest('#tabs'))return;if((e.key==='f'||e.key==='F')&&t.classList&&t.classList.contains('rad-card')){const i=+t.dataset.i;const x=RADIO.s.list[i];if(!x)return;const era=isFav(x.u);toggleFav(i);radToast(era?'Removida dos favoritos':'Adicionada aos favoritos');e.preventDefault();return}if(t&&t.closest&&t.closest('button,a,[role=button],[role=dialog],[role=menu],[role=menuitem],[role=slider]'))return;
 if((e.key==='f'||e.key==='F')&&t.classList&&t.classList.contains('rad-card')){const i=+t.dataset.i;const x=RADIO.s.list[i];if(!x)return;const era=isFav(x.u);toggleFav(i);radToast(era?'Removida dos favoritos':'Adicionada aos favoritos');e.preventDefault();return}
 const c=(sel)=>{const b=document.querySelector('#view .rad-bar '+sel)||document.querySelector('#view '+sel);if(b){b.click();return true}return false};
 if(e.key===' '||e.code==='Space'){if(c('[data-a="rplay"]')){e.preventDefault()}}
 else if(e.key==='ArrowRight'){if(c('[data-a="rnext"]')){e.preventDefault()}}
 else if(e.key==='ArrowLeft'){if(c('[data-a="rprev"]')){e.preventDefault()}}
},true);
/* 26 · marca o botão que abriu a tela de reprodução para devolver o foco ao voltar */

/* Toque longo (600 ms) num cartão de emissora alterna os favoritos; o toque curto continua tocando a emissora */
let radPressT=null,radPressI=null,radPressFeito=false;
document.addEventListener('pointerdown',e=>{const c=e.target.closest&&e.target.closest('#view button.rad-card[data-a="rpick"]');if(!c)return;radPressI=+c.dataset.i;radPressFeito=false;clearTimeout(radPressT);
 radPressT=setTimeout(()=>{radPressFeito=true;radMenuContexto(radPressI)},600)});
['pointerup','pointerleave','pointercancel'].forEach(t=>document.addEventListener(t,()=>clearTimeout(radPressT)));
document.addEventListener('click',e=>{if(radPressFeito){e.stopPropagation();e.preventDefault();radPressFeito=false}},true);

/* Mini player (padrão Tocando agora): aparece no menu; o toque na faixa abre a tela de reprodução */































/* Fundo da Rádio (padrão Apple): uma única camada atrás de todas as abas da Rádio.
   Usa a imagem escolhida pelo usuário (Música > Imagem de fundo) ou, sem escolha, um degradê neutro. */
/* Fundo da Rádio: uma camada atrás de todas as abas, com a cor escolhida em Ajustes (sem imagem nem degradê). */































/* Fachada: o restante do painel usa somente estas funções da Rádio */
/* agendamento de início removido da interface: a função é mantida vazia por compatibilidade com o agendador de notch.js */

window.RADIO={emissoraForaAr,radFimMontar,radFundoAplicar,radGradeHtml,radioAct,radioExtrasDom,radioFiltrosDom,radioHistHtml,radioListDom,radioMenuHtml,radioQualDom,radioRoot,radioTocando,radioView,rdAplicarCor,rdCollect,rdCorDom,rdDetach,rdDevId,rdEmpty,rdExpMais,rdExplorarDom,rdFail,rdJaSalva,rdLogoTent,rdLogosBuscar,rdMedia,rdMerge,rdMove,rdMoverDom,rdOrdenarDom,rdPlay,rdPool,rdRand,rdRender,rdSaveList,rdSchedCheck,rdSort,rdSortList,rdStep,rdStop,rsBox,rsRun,rsTopBoxHtml,radBarraAjustes,radLayoutAjustes,radAcessibilidade,radApple,radToast,radMenuContexto,radOrdemPagina,radModoBusca};


/* Um único controle de reprodução: a pílula fixa. Seu "…" abre as ações da emissora atual (inclui favoritar). */
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('.rf-mais');if(!b)return;e.stopPropagation();radMenuContexto(RADIO.s.cur)},true);

/* Pílula fixa (no corpo da página): seus botões chamam as mesmas ações da aba Rádio */
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#radFlutuante [data-a]');if(!b)return;e.preventDefault();RADIO.radioAct(b.dataset.a,undefined,b)},false);

/* Busca ao vivo (padrão Apple): filtra enquanto a pessoa digita, mantendo o foco e o cursor no campo */
let radBuscaT=null;
document.addEventListener('input',e=>{const t=e.target;if(!t||t.dataset.a!=='radBusca')return;clearTimeout(radBuscaT);const pos=t.selectionStart;
 radBuscaT=setTimeout(()=>{S.radBusca=t.value;view();const n=document.querySelector('#view input[data-a="radBusca"]');if(n){n.focus();try{n.setSelectionRange(pos,pos)}catch(e){radErro(e)}}},120)});
(function(){let x0=null,y0=null;document.addEventListener('touchstart',e=>{const p=e.target.closest&&e.target.closest('#radFlutuante');if(!p||(e.target.closest&&e.target.closest('button,input'))){x0=null;return}x0=e.touches[0].clientX;y0=e.touches[0].clientY},{passive:true});document.addEventListener('touchend',e=>{if(x0===null)return;const t=e.changedTouches[0];const dx=t.clientX-x0,dy=t.clientY-y0;x0=null;if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.5){const b=document.querySelector('#radFlutuante [data-a="'+(dx<0?'rnext':'rprev')+'"]');if(b)b.click()}},{passive:true})})();
document.addEventListener('change',e=>{if(!e.target||e.target.id!=='radBackupArq')return;const f=e.target.files&&e.target.files[0];if(!f)return;const lr=new FileReader();lr.onload=()=>{try{const d=JSON.parse(String(lr.result));if(!d||!Array.isArray(d.lista)||!d.lista.every(x=>x&&typeof x.n==='string'&&typeof x.u==='string'))throw new Error('formato');RADIO.s.list=d.lista;ls.set('rd_fav_ord',JSON.stringify(Array.isArray(d.fav_ord)?d.fav_ord:[]));ls.set('rd_hist',JSON.stringify(Array.isArray(d.hist)?d.hist:[]));RADIO.s.i=0;RADIO.s.cur=0;rdSaveList();radToast('Backup restaurado: '+d.lista.length+' emissoras');view()}catch(_){radToast('Arquivo de backup inválido')}};lr.readAsText(f);e.target.value=''});

/* Temporizadores que antes rodavam ao carregar o arquivo. Chamados pelo notch.js na inicialização, depois que agendar() existe. */


/* Emissoras fora do ar: vão para o fim da lista (ou somem, se o usuário escolher ocultar). A ordem entre elas não muda. */



/* Estado da conexão, mostrado no cartão Agora */


/* Campos sem rótulo recebem um nome acessível a partir do placeholder ou do nome do campo */

(function(){const v=document.getElementById('view');if(!v||typeof MutationObserver==='undefined')return;new MutationObserver(()=>{if(typeof S!=='undefined'&&S.tab==='radio'){radPosRender(v)}}).observe(v,{childList:true,subtree:true})})();

/* Teclado na aba Rádio: espaço toca ou para; setas trocam de emissora. Não age quando o foco está em campo, botão ou diálogo. */
document.addEventListener('keydown',function(e){if(typeof S==='undefined'||S.tab!=='radio')return;const t=e.target;if(t&&(/^(INPUT|TEXTAREA|SELECT|BUTTON|A)$/.test(t.tagName)||t.isContentEditable))return;if(document.querySelector('dialog[open]'))return;
 if(e.key===' '||e.code==='Space'){e.preventDefault();if(RADIO.s.on||RADIO.s.i>=0)rdStop();else rdPlay(RADIO.s.cur||0);return}
 if(e.key==='ArrowDown'||e.key==='ArrowUp'){const L=RADIO.s.list;if(!L.length)return;e.preventDefault();let k=RADIO.s.i>=0?RADIO.s.i:(RADIO.s.cur||0);for(let n=0;n<L.length;n++){k=(k+(e.key==='ArrowDown'?1:-1)+L.length)%L.length;if(L[k]&&L[k].u)break}rdPlay(k)}});

/* Nome da seção onde o cartão aparece, para que o mesmo nome não se repita entre seções */



/* Configurações do rádio (estatísticas, conexão e dados) recolhidas num único bloco */

