/* Contrato do rádio: nomes usados aqui e definidos fora dele (notch.js e demais arquivos).
   testes-radio-9-11.mjs confere que esta lista é exatamente o conjunto de dependências. Ao criar uma dependência nova, inclua o nome aqui. */
const RADIO_DEPENDE_DE=["$", "RA", "RB", "RD_DEF", "RD_ESTADOS", "RD_GENEROS", "RS_PAISES", "RS_PRE", "S", "agendar", "dayKey", "esc", "gj", "ic", "isFav", "isHls", "livNorm", "loadHls", "logErr", "ls", "msEnsure", "msOn", "musPontosIcone", "notifyBg", "nrm", "radFaixasValidas", "radHM", "radMesclaLista", "rbFetch", "rbPorUrl", "rdName", "rdPlaying", "rdg", "savedBox", "say", "spApi", "toggleFav", "view"];
/* Aba Rádio: funções da tela de rádio (carregado antes de notch.js). Mesmo escopo global do painel. */
function rdMerge(list){const out=list.filter(x=>x.n||x.u).map(x=>({n:x.n,u:x.u,g:x.g||''}));
 RD_DEF.forEach(d=>{const i=out.findIndex(x=>nrm(x.n)===nrm(d.n)||(d.u&&x.u===d.u));if(i<0)out.push({n:d.n,u:d.u,g:d.g});else if(!out[i].g)out[i].g=d.g});return out}

function rdSort(list){const rank=new Map(RD_DEF.map((d,i)=>[nrm(d.n),i]));return list.map((x,i)=>({x,i,r:rank.has(nrm(x.n))?rank.get(nrm(x.n)):1e6})).sort((a,b)=>a.r-b.r||a.i-b.i).map(o=>o.x)}

function rdMedia(){if(!('mediaSession' in navigator))return;try{const ms=navigator.mediaSession;ms.metadata=new MediaMetadata({title:rdName(RADIO.s.i>=0?RADIO.s.i:RADIO.s.cur),artist:'Rádio'});
 ms.setActionHandler('nexttrack',()=>rdStep(1));ms.setActionHandler('previoustrack',()=>rdStep(-1));ms.setActionHandler('pause',()=>rdStop());ms.setActionHandler('play',()=>rdPlay(RADIO.s.cur))}catch(e){radErro(e)}}

function rdRender(){$('#notch').classList.toggle('playing',S.m.play||RADIO.s.on);const rtIc=document.querySelector('#t-radio svg');if(rtIc)rtIc.outerHTML=ic(RADIO.s.on?'radio-on':'radio-off');if(S.tab!=='radio'||RADIO.s.edit)return;
 const a=document.activeElement,sel=a&&a.dataset&&a.dataset.a?'[data-a="'+a.dataset.a+'"]'+(a.dataset.i!==undefined?'[data-i="'+a.dataset.i+'"]':''):'';view();if(sel){const n=$('#view '+sel);if(n)n.focus()}}

function rdDetach(){if(RADIO.s.hls){try{RADIO.s.hls.destroy()}catch(e){radErro(e)}RADIO.s.hls=null}}

function rdStop(){const eraTocando=!!(RADIO.s.on||RADIO.s.i>=0);RADIO.s.tok++;rdDetach();try{RA.pause();RA.removeAttribute('src');RA.load()}catch(e){radErro(e)}RADIO.s.i=-1;RADIO.s.st='';RADIO.s.on=false;rdRender();if(eraTocando)say('Rádio pausada.')}

function emissoraForaAr(){const k=RADIO.s.i;if(k<0||!RADIO.s.list[k])return;const stF=RADIO.s.list[k];if(stF.u2&&!RADIO.s.altUsado){RADIO.s.altUsado=true;RADIO.s.altFlag=true;rdPlay(k);return}RADIO.s.altUsado=false;radFalhaSet(stF.u,true);const n=rdName(k);say('Não foi possível reproduzir: '+n);notifyBg('Falha ao reproduzir',n+' não conseguiu tocar')}

function radErro(e){try{const m='rádio: '+((e&&e.message)||e);const agora=Date.now();const R=RADIO.s;if(R._errMsg===m&&agora-(R._errT||0)<30000)return;R._errMsg=m;R._errT=agora;if(typeof logErr==='function')logErr(m)}catch(_){}}
function radMotivo(){try{if(typeof navigator!=='undefined'&&navigator.onLine===false)return 'Sem conexão com a internet.';const e=(typeof RA!=='undefined')&&RA&&RA.error;if(e){if(e.code===4)return 'O endereço não é um stream de áudio suportado.';if(e.code===2)return 'Falha de rede ao carregar o stream.';if(e.code===3)return 'O áudio recebido não pôde ser decodificado.'}}catch(e){radErro(e)}return 'A emissora não respondeu.'}
function radPerguntar(msg,onSim){const d=document.createElement('dialog');d.className='rad-dialogo';d.setAttribute('aria-label',msg);
 d.innerHTML='<p>'+esc(msg)+'</p><div class="tr-acoes"><button type="button" class="chip" data-r="nao">Cancelar</button><button type="button" class="chip" data-r="sim">Excluir</button></div>';
 document.body.appendChild(d);const fim=()=>{try{d.remove()}catch(e){radErro(e)}};
 d.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-r]');if(!b)return;const sim=b.dataset.r==='sim';try{d.close()}catch(e){radErro(e)}fim();if(sim)onSim()});
 d.addEventListener('cancel',()=>fim());
 if(typeof d.showModal==='function'){d.showModal();const f=d.querySelector('[data-r="nao"]');if(f)f.focus()}
 else{fim();if(window.confirm(msg))onSim()}}
function rdFail(){if((RADIO.s.retry||0)>=3)emissoraForaAr();if((RADIO.s.retry||0)<3&&RADIO.s.i>=0&&RADIO.s.list[RADIO.s.i]&&RADIO.s.list[RADIO.s.i].u){const k=RADIO.s.i;RADIO.s.retry=(RADIO.s.retry||0)+1;setTimeout(()=>{if(RADIO.s.i===k&&RADIO.s.st==='err')rdPlay(k)},2500*RADIO.s.retry)}RADIO.s.st='err';RADIO.s.on=false;rdRender();say('Não foi possível reproduzir '+rdName(RADIO.s.i)+'. '+radMotivo()+(/^http:/i.test((RADIO.s.list[RADIO.s.i]||{}).u||'')?' Este link é HTTP: procure um endereço seguro (HTTPS) para esta emissora.':''))}

function rdPlay(i){const st=RADIO.s.list[i];if(!st||!st.u)return;RADIO.s.faixaTent=false;const alt=!!RADIO.s.altFlag;RADIO.s.altFlag=false;if(!alt)RADIO.s.altUsado=false;RADIO.s.t0=Date.now();
 RADIO.s.cur=i;ls.set('rd_cur',i);RADIO.s.i=i;RADIO.s.on=false;rdDetach();RADIO.s.niveis=[];const tok=++RADIO.s.tok;
 const base=((alt||st.prefAlt||(economiaAtiva()&&st.u2))&&st.u2)?st.u2:st.u;const url=(location.protocol==='https:'&&/^http:/i.test(base))?base.replace(/^http:/i,'https:'):base;
 RADIO.s.st='load';rdRender();const vAlvo=(st.v!=null?st.v:RADIO.s.vol);RA.volume=RADIO.s.mudo?0:vAlvo;radEntradaSuave(vAlvo);
 const falha=()=>{if(tok===RADIO.s.tok&&RADIO.s.i===i)rdFail()},tocar=()=>{const pr=RA.play();if(pr&&pr.catch)pr.catch(e=>{if(e&&e.name!=='AbortError')falha()})};
 if(!isHls(url)||RA.canPlayType('application/vnd.apple.mpegurl')){RA.src=url;tocar();return}
 loadHls().then(Hls=>{if(tok!==RADIO.s.tok)return;if(!window.Hls.isSupported()){falha();return}
  const h=new Hls({lowLatencyMode:false});RADIO.s.hls=h;
  h.on(Hls.Events.ERROR,(_e,d)=>{if(d&&d.fatal)falha()});h.on(Hls.Events.MANIFEST_PARSED,()=>{RADIO.s.niveis=(h.levels||[]).map((l,i)=>({i,k:Math.round((l.bitrate||0)/1000)})).filter(x=>x.k>0);tocar()});
  h.loadSource(url);h.attachMedia(RA)}).catch(falha)}

function rdPool(){return RADIO.s.list.map((x,i)=>x.u&&(!RADIO.s.onlyFav||isFav(x.u))?i:-1).filter(i=>i>=0)}

function rdEmpty(){say(RADIO.s.onlyFav?'Nenhuma favorita com link. Favorite uma emissora primeiro':'Nenhuma emissora com link. Adicione em Editar emissoras')}

function rdStep(d){if(d>0&&RADIO.s.fila&&RADIO.s.fila.length){const ku=RADIO.s.fila.shift();const kf=RADIO.s.list.findIndex(s=>s.u===ku);if(kf>=0){rdPlay(kf);return true}}const pl=rdPool();if(!pl.length){rdEmpty();return false}
 const idx=pl.indexOf(RADIO.s.cur),k=idx<0?(d>0?pl[0]:pl[pl.length-1]):pl[(idx+d+pl.length)%pl.length];
 const was=rdPlaying()||(RADIO.s.i>=0&&RADIO.s.st==='err');
 if(was)rdPlay(k);else{RADIO.s.cur=k;ls.set('rd_cur',k);RADIO.s.i=-1;RADIO.s.st='';rdRender();say(rdName(k)+', emissora '+(pl.indexOf(k)+1)+' de '+pl.length)}
 return true}

function rdRand(){const pl=rdPool();if(!pl.length){rdEmpty();return}
 let k=pl[Math.floor(Math.random()*pl.length)];if(pl.length>1&&k===RADIO.s.cur)k=pl[(pl.indexOf(k)+1)%pl.length];rdPlay(k)}

function rdCollect(){RADIO.s.draft=RADIO.s.draft.map((s,k)=>{const n=$('#rn'+k),u=$('#ru'+k);return n&&u?{...s,n:n.value,u:u.value,g:s.g||''}:s})}


function radGradeHtml(itens){if(!itens.length)return '<p class="sub">Nenhuma emissora para mostrar.</p>';
 return '<div class="rad-grid">'+itens.map(([x,i])=>{const on=rdPlaying()&&RADIO.s.i===i;const sem=!x.u;const nome=x.n||('Emissora '+(i+1));
  return '<button type="button" class="rad-card'+(on?' on':'')+'" data-a="rpick" data-i="'+i+'" aria-label="'+esc(nome)+(sem?', sem endereço':'')+(on?', ao vivo':'')+'"><span class="rad-logo'+(x.img?'':' sem')+'"'+(x.img?' style="background-image:url(\''+esc(x.img)+'\')"':'')+' aria-hidden="true">'+(x.img?'':esc(nome.slice(0,2).toUpperCase()))+'</span><b>'+esc(nome)+'</b><span class="sub">'+(on?'<span class="rad-live">Ao vivo</span>':esc(sem?'Sem endereço':(x.g||'Emissora')))+'</span></button>'}).join('')+'</div>'}

/* Aba Rádio · Todas as estações: destaques (mais ouvidas) + grade com 4 linhas visíveis (rolagem) + gêneros em abas */
/* Rádio (player): favorito e aleatório ficam na pílula, depois da emissora (como na Música) */
/* Últimos 7 dias por emissora: acordeom fechado por padrão, na página Explorar */
function radSemanaAcordeon(){ const wk=document.querySelector('#view #rweek');
 if(wk&&!(wk.parentElement&&wk.parentElement.classList.contains('rad-semana-acc'))){
  const d=document.createElement('details');d.className='dt rad-semana-acc';const sm=document.createElement('summary');sm.textContent='Últimos 7 dias por emissora';d.appendChild(sm);
  wk.parentElement.insertBefore(d,wk);d.appendChild(wk);const t=wk.querySelector('.tp-k');if(t)t.hidden=true}
}
function radBarraAjustes(){radSemanaAcordeon();const pl=document.querySelector('#view .rad-player');if(!pl)return;const root=pl.closest('.rad-root');const bar=root&&root.querySelector(':scope > .rad-bar');const c2=pl.querySelector('.ctrl2');
 if(bar&&c2){
  let vb=bar.querySelector('[data-a="rvolAtalho"]');
  if(!vb){vb=document.createElement('button');vb.type='button';vb.className='ib';vb.dataset.a='rvolAtalho';vb.setAttribute('aria-label','Volume');vb.setAttribute('title','Volume');
   vb.innerHTML='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M11 5L6 9H2v6h4l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/></svg>';bar.appendChild(vb)}
  vb.setAttribute('aria-expanded',String(!!RADIO.s.volOpen));pl.classList.toggle('vol-on',!!RADIO.s.volOpen);
  c2.querySelectorAll('button').forEach(b=>{if(b.parentElement!==bar)bar.appendChild(b)});c2.hidden=true;
  const navBtn=[...pl.querySelectorAll('button[data-a="rfonly"]')][0];const navRow=navBtn&&navBtn.closest('.rvol');
  const mais=[...pl.querySelectorAll(':scope > details')].find(d=>/Mais opções/.test(d.textContent));
  if(mais&&mais.parentElement!==root){bar.after(mais)}
  if(navRow&&navRow.parentElement!==root){bar.after(navRow)}
 }
 
}

/* Rádio · ajustes de layout: filtro curto, destaques com "Ver todas", estado vazio com ação, total da semana e toque longo para favoritar */
function radLayoutAjustes(){const v=document.querySelector('#view');if(!v||S.tab!=='radio')return;
 radAcessibilidade(v);radFinaliza(v);radPolimento(v);
 const f=v.querySelector('button[data-a="rfonly"]');if(f&&f.textContent.indexOf('Navegar apenas entre favoritas')<0)f.textContent='Navegar apenas entre favoritas';
 const h=[...v.querySelectorAll('h3.rad-sec-tit')].find(e=>/Destaques/.test(e.textContent));
 if(h&&!h.dataset.ajustado){h.dataset.ajustado='1';h.textContent='Destaques';const head=document.createElement('div');head.className='rad-sec-head';h.parentNode.insertBefore(head,h);
  const sub=document.createElement('span');sub.className='sub';sub.textContent='mais ouvidas';const btn=document.createElement('button');btn.type='button';btn.className='chip';btn.dataset.a='radVerTodas';btn.textContent='Ver todas';head.append(h,sub,btn)}
 const vazio=[...v.querySelectorAll('p.sub')].find(p=>/Ainda sem dados de escuta/.test(p.textContent));
 if(vazio){const bloco=document.createElement('div');bloco.className='rad-vazio';bloco.innerHTML='<span class="rad-vazio-ic" aria-hidden="true">'+ic('heart')+'</span><b>Sem escuta esta semana</b><p class="sub">Ouça uma emissora para ver o seu tempo aqui.</p><button type="button" class="chip" data-a="radIrTodas">Escolher emissoras</button>';vazio.replaceWith(bloco)}
 const wk=v.querySelector('#rweek');
 if(wk&&!wk.dataset.total){wk.dataset.total='1';
  const L=S.listenAll||(()=>{try{return JSON.parse(ls.get('listen')||'{}')||{}}catch(_){return {}}})();
  const dias=[...Array(7).keys()].reverse().map(i=>dayKey(new Date(Date.now()-i*864e5)));
  const soma=dias.reduce((t,k)=>{const d=L[k];return t+(d&&d.r?Object.values(d.r).reduce((x,y)=>x+y,0):0)},0);
  const h2=Math.floor(soma/3600),m2=Math.round((soma%3600)/60);
  const tot=document.createElement('div');tot.className='rad-total';tot.innerHTML='<b>'+(h2?h2+' h '+m2+' min':m2+' min')+'</b><span class="sub">nesta semana</span>';
  const pz=wk.querySelector('p.sub');if(pz)pz.before(tot);else wk.prepend(tot);
  const bars=wk.querySelectorAll('.tr-bar');if(bars.length)bars[bars.length-1].classList.add('hoje')}
}
/* Rádio · acessibilidade e experiência (itens 20–26): dica do toque longo, atalho F, anúncio ao vivo, atalhos de teclado,
   erro e carregamento visíveis, e retorno do foco à tela de origem */
let radUltimoAnuncio=null,radTextoAnuncio='';
/* Rádio · itens 8, 10, 13 e 14: menu de contexto, confirmação HUD, cor de destaque e estados vazios */
function radToast(t){let h=document.getElementById('radHud');if(!h){h=document.createElement('div');h.id='radHud';h.className='rad-hud';h.setAttribute('role','status');document.body.appendChild(h)}
 h.innerHTML='<span class="rad-hud-ic" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" focusable="false"><path d="M20 6L9 17l-5-5"/></svg></span><span>'+esc(t)+'</span>';
 h.classList.add('on');clearTimeout(h._t);h._t=setTimeout(()=>h.classList.remove('on'),1600)}
function radMenuContexto(i){const x=RADIO.s.list[i];if(!x)return;document.querySelectorAll('.rad-ctx').forEach(e=>e.remove());
 const era=isFav(x.u);const o=document.createElement('div');o.className='rad-ctx';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-label','Ações da emissora '+(x.n||''));
 o.innerHTML='<div class="rad-ctx-card"><div class="rad-ctx-prev"><span class="rad-ctx-logo" aria-hidden="true">'+(x.img?'<span style="background-image:url(\''+esc(x.img)+'\')"></span>':esc((x.n||'Em').slice(0,2).toUpperCase()))+'</span><span class="rad-ctx-txt"><b>'+esc(x.n||'Emissora')+'</b><span class="sub">'+esc(x.g||'')+'</span></span></div><button type="button" class="rad-ctx-op" data-ctx="tocar">Tocar agora</button><button type="button" class="rad-ctx-op" data-ctx="aleatoria">Tocar uma aleatória</button><button type="button" class="rad-ctx-op" data-ctx="sono15">Dormir em 15 min</button><button type="button" class="rad-ctx-op" data-ctx="sono30">Dormir em 30 min</button><button type="button" class="rad-ctx-op" data-ctx="sono60">Dormir em 60 min</button><button type="button" class="rad-ctx-op" data-ctx="sonoPick">Definir temporizador…</button><button type="button" class="rad-ctx-op" data-ctx="sonoCancel">Cancelar temporizador</button><button type="button" class="rad-ctx-op" data-ctx="favTopo">Mover para o início das favoritas</button><button type="button" class="rad-ctx-op" data-ctx="histRem">Remover do histórico</button><button type="button" class="rad-ctx-op" data-ctx="favSobe">Mover para cima nas favoritas</button><button type="button" class="rad-ctx-op" data-ctx="favDesce">Mover para baixo nas favoritas</button><button type="button" class="rad-ctx-op" data-ctx="sonoMais">Estender temporizador em 15 min</button><button type="button" class="rad-ctx-op" data-ctx="fav">'+(era?'Remover dos favoritos':'Adicionar aos favoritos')+'</button><button type="button" class="rad-ctx-op" data-ctx="radExcluir">Excluir da minha lista</button><button type="button" class="rad-ctx-op" data-ctx="radShare">Compartilhar emissora</button><button type="button" class="rad-ctx-op" data-ctx="radCast">Enviar para outro aparelho</button><button type="button" class="rad-ctx-op" data-ctx="radFila">Tocar em seguida</button><button type="button" class="rad-ctx-op" data-ctx="radVolAbre">Ajustar volume</button><button type="button" class="rad-ctx-op" data-ctx="radQual">Trocar qualidade (principal/alternativa)</button><button type="button" class="rad-ctx-op" data-ctx="radTocAbre">Tocando agora (tela cheia)</button><button type="button" class="rad-ctx-op rad-ctx-cancel" data-ctx="fechar">Cancelar</button></div>';
 document.body.appendChild(o);const origem=document.activeElement;const primeiro=o.querySelector('button');if(primeiro)primeiro.focus();
 const tecla=e=>{if(e.key==='Escape'){e.preventDefault();fechar();return}if(e.key==='Tab'){const f=[...o.querySelectorAll('button')];if(!f.length)return;const k=f.indexOf(document.activeElement);if(e.shiftKey&&k<=0){e.preventDefault();f[f.length-1].focus()}else if(!e.shiftKey&&(k===f.length-1||k<0)){e.preventDefault();f[0].focus()}}};
 const fechar=()=>{o.remove();document.removeEventListener('keydown',tecla,true);if(origem&&origem.focus&&document.contains(origem))origem.focus()};
 document.addEventListener('keydown',tecla,true);
 const abertoEm=Date.now();o.addEventListener('click',e=>{const b=e.target.closest('[data-ctx]');if(!b){if(e.target===o&&Date.now()-abertoEm>400)fechar();return}
  const op=b.dataset.ctx;if(op==='radVolAbre'){radVolAbrir()}
  if(op==='radTocAbre'){radTocandoAbrir()}
  if(op==='radQual'){if(!x.u2){radToast('Esta emissora não tem endereço alternativo')}else{x.prefAlt=!x.prefAlt;rdSaveList();radToast(x.prefAlt?'Usando qualidade alternativa':'Usando qualidade principal');if(RADIO.s.i===i)rdPlay(i)}}
  if(op==='radShare'){radCompartilhar(i)}
  if(op==='radCast'){radEnviarOutro()}
  if(op==='radFila'){radFilaAdd(i)}
  if(op==='radExcluir'){radPerguntar('Excluir '+(x.n||'esta emissora')+' da sua lista?',()=>radExcluirEmissora(i))}
  if(op==='fav'){const f=isFav(x.u);toggleFav(i);radToast(f?'Removida dos favoritos':'Adicionada aos favoritos')}
  if(op==='tocar'){const c=document.querySelector('#view .rad-card[data-i="'+i+'"]');if(c)c.click()}
  if(op==='aleatoria'){const al=document.querySelector('#radFlutuante [data-a="rrand"]');if(al)al.click()}
  if(op==='sonoCancel')radSonoCancelar();
  if(op==='sonoPick')radSonoEscolher();if(op==='sono15'||op==='sono30'||op==='sono60'){const min=Number(op.slice(4));radSonoArmar(Date.now()+min*60000);radToast('Temporizador: '+min+' min');return}
  if(op==='sonoMais'){if(radSonoFim>Date.now()){radSonoArmar(radSonoFim+15*60000);radToast('Temporizador estendido em 15 min');view()}else radToast('Nenhum temporizador ativo')}
  if(op==='histRem'){const u=x.u;ls.set('rd_hist',JSON.stringify(radListaLS('rd_hist').filter(q=>q!==u)));radToast('Removida do histórico');view()}
  if(op==='favSobe'||op==='favDesce'){const ok=radFavMover(x.u,op==='favSobe'?-1:1);radToast(ok?'Ordem das favoritas atualizada':'Já está no limite da lista de favoritas');if(ok)view()}
  if(op==='favTopo'){const u=x.u;const o=radListaLS('rd_fav_ord').filter(q=>q!==u);o.unshift(u);ls.set('rd_fav_ord',JSON.stringify(o));radToast('Movida para o início das favoritas')}
  fechar()})}
/* 10 · cor de destaque tirada da emissora (campo de cor da emissora, ou da arte quando o navegador permite) */
const radCorCache={};
function radCorDestaque(){const notch=document.getElementById('notch');if(!notch)return;const x=RADIO.s.list&&RADIO.s.list[RADIO.s.i];
 const aplica=c=>{if(c)notch.style.setProperty('--rad-accent',c);else notch.style.removeProperty('--rad-accent')};
 if(!x){aplica(null);return}
 if(x.c){aplica(x.c);return}
 if(!x.img){aplica(null);return}
 if(radCorCache[x.img]!==undefined){aplica(radCorCache[x.img]);return}
 try{const im=new Image();im.crossOrigin='anonymous';im.onload=()=>{try{const cv=document.createElement('canvas');cv.width=cv.height=8;const g=cv.getContext('2d');g.drawImage(im,0,0,8,8);const d=g.getImageData(0,0,8,8).data;let R=0,G=0,B=0,n=0;for(let k=0;k<d.length;k+=4){R+=d[k];G+=d[k+1];B+=d[k+2];n++}const c='rgb('+Math.round(R/n*.8)+','+Math.round(G/n*.8)+','+Math.round(B/n*.8)+')';radCorCache[x.img]=c;aplica(c)}catch(_){radCorCache[x.img]=null;aplica(null)}};im.onerror=()=>{radCorCache[x.img]=null;aplica(null)};im.src=x.img}catch(_){aplica(null)}}
/* 14 · favoritas vazias: estado com ícone, mensagem e ação (padrão "Conteúdo indisponível") */
function radEstadosVazios(v){const p=[...v.querySelectorAll('p.sub')].find(e=>/Nenhuma estação favorita ainda/.test(e.textContent));
 if(p){const b=document.createElement('div');b.className='rad-vazio';b.innerHTML='<span class="rad-vazio-ic" aria-hidden="true">'+ic('heart')+'</span><b>Nenhuma favorita ainda</b><p class="sub">Toque e segure uma emissora para favoritar.</p><button type="button" class="chip" data-a="radIrTodas">Ver emissoras</button>';p.replaceWith(b)}}
/* Rádio · padrão Apple (itens 1–7): título grande que encolhe ao rolar, lista ou grade, folha com alça, hierarquia,
   volume fixo com ícones nas extremidades e menu "…" para as ações secundárias */
const RAD_SPK_LO='<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M11 5L6 9H2v6h4l5 4V5z"/></svg>';
const RAD_SPK_HI='<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M11 5L6 9H2v6h4l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M19 5a10 10 0 0 1 0 14"/></svg>';
function radApple(v){
 const pl=v.querySelector('.rad-player');const root=pl&&pl.closest('.rad-root');
 /* 1 · título grande; o cabeçalho antigo com o mesmo nome fica só para leitores de tela (sem duplicar na tela) */
 {[...v.querySelectorAll('h2,h3')].filter(h=>!h.closest('aside')&&h.textContent.trim()==='Rádio'&&!h.classList.contains('sr')).forEach(h=>h.classList.add('sr'))}
 const colunaMain=v.querySelector('.rad-menu > section.mus-main');
 if(!v.querySelector('.rad-titulo-grande')){const tg=document.createElement('div');tg.className='rad-titulo-grande';tg.textContent='Rádio';if(colunaMain)colunaMain.prepend(tg);else{const h1=v.querySelector(':scope > h1.tela-titulo');if(h1)h1.after(tg);else v.prepend(tg)}}
 if(!v.dataset.tgOk){v.dataset.tgOk='1';v.addEventListener('scroll',()=>{const t=v.querySelector('.rad-titulo-grande');if(t)t.classList.toggle('compacto',v.scrollTop>40)},{passive:true})}
 /* 3 · lista ou grade (padrão Biblioteca do Apple Music) */
 const grade=v.querySelector('.rad-todas');const modo=ls.get('rd_vista')||'grade';
 if(grade&&!v.querySelector('.rad-vista')){const d=document.createElement('div');d.className='rad-vista';d.setAttribute('role','group');d.setAttribute('aria-label','Modo de exibição');
  d.innerHTML='<button type="button" class="rad-vista-b" data-a="radVista" data-v="lista" aria-pressed="'+(modo==='lista')+'">Lista</button><button type="button" class="rad-vista-b" data-a="radVista" data-v="grade" aria-pressed="'+(modo==='grade')+'">Grade</button>';grade.before(d)}
 if(grade)grade.classList.toggle('lista',modo==='lista');
 /* 4 · alça da folha: toque ou arrasto para baixo volta à lista */
 if(pl&&!pl.querySelector('.rad-alca')){const al=document.createElement('button');al.type='button';al.className='rad-alca';al.dataset.a='radMenu';al.setAttribute('aria-label','Fechar e voltar para Rádio');pl.prepend(al)}
 /* 6 · volume fixo abaixo dos controles, com ícones nas extremidades */
 const rv=pl&&pl.querySelector('.rvol:has(#rvol)');
 if(rv&&!rv.querySelector('.rad-vol-ic')){const lo=document.createElement('span');lo.className='rad-vol-ic';lo.innerHTML=RAD_SPK_LO;const hi=document.createElement('span');hi.className='rad-vol-ic';hi.innerHTML=RAD_SPK_HI;rv.prepend(lo);rv.append(hi)}
 /* 7 · "…" na pílula: abre as ações secundárias (antes em "Mais opções") */
 const bar=root&&root.querySelector(':scope > .rad-bar');
 const mais=[...v.querySelectorAll('details')].find(d=>{const s=d.querySelector(':scope > summary');return s&&/Mais opções/.test(s.textContent)});
 if(mais&&!mais.classList.contains('rad-mais-pop'))mais.classList.add('rad-mais-pop');
 if(bar&&!bar.querySelector('[data-a="radMais"]')){const b=document.createElement('button');b.type='button';b.className='ib';b.dataset.a='radMais';b.setAttribute('aria-label','Mais opções');b.setAttribute('aria-expanded','false');b.setAttribute('title','Mais opções');b.innerHTML=musPontosIcone();bar.appendChild(b)}
}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-a="rvolsave"]');if(b)radToast('Volume salvo para esta emissora')},true);
/* alça da folha: arrasto para baixo de mais de 60 px fecha a tela de reprodução */
let radAlcaY=null;
document.addEventListener('pointerdown',e=>{const a=e.target.closest&&e.target.closest('.rad-alca');radAlcaY=a?e.clientY:null},true);
document.addEventListener('pointerup',e=>{if(radAlcaY!==null&&e.clientY-radAlcaY>60){radAlcaY=null;const a=document.querySelector('#view .rad-alca');if(a)a.click()}else radAlcaY=null},true);
/* Rádio · padrão Apple (itens 1–5): cartões coloridos, setas de carrossel, chevron nos títulos e pílula de player flutuante */
const RAD_PALETA=['#c2185b','#7b1fa2','#1565c0','#00727d','#2e7d32','#b34700','#b71c1c','#4e342e','#37474f','#8a5a00'];
function radCorDe(txt,fixa){if(fixa)return fixa;let h=0;for(const ch of String(txt||''))h=(h*31+ch.charCodeAt(0))>>>0;return RAD_PALETA[h%RAD_PALETA.length]}
/* Rádio · itens 6–7: botão "…" em cada emissora (menu de ações) e rodapé da aba */
function radItensMais(v){
 v.querySelectorAll('.rad-destaques .rad-grid > .rad-card, .rad-todas .rad-grid > .rad-card').forEach(c=>{
  if(c.parentElement.classList.contains('rad-item'))return;
  const x=RADIO.s.list&&RADIO.s.list[+c.dataset.i];const nome=x?x.n:'emissora';
  const item=document.createElement('div');item.className='rad-item';c.before(item);item.appendChild(c);
  const m=document.createElement('button');m.type='button';m.className='rad-mais';m.dataset.i=c.dataset.i;m.setAttribute('aria-label','Mais opções de '+nome);m.setAttribute('title','Mais opções');
  m.innerHTML='<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true" focusable="false"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>';
  item.appendChild(m)});
 const mm=v.querySelector('.rad-menu > section.mus-main');
 
 if(mm&&mm.querySelector('.rad-rodape')){mm.appendChild(mm.querySelector('.rad-rodape'))}
}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('.rad-mais');if(!b)return;e.stopPropagation();radMenuContexto(+b.dataset.i)},true);
/* Rádio · hierarquia e organização (itens 2–6, 13–15): nomes claros na barra lateral, sem duplicações,
   destaques honestos quando não há dados, dica visível do toque longo */
function radOrganizacao(v){
 /* Organização 3 · a barra lateral não repete "Gêneros": os gêneros já estão na página, em cartões */
 v.querySelectorAll('.rad-menu > aside.mus-side button').forEach(b=>{if(/^\s*Gêneros/.test(b.textContent))b.style.display='none'});
 /* Acessibilidade 4 · o cabeçalho do painel de navegação não repete o título "Rádio" */
 v.querySelectorAll('.rad-menu > aside.mus-side h2.mus-h').forEach(h=>{if(h.textContent.trim()==='Rádio')h.textContent='Seções'});
 /* Organização 5 · sem a contagem "N estações" solta */
 v.querySelectorAll('p.sub').forEach(p=>{if(/^\d+\s+estaç(ão|ões)$/.test(p.textContent.trim()))p.remove()});
 /* Organização 4 · destaques: só dizem "mais ouvidas" quando há dados de escuta */
 const temEscuta=(()=>{try{const L=JSON.parse(ls.get('listen')||'{}')||{};return Object.keys(L).length>0}catch(_){return false}})();
 v.querySelectorAll('.rad-sec-head h3').forEach(h=>{if(h.textContent.trim()==='Destaques')h.textContent='Ouvidas recentemente'});v.querySelectorAll('.rad-sec-head .sub').forEach(s=>{if(/mais ouvidas|Ouça para ver/.test(s.textContent))s.textContent=temEscuta?'Tocadas nos últimos dias':'Ouça uma emissora para aparecer aqui'});
 /* Navegar só entre favoritas: o controle saiu da tela de reprodução e fica no menu, ao lado de Lista | Grade */
 const ancora=v.querySelector('.rad-vista')||v.querySelector('.rad-head')||v.querySelector('.rad-menu > section.mus-main > *');
 if(ancora&&!v.querySelector('[data-a="rfonly"]')){const b=document.createElement('button');b.type='button';b.className='chip rad-so-fav';b.dataset.a='rfonly';b.setAttribute('aria-pressed',RADIO.s.onlyFav?'true':'false');b.textContent='Navegar apenas entre favoritas';ancora.after(b)}
 /* Item 7 · busca em dois fluxos: "Buscar nas minhas estações" (aqui) e "Descobrir novas estações" (Explorar) */
 const campo=v.querySelector('.rad-search input');
 if(campo){campo.setAttribute('placeholder','Buscar por nome ou gênero');const lb=v.querySelector('.rad-search label');if(lb)lb.textContent='Buscar nas minhas estações';
  const cab=v.querySelector('.rad-search');
  if(cab&&!v.querySelector('.rad-descobrir')){const d=document.createElement('button');d.type='button';d.className='chip rad-descobrir';d.dataset.a='radSec';d.dataset.s='explorar';d.textContent='Descobrir novas estações';cab.after(d)}
  const ativos=[];if((S.radBusca||'').trim())ativos.push('“'+S.radBusca.trim()+'”');if(S.radGen)ativos.push('gênero '+S.radGen);if(RADIO.s.onlyFav)ativos.push('navegar apenas entre favoritas');
  let fb=v.querySelector('.rad-filtros');
  if(ativos.length&&!fb&&cab){fb=document.createElement('div');fb.className='rad-filtros';fb.setAttribute('role','status');fb.innerHTML='<span>Filtros ativos: '+esc(ativos.join(', '))+'</span><button type="button" class="chip" data-a="radLimpar">Limpar filtros</button>';cab.after(fb)}
  else if(!ativos.length&&fb)fb.remove();
 }
 /* Item 7 · resultado vazio: mensagem clara com ação */
 v.querySelectorAll('p.sub').forEach(p=>{if(/Nenhuma emissora para mostrar/.test(p.textContent)){const b=document.createElement('div');b.className='rad-vazio';b.setAttribute('role','status');b.innerHTML='<b>Nenhum resultado</b><p class="sub">Tente outro nome, gênero ou cidade, ou limpe os filtros.</p><button type="button" class="chip" data-a="radLimpar">Limpar filtros</button>';p.replaceWith(b)}});
 /* Análise 2 · hierarquia: os títulos de seção são H2 (abaixo do H1 "Rádio") */
 v.querySelectorAll('.rad-menu > section.mus-main h3').forEach(h=>{const n=document.createElement('h2');n.className=h.className;n.id=h.id;n.innerHTML=h.innerHTML;h.replaceWith(n)});
 /* Análise 3 · o cabeçalho da busca não repete "Todas as estações" */
 v.querySelectorAll('.rad-head h2,.rad-head h3').forEach(h=>{if(h.textContent.trim()==='Todas as estações')h.textContent='Minhas estações'});
 /* Análise 7 · sem dados de escuta, o destaque não diz "ouvidas recentemente" */
 const temEscutaT=(()=>{try{const L=JSON.parse(ls.get('listen')||'{}')||{};return Object.keys(L).length>0}catch(_){return false}})();
 v.querySelectorAll('.rad-menu > section.mus-main h2').forEach(h=>{if(/^(Destaques|Ouvidas recentemente|Sugestões)/.test(h.textContent.trim()))h.textContent=temEscutaT?'Ouvidas recentemente':'Sugestões'});
 /* Organização 13 · dica do toque longo sempre visível, perto da grade */
 const grade=v.querySelector('.rad-todas');
 if(grade&&!v.querySelector('.rad-dica-f')&&ls.get('rd_dica_fav')!=='1'){const d=document.createElement('p');d.className='sub rad-dica-f';d.textContent='Dica: toque e segure uma emissora para abrir as ações (tocar, favoritar, excluir ou cancelar).';const bt=document.createElement('button');bt.type='button';bt.className='chip rad-dica-ok';bt.dataset.a='radDicaOk';bt.textContent='Entendi';bt.setAttribute('aria-label','Entendi: fechar esta dica');d.appendChild(bt);grade.before(d)}
}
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
function radModoBusca(v){
 const mm=v.querySelector('.rad-menu > section.mus-main');if(!mm)return;
 const busca=!!RADIO.s.modoBusca;const modoGer=!!RADIO.s.modoGer;
 /* item "Buscar" na barra lateral (primeiro item, com lupa) */
 const nav=v.querySelector('.rad-menu > aside.mus-side .mus-navs');
 if(nav&&!nav.querySelector('[data-a="radBuscar"]')){const base=nav.querySelector('button');if(base){const b=base.cloneNode(false);b.removeAttribute('data-s');b.setAttribute('data-a','radBuscar');b.setAttribute('type','button');b.innerHTML='<span class="mus-nav-ic" aria-hidden="true">'+RAD_LUPA+'</span><span class="mus-nav-tx">Buscar</span>';nav.prepend(b)}}
 const bb=nav&&nav.querySelector('[data-a="radBuscar"]');
 const gb=nav&&nav.querySelector('[data-a="radGerenciar"]');
 if(nav&&!gb){const base=nav.querySelector('button');if(base){const g=base.cloneNode(false);g.removeAttribute('data-s');g.setAttribute('data-a','radGerenciar');g.setAttribute('type','button');g.innerHTML='<span class="mus-nav-ic" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" focusable="false"><path d="M4 6h16M4 12h16M4 18h10"/></svg></span><span class="mus-nav-tx">Gerenciar</span>';nav.appendChild(g)}}
 if(nav){const gg=nav.querySelector('[data-a="radGerenciar"]');if(gg){modoGer?gg.setAttribute('aria-current','page'):gg.removeAttribute('aria-current')}}if(bb){busca?bb.setAttribute('aria-current','page'):bb.removeAttribute('aria-current')}
 /* só um item fica selecionado na barra: Buscar no modo busca, a seção atual nos demais */
 if(nav){nav.querySelectorAll('button').forEach(b=>{if(b===bb)return;if(busca){b.removeAttribute('aria-current');b.classList.remove('mus-nav-on')}})}
 /* o que aparece em cada modo */
 const busca_manter=['rad-titulo-grande','rad-head','rad-todas','rad-vista','rad-so-fav','rad-ord','rad-filtros','rad-ctl-linha'];
 [...mm.children].forEach(el=>{
   const mostra=modoGer?(el.tagName==='DETAILS'||el.classList.contains('rad-titulo-grande')||el.classList.contains('rad-grupo-ger')):busca?busca_manter.some(c=>el.classList.contains(c)):!el.classList.contains('rad-head')&&!el.classList.contains('rad-filtros');
   el.style.display=mostra?'':'none';
 });
 /* título grande: "Buscar" no modo busca */
 const nt=document.getElementById('notch');if(nt)nt.classList.toggle('rad-modo-ger',modoGer);
 const tg=mm.querySelector('.rad-titulo-grande');if(tg)tg.textContent=busca?'Buscar':modoGer?'Gerenciar':'Rádio';
 /* lupa dentro do campo */
 const cab=mm.querySelector('.rad-search');if(cab&&!cab.querySelector('.rad-lupa')){const l=document.createElement('span');l.className='rad-lupa';l.setAttribute('aria-hidden','true');l.innerHTML=RAD_LUPA;cab.prepend(l)}
 const campo=mm.querySelector('.rad-search input');if(campo)campo.setAttribute('placeholder','Buscar por nome ou gênero');
 /* no modo busca, a faixa de gêneros grande sai (as sugestões acima cumprem esse papel) */
 v.querySelectorAll('.rad-gen-tabs').forEach(g=>{const esc=busca||!!RADIO.s.modoGer;g.style.display=esc?'none':'';const t=g.previousElementSibling;if(t&&t.matches&&t.matches('h2,h3,.rad-sec-tit'))t.style.display=esc?'none':''});
 if(RADIO.s.modoGer){mm.querySelectorAll(':scope > h2,:scope > h3,:scope > .rad-todas,:scope > .rad-ctl-linha,:scope > .rad-carrossel,:scope > .rad-favs-home,:scope > .rad-agora,:scope > .rad-sugest').forEach(e=>{e.style.display='none'})}
 /* 14 · filtros por país e idioma, quando as emissoras têm esses dados (campos opcionais 'pais' e 'idioma') */
 mm.querySelectorAll('.rad-filtro-pi').forEach(e=>e.remove());
 if(busca){const paises=[...new Set(RADIO.s.list.map(s=>(s.pais||'').trim()).filter(Boolean))];const idiomas=[...new Set(RADIO.s.list.map(s=>(s.idioma||'').trim()).filter(Boolean))];if(paises.length||idiomas.length){const f=document.createElement('div');f.className='rad-filtro-pi rad-sugest-l';f.innerHTML=[...paises.map(p=>'<button type="button" class="chip" data-a="radFiltroPi" data-k="pais" data-v="'+esc(p)+'">'+esc(p)+'</button>'),...idiomas.map(i=>'<button type="button" class="chip" data-a="radFiltroPi" data-k="idioma" data-v="'+esc(i)+'">'+esc(i)+'</button>')].join('');const alvo=mm.querySelector('.rad-ctl-linha')||mm.querySelector('.rad-todas');if(alvo)alvo.before(f)}}
 /* busca vazia: gêneros e buscas recentes como ponto de partida */
 mm.querySelectorAll('.rad-sugest').forEach(s=>s.remove());
 if(busca&&!(S.radBusca||'').trim()){const gens=[...new Set(RADIO.s.list.map(s=>(s.g||'').split(',')[0].trim()).filter(Boolean))].slice(0,8);const bs=radListaLS('rd_buscas');const sg=document.createElement('div');sg.className='rad-sugest';sg.innerHTML=(gens.length?'<p class="sub">Explore por gênero</p><div class="rad-sugest-l">'+gens.map(g=>'<button type="button" class="chip" data-a="radGenSug" data-g="'+esc(g)+'">'+esc(g)+'</button>').join('')+'</div>':'')+(bs.length?'<p class="sub">Buscas recentes</p><div class="rad-sugest-l">'+bs.map(q=>'<button type="button" class="chip" data-a="radBuscaRec" data-q="'+esc(q)+'">'+esc(q)+'</button>').join('')+'</div><button type="button" class="chip" data-a="radBuscasLimpar">Apagar buscas recentes</button>':'');const alvo=mm.querySelector('.rad-ctl-linha')||mm.querySelector('.rad-todas');if(alvo&&sg.innerHTML)alvo.before(sg)}
 /* com termo de busca, a lista vem sem o contêiner .rad-todas: recoloca o contêiner e as cores dos cartões */
 const grade=mm.querySelector(':scope > .rad-grid');
 if(grade&&!grade.parentElement.classList.contains('rad-todas')){const w=document.createElement('div');w.className='rad-todas';w.classList.toggle('lista',(ls.get('rd_vista')||'grade')==='lista');grade.before(w);w.appendChild(grade)}
 radVisualApple(v);radAcabamentoDom(v);
}
/* Rádio · polimento de texto e layout (itens 1, 3, 5, 6, 7 e 8 da lista) */
function radPolimento(v){
 const mm=v.querySelector('.rad-menu > section.mus-main');
 v.querySelectorAll('.rad-menu > aside.mus-side .mus-nav-tx').forEach(s=>{if(s.textContent.trim()==='Estações favoritas')s.textContent='Favoritas'});
 const x=RADIO.s.list[RADIO.s.cur];
 const nuncaTocou=!!x&&!RADIO.s.on&&RADIO.s.st!=='err'&&RADIO.s.st!=='load'&&radUltimaTocada!==RADIO.s.cur;
 const fl=document.getElementById('radFlutuante');
 if(fl&&nuncaTocou){const st=fl.querySelector('.rf-txt span');if(st&&st.textContent==='Parada')st.textContent='Toque para ouvir'}
 const ag=v.querySelector('.rad-agora');
 if(ag&&x&&nuncaTocou){const sub=ag.querySelector('.rad-agora-txt .sub');if(sub)sub.innerHTML=esc(x.g||'Rádio')+' · Toque para ouvir'}
 const btn=ag&&ag.querySelector('.rad-agora-btn');
 if(btn&&RADIO.s.list.length>1){v.querySelectorAll('.rad-destaques .rad-card[data-i="'+btn.dataset.i+'"]').forEach(c=>{const it=c.closest('.rad-item')||c;it.style.display='none'})}
 const grade=mm&&mm.querySelector('.rad-todas');
 if(mm&&grade&&!mm.querySelector('.rad-ctl-linha')){const li=document.createElement('div');li.className='rad-ctl-linha';grade.before(li);[v.querySelector('.rad-vista'),v.querySelector('.rad-so-fav'),v.querySelector('.rad-ord')].filter(Boolean).forEach(el=>li.appendChild(el))}
 const rod=mm&&mm.querySelector('.rad-rodape');if(rod)rod.remove();
 /* 8 · histórico vira a ordem das sugestões: "Ouvidas recentemente" (o bloco "Tocadas recentemente" foi unificado) */
 const hist=radListaLS('rd_hist');
 const dgrid=v.querySelector('.rad-destaques > .rad-grid');
 if(dgrid&&hist.length){const ords=hist.map(u=>RADIO.s.list.findIndex(s=>s.u===u));const chave=it=>{const c=it.querySelector('.rad-card');const i=c?+c.dataset.i:-1;const q=ords.indexOf(i);return q<0?999:q};[...dgrid.children].sort((a,b)=>chave(a)-chave(b)).forEach(it=>dgrid.appendChild(it))}
 v.querySelectorAll('.rad-menu > section.mus-main h2').forEach(h=>{if(/^(Sugestões|Ouvidas recentemente)/.test(h.textContent.trim()))h.textContent=hist.length?'Ouvidas recentemente':'Sugestões'});
 /* 15 · conexão lenta: depois de 8 s conectando, a pílula avisa */
 const flc=document.getElementById('radFlutuante');const stc=flc&&flc.querySelector('.rf-txt span');
 {const tent=flc&&flc.querySelector('.rf-tentar');if(RADIO.s.st==='err'&&flc&&!tent){const bt=document.createElement('button');bt.type='button';bt.className='chip rf-tentar';bt.dataset.a='rplay';bt.textContent='Tentar de novo';const info=flc.querySelector('.rf-txt');if(info)info.after(bt)}else if(RADIO.s.st!=='err'&&tent)tent.remove()}
  if(RADIO.s.st==='load'){if(!window.radLoadDesde)window.radLoadDesde=Date.now();const lento=Date.now()-window.radLoadDesde>8000;if(stc)stc.textContent=lento?'Conexão lenta, aguarde…':'Conectando…';if(!lento&&!window.radLoadT)window.radLoadT=setTimeout(()=>{window.radLoadT=null;view()},8200)}else{window.radLoadDesde=0}
 radTrilhoIpad(v);
}
/* Acabamento de DOM (pílula, ícones sem logo, contagem de gêneros): roda depois de cada desenho da aba */
function radAcabamentoDom(v){
 /* R-06: remove atributos id vazios (id="") dos títulos de seção */
 {v.querySelectorAll('[id=""]').forEach(e=>e.removeAttribute('id'))}
 /* Emissoras sem logotipo: iniciais do nome no lugar do ícone */
 v.querySelectorAll('.rad-card[data-i] .rad-logo.sem').forEach(lg=>{const c=lg.closest('.rad-card');const nome=((c&&c.querySelector('b'))||{}).textContent||'';const ini=nome.trim().split(/\s+/).slice(0,2).map(p=>p[0]||'').join('').toUpperCase().slice(0,2)||'?';if(lg.dataset.ini!==ini)lg.dataset.ini=ini});
 /* Ordem das seções: Sugestões antes de Suas favoritas, em todos os aparelhos */
 {const fav=v.querySelector('.rad-menu > section.mus-main > .rad-favs-home'),car=v.querySelector('.rad-menu > section.mus-main > .rad-carrossel');{const pr=v.querySelector('#radParecidas');const alvoF=pr||car;if(fav&&alvoF&&alvoF.nextElementSibling!==fav)alvoF.after(fav)}}
 /* Agrupa Explorar, Minhas e Gerenciar na barra de navegação (completa o grupo a cada renderização) */
 {const nv=v.querySelector('.rad-menu aside.mus-side .mus-navs');if(nv){const alvo=[...nv.querySelectorAll(':scope > button')].filter(b=>{const t=((b.querySelector('.mus-nav-tx')||{}).textContent||'').trim();return ['Explorar','Minhas','Minhas rádios'].includes(t)});if(alvo.length){let g=nv.querySelector(':scope > .rad-nav-grupo');if(!g){g=document.createElement('div');g.className='rad-nav-grupo';g.setAttribute('role','group');g.setAttribute('aria-label','Explorar, minhas rádios e gerenciar');alvo[0].before(g)}alvo.forEach(b=>{if(b.parentElement!==g)g.appendChild(b)})}}}
 /* Arrastar para reordenar as favoritas */
 /* Modo carro: botão ao lado do título, e estado aplicado a cada renderização */
 {const tit=v.querySelector('.rad-titulo-grande');let bt=v.querySelector('#radCarroBt');const on=ls.get('rd_carro')==='1';if(tit&&!bt){bt=document.createElement('button');bt.id='radCarroBt';bt.type='button';bt.className='chip';bt.dataset.a='radCarro';tit.after(bt)}if(bt){bt.textContent=on?'Sair do modo carro':'Modo carro';bt.setAttribute('aria-pressed',String(on))}radCarroAplicar()}
/* Emissoras parecidas: mesmo gênero ou mesmo país da emissora atual */
 {const ag=v.querySelector('.rad-menu > section.mus-main > .rad-agora');const cur=RADIO.s.i>=0?RADIO.s.i:RADIO.s.cur;const s0=RADIO.s.list[cur];let sec=v.querySelector('#radParecidas');if(!ag||!s0){if(sec)sec.remove()}else{const par=RADIO.s.list.map((x,k)=>[x,k]).filter(([x,k])=>k!==cur&&((x.g&&x.g===s0.g)||(x.pais&&x.pais===s0.pais))).slice(0,6);if(!par.length){if(sec)sec.remove()}else{const chave=cur+'|'+par.map(q=>q[1]).join(',');if(!sec){sec=document.createElement('section');sec.id='radParecidas';sec.className='rad-parecidas';(v.querySelector('.rad-menu > section.mus-main > .rad-carrossel')||ag).after(sec)}if(sec.dataset.chave!==chave){sec.dataset.chave=chave;sec.innerHTML='<h2 class="rad-sec-tit">Parecidas com '+esc((s0.n||'esta emissora').slice(0,22))+((s0.n||'').length>22?'…':'')+'</h2><div class="rad-parecidas-lista">'+par.map(([x,k])=>'<button type="button" class="chip" data-a="rpick" data-i="'+k+'">'+esc(x.n||'Emissora')+'</button>').join('')+'</div>'}}}}
/* Falhas: a emissora que volta a tocar sai da lista de fora do ar; a pílula mostra "No ar" ou a faixa */
 {const cur=RADIO.s.list[RADIO.s.i];if(cur&&RADIO.s.on&&RADIO.s.st!=='err')radFalhaSet(cur.u,false);const sp=document.querySelector('#radFlutuante .rf-txt span');const no=radNoAr(cur);if(sp&&RADIO.s.on&&RADIO.s.st!=='load'){const t=no?'No ar: '+no:(RADIO.s.faixa||(RADIO.s.on&&RADIO.s.faixaTent?'Esta emissora não informa a faixa':null));if(t&&sp.textContent!==t)sp.textContent=t}}
/* Filtros de país e idioma: marca os que estão ativos */
 v.querySelectorAll('.rad-filtro-pi .chip').forEach(b=>{const f=RADIO.s.filtroPi||{};const on=f[b.dataset.k]===b.dataset.v;b.setAttribute('aria-pressed',String(on));b.classList.toggle('on',on)});
/* Backup: último backup e aviso quando faz mais de 14 dias */
 {const bd=v.querySelector('#radBackupDet');if(bd){let pst=bd.querySelector('.rad-backup-st');if(!pst){pst=document.createElement('p');pst.className='sub rad-backup-st';pst.style.margin='0.375rem 0';const p0=bd.querySelector('p');if(p0)p0.after(pst)}const u=+(ls.get('rd_backup_ok')||0);const dias=u?Math.floor((Date.now()-u)/864e5):-1;const txt=u?('Último backup: '+new Date(u).toLocaleDateString('pt-BR')+(dias>=14?'. Faça um novo backup.':'')):'Nenhum backup feito ainda.';if(pst.textContent!==txt)pst.textContent=txt}}
/* Faixas tocadas: lista com o nome da música e da emissora (atualiza quando a quantidade muda) */
 {const mmF=v.querySelector('.rad-menu > section.mus-main');if(mmF){const fx=radListaLS('rd_faixas');let d=mmF.querySelector('#radFaixasDet');if(!d){d=document.createElement('details');d.className='dt';d.id='radFaixasDet';mmF.appendChild(d)}if(d.dataset.n!==String(fx.length)){d.dataset.n=String(fx.length);d.innerHTML='<summary>Faixas tocadas recentemente</summary>'+(fx.length?'<ul style="margin:0.5rem 0;padding-left:1.1rem">'+fx.slice(0,15).map(f=>'<li>'+esc(f.t)+' <span class="sub">· '+esc(f.n)+'</span></li>').join('')+'</ul><button type="button" class="chip" data-a="radFaixasLimpar">Limpar faixas</button>':'<p class="sub" style="margin:0.5rem 0">Nenhuma faixa registrada. Aparece quando a emissora envia o nome da música.</p>')}}}
/* Programação das emissoras: cada emissora tem seus programas, e a pílula mostra o que está no ar */
 {const mmG=v.querySelector('.rad-menu > section.mus-main');if(mmG&&RADIO.s.list.length&&!mmG.querySelector('#radGradeDet')){const d=document.createElement('details');d.className='dt';d.id='radGradeDet';d.innerHTML='<summary>Programação das emissoras</summary><p class="sub" style="margin:0.375rem 0">Uma linha por programa, no formato HH:MM-HH:MM; Nome. A pílula mostra o programa que está no ar.</p><label for="radGradeSel">Emissora</label><select id="radGradeSel">'+RADIO.s.list.map((s,k)=>'<option value="'+k+'">'+esc(s.n||'Emissora')+'</option>').join('')+'</select><textarea id="radGradeTxt" rows="5" style="width:100%;min-height:110px;border-radius:10px;padding:8px;font:inherit;margin-top:0.5rem"></textarea><button type="button" class="chip" data-a="radGradeSalvar" style="margin-top:0.5rem">Salvar programação</button>';mmG.appendChild(d);d.querySelector('#radGradeTxt').value=((RADIO.s.list[0]&&RADIO.s.list[0].grade)||[]).map(g=>g.a+'-'+g.b+'; '+g.n).join('\n')}}

 /* Meta semanal de escuta na aba Rádio (a meta é definida na aba Metas) */
 {const meta=+(ls.get('meta_escuta')||0);const ag=v.querySelector('.rad-menu > section.mus-main > .rad-agora');let el=v.querySelector('#radMeta');if(!(meta>0)||!ag){if(el)el.remove()}else{const L=radEscutaDados();let seg=0;for(let q=0;q<7;q++){const x=L[dayKey(new Date(Date.now()-q*864e5))];if(x&&x.r)Object.values(x.r).forEach(s=>{seg+=+s||0})}const pct=Math.min(100,Math.round(seg/(meta*3600)*100));const txt='Meta semanal: '+(Math.floor(seg/3600))+' h '+Math.round((seg%3600)/60)+' min de '+meta+' h';const key=txt+'|'+pct;if(!el){el=document.createElement('div');el.id='radMeta';el.className='rad-meta';ag.before(el)}if(el.dataset.k!==key){el.dataset.k=key;el.innerHTML='<div class="rad-meta-txt">'+esc(txt)+(pct>=100?' · meta cumprida':'')+'</div><div class="rad-meta-barra" role="progressbar" aria-label="Meta semanal de escuta" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+pct+'"><span style="width:'+pct+'%"></span></div>'}}}
/* Surpreenda-me e Tocando agora: botões ao lado do título */
 {const tit=v.querySelector('.rad-titulo-grande');let sb=v.querySelector('#radSurpBt');if(tit&&!sb){sb=document.createElement('button');sb.id='radSurpBt';sb.type='button';sb.className='chip';sb.dataset.a='radSurpreenda';sb.textContent='Surpreenda-me';const cb=v.querySelector('#radCarroBt');(cb||tit).after(sb)}radTocandoAtualiza()}
/* Coleções: chips na tela inicial, para tocar em sequência */
 {const ag=v.querySelector('.rad-menu > section.mus-main > .rad-agora');const o=radColLer();const nomes=Object.keys(o);let row=v.querySelector('#radColRow');if(!ag||!nomes.length){if(row)row.remove()}else{const key=nomes.map(k=>k+':'+o[k].length).join('|');if(!row){row=document.createElement('div');row.id='radColRow';row.className='rad-col-row';ag.before(row)}if(row.dataset.k!==key){row.dataset.k=key;row.innerHTML=nomes.map(nm=>'<button type="button" class="chip" data-a="radColTocar" data-c="'+esc(nm)+'">'+esc(nm)+' ('+o[nm].length+')</button>').join('')}}}
/* Gerenciar: economia de dados, coleções, verificação das emissoras e diário de escuta */
 {const mmK=v.querySelector('.rad-menu > section.mus-main');if(mmK&&RADIO.s.list.length){
  if(!mmK.querySelector('#radEcoDet')){const d=document.createElement('details');d.className='dt';d.id='radEcoDet';d.innerHTML='<summary>Economia de dados</summary><p class="sub" style="margin:0.375rem 0">Com esta opção, ou com o modo de economia do aparelho ativo, a rádio usa o endereço alternativo de cada emissora, quando houver.</p><label style="display:flex;gap:8px;align-items:center;min-height:44px"><input type="checkbox" id="radEcoCk"> Usar o endereço alternativo para economizar dados</label>';mmK.appendChild(d)}
  const ec=mmK.querySelector('#radEcoCk');if(ec&&ec.checked!==(ls.get('rd_economia')==='1'))ec.checked=ls.get('rd_economia')==='1';
  if(!mmK.querySelector('#radColDet')){const d=document.createElement('details');d.className='dt';d.id='radColDet';d.innerHTML='<summary>Coleções</summary><p class="sub" style="margin:0.375rem 0">Listas como "Manhã" ou "Carro". Toque em uma coleção para tocar as emissoras em sequência.</p><div class="rad-col-lista"></div><label for="radColNome" style="display:block;margin-top:0.5rem">Nova coleção</label><input id="radColNome" type="text" maxlength="30" style="width:100%;min-height:44px;border-radius:10px;padding:8px;font:inherit"><button type="button" class="chip" data-a="radColCriar" style="margin-top:0.5rem">Criar coleção</button><label for="radColSel" style="display:block;margin-top:0.75rem">Adicionar emissora à coleção</label><select id="radColSel"></select><select id="radColEmi" style="margin-top:0.5rem"></select><button type="button" class="chip" data-a="radColAdd" style="margin-top:0.5rem">Adicionar</button>';mmK.appendChild(d)}
  {const cd=mmK.querySelector('#radColDet');const o=radColLer();const nomes=Object.keys(o);const key=JSON.stringify(o);if(cd&&cd.dataset.k!==key){cd.dataset.k=key;cd.querySelector('.rad-col-lista').innerHTML=nomes.length?nomes.map(nm=>'<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:4px 0"><strong>'+esc(nm)+'</strong><span class="sub">'+o[nm].length+' emissora(s)</span><button type="button" class="chip" data-a="radColExcluir" data-c="'+esc(nm)+'">Excluir</button></div>').join(''):'<p class="sub">Nenhuma coleção criada.</p>';const sel=cd.querySelector('#radColSel');sel.innerHTML=nomes.map(nm=>'<option value="'+esc(nm)+'">'+esc(nm)+'</option>').join('');const emi=cd.querySelector('#radColEmi');emi.innerHTML=RADIO.s.list.map((s,k)=>'<option value="'+k+'">'+esc(s.n||'Emissora')+'</option>').join('')}}
  if(!mmK.querySelector('#radVerDet')){const d=document.createElement('details');d.className='dt';d.id='radVerDet';d.innerHTML='<summary>Verificar emissoras</summary><p class="sub" style="margin:0.375rem 0">Testa o endereço de cada emissora sem tocar. As que não respondem ficam marcadas como fora do ar.</p><p class="sub" id="radVerifStatus" role="status"></p><button type="button" class="chip" data-a="radVerificar">Verificar todas</button>';mmK.appendChild(d)}
  {const dd=mmK.querySelector('#radDiarioDet');const L=radEscutaDados();const dias=[];for(let q=0;q<14;q++){const dt=new Date(Date.now()-q*864e5);const k=dayKey(dt);const x=L[k];const itens=x&&x.r?Object.entries(x.r).filter(([,s])=>s>0):[];if(itens.length)dias.push([dt,itens])}const key=JSON.stringify(dias.map(([dt,it])=>[dayKey(dt),it]));if(!dd){const d=document.createElement('details');d.className='dt';d.id='radDiarioDet';mmK.appendChild(d)}const d2=mmK.querySelector('#radDiarioDet');if(d2.dataset.k!==key){d2.dataset.k=key;d2.innerHTML='<summary>Diário de escuta (14 dias)</summary>'+(dias.length?dias.map(([dt,it])=>'<div style="margin:6px 0"><strong>'+dt.toLocaleDateString('pt-BR',{weekday:'short',day:'2-digit',month:'2-digit'})+'</strong><ul style="margin:2px 0 0;padding-left:1.1rem">'+it.map(([nm,s])=>'<li>'+esc(nm)+' · '+(Math.floor(s/3600)?Math.floor(s/3600)+' h ':'')+Math.round((s%3600)/60)+' min</li>').join('')+'</ul></div>').join(''):'<p class="sub" style="margin:0.375rem 0">Nenhuma escuta registrada nos últimos 14 dias.</p>')}}
 }}

 /* Em seguida: fila visível, com subir, descer, remover e limpar */
 {const ag=v.querySelector('.rad-menu > section.mus-main > .rad-agora');let sec=v.querySelector('#radEmSeguida');const f=(RADIO.s.fila||[]).filter(u=>RADIO.s.list.some(s=>s.u===u));
  if(!ag||!f.length){if(sec)sec.remove()}else{const chave=f.join('|');if(!sec){sec=document.createElement('section');sec.id='radEmSeguida';sec.className='rad-em-seguida';ag.after(sec)}
   if(sec.dataset.chave!==chave){sec.dataset.chave=chave;sec.innerHTML='<h2 class="rad-sec-tit">Em seguida ('+f.length+')</h2><ol class="rad-fila-lista">'+f.map((u,k)=>{const s=RADIO.s.list.find(x=>x.u===u)||{};return '<li><span class="rad-fila-nome">'+esc(s.n||'Emissora')+'</span><span class="rad-fila-acoes"><button type="button" class="chip" data-a="radFilaSobe" data-u="'+esc(u)+'"'+(k===0?' disabled':'')+'>Subir</button><button type="button" class="chip" data-a="radFilaDesce" data-u="'+esc(u)+'"'+(k===f.length-1?' disabled':'')+'>Descer</button><button type="button" class="chip" data-a="radFilaRemove" data-u="'+esc(u)+'">Remover</button></span></li>'}).join('')+'</ol><button type="button" class="chip" data-a="radFilaLimpar">Limpar fila</button>'}}}
/* Gerenciar e Ajustes agrupados; modo carro e surpreenda-me na barra de seções */
 {const nvG=v.querySelector('.rad-menu aside.mus-side .mus-navs');if(nvG){const alvoG=[...nvG.querySelectorAll(':scope > button')].filter(b=>['Gerenciar','Ajustes'].includes(((b.querySelector('.mus-nav-tx')||{}).textContent||'').trim()));if(alvoG.length){let g=nvG.querySelector(':scope > .rad-nav-grupo2');if(!g){g=document.createElement('div');g.className='rad-nav-grupo2';g.setAttribute('role','group');g.setAttribute('aria-label','Gerenciar e ajustes');alvoG[0].before(g)}alvoG.forEach(b=>{if(b.parentElement!==g)g.appendChild(b)})}
   ['radCarroBt','radSurpBt'].forEach(id=>{const bt=document.getElementById(id);if(bt&&bt.parentElement!==nvG){bt.classList.remove('chip');bt.classList.add('mus-nav','rad-nav-acao');nvG.appendChild(bt)}})}}
/* Gerenciar: sanfonas agrupadas por tema */
 {const mmG=v.querySelector('.rad-menu > section.mus-main');if(mmG){const GR=[['Estatísticas e programação',/Faixas tocadas|Ranking|Programação|Diário de escuta/],['Conexão e sincronização',/Sincroniza|Verificar/],['Dados e backup',/./]];
   [...mmG.querySelectorAll(':scope > details.dt')].forEach(d=>{const s=((d.querySelector('summary')||{}).textContent||'');const g=GR.find(([nm,re])=>re.test(s))[0];let w=mmG.querySelector(':scope > .rad-grupo-ger[data-g="'+g+'"]');if(!w){w=document.createElement('div');w.className='rad-grupo-ger';w.dataset.g=g;const h=document.createElement('h2');h.className='rad-sec-tit';h.textContent=g;w.appendChild(h);mmG.appendChild(w)}if(d.parentElement!==w)w.appendChild(d)})}}

 try{radFavArrastar(v)}catch(e){radErro(e)}
 /* 4 · rótulos curtos na navegação da rádio */
 {const nvl=v.querySelector('.rad-menu aside.mus-side .mus-navs');if(nvl)nvl.querySelectorAll('.mus-nav-tx').forEach(t=>{const m={'Todas as estações':'Todas','Minhas rádios':'Minhas','Configurações':'Ajustes'};const want=m[t.textContent.trim()];if(want&&t.textContent!==want)t.textContent=want})}
 /* F4 · aviso de falha e etiqueta "Tocando" na emissora atual (sem alterar o DOM quando já está certo) */
 {const iAtual=RADIO.s.i,falha=RADIO.s.st==='err',tocando=!!RADIO.s.on&&!falha;v.querySelectorAll('.rad-card[data-i]').forEach(c=>{const isAt=+c.dataset.i===iAtual;const uC=(RADIO.s.list[+c.dataset.i]||{}).u;const want=isAt?(falha?'Falha ao conectar':(tocando?'Tocando':'')):(radFalhas().includes(uC)?'Fora do ar':'');const old=c.querySelector(':scope > .rad-etiq');if(old&&old.textContent===want)return;if(old)old.remove();if(want){const s=document.createElement('span');s.className='rad-etiq '+(want==='Tocando'?'rad-etiq-tocando':'rad-etiq-falha');s.textContent=want;c.appendChild(s)}})}
  /* ▲▼ removidos: a reordenação das favoritas é feita arrastando o cartão */
 v.querySelectorAll('.rad-ord-row').forEach(e=>e.remove());
 /* 1 · um único h1 por página: o título genérico da aba vira um div; o da rádio continua como h1 */
 v.querySelectorAll('div.tela-titulo').forEach(h=>{const t=document.createElement('h1');t.className=h.className;t.textContent=h.textContent;h.replaceWith(t)});
 {const vis=v.querySelector('h1.rad-titulo-grande');if(vis){const d=document.createElement('div');d.className=vis.className;d.textContent=vis.textContent;vis.replaceWith(d)}}
 /* 7 · barra lateral com nome acessível, sem o título 'Seções' visível */
 {const asd=v.querySelector('.rad-menu aside.mus-side');if(asd&&(!asd.getAttribute('aria-label')||asd.getAttribute('aria-label')==='Rádio'))asd.setAttribute('aria-label','Seções da rádio')}
 /* 8 · sincronização: situação e botão para sincronizar agora (tela Gerenciar) */
 {const mm2=v.querySelector('.rad-menu > section.mus-main');if(mm2&&!mm2.querySelector('#radSyncDet')){const t=+(ls.get('rd_sync_ok')||0);const txt=t?'Última sincronização: '+new Date(t).toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'}):'Ainda não sincronizado';const d=document.createElement('details');d.className='dt';d.id='radSyncDet';d.innerHTML='<summary>Sincronização com o OneDrive</summary><p class="sub" style="margin:0.375rem 0">'+txt+'</p><p class="sub" style="margin:0.375rem 0">Sincroniza o histórico de tocadas, a ordem das favoritas e a última emissora. A lista de emissoras também é sincronizada: emissoras novas de um aparelho aparecem nos outros. Exclusões não são propagadas.</p><button type="button" class="chip" data-a="radSyncAgora">Sincronizar agora</button>';mm2.appendChild(d)}}
 /* 3 · barra superior do iPad: marca quando há itens fora da área visível e leva o item ativo para a vista */
 {const nv=v.querySelector('.rad-menu aside.mus-side .mus-navs');if(nv){const sobra=nv.scrollWidth>nv.clientWidth+2;nv.classList.toggle('tem-mais',sobra);const on=nv.querySelector('.on');if(on&&sobra)on.scrollIntoView({inline:'nearest',block:'nearest'})}}
 /* 5 · backup da lista de emissoras (exportar e importar), na tela Gerenciar */
 {const mmB=v.querySelector('.rad-menu > section.mus-main');if(mmB&&!mmB.querySelector('#radBackupDet')){const d=document.createElement('details');d.className='dt';d.id='radBackupDet';d.innerHTML='<summary>Backup da lista</summary><p class="sub" style="margin:0.375rem 0">Salve suas emissoras, a ordem das favoritas e o histórico em um arquivo, ou restaure a partir de um arquivo salvo.</p><div style="display:flex;flex-wrap:wrap;gap:0.5rem;margin:0.5rem 0"><button type="button" class="chip" data-a="radBackupExp">Exportar backup</button><label class="chip" style="display:inline-flex;align-items:center;cursor:pointer;min-height:44px">Importar backup<input id="radBackupArq" type="file" accept="application/json,.json" style="position:absolute;width:1px;height:1px;opacity:0"></label></div>';mmB.appendChild(d)}}
 /* Endereço alternativo, ranking do mês e exportação da escuta, logotipos automáticos (tela Gerenciar) */
 {const mmX=v.querySelector('.rad-menu > section.mus-main');if(mmX&&RADIO.s.list.length){if(!mmX.querySelector('#radAltDet')){const d=document.createElement('details');d.className='dt';d.id='radAltDet';d.innerHTML='<summary>Endereço alternativo</summary><p class="sub" style="margin:0.375rem 0">Se o endereço principal falhar, a rádio tenta este segundo endereço antes de marcar a emissora como fora do ar.</p><label for="radAltSel">Emissora</label><select id="radAltSel">'+RADIO.s.list.map((s,k)=>'<option value="'+k+'">'+esc(s.n||'Emissora')+'</option>').join('')+'</select><label for="radAltUrl" style="display:block;margin-top:0.5rem">Endereço alternativo (https)</label><input id="radAltUrl" type="url" autocomplete="off" style="width:100%;min-height:44px;border-radius:10px;padding:8px;font:inherit" value="'+esc(RADIO.s.list[0].u2||'')+'"><button type="button" class="chip" data-a="radAltSalvar" style="margin-top:0.5rem">Salvar endereço</button>';mmX.appendChild(d)}if(!mmX.querySelector('#radRankDet')){const d=document.createElement('details');d.className='dt';d.id='radRankDet';d.innerHTML='<summary>Ranking do mês, logotipos e exportação</summary><div class="rad-rank-txt"></div><div style="display:flex;flex-wrap:wrap;gap:0.5rem;margin:0.5rem 0"><button type="button" class="chip" data-a="radLogosAuto">Buscar logotipos automáticos</button><button type="button" class="chip" data-a="radEscutaExp">Exportar escuta (CSV)</button></div>';mmX.appendChild(d)}const rk=radRankMes();const key=rk.map(x=>x[0]+x[1]).join('|');const rd=mmX.querySelector('#radRankDet');if(rd&&rd.dataset.k!==key){rd.dataset.k=key;const txt=rd.querySelector('.rad-rank-txt');txt.innerHTML=rk.length?'<p class="sub" style="margin:0.375rem 0">Mais ouvidas neste mês:</p><ol style="margin:0.25rem 0 0.5rem;padding-left:1.25rem">'+rk.map(([nm,sec])=>'<li>'+esc(nm)+' · '+(Math.floor(sec/3600)?Math.floor(sec/3600)+' h ':'')+Math.round((sec%3600)/60)+' min</li>').join('')+'</ol>':'<p class="sub" style="margin:0.375rem 0">Nenhuma escuta registrada neste mês.</p>'}}}
/* Pílula: estado do mudo no botão de volume */
 {const bv=v.querySelector('#radFlutuante .rf-vol')||document.querySelector('#radFlutuante .rf-vol');if(bv)bv.setAttribute('aria-pressed',String(!!RADIO.s.mudo))}
/* 14 · limpar histórico e buscas recentes, na tela Gerenciar */
 {const mm1=v.querySelector('.rad-menu > section.mus-main');if(mm1&&!mm1.querySelector('#radHistDet')){const d=document.createElement('details');d.className='dt';d.id='radHistDet';d.innerHTML='<summary>Histórico e buscas recentes</summary><div style="display:flex;flex-wrap:wrap;gap:0.5rem;margin:0.5rem 0 0.75rem"><button type="button" class="chip" data-a="radLimparHist">Limpar tocadas recentes</button><button type="button" class="chip" data-a="radLimparBuscas">Limpar buscas recentes</button></div>';mm1.appendChild(d)}}
 /* 13 · país e idioma das emissoras, editáveis na tela Gerenciar */
 {const mm0=v.querySelector('.rad-menu > section.mus-main');if(mm0&&RADIO.s.list.length&&!mm0.querySelector('#radPiDet')){const d=document.createElement('details');d.className='dt';d.id='radPiDet';d.innerHTML='<summary>País e idioma das emissoras</summary><p class="sub" style="margin:0.375rem 0">Preencha a lista de uma vez e salve. Os filtros de país e idioma aparecem na busca.</p><div class="radPiLista"></div><details class="dt" style="margin:0.5rem 0"><summary>Importar de uma lista</summary><p class="sub" style="margin:0.375rem 0">Uma emissora por linha, no formato: Nome; País; Idioma</p><label for="radPiImp">Lista para importar</label><textarea id="radPiImp" rows="5" style="width:100%;min-height:110px;border-radius:10px;padding:8px;font:inherit"></textarea><button type="button" class="chip" data-a="radPiImportar" style="margin-top:0.5rem">Importar lista</button></details><button type="button" class="chip" data-a="radPiSalvarTodas" style="margin-top:0.5rem">Salvar país e idioma</button>';const piLista=d.querySelector('.radPiLista');RADIO.s.list.forEach((s,k)=>{const linha=document.createElement('div');linha.style.cssText='display:grid;grid-template-columns:minmax(0,1.4fr) minmax(0,1fr) minmax(0,1fr);gap:0.5rem;align-items:center;margin:0.375rem 0';const nome=esc(s.n||'Emissora');linha.innerHTML='<span>'+nome+'</span><input type="text" autocomplete="off" data-pi="pais" data-i="'+k+'" aria-label="País de '+nome+'" value="'+esc(s.pais||'')+'" placeholder="País"><input type="text" autocomplete="off" data-pi="idioma" data-i="'+k+'" aria-label="Idioma de '+nome+'" value="'+esc(s.idioma||'')+'" placeholder="Idioma">';piLista.appendChild(linha)});
 mm0.appendChild(d)}}
 /* 15 · conexão lenta (última etapa de desenho da pílula) */
  {const flc=document.getElementById('radFlutuante');const stc=flc&&flc.querySelector('.rf-txt span');
   {const tent=flc&&flc.querySelector('.rf-tentar');if(RADIO.s.st==='err'&&flc&&!tent){const bt=document.createElement('button');bt.type='button';bt.className='chip rf-tentar';bt.dataset.a='rplay';bt.textContent='Tentar de novo';const info=flc.querySelector('.rf-txt');if(info)info.after(bt)}else if(RADIO.s.st!=='err'&&tent)tent.remove()}
  if(RADIO.s.st==='load'){if(!window.radLoadDesde)window.radLoadDesde=Date.now();const lento=Date.now()-window.radLoadDesde>8000;if(stc)stc.textContent=(lento?'Conexão lenta, aguarde…':'Conectando…')+(radSonoFim>Date.now()?' · para em '+radSonoTxt():'');if(lento&&!window.radLentoAvisado){window.radLentoAvisado=true;say('Conexão lenta, aguarde.')}if(!lento&&!window.radLoadT)window.radLoadT=setTimeout(()=>{window.radLoadT=null;view()},8200)}else{window.radLoadDesde=0;window.radLentoAvisado=false}}
 v.querySelectorAll('details').forEach(d=>{const sm=d.querySelector('summary');if(sm&&sm.textContent.trim()==='Programar horário')d.remove()});
 v.querySelectorAll('[data-a="radVerTodas"]').forEach(b=>{b.dataset.a='radIrTodas'});
 const pf=document.getElementById('radFlutuante');const mais=pf&&pf.querySelector('button.rf-mais:not(.rf-info)');if(mais){mais.innerHTML='<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true" focusable="false"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>'};
 v.querySelectorAll('.rad-card .rad-logo.sem').forEach(l=>{if(!l.dataset.ic){l.dataset.ic='1';l.innerHTML=RAD_ICONE_RADIO}});
 {const stV=v.querySelector('#radVerifStatus');if(stV&&stV.textContent!==(RADIO.s.verifMsg||''))stV.textContent=RADIO.s.verifMsg||''}
 v.querySelectorAll('.rad-gen-tabs .chip').forEach(c=>{const g=c.dataset.g||'';const n=g===''?RADIO.s.list.length:(c.textContent.trim()==='Favoritas'?RADIO.s.list.filter(s=>isFav(s.u)).length:RADIO.s.list.filter(s=>((s.g||'').split(',')[0].trim())===g).length);c.dataset.cont=String(n)});
}
function radFinaliza(v){
 if(RADIO.s.vol==null){const q=parseFloat(ls.get('rd_vol'));RADIO.s.vol=isFinite(q)?Math.min(1,Math.max(0,q)):1}
 if(!window.radSyncIniciado){window.radSyncIniciado=true;radAgendaSync()}
 if(!radSonoT){const f=Number(ls.get('rd_sono_fim')||0);if(f>Date.now())radSonoArmar(f)}
 radAcabamentoDom(v);
 const mm=v.querySelector('.rad-menu > section.mus-main');
 if(!mm||(RADIO.s.radSec||'todas')!=='todas')return;
 radModoBusca(v);
 /* 2 · gerenciamento dentro do painel, alinhado, com o rodapé por último */
 v.querySelectorAll(':scope > details.dt').forEach(d=>mm.appendChild(d));
 const rod=mm.querySelector('.rad-rodape');if(rod)mm.appendChild(rod);
 /* 3 · favorita e estação em reprodução nos cartões */
 if(RADIO.s.on){radUltimaTocada=RADIO.s.i;radRegistraTocada(RADIO.s.list[RADIO.s.i])}
 radMidia();
 v.querySelectorAll('.rad-card[data-i]').forEach(c=>{const x=RADIO.s.list[+c.dataset.i];if(!x)return;const fav=isFav(x.u);
  let m=c.querySelector('.rad-fav-marca');
  if(fav&&!m){m=document.createElement('span');m.className='rad-fav-marca';m.setAttribute('aria-hidden','true');m.innerHTML=RAD_CORACAO_CHEIO;c.prepend(m)}
  else if(!fav&&m)m.remove();
  c.classList.toggle('tocando',RADIO.s.on&&RADIO.s.i===+c.dataset.i);
  const base=(x.n||'emissora')+(fav?', favorita':'')+(RADIO.s.on&&RADIO.s.i===+c.dataset.i?', tocando':'');
  c.setAttribute('aria-label',base);
 });
 /* 4 · "Ouça agora": cor da emissora na capa e estado claro (tocando ou última escolhida) */
 const ag=v.querySelector('.rad-agora');
 if(ag){const x=RADIO.s.list[RADIO.s.cur];const capa=ag.querySelector('.rad-agora-capa');
  if(x&&capa&&!x.img)capa.style.setProperty('background',radCorDe(x.n,x.c),'important');
  const sub=ag.querySelector('.rad-agora-txt .sub');if(sub&&x)sub.innerHTML=esc(x.g||'Rádio')+(RADIO.s.on?' · <span class="rad-live">Ao vivo</span>':' · Parada');
 }
 /* 4 · pílula: botão de favorita reflete o estado; estado "Pausada" depois de tocar */
 const fl=document.getElementById('radFlutuante');
 if(fl){const x=RADIO.s.list[RADIO.s.cur];const bf=fl.querySelector('[data-a="rfav"]');
  if(bf&&x){const fav=isFav(x.u);bf.setAttribute('aria-pressed',fav?'true':'false');bf.setAttribute('aria-label',fav?'Remover dos favoritos':'Adicionar aos favoritos');bf.innerHTML=fav?RAD_CORACAO_CHEIO:'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.8 1-1a5.5 5.5 0 0 0 0-7.8z"/></svg>'}
  const st=fl.querySelector('.rf-txt span');
  if(st){const pausada=!RADIO.s.on&&RADIO.s.st!=='err'&&RADIO.s.st!=='load'&&radUltimaTocada===RADIO.s.cur;const txt=RADIO.s.st==='err'?(radUltimaTocada===RADIO.s.cur?'Conexão perdida. Toque em reproduzir para tentar de novo.':'Não foi possível reproduzir esta emissora. Toque em reproduzir para tentar de novo.'):RADIO.s.st==='load'?'Conectando…':RADIO.s.on?'Ao vivo':pausada?'Pausada':(radUltimaTocada===RADIO.s.cur?'Pausada':'Toque para ouvir');const sufixo=radSonoFim>Date.now()?' · para em '+Math.ceil((radSonoFim-Date.now())/60000)+' min':'';const estado=txt+sufixo;if(st.textContent!==estado)st.textContent=estado}
 }
 /* 5 · ordenação da grade (padrão, nome A–Z, gênero), lembrada neste aparelho */
 const grid=v.querySelector('.rad-todas > .rad-grid');
 let sel=v.querySelector('#radOrdem');
 if(grid&&!sel){const lab=document.createElement('label');lab.className='rad-ord';lab.innerHTML='Ordenar por <select id="radOrdem"><option value="padrao">Padrão</option><option value="nome">Nome (A–Z)</option><option value="genero">Gênero</option></select>';grid.before(lab);sel=lab.querySelector('select')}
 const ord=ls.get('rd_ordem')||'padrao';
 if(sel){sel.value=ord}
 if(grid&&ord!=='padrao'){const itens=[...grid.children];const chave=it=>{const c=it.querySelector('.rad-card');if(!c)return '';return ord==='nome'?(c.querySelector('b')||{textContent:''}).textContent.toLowerCase():((c.querySelector('.sub')||{textContent:''}).textContent.toLowerCase())};itens.sort((a,b)=>chave(a).localeCompare(chave(b),'pt-BR'));itens.forEach(it=>grid.appendChild(it))}
}
document.addEventListener('change',e=>{const s=e.target.closest&&e.target.closest('#radOrdem');if(!s)return;ls.set('rd_ordem',s.value);view()},true);
/* Rádio · temporizador de encerramento, controles do sistema, histórico e buscas recentes */
let radSonoFim=0,radSonoT=null,radSonoI=null,radMidiaOk=false;
const RAD_ICONE_RADIO='<svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="2.2"/><path d="M7.8 7.8a6 6 0 0 0 0 8.4M16.2 7.8a6 6 0 0 1 0 8.4M4.9 4.9a10 10 0 0 0 0 14.2M19.1 4.9a10 10 0 0 1 0 14.2"/></svg>';
function radDlgFechar(d){if(typeof d.close==='function')d.close();else d.removeAttribute('open')}
function radMostraDesfazer(msg,acao){const old=document.getElementById('radDesfazer');if(old)old.remove();const d=document.createElement('div');d.id='radDesfazer';d.setAttribute('role','status');d.style.cssText='position:fixed;left:50%;transform:translateX(-50%);bottom:calc(140px + env(safe-area-inset-bottom,0px));z-index:950;background:#1D1D1F;color:#FFFFFF;border-radius:14px;padding:10px 14px;display:flex;gap:12px;align-items:center;box-shadow:0 8px 24px rgba(0,0,0,.3);font-size:15px';d.innerHTML='<span></span><button type="button" class="chip" style="min-height:40px">Desfazer</button>';d.querySelector('span').textContent=msg;d.querySelector('button').addEventListener('click',()=>{d.remove();acao()});document.body.appendChild(d);setTimeout(()=>{if(d.isConnected)d.remove()},7000)}
function radFalhas(){try{const a=JSON.parse(ls.get('rd_falhas')||'[]');return Array.isArray(a)?a:[]}catch(_){return []}}
function radFalhaSet(u,on){if(!u)return;const a=radFalhas().filter(x=>x!==u);if(on)a.push(u);try{ls.set('rd_falhas',JSON.stringify(a.slice(-50)))}catch(e){radErro(e)}}

function radNoAr(s){const g=s&&s.grade;if(!g||!g.length)return null;const d=new Date();const m=d.getHours()*60+d.getMinutes();const x=g.find(q=>radHM(q.a)<=m&&m<radHM(q.b));return x?x.n:null}
function radFaixaSet(t){const novo=t||null;if(!novo)RADIO.s.faixaTent=true;if((RADIO.s.faixa||null)===novo)return;RADIO.s.faixa=novo;if(novo){const h=radListaLS('rd_faixas');if(!h.length||h[0].t!==novo){const s=RADIO.s.list[RADIO.s.i]||{};h.unshift({t:novo,n:s.n||'',h:Date.now()});try{ls.set('rd_faixas',JSON.stringify(radFaixasValidas(h,Date.now())))}catch(e){radErro(e)}}}const sp=document.querySelector('#radFlutuante .rf-txt span');const no=radNoAr(RADIO.s.list[RADIO.s.i]);if(sp&&RADIO.s.on){if(no)sp.textContent='No ar: '+no;else if(novo)sp.textContent=novo}}
function radFaixaLer(){const s=RADIO.s.list[RADIO.s.i];if(!s||!s.u||!RADIO.s.on)return;const u=s.u.replace(/^http:/i,'https:');const ac=new AbortController();const to=setTimeout(()=>ac.abort(),8000);fetch(u,{headers:{'Icy-MetaData':'1'},signal:ac.signal,cache:'no-store'}).then(async res=>{const mi=+(res.headers.get('icy-metaint')||0);if(!mi||!res.body){radFaixaSet(null);return}const rd=res.body.getReader();let buf=new Uint8Array(0);while(buf.length<mi+4097){const x=await rd.read();if(x.done)break;const nb=new Uint8Array(buf.length+x.value.length);nb.set(buf);nb.set(x.value,buf.length);buf=nb}rd.cancel().catch(()=>{});const len=(buf[mi]||0)*16;if(!len){radFaixaSet(null);return}const txt=new TextDecoder('utf-8').decode(buf.slice(mi+1,mi+1+len));const m=/StreamTitle='([^']*)'/.exec(txt);const t=m&&m[1].trim()?m[1].trim():null;radFaixaSet(t)}).catch(()=>radFaixaSet(null)).finally(()=>clearTimeout(to))}

function radCompartilhar(i){const s=RADIO.s.list[i];if(!s)return;const texto=(s.n||'Emissora')+(s.g?' · '+s.g:'');if(navigator.share){navigator.share({title:s.n||'Emissora',text:texto,url:s.u}).catch(()=>{})}else if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(s.u).then(()=>radToast('Link copiado')).catch(()=>radToast('Copie o link: '+s.u))}else radToast('Copie o link: '+s.u)}
function radEnviarOutro(){try{const el=RA;if(el.remote&&typeof el.remote.prompt==='function'){el.remote.prompt().catch(()=>radToast('Nenhum aparelho disponível'));return}if(typeof el.webkitShowPlaybackTargetPicker==='function'){el.webkitShowPlaybackTargetPicker();return}}catch(e){radErro(e)}radToast('Este navegador não permite enviar para outro aparelho')}
function radFilaAdd(i){const s=RADIO.s.list[i];if(!s)return;RADIO.s.fila=RADIO.s.fila||[];if(!RADIO.s.fila.includes(s.u))RADIO.s.fila.push(s.u);radToast('Em seguida: '+(s.n||'emissora'));if(S.tab==='radio')view()}
function radSonoFadeOut(){const v0=(RADIO.s.vol!=null?RADIO.s.vol:1);let p=0;const passos=20;const iv=setInterval(()=>{p++;try{RA.volume=Math.max(0,v0*(1-p/passos))}catch(e){radErro(e)}if(p>=passos){clearInterval(iv);const bt=document.querySelector('#radFlutuante [data-a="rplay"]');if(bt)bt.click();try{RA.volume=v0}catch(e){radErro(e)}}},1000)}
function radCarroAplicar(){const nt=document.getElementById('notch');if(nt)nt.classList.toggle('rad-modo-carro',ls.get('rd_carro')==='1')}
function radMudoToggle(bt){const mudo=!RADIO.s.mudo;RADIO.s.mudo=mudo;try{if(mudo){RADIO.s.volAntes=(RADIO.s.vol!=null?RADIO.s.vol:1);RA.volume=0}else{RA.volume=(RADIO.s.volAntes!=null?RADIO.s.volAntes:(RADIO.s.vol!=null?RADIO.s.vol:1))}}catch(e){radErro(e)}if(bt){bt.setAttribute('aria-pressed',String(mudo));bt.setAttribute('aria-label',mudo?'Som desligado. Tocar para ligar':'Volume. Tocar para silenciar. Use o menu para ajustar')}radToast(mudo?'Som desligado':'Som ligado')}
function radVolAbrir(){const pop=document.getElementById('rfVolPop');if(pop){pop.hidden=false;const sl=document.getElementById('rfVolR');if(sl)sl.focus()}}
function radEntradaSuave(v){if(!(v>0)||RADIO.s.mudo)return;try{RA.volume=0}catch(e){radErro(e)}let p=0;const iv=setInterval(()=>{p++;try{RA.volume=Math.min(v,v*p/8)}catch(e){radErro(e)}if(p>=8)clearInterval(iv)},200)}
function radAltSalvar(){const sel=document.getElementById('radAltSel');const inp=document.getElementById('radAltUrl');const k=sel?+sel.value:-1;const s=RADIO.s.list[k];if(!s){radToast('Escolha uma emissora');return}const u=((inp&&inp.value)||'').trim();if(u&&!/^https?:\/\/\S+$/i.test(u)){radToast('Endereço inválido');return}s.u2=u;rdSaveList();radToast(u?'Endereço alternativo salvo':'Endereço alternativo removido');view()}
async function radLogosAuto(){let n=0;for(const s of RADIO.s.list){if(s.img)continue;try{const pu=await rbPorUrl(s.u);const fv=(pu||[]).find(c=>c&&c.favicon&&/^https?:\/\/\S+$/i.test(String(c.favicon)));if(fv){s.img=String(fv.favicon).replace(/^http:/i,'https:');n++}}catch(e){radErro(e)}await new Promise(res=>setTimeout(res,250))}rdSaveList();radToast(n?n+' logotipo(s) encontrado(s)':'Nenhum logotipo novo encontrado');view()}
function radEscutaDados(){try{return (S&&S.listenAll)||JSON.parse(ls.get('listen')||'{}')||{}}catch(_){return {}}}
function radRankMes(){const L=radEscutaDados();const h=new Date();const tot={};for(let d=1;d<=h.getDate();d++){const k=dayKey(new Date(h.getFullYear(),h.getMonth(),d));const dd=L[k];if(dd&&dd.r)Object.entries(dd.r).forEach(([nm,sec])=>{tot[nm]=(tot[nm]||0)+sec})}return Object.entries(tot).sort((a,b)=>b[1]-a[1]).slice(0,5)}
function radEscutaExp(){const L=radEscutaDados();const linhas=['dia;emissora;segundos'];Object.keys(L).sort().forEach(k=>{const dd=L[k];if(dd&&dd.r)Object.entries(dd.r).forEach(([nm,sec])=>linhas.push(k+';'+String(nm).replace(/;/g,',')+';'+sec))});const blob=new Blob(['\ufeff'+linhas.join('\n')],{type:'text/csv;charset=utf-8'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='escuta-radio.csv';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1000);radToast('Escuta exportada')}

document.addEventListener('change',e=>{if(e.target&&e.target.id==='radAltSel'){const s=RADIO.s.list[+e.target.value]||{};const i=document.getElementById('radAltUrl');if(i)i.value=s.u2||''}});
function economiaAtiva(){const c=navigator.connection;return ls.get('rd_economia')==='1'||!!(c&&(c.saveData||/2g/.test(c.effectiveType||'')))}
let PV=null,pvT=null;
function radPrevia(u){if(!u)return;try{if(PV){PV.pause();PV=null}}catch(e){radErro(e)}clearTimeout(pvT);if(RADIO.s.on){const bt=document.querySelector('#radFlutuante [data-a="rplay"]');if(bt)bt.click()}try{PV=new Audio(u.replace(/^http:/i,'https:'));PV.volume=RADIO.s.vol!=null?RADIO.s.vol:1;PV.play().catch(()=>radToast('Não foi possível tocar a prévia'))}catch(_){radToast('Não foi possível tocar a prévia');return}radToast('Prévia de 15 segundos');pvT=setTimeout(()=>{try{if(PV)PV.pause()}catch(e){radErro(e)}PV=null},15000)}
function radColLer(){try{const o=JSON.parse(ls.get('rd_colecoes')||'{}');return o&&typeof o==='object'&&!Array.isArray(o)?o:{}}catch(_){return {}}}
function radColSalvar(o){try{ls.set('rd_colecoes',JSON.stringify(o))}catch(e){radErro(e)}}
function radColTocar(nome){const o=radColLer();const ids=(o[nome]||[]).map(u=>RADIO.s.list.findIndex(s=>s.u===u)).filter(k=>k>=0);if(!ids.length){radToast('Coleção vazia');return}RADIO.s.fila=ids.slice(1).map(k=>RADIO.s.list[k].u);rdPlay(ids[0]);radToast('"'+nome+'" em sequência. Use próxima para avançar.')}
function radTesteEndereco(u){return new Promise(res=>{let feito=false;const a=new Audio();a.muted=true;a.preload='metadata';
 const fim=ok=>{if(feito)return;feito=true;clearTimeout(to);try{a.removeAttribute('src');a.load()}catch(e){radErro(e)}res(ok)};
 const to=setTimeout(()=>fim(false),10000);
 a.addEventListener('loadedmetadata',()=>fim(true));a.addEventListener('canplay',()=>fim(true));a.addEventListener('playing',()=>fim(true));
 a.addEventListener('error',()=>fim(false));
 try{a.src=String(u).replace(/^http:/i,'https:')}catch(e){radErro(e);fim(false)}})}
async function radVerificarTodas(silencioso){const out=document.getElementById('radVerifStatus');const L=RADIO.s.list;let ruins=0,feitos=0;const fila=L.map((x,k)=>k);const N=Math.min(4,L.length);const trabalhador=async()=>{while(fila.length){const k=fila.shift();const s=L[k];const ok=await radTesteEndereco(s.u);radFalhaSet(s.u,!ok);if(!ok)ruins++;feitos++;RADIO.s.verifMsg='Verificando '+feitos+' de '+L.length+'…';if(out)out.textContent=RADIO.s.verifMsg}};await Promise.all(Array.from({length:N},trabalhador));RADIO.s.verifMsg='Verificação concluída: '+ruins+' sem resposta de '+L.length+'.';if(out)out.textContent=RADIO.s.verifMsg;if(!silencioso||ruins)radToast(ruins?ruins+' emissora(s) sem resposta':'Todas as emissoras responderam');view()}
async function radSurpreenda(){radToast('Procurando uma emissora…');let lista=[];for(const b of RB){try{const r=await fetch(b+'/json/stations/topclick/100?hidebroken=true');if(r.ok){lista=await r.json();break}}catch(e){radErro(e)}}const novas=(lista||[]).filter(x=>x&&typeof x.url_resolved==='string'&&/^https?:\/\//i.test(x.url_resolved)&&!RADIO.s.list.some(s=>s.u===x.url_resolved));if(!novas.length){radToast('Nenhuma emissora nova encontrada');return}if(RADIO.s.list.length>=200){radToast('Limite de 200 emissoras');return}const x=novas[Math.floor(Math.random()*novas.length)];const n=String(x.name||'Emissora').trim().slice(0,40);RADIO.s.list.push({n,u:x.url_resolved,img:x.favicon?String(x.favicon).replace(/^http:/i,'https:'):'',g:(String(x.tags||'').split(',')[0]||'Surpresa').trim(),pais:x.country||'',idioma:x.language||''});rdSaveList();radToast('Surpresa: '+n);rdPlay(RADIO.s.list.length-1);view()}
function radTocandoAtualiza(){const d=document.getElementById('radTocando');if(!d||(!d.open&&!d.hasAttribute('open')))return;const s=RADIO.s.list[RADIO.s.i>=0?RADIO.s.i:RADIO.s.cur]||{};d.querySelector('#radTocTit').textContent=s.n||'Nenhuma emissora';const no=radNoAr(s);d.querySelector('#radTocSub').textContent=(RADIO.s.on?'Tocando':'Pausada')+(no?' · No ar: '+no:(RADIO.s.faixa?' · '+RADIO.s.faixa:''));const capa=d.querySelector('#radTocCapa');if(s.img){capa.style.backgroundImage='url("'+String(s.img).replace(/"/g,'')+'")';capa.textContent=''}else{capa.style.backgroundImage='none';capa.textContent=(s.n||'?').split(/\s+/).slice(0,2).map(p=>p[0]||'').join('').toUpperCase()}d.querySelector('#radTocPlay').textContent=RADIO.s.on?'II':'>';d.querySelector('#radTocVol').value=String(RADIO.s.vol!=null?RADIO.s.vol:1)}
function radTocandoAbrir(){let d=document.getElementById('radTocando');if(!d){d=document.createElement('dialog');d.id='radTocando';d.setAttribute('aria-labelledby','radTocTit');d.innerHTML='<div class="rad-toc-corpo"><button type="button" class="chip rad-toc-fechar" id="radTocFechar">Fechar</button><div class="rad-toc-capa" id="radTocCapa"></div><h2 id="radTocTit"></h2><p class="sub" id="radTocSub"></p><div class="rad-toc-ctl"><button type="button" class="chip" id="radTocPrev" aria-label="Emissora anterior">&laquo;</button><button type="button" class="chip rad-toc-play" id="radTocPlay" aria-label="Tocar ou pausar">&gt;</button><button type="button" class="chip" id="radTocNext" aria-label="Próxima emissora">&raquo;</button></div><label class="rad-toc-vol">Volume <input type="range" id="radTocVol" min="0" max="1" step="0.05"></label><div class="rad-toc-acoes"><button type="button" class="chip" id="radTocTempo">Temporizador</button><button type="button" class="chip" id="radTocShare">Compartilhar</button></div></div>';document.body.appendChild(d);const clica=(sel)=>{const b=document.querySelector('#radFlutuante [data-a="'+sel+'"]');if(b)b.click();setTimeout(radTocandoAtualiza,300)};d.querySelector('#radTocFechar').addEventListener('click',()=>radDlgFechar(d));d.querySelector('#radTocPrev').addEventListener('click',()=>clica('rprev'));d.querySelector('#radTocNext').addEventListener('click',()=>clica('rnext'));d.querySelector('#radTocPlay').addEventListener('click',()=>clica('rplay'));d.querySelector('#radTocVol').addEventListener('input',e=>{const q=+e.target.value;RADIO.s.vol=q;RADIO.s.mudo=false;try{RA.volume=q;ls.set('rd_vol',String(q))}catch(e){radErro(e)}});d.querySelector('#radTocTempo').addEventListener('click',()=>{radDlgFechar(d);radSonoEscolher()});d.querySelector('#radTocShare').addEventListener('click',()=>radCompartilhar(RADIO.s.i>=0?RADIO.s.i:RADIO.s.cur))}if(typeof d.showModal==='function'){if(!d.open)d.showModal()}else d.setAttribute('open','');radTocandoAtualiza()}
function radExclLer(){try{const a=JSON.parse(ls.get('rd_excl')||'[]');return Array.isArray(a)?a:[]}catch(_){return []}}
function radExclAdd(u){if(!u)return;const a=radExclLer().filter(x=>x!==u);a.push(u);try{ls.set('rd_excl',JSON.stringify(a.slice(-300)))}catch(e){radErro(e)}}
async function radAutoVerif(){if(document.hidden||!RADIO.s.list.length||RADIO.s.verifando)return;const ult=+(ls.get('rd_verif_ult')||0);if(Date.now()-ult<6*3600*1000)return;RADIO.s.verifando=true;try{ls.set('rd_verif_ult',String(Date.now()));await radVerificarTodas(true)}finally{RADIO.s.verifando=false}}


function radExcluirEmissora(k){say('Emissora removida.');const e=RADIO.s.list[k];if(!e)return;const u=e.u;radExclAdd(u);const favAnt=radListaLS('rd_fav_ord'),histAnt=radListaLS('rd_hist'),iAnt=RADIO.s.i,curAnt=RADIO.s.cur;RADIO.s.list.splice(k,1);
 if(RADIO.s.i===k){try{RA.pause()}catch(e){radErro(e)}RADIO.s.on=false;RADIO.s.st=''}
 if(RADIO.s.i>k)RADIO.s.i--;
 if(RADIO.s.cur>k)RADIO.s.cur--;
 RADIO.s.i=Math.max(0,Math.min(RADIO.s.i,RADIO.s.list.length-1));RADIO.s.cur=Math.max(0,Math.min(RADIO.s.cur,RADIO.s.list.length-1));
 try{ls.set('rd_fav_ord',JSON.stringify(radListaLS('rd_fav_ord').filter(q=>q!==u)));ls.set('rd_hist',JSON.stringify(radListaLS('rd_hist').filter(q=>q!==u)))}catch(e){radErro(e)}
 rdSaveList();view();radMostraDesfazer('Emissora excluída.',()=>{RADIO.s.list.splice(k,0,e);try{ls.set('rd_fav_ord',JSON.stringify(favAnt));ls.set('rd_hist',JSON.stringify(histAnt))}catch(e){radErro(e)}RADIO.s.i=iAnt;RADIO.s.cur=curAnt;rdSaveList();view();radToast('Exclusão desfeita')})}
function radFavArrastar(v){
 const cont=v.querySelector('.rad-favs-home .rad-destaques > .rad-grid');
 if(!cont||cont.dataset.arrasta)return;cont.dataset.arrasta='1';
 let it=null,x0=0,y0=0,t=null,arr=false,pid=null,oc=0,alvoAnt=null;const marcaAlvo=q=>{if(alvoAnt&&alvoAnt!==q)alvoAnt.classList.remove('rad-alvo-drop');alvoAnt=q;if(q)q.classList.add('rad-alvo-drop')};
 const limpa=()=>{clearTimeout(t);t=null};
 cont.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button!==0)return;const q=e.target.closest('.rad-item');if(!q||e.target.closest('.rad-mais, .rad-ord-row'))return;it=q;x0=e.clientX;y0=e.clientY;pid=e.pointerId;arr=false;limpa();t=setTimeout(()=>{arr=true;const rr=it.getBoundingClientRect();oc=rr.left+rr.width/2;it.classList.add('rad-arrastando');try{cont.setPointerCapture(pid)}catch(e){radErro(e)}},e.pointerType==='mouse'?150:350)});
 cont.addEventListener('pointermove',e=>{if(!it)return;const dx=e.clientX-x0,dy=e.clientY-y0;if(!arr){if(Math.abs(dx)>8||Math.abs(dy)>8){limpa();it=null}return}it.style.transform='translateX('+dx+'px)';const cx=oc+dx;let alvo=null,melhor=Infinity;[...cont.children].forEach(o=>{if(o===it)return;const rr=o.getBoundingClientRect();const d=Math.abs(rr.left+rr.width/2-cx);if(d<melhor){melhor=d;alvo=o}});marcaAlvo(alvo);e.preventDefault()});
 const fim=e=>{if(!it)return;limpa();marcaAlvo(null);const q=it,foi=arr;it=null;arr=false;q.classList.remove('rad-arrastando');q.style.transform='';if(!foi)return;
   cont.addEventListener('click',b=>{b.stopPropagation();b.preventDefault()},{capture:true,once:true});
   const itens=[...cont.children];const de=itens.indexOf(q);if(de<0)return;
   const r0=q.getBoundingClientRect();const cx=r0.left+r0.width/2+(e.clientX-x0);
   let para=de,melhor=Infinity;itens.forEach((o,k)=>{const rr=o.getBoundingClientRect();const d=Math.abs(rr.left+rr.width/2-cx);if(d<melhor){melhor=d;para=k}});
   if(para===de)return;const ord=radFavOrdem();if(de>=ord.length||para>=ord.length)return;
   const mv=ord.splice(de,1)[0];ord.splice(para,0,mv);
   try{ls.set('rd_fav_ord',JSON.stringify(ord))}catch(e){radErro(e)}radToast('Ordem das favoritas atualizada');view()};
 cont.addEventListener('pointerup',fim);
 cont.addEventListener('pointercancel',()=>{if(it){limpa();it.classList.remove('rad-arrastando');it.style.transform='';it=null;arr=false}});
}
function radSonoEscolher(){
 let d=document.getElementById('radSonoDlg');
 if(!d){
  d=document.createElement('dialog');d.id='radSonoDlg';d.setAttribute('aria-labelledby','radSonoTit');
  const hs=[0,1,2,3,4];let mo='';for(let k=0;k<60;k++)mo+='<option value="'+k+'">'+String(k).padStart(2,'0')+' min</option>';
  d.innerHTML='<form method="dialog" class="rad-sono-form"><h2 id="radSonoTit">Parar a rádio em</h2><div class="rad-sono-campos"><label>Horas<select id="radSonoH">'+hs.map(h=>'<option value="'+h+'">'+h+' h</option>').join('')+'</select></label><label>Minutos<select id="radSonoM">'+mo+'</select></label></div><label class="rad-sono-fade"><input type="checkbox" id="radSonoFadeCk"> Diminuir o volume aos poucos antes de parar</label><p class="sub rad-sono-aviso" id="radSonoAviso" role="status"></p><div class="rad-sono-btns"><button type="button" class="chip" id="radSonoCanc">Cancelar</button><button type="submit" class="chip rad-sono-def">Definir</button></div></form>';
  document.body.appendChild(d);
  d.querySelector('#radSonoCanc').addEventListener('click',()=>radDlgFechar(d));
  d.querySelector('form').addEventListener('submit',e=>{e.preventDefault();const t=(+d.querySelector('#radSonoH').value)*60+(+d.querySelector('#radSonoM').value);if(t<=0){d.querySelector('#radSonoAviso').textContent='Escolha pelo menos 1 minuto.';return}try{ls.set('rd_sono_ult',String(t))}catch(e){radErro(e)}RADIO.s.fadeAtivo=!!d.querySelector('#radSonoFadeCk').checked;try{ls.set('rd_sono_fade',RADIO.s.fadeAtivo?'1':'0')}catch(e){radErro(e)}radDlgFechar(d);radSonoIniciar(t)});
 }
 const ult=Math.max(1,Math.min(299,Math.round(+(ls.get('rd_sono_ult')||15))||15));
 d.querySelector('#radSonoH').value=String(Math.min(4,Math.floor(ult/60)));
 d.querySelector('#radSonoM').value=String(ult%60);
 d.querySelector('#radSonoAviso').textContent='';{const ck=d.querySelector('#radSonoFadeCk');if(ck)ck.checked=ls.get('rd_sono_fade')!=='0'}
 if(typeof d.showModal==='function')d.showModal();else d.setAttribute('open','');
}
function radSonoTxt(){const s=Math.max(0,Math.round((radSonoFim-Date.now())/1000));return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')}
function radSonoArmar(fim){clearTimeout(radSonoT);clearInterval(radSonoI);radSonoFim=fim;try{ls.set('rd_sono_fim',String(fim))}catch(e){radErro(e)}
 radSonoT=setTimeout(()=>{const estava=RADIO.s.on;if(estava&&RADIO.s.fadeAtivo)radSonoFadeOut();else if(estava)document.querySelector('#radFlutuante [data-a="rplay"]')?.click();radSonoFim=0;clearInterval(radSonoI);try{ls.set('rd_sono_fim','0')}catch(e){radErro(e)}radToast(estava?'Rádio encerrada pelo temporizador':'Temporizador encerrado');view()},Math.max(0,fim-Date.now()));
 radSonoI=setInterval(()=>{if(radSonoFim>Date.now()){const sp=document.querySelector('#radFlutuante .rf-txt span');if(sp)sp.textContent=sp.textContent.replace(/ · para em [^·]*$/,'')+' · para em '+radSonoTxt()}else{clearInterval(radSonoI);view()}},1000)}
function radSonoIniciar(min){radSonoArmar(Date.now()+min*60000);radToast('A rádio para em '+min+' min');view()}
function radSonoCancelar(){clearTimeout(radSonoT);clearInterval(radSonoI);radSonoFim=0;try{ls.set('rd_sono_fim','0')}catch(e){radErro(e)}radToast('Temporizador cancelado');view()}
function radMidia(){if(!('mediaSession' in navigator))return;const x=RADIO.s.list&&RADIO.s.list[RADIO.s.cur];
 try{if(x&&typeof MediaMetadata!=='undefined')navigator.mediaSession.metadata=new MediaMetadata({title:x.n||'Rádio',artist:x.g||'Rádio',album:'Painel notch',artwork:x.img?[{src:x.img,sizes:'512x512'}]:[]});
  navigator.mediaSession.playbackState=RADIO.s.on?'playing':'paused';
  if(!radMidiaOk){radMidiaOk=true;const acao=(a,fn)=>{try{navigator.mediaSession.setActionHandler(a,fn)}catch(e){radErro(e)}};
   acao('play',()=>{if(!RADIO.s.on)document.querySelector('#radFlutuante [data-a="rplay"]')?.click()});
   acao('pause',()=>{if(RADIO.s.on)document.querySelector('#radFlutuante [data-a="rplay"]')?.click()});
   acao('previoustrack',()=>document.querySelector('#radFlutuante [data-a="rprev"]')?.click());
   acao('nexttrack',()=>document.querySelector('#radFlutuante [data-a="rnext"]')?.click())}
 }catch(e){radErro(e)}}
function radListaLS(chave){try{const v=JSON.parse(ls.get(chave)||'[]');return Array.isArray(v)?v:[]}catch(_){return []}}
/* Rádio · sincronização do histórico, da ordem das favoritas e da última emissora pelo OneDrive (radio.json) */
let radSyncEm=false,radSyncT=null;

async function radSyncNuvem(manual){if(typeof msOn!=='function'||!msOn()){if(manual)radToast('Conecte a conta Microsoft em Ajustes para sincronizar');return}if(radSyncEm)return;radSyncEm=true;
 try{if(!await msEnsure())return;
  const r0=await gj('/me/drive/special/approot:/radio.json:/content');
  if(!r0.ok&&r0.status!==404)return;
  const rem=(r0.ok&&r0.j&&typeof r0.j==='object')?r0.j:{};
  {const exclAll=new Set([...radExclLer(),...(Array.isArray(rem.excl)?rem.excl:[])]);RADIO.s.list=RADIO.s.list.filter(s=>!exclAll.has(s.u));ls.set('rd_excl',JSON.stringify([...exclAll].slice(-300)));const urls=new Set(RADIO.s.list.map(s=>s.u));(Array.isArray(rem.lista)?rem.lista:[]).forEach(s=>{if(s&&typeof s.u==='string'&&s.u&&typeof s.n==='string'&&!urls.has(s.u)&&!exclAll.has(s.u)){RADIO.s.list.push({n:s.n,u:s.u,img:s.img||'',g:s.g||'',pais:s.pais||'',idioma:s.idioma||'',grade:Array.isArray(s.grade)?s.grade:[]});urls.add(s.u)}});rdSaveList()}
  const hist=radMesclaLista(rem.hist,radListaLS('rd_hist')).slice(0,6);
  const fav=radMesclaLista(rem.fav_ord,radListaLS('rd_fav_ord'));
  const ultima=ls.get('rd_ultima_url')||rem.ultima||'';
  ls.set('rd_hist',JSON.stringify(hist));ls.set('rd_fav_ord',JSON.stringify(fav));if(ultima)ls.set('rd_ultima_url',ultima);
  await gj('/me/drive/special/approot:/radio.json:/content',{method:'PUT',body:JSON.stringify({hist,fav_ord:fav,ultima,lista:RADIO.s.list,excl:radExclLer()}),headers:{'Content-Type':'application/json'}});
  if(S.tab==='radio')view();
 ls.set('rd_sync_ok',String(Date.now()));if(manual)radToast('Sincronizado com o OneDrive');if(S.tab==='radio')view();
 }catch(_){if(manual)radToast('Não foi possível sincronizar agora. Tente de novo.')}finally{radSyncEm=false}}
function radAgendaSync(){clearTimeout(radSyncT);radSyncT=setTimeout(()=>{radSyncNuvem()},3000)}
function radRegistraTocada(x){if(!x||!x.u)return;try{ls.set('rd_ultima_url',x.u);ls.set('rd_hist',JSON.stringify([x.u,...radListaLS('rd_hist').filter(u=>u!==x.u)].slice(0,6)));radAgendaSync()}catch(e){radErro(e)}}
function radSalvaBusca(q){q=(q||'').trim();if(q.length<2)return;try{ls.set('rd_buscas',JSON.stringify([q,...radListaLS('rd_buscas').filter(t=>t!==q)].slice(0,5)))}catch(e){radErro(e)}}
document.addEventListener('focusout',e=>{const t=e.target;if(t&&t.dataset&&t.dataset.a==='radBusca')radSalvaBusca(t.value)},true);
/* iPad: "Ouça agora" mostra uma fileira de emissoras (como a seção de rádio da Apple) em vez de um cartão único */
const RAD_ICO_GRANDE='<svg viewBox="0 0 24 24" width="40" height="40" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="2"/><path d="M16.2 7.8a6 6 0 0 1 0 8.4M7.8 16.2a6 6 0 0 1 0-8.4M19.1 4.9a10 10 0 0 1 0 14.2M4.9 19.1a10 10 0 0 1 0-14.2"/></svg>';

function radFavOrdem(){const favs=RADIO.s.list.map(s=>s.u).filter(u=>isFav(u));const o=radListaLS('rd_fav_ord');return favs.sort((a,b)=>{const ia=o.indexOf(a),ib=o.indexOf(b);return (ia<0?999:ia)-(ib<0?999:ib)})}
function radFavMover(u,d){const ord=radFavOrdem();const i=ord.indexOf(u),j=i+d;if(i<0||j<0||j>=ord.length)return false;[ord[i],ord[j]]=[ord[j],ord[i]];ls.set('rd_fav_ord',JSON.stringify(ord));return true}
document.addEventListener('input',e=>{if(e.target&&e.target.id==='rfVolR'){const q=+e.target.value;RADIO.s.vol=q;RADIO.s.mudo=false;const o=document.getElementById('rfVolOut');if(o)o.textContent=Math.round(q*100)+'%';try{RA.volume=q;ls.set('rd_vol',String(q))}catch(e){radErro(e)}}});
function radDesktopClaro(){try{return window.matchMedia('(min-width:1025px) and (pointer:fine)').matches}catch(_){return false}}
function radPhoneTela(){try{return window.matchMedia('(max-width:640px)').matches}catch(_){return false}}
function radTrilhoTela(){return radIpadTela()||radPhoneTela()}
document.addEventListener('change',e=>{if(e.target&&e.target.id==='radGradeSel'){const s=RADIO.s.list[+e.target.value]||{};const t=document.getElementById('radGradeTxt');if(t)t.value=(s.grade||[]).map(g=>g.a+'-'+g.b+'; '+g.n).join('\n')}});
function radTrilhoIpad(v){
 const ag=v.querySelector('.rad-agora'); if(!ag) return;
 const antigo=ag.querySelector('.rad-agora-trilho');
 if(!radTrilhoTela()){ if(antigo) antigo.remove(); return; }
 if(antigo||!RADIO.s.list||!RADIO.s.list.length) return;
 const n=RADIO.s.list.length, ini=RADIO.s.cur;const ordemOuv=[ini,...radListaLS('rd_hist').map(u=>RADIO.s.list.findIndex(s=>s.u===u)),...RADIO.s.list.map((s,k)=>k)].filter((k,q,a)=>k>=0&&k<n&&a.indexOf(k)===q);
 const idxs=[]; for(let k=0;k<Math.min(5,ordemOuv.length);k++) idxs.push(ordemOuv[k]);
 const t=document.createElement('div'); t.className='rad-agora-trilho';
 t.innerHTML=idxs.map(i=>{const x=RADIO.s.list[i]; const inic=esc((x.n||'Em').slice(0,2).toUpperCase());
   const logo=x.img?'<span class="rad-agora-tile-logo"><span style="background-image:url(\''+esc(x.img)+'\')"></span></span>':'<span class="rad-agora-tile-logo sem">'+RAD_ICO_GRANDE+'</span>';
   return '<button type="button" class="rad-agora-tile" data-a="rpick" data-i="'+i+'">'+logo+'<b>'+esc(x.n||'Emissora')+'</b><span class="sub">'+esc(x.g||x.pais||'Rádio')+'</span></button>';}).join('');
 ag.appendChild(t);
}
function radOrdemPagina(v){
 const mm=v.querySelector('.rad-menu > section.mus-main');
 if(!mm||(RADIO.s.radSec||'todas')!=='todas'||mm.querySelector('.rad-agora'))return;
 const head=mm.querySelector('.rad-head'); if(!head)return;
 let ancora=head;
 const ult=ls.get('rd_ultima_url')||'';let hIdx=RADIO.s.list.findIndex(s=>s.u===ult);const continuar=hIdx>=0;if(!continuar)hIdx=RADIO.s.cur;const x=RADIO.s.list&&RADIO.s.list[hIdx];
 /* 1 · Ouça agora: destaque principal com a emissora atual */
 if(x){const idx=RADIO.s.list.indexOf(x);const ag=document.createElement('section');ag.className='rad-agora';ag.setAttribute('aria-labelledby','radAgoraT');
  ag.innerHTML='<h3 class="rad-sec-tit" id="radAgoraT">'+(continuar?'Continue ouvindo':'Ouça agora')+'</h3><div class="rad-agora-card"><div class="rad-agora-txt"><b>'+esc(x.n||'Emissora')+'</b><span class="sub">'+esc(x.g||'Rádio')+(radEstadoHtml()?' · '+radEstadoHtml():'')+'</span>'+(RADIO.s.faixa?'<span class="sub rad-faixa-agora">Tocando: '+esc(RADIO.s.faixa)+'</span>':'')+'</div><button type="button" class="rad-agora-btn" data-a="rpick" data-i="'+idx+'" aria-label="Ouvir '+esc(x.n||'emissora')+'">'+(RADIO.s.on?'Ouvindo':'Ouvir')+'</button></div>';
  const cp=document.createElement('span');cp.className='rad-agora-capa';cp.setAttribute('aria-hidden','true');if(x.img){cp.style.backgroundImage="url('"+x.img+"')";cp.classList.add('com-img')}else{cp.textContent=(x.n||'Em').slice(0,2).toUpperCase();cp.style.setProperty('color','#ffffff','important')}ag.querySelector('.rad-agora-card').prepend(cp);
  ancora.after(ag);ancora=ag}
 /* 2 · Suas favoritas: atalhos, ou uma mensagem útil quando não há favoritas */
 const favs=RADIO.s.list.map((s,i)=>[s,i]).filter(([s])=>isFav(s.u));const ordFav=radListaLS('rd_fav_ord');favs.sort((a,b)=>{const ia=ordFav.indexOf(a[0].u),ib=ordFav.indexOf(b[0].u);return (ia<0?999:ia)-(ib<0?999:ib)});
 const fv=document.createElement('section');fv.className='rad-favs-home';fv.setAttribute('aria-labelledby','radFavT');
 const favGrade=favs.length?radGradeHtml(radOrdenaOcultar(favs)):'';const SETA_ANT='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M15 5l-7 7 7 7"/></svg>';const SETA_PROX='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M9 5l7 7-7 7"/></svg>';fv.innerHTML=(favs.length?'<div class="rad-sec-head"><h3 class="rad-sec-tit" id="radFavT">Suas favoritas</h3><button type="button" class="chip" data-a="radIrTodas">Ver todas</button></div><div class="rad-carrossel" role="region" aria-label="Suas favoritas"><button type="button" class="rad-seta rad-seta-ant" data-dir="-1" aria-label="Favoritas anteriores">'+SETA_ANT+'</button><div class="rad-destaques">'+favGrade+'</div><button type="button" class="rad-seta rad-seta-prox" data-dir="1" aria-label="Próximas favoritas">'+SETA_PROX+'</button></div>':'<h3 class="rad-sec-tit" id="radFavT">Suas favoritas</h3><div class="rad-vazio"><b>Nenhuma favorita ainda</b><p class="sub">Favorite uma estação para encontrá-la rapidamente aqui.</p><button type="button" class="chip" data-a="radIrTodas">Ver emissoras</button></div>');
 ancora.after(fv);ancora=fv;
 
 /* 3 · Ouvidas recentemente: cabeçalho e carrossel de destaques */
 const dstHead=[...mm.querySelectorAll('.rad-sec-head,h2')].find(h=>/^(Destaques|Ouvidas|Sugest)/.test(h.textContent.trim()));
 [dstHead,[...mm.children].find(el=>el.classList.contains('rad-carrossel'))].filter(Boolean).forEach(el=>{ancora.after(el);ancora=el});
 /* 4 · Explore por gênero: título e faixa de gêneros */
 const gen=mm.querySelector('.rad-gen-tabs');
 if(gen){const antes=gen.previousElementSibling;const tit=antes&&antes.matches&&antes.matches('h3,.rad-sec-tit,.rad-sec-head')?antes:null;if(tit&&/Gênero/.test(tit.textContent))tit.textContent='Explore por gênero';[tit,gen].filter(Boolean).forEach(el=>{ancora.after(el);ancora=el})}
 /* 5 · Todas as estações: título, Lista/Grade, Navegar apenas entre favoritas, dica e grade (com busca no topo) */
 const todasTs=[...mm.querySelectorAll('h2,h3')].filter(h=>/Todas as estações/.test(h.textContent)&&!h.closest('.rad-head'));const todasT=todasTs[0];todasTs.slice(1).forEach(h=>h.remove());
 [todasT,mm.querySelector('.rad-ctl-linha')||mm.querySelector('.rad-vista'),(mm.querySelector('.rad-ctl-linha')?null:mm.querySelector('.rad-so-fav')),mm.querySelector('.rad-dica-f'),mm.querySelector('.rad-todas')].filter(Boolean).forEach(el=>{ancora.after(el);ancora=el});
}
/* iPad (toque, largura de tablet): as cores dos cartões vêm do CSS, não de estilos fixos no elemento */
function radIpadTela(){try{return window.matchMedia('(min-width:700px) and (max-width:1400px) and (pointer:coarse)').matches}catch(_){return false}}
function radVisualApple(v){
 radOrganizacao(v);
 radItensMais(v);
 /* 1 · cartões de estação coloridos, com o nome grande dentro */
 v.querySelectorAll('.rad-destaques .rad-card,.rad-todas .rad-card').forEach(c=>{if(c.dataset.rc)return;const x=RADIO.s.list&&RADIO.s.list[+c.dataset.i];const cor=radCorDe(x&&x.n,x&&x.c);c.dataset.rc=cor;c.style.setProperty('--rc',cor)});
 /* 1 · textos dos cartões coloridos em branco (prioridade máxima, sobre as cores do tema) */
 v.querySelectorAll('.rad-destaques .rad-card,.rad-todas .rad-card').forEach(c=>{if(c.closest('.rad-todas')&&(ls.get('rd_vista')||'grade')==='lista')return;if(!radIpadTela()&&!radPhoneTela()&&!radDesktopClaro())c.querySelectorAll('b,span,p,.rad-logo').forEach(e=>{e.style.setProperty('color',e.classList.contains('sub')?'rgba(255,255,255,.9)':'#fff','important')})});
 /* 1 · cartões de gênero coloridos (lugar das abas de gênero) */
 v.querySelectorAll('.rad-gen-tabs .chip').forEach(b=>{if(b.dataset.rc)return;const cor=radCorDe(b.textContent.trim());b.dataset.rc=cor;b.style.setProperty('--rc',cor)});
 /* 3 · setas de carrossel (anterior e próxima) */
 v.querySelectorAll('.rad-destaques').forEach(dst=>{
 if(!dst.parentElement.classList.contains('rad-carrossel')){const w=document.createElement('div');w.className='rad-carrossel';dst.before(w);w.appendChild(dst);
  ['-1','1'].forEach(d=>{const s=document.createElement('button');s.type='button';s.className='rad-seta rad-seta-'+(d==='-1'?'ant':'prox');s.dataset.dir=d;s.setAttribute('aria-label',d==='-1'?'Estações anteriores':'Próximas estações');s.innerHTML=d==='-1'?'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>':'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>';w.appendChild(s)})}});
 /* 5 · pílula de player flutuante centralizada, como na Apple Music */
 let fl=document.getElementById('radFlutuante');
 const x=RADIO.s.list&&RADIO.s.list[RADIO.s.cur];const mostra=!!x;

 const barraBase=document.getElementById('barraBase');if(barraBase){document.documentElement.style.setProperty('--rad-pilula-bottom',(barraBase.offsetHeight+12)+'px')}
 if(!mostra){if(fl)fl.remove();return}
 if(fl&&fl.parentElement!==document.body)fl.remove();fl=document.getElementById('radFlutuante');
 if(!fl){fl=document.createElement('div');fl.id='radFlutuante';fl.className='rad-flutuante';fl.setAttribute('role','region');fl.setAttribute('aria-label','Tocando agora');document.body.appendChild(fl)}
 const on=!!RADIO.s.on;
 const ic=(p)=>'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'+p+'</svg>';
 fl.innerHTML='<button type="button" class="rf-b" data-a="rprev" aria-label="Anterior">'+ic('<path d="M19 5l-9 7 9 7z"/><path d="M5 5v14"/>')+'</button>'+
  '<button type="button" class="rf-b rf-play" data-a="rplay" aria-label="'+(on?'Pausar':'Ouvir')+'">'+ic(on?'<path d="M9 5v14M15 5v14"/>':'<path d="M7 5l12 7-12 7z"/>')+'</button>'+
  '<button type="button" class="rf-b" data-a="rnext" aria-label="Próxima">'+ic('<path d="M5 5l9 7-9 7z"/><path d="M19 5v14"/>')+'</button>'+
  '<button type="button" class="rf-b rf-vol" data-a="rvolPop" aria-label="Volume" aria-expanded="false" aria-controls="rfVolPop">'+ic('<path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16 8.5a5 5 0 0 1 0 7"/><path d="M18.5 6a8.5 8.5 0 0 1 0 12"/>')+'</button>'+
  '<div id="rfVolPop" class="rf-volpop" hidden><label for="rfVolR">Volume da rádio: <output id="rfVolOut" for="rfVolR">'+Math.round((RADIO.s.vol!=null?RADIO.s.vol:1)*100)+'%</output></label><input id="rfVolR" type="range" min="0" max="1" step="0.05" value="'+(RADIO.s.vol!=null?RADIO.s.vol:1)+'"></div>'+
  '<button type="button" class="rf-info rf-mais" aria-label="Ações desta emissora: '+esc(x.n||'emissora')+'"><span class="rf-capa" aria-hidden="true">'+(x.img?'<span style="background-image:url(\''+esc(x.img)+'\')"></span>':'')+'</span><span class="rf-txt"><b>'+esc(x.n||'Emissora')+'</b><span>'+(on?'Ao vivo':(radUltimaTocada===RADIO.s.cur?'Pausada':'Toque para ouvir'))+'</span></span></button>'+
  '<button type="button" class="rf-b rf-mais" aria-label="Mais opções desta emissora">'+ic('<path d="M11 5L6 9H2v6h4l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/>')+'</button>';
 /* estado da emissora na pílula: conectando, falha ou ao vivo (a tela de reprodução foi removida, então o aviso fica aqui) */
 if(fl){const st=fl.querySelector('.rf-txt span');if(st){st.setAttribute('aria-live','polite');const txt=RADIO.s.st==='err'?(radUltimaTocada===RADIO.s.cur?'Conexão perdida. Toque em reproduzir para tentar de novo.':'Não foi possível reproduzir esta emissora. Toque em reproduzir para tentar de novo.'):RADIO.s.st==='load'?'Conectando…':(RADIO.s.on?'Ao vivo':(radUltimaTocada===RADIO.s.cur?'Pausada':'Toque para ouvir'));const sufixoM=radSonoFim>Date.now()?' · para em '+Math.ceil((radSonoFim-Date.now())/60000)+' min':'';const estadoM=txt+sufixoM;if(st.textContent!==estadoM)st.textContent=estadoM}}
 /* 12 · aleatório à esquerda da pílula (como na Apple) */
 if(fl&&!fl.querySelector('[data-a="rrand"]')){const b=document.createElement('button');b.type='button';b.className='rf-b';b.dataset.a='rrand';b.setAttribute('aria-label','Ouvir rádio aleatória');b.innerHTML='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M16 3h5v5"/><path d="M4 20L21 3"/><path d="M21 16v5h-5"/><path d="M15 15l6 6"/><path d="M4 4l5 5"/></svg>';fl.prepend(b)}
 if(fl&&!fl.querySelector('[data-a="rfav"]')){const fav=document.createElement('button');fav.type='button';fav.className='rf-b';fav.dataset.a='rfav';const f=isFav(x.u);fav.setAttribute('aria-pressed',String(!!f));fav.setAttribute('aria-label',f?'Remover dos favoritos':'Adicionar aos favoritos');fav.innerHTML='<svg viewBox="0 0 24 24" width="18" height="18" fill="'+(f?'currentColor':'none')+'" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z"/></svg>';const pl=fl.querySelector('[data-a="rprev"]');(pl?pl.parentElement:fl).insertBefore(fav,pl?pl.nextSibling:null)}
 /* 13 · rodapé com a linha de copyright */
 const rod=v.querySelector('.rad-rodape');if(rod&&!rod.querySelector('.rad-copy')){const c=document.createElement('p');c.className='sub rad-copy';c.textContent='Copyright © 2026 · Painel notch. Todos os direitos reservados.';rod.appendChild(c)}
 /* legenda de origem nos cartões (o painel não tem o produtor; usa o endereço do serviço de transmissão) */
 v.querySelectorAll('.rad-destaques .rad-card,.rad-todas .rad-card').forEach(c=>{if(c.querySelector('.rad-host'))return;const x=RADIO.s.list&&RADIO.s.list[+c.dataset.i];let host='';try{host=new URL(x&&x.u||'').hostname}catch(_){host=''}if(!host)return;void host});
}
/* 3 · setas: rolam o carrossel de destaques */
document.addEventListener('click',e=>{const s=e.target.closest&&e.target.closest('.rad-seta');if(!s)return;const w=s.closest('.rad-carrossel');const alvo=w&&(w.querySelector('.rad-destaques > .rad-grid')||w.querySelector('.rad-destaques'));if(alvo)alvo.scrollBy({left:(+s.dataset.dir)*300,behavior:'smooth'})});
function radAcessibilidade(v){
 if(RADIO.s.radTela==='player')RADIO.s.radTela='menu';
 radVisualApple(v);
 radApple(v);radEstadosVazios(v);radCorDestaque();
 const pl=v.querySelector('.rad-player');
 /* 22 · anúncio da emissora atual para leitores de tela */
 let an=v.querySelector('#radAnuncio');if(!an){an=document.createElement('div');an.id='radAnuncio';an.className='sr';an.setAttribute('role','status');an.setAttribute('aria-live','polite');v.appendChild(an)}
 const x=RADIO.s.list&&RADIO.s.list[RADIO.s.i];const chave=(RADIO.s.i)+'|'+(RADIO.s.on?'on':'off');
 if(x&&chave!==radUltimoAnuncio){radUltimoAnuncio=chave;radTextoAnuncio=(RADIO.s.on?'Tocando: ':'Pausado: ')+(x.n||'emissora')}
 if(radTextoAnuncio&&an.textContent!==radTextoAnuncio)an.textContent=radTextoAnuncio;
 /* 24 · falha ao tocar: mensagem clara com tentativa de novo */
 if(pl){const erro=pl.querySelector('.rad-erro');
  if(RADIO.s.st==='err'&&!erro){const d=document.createElement('div');d.className='rad-erro';d.setAttribute('role','alert');d.innerHTML='<p class="sub">Não foi possível tocar esta emissora.</p><button type="button" class="chip" data-a="rretry">Tentar de novo</button>';const info=pl.querySelector('.rad-info')||pl.firstElementChild;info?info.after(d):pl.prepend(d)}
  else if(RADIO.s.st!=='err'&&erro)erro.remove();
  /* 25 · carregamento visível enquanto a emissora conecta */
  let carr=pl.querySelector('.rad-carrega');
  if(RADIO.s.st==='load'){if(!carr){carr=document.createElement('p');carr.className='sub rad-carrega';carr.setAttribute('role','status');carr.textContent='Carregando emissora…';const info2=pl.querySelector('.rad-info')||pl.firstElementChild;info2?info2.after(carr):pl.prepend(carr)}}
  else if(carr)carr.remove();
 }
 /* 20 · dica do toque longo, mostrada uma vez, na seção Todas as estações */
 const grade=v.querySelector('.rad-todas');
 if(grade&&!ls.get('rd_dica_fav')&&!v.querySelector('.rad-dica')){const dica=document.createElement('div');dica.className='rad-dica';dica.innerHTML='<p class="sub">Dica: toque e segure uma emissora para favoritar. Com o teclado, selecione a emissora e pressione F.</p><button type="button" class="chip" data-a="radDicaOk" aria-label="Entendi: fechar dica do teclado">Entendi</button>';grade.before(dica)}
 /* 26 · ao voltar da tela de reprodução, o foco retorna ao botão que a abriu */

}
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
function radTodasHtml(itens,chips){const L=RADIO.s.list;let h=[];try{h=JSON.parse(ls.get('rd_hist')||'[]')||[]}catch(_){h=[]}
 const idx=[];(Array.isArray(h)?h:[]).forEach(n=>{const j=L.findIndex((x,q)=>x&&x.u&&rdName(q)===n);if(j>=0&&!idx.includes(j))idx.push(j)});
 for(let j=0;idx.length<8&&j<L.length;j++){if(L[j]&&L[j].u&&!idx.includes(j))idx.push(j)}
 const dest=radOrdenaOcultar(idx.slice(0,8).map(j=>[L[j],j]));
 return '<h3 class="rad-sec-tit">Destaques · mais ouvidas</h3><div class="rad-destaques">'+radGradeHtml(dest)+'</div>'+
  '<h3 class="rad-sec-tit">Todas as estações</h3><div class="rad-todas">'+radGradeHtml(itens)+'</div>'+
  '<h3 class="rad-sec-tit">Gêneros</h3><div class="rad-gen-tabs" role="group" aria-label="Gêneros">'+chips+'</div>'}
/* Mini player (padrão Tocando agora): aparece no menu; o toque na faixa abre a tela de reprodução */
function radioMenuHtml(){const R=RADIO.s;const L=R.list;const sec=RADIO.s.radSec||'todas';const q=livNorm(S.radBusca||'');const gen=S.radGen||'';
 const generos=[...new Set(L.map(x=>(x.g||'').split(',')[0].trim()).filter(Boolean))].slice(0,12);
 const resumoGen=generos.slice(0,3).join(', ');
 const ico=(d)=>'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'+d+'</svg>';
 const IC={todas:ico('<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>'),favs:ico('<path d="M12 21s-7-4.5-9.5-9A5.5 5.5 0 0 1 12 6a5.5 5.5 0 0 1 9.5 6c-2.5 4.5-9.5 9-9.5 9z"/>'),gen:ico('<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="7.5" r="1.2"/>'),explorar:ico('<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>'),salvas:ico('<path d="M4 6h16M4 12h16M4 18h10"/>'),config:ico('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>')};
 const itemNav=(k,l,sub)=>'<button type="button" class="mus-nav'+(sec===k?' on':'')+'" data-a="radSec" data-s="'+k+'"'+(sec===k?' aria-current="true"':'')+'><span class="mus-nav-ic">'+IC[k]+'</span><span class="mus-nav-tx">'+l+(sub?'<span class="mus-nav-sub">'+esc(sub)+'</span>':'')+'</span></button>';
 const nav=[['favs','Estações favoritas',''],['todas','Todas as estações',''],['gen','Gêneros',resumoGen],['explorar','Explorar',''],['salvas','Minhas rádios','']].map(([k,l,sub])=>itemNav(k,l,sub)).join('')+'<button type="button" class="mus-nav" data-a="redit"><span class="mus-nav-ic">'+IC.config+'</span><span class="mus-nav-tx">Configurações</span></button>';
 const titulo={todas:'Todas as estações',favs:'Estações favoritas',gen:'Gêneros',explorar:'Explorar',salvas:'Minhas rádios'}[sec]||'';
 let corpo='';
 if(sec==='explorar')corpo=rsBox()+rsTopBoxHtml();
 else if(sec==='salvas')corpo=savedBox();
 else{let itens=L.map((x,i)=>[x,i]);
  if(sec==='favs')itens=itens.filter(([x])=>isFav(x.u));
  if(sec==='gen'&&gen)itens=itens.filter(([x])=>(x.g||'').split(',')[0].trim()===gen);
  if(q)itens=itens.filter(([x])=>livNorm((x.n||'')+' '+(x.g||'')).includes(q));itens=radOrdenaOcultar(itens);
  {const fpi=RADIO.s.filtroPi||{};const ks=Object.keys(fpi);if(ks.length)itens=itens.filter(([x])=>ks.every(k=>((x[k]||'').trim())===fpi[k]));}
  const chips=sec==='explorar'||sec==='salvas'?'':'<div class="rad-chips" role="group" aria-label="Filtrar por gênero">'+['',...generos].map(g=>'<button type="button" class="chip'+(g===gen?' on':'')+'" data-a="radGen" data-g="'+esc(g)+'" aria-pressed="'+(g===gen)+'">'+esc(g||'Todas')+'</button>').join('')+'<button type="button" class="chip" data-a="radSec" data-s="favs" aria-pressed="'+(sec==='favs')+'">Favoritas</button></div>';
  const vazio=sec==='favs'&&!itens.length?'<p class="sub">Nenhuma estação favorita ainda. Toque em ♡ na tela de reprodução para favoritar.</p>':'';
  corpo='<p class="sub" style="margin:0 0 0.5rem">'+itens.length+' estaç'+(itens.length===1?'ão':'ões')+'</p>'+(RADIO.s.list.some(x=>radFalhas().includes(x.u))?'<div class="rad-chips"><button type="button" class="chip" data-a="radOcultarFora" aria-pressed="'+(radOcultarFora()?'true':'false')+'">Ocultar emissoras fora do ar</button></div>':'')+(sec==='favs'&&itens.length?'<div class="rad-chips"><button type="button" class="chip" data-a="radExportM3u">Exportar favoritas (.m3u)</button></div>':'')+vazio+(sec==='todas'&&!q&&!gen?radTodasHtml(itens,chips):radGradeHtml(itens)+chips)}
 return '<div class="mus-menu rad-menu"><aside class="mus-glass mus-side" aria-label="Rádio"><h2 class="mus-h">Rádio</h2><nav class="mus-navs">'+nav+'</nav>'+'</aside><section class="mus-glass mus-main" aria-label="'+esc(titulo)+'"><div class="rad-head"><h3 class="mus-h">'+esc(titulo)+'</h3><div class="rad-search"><label class="sr" for="radBuscaQ">Buscar emissora</label><input id="radBuscaQ" type="search" value="'+esc(S.radBusca||'')+'" placeholder="Buscar por nome, gênero ou cidade" data-a="radBusca"></div></div>'+corpo+'</section></div>'}


function radioRoot(corpo){const R=RADIO.s;const L=R.list,k=R.cur,s=L[k]||{n:'',u:'',img:''};const on=rdPlaying()&&R.i===k;
 return '<section class="mus-root rad-root npc" aria-label="Rádio" style="background:linear-gradient(160deg,#2a2a33 0%,#0b0b0d 100%)">'+corpo+'</section>'}

function radioView(){const R=RADIO.s;
 if(R.edit)return radioRoot(`<div class="mus-menu rad-menu rad-menu-solo"><section class="mus-glass mus-main rad-edit" aria-label="Editar emissoras"><div class="rad-head"><h3 class="mus-h">Editar emissoras</h3></div><form id="rform">${R.draft.map((s,k)=>`<div class="rrow"><input id="rn${k}" aria-label="Nome da emissora ${k+1}" placeholder="Nome" maxlength="40" value="${esc(s.n)}" autocomplete="off"><input id="ru${k}" type="url" inputmode="url" aria-label="Link do stream da emissora ${k+1}" placeholder="https://..." value="${esc(s.u)}" autocomplete="off"><button type="button" class="ib sm" data-a="rrm" data-i="${k}" aria-label="Remover emissora ${k+1}${s.n?': '+esc(s.n):''}">${ic('x')}</button></div>`).join('')}<div class="redact"><button type="button" class="chip" data-a="radd">Adicionar emissora</button><button type="button" class="chip" data-a="rsug">Adicionar sugeridas</button><button type="button" class="chip" data-a="rimp">Importar playlist (.m3u ou .pls)</button><input type="file" id="rimpf" accept=".m3u,.m3u8,.pls,text/plain,audio/x-mpegurl,audio/x-scpls" class="sr" tabindex="-1" aria-hidden="true"></div><p class="sub" id="rimsg" role="status" style="margin:0"></p><p class="err" id="rerr" role="alert"></p><div style="display:flex;justify-content:flex-end;gap:0.5rem"><button type="button" class="chip" data-a="rcan">Cancelar</button><button class="chip">Salvar</button></div></form></section></div>`);
 return radioRoot(radioMenuHtml())}

function radioAct(a,i,b){const R=RADIO.s;
 if(a==='rvolAtalho'){R.volOpen=!R.volOpen;view();return true}
 if(a==='radVerTodas'){const t=document.querySelector('#view .rad-todas');if(t)t.scrollIntoView({behavior:'smooth',block:'start'});return true}
 if(a==='radIrTodas'){R.radSec='todas';R.radTela='menu';view();return true}
 if(a==='radDicaOk'){ls.set('rd_dica_fav','1');view();return true}
 if(a==='radBuscaRec'){S.radBusca=b.dataset.q||'';view();return true}
 if(a==='radGenSug'){RADIO.s.radSec='gen';RADIO.s.modoBusca=false;S.radGen=b.dataset.g||'';view();return true}
 
 
 if(a==='radFiltroPi'){const k=b.dataset.k,v=b.dataset.v;const f=Object.assign({},RADIO.s.filtroPi||{});if(f[k]===v)delete f[k];else f[k]=v;RADIO.s.filtroPi=f;view();return true}
 if(a==='radLimparHist'){ls.set('rd_hist','[]');radToast('Histórico de tocadas limpo');view();return true}
 if(a==='radLimparBuscas'){ls.set('rd_buscas','[]');radToast('Buscas recentes apagadas');view();return true}
 if(a==='radPiSalvarTodas'){document.querySelectorAll('#radPiDet [data-pi]').forEach(inp=>{const s=RADIO.s.list[+inp.dataset.i];if(s)s[inp.dataset.pi]=inp.value.trim()});rdSaveList();radToast('País e idioma salvos');view();return true}
 if(a==='rvolPop'){radMudoToggle(b);return true}
 
 if(a==='radSyncAgora'){radSyncNuvem(true);return true}
 if(a==='radPiImportar'){const tx=(document.getElementById('radPiImp')||{}).value||'';let n=0;tx.split(/\n+/).forEach(l=>{const pt=l.split(';').map(s=>s.trim());if(pt.length<2||!pt[0])return;const s=RADIO.s.list.find(x=>(x.n||'').trim().toLowerCase()===pt[0].toLowerCase());if(!s)return;s.pais=pt[1]||'';s.idioma=pt[2]||'';n++});rdSaveList();radToast(n?n+' emissora(s) atualizada(s)':'Nenhuma emissora encontrada com esse nome');view();return true}
 if(a==='radCarro'){ls.set('rd_carro',ls.get('rd_carro')==='1'?'0':'1');radCarroAplicar();view();return true}
 if(a==='radGradeSalvar'){const sel=document.getElementById('radGradeSel');const k=sel?+sel.value:-1;const s=RADIO.s.list[k];if(!s){radToast('Escolha uma emissora');return true}const g=[];((document.getElementById('radGradeTxt')||{}).value||'').split(/\n+/).forEach(l=>{const m=/^\s*(\d{1,2}:\d{2})\s*-\s*(\d{1,2}:\d{2})\s*;\s*(.+)$/.exec(l);if(m)g.push({a:m[1],b:m[2],n:m[3].trim()})});s.grade=g;rdSaveList();radToast(g.length+' programa(s) salvo(s)');view();return true}
 if(a==='radFaixasLimpar'){ls.set('rd_faixas','[]');radToast('Faixas apagadas');view();return true}
  if(a==='radBuscasLimpar'){radApagarBuscas();view();return true}
  if(a==='radExportM3u'){const favs=RADIO.s.list.filter(x=>isFav(x.u));const txt='#EXTM3U\n'+favs.map(x=>'#EXTINF:-1,'+(x.n||'Emissora')+'\n'+x.u).join('\n')+'\n';const blob=new Blob([txt],{type:'audio/x-mpegurl'});const a2=document.createElement('a');a2.href=URL.createObjectURL(blob);a2.download='favoritas-radio.m3u';document.body.appendChild(a2);a2.click();setTimeout(()=>{URL.revokeObjectURL(a2.href);a2.remove()},1000);say('Lista de favoritas exportada');return true}
  if(a==='radOcultarFora'){const on=!radOcultarFora();ls.set('rd_ocultar_fora',on?'1':'0');say(on?'Emissoras fora do ar ocultadas':'Emissoras fora do ar mostradas no fim da lista');view();const b=document.querySelector('[data-a="radOcultarFora"]');if(b)b.focus();return true}
 if(a==='radColTocar'){radColTocar(b.dataset.c);return true}
 if(a==='radColCriar'){const nome=((document.getElementById('radColNome')||{}).value||'').trim();if(!nome){radToast('Dê um nome à coleção');return true}const o=radColLer();if(o[nome]){radToast('Já existe uma coleção com esse nome');return true}o[nome]=[];radColSalvar(o);radToast('Coleção criada');view();return true}
 if(a==='radColAdd'){const o=radColLer();const nome=(document.getElementById('radColSel')||{}).value;const k=+((document.getElementById('radColEmi')||{}).value);const s=RADIO.s.list[k];if(!nome||!o[nome]||!s){radToast('Escolha a coleção e a emissora');return true}if(!o[nome].includes(s.u))o[nome].push(s.u);radColSalvar(o);radToast('Adicionada à coleção');view();return true}
 if(a==='radColExcluir'){const o=radColLer();delete o[b.dataset.c];radColSalvar(o);radToast('Coleção excluída');view();return true}
 if(a==='radVerificar'){radVerificarTodas();return true}
 if(a==='radSurpreenda'){radSurpreenda();return true}
 if(a==='radFilaSobe'||a==='radFilaDesce'){const u=b.dataset.u;const f=RADIO.s.fila||[];const k=f.indexOf(u);const j=a==='radFilaSobe'?k-1:k+1;if(k>=0&&j>=0&&j<f.length){[f[k],f[j]]=[f[j],f[k]];view()}return true}
 if(a==='radFilaRemove'){RADIO.s.fila=(RADIO.s.fila||[]).filter(x=>x!==b.dataset.u);view();return true}
 if(a==='radFilaLimpar'){RADIO.s.fila=[];view();return true}
 if(a==='radLogosAuto'){radLogosAuto();return true}
 if(a==='radEscutaExp'){radEscutaExp();return true}
 if(a==='radAltSalvar'){radAltSalvar();return true}
 if(a==='radBackupExp'){try{ls.set('rd_backup_ok',String(Date.now()))}catch(e){radErro(e)}const dados={v:1,lista:RADIO.s.list,fav_ord:radListaLS('rd_fav_ord'),hist:radListaLS('rd_hist')};const blob=new Blob([JSON.stringify(dados,null,2)],{type:'application/json'});const a2=document.createElement('a');a2.href=URL.createObjectURL(blob);a2.download='radio-backup.json';document.body.appendChild(a2);a2.click();setTimeout(()=>{URL.revokeObjectURL(a2.href);a2.remove()},1000);radToast('Backup exportado');return true}
 if(a==='radLimpar'){S.radBusca='';S.radGen='';RADIO.s.onlyFav=false;RADIO.s.filtroPi=null;view();return true}
 if(a==='radVista'){ls.set('rd_vista',b&&b.dataset?b.dataset.v:'lista');view();return true}
 if(a==='radMais'){const d=document.querySelector('#view details.rad-mais-pop');if(d){d.open=!d.open;if(b&&b.setAttribute)b.setAttribute('aria-expanded',String(d.open))}return true}
 if(a==='redit'){R.draft=R.list.map(x=>({...x,n:x.n,u:x.u,g:x.g||''}));if(!R.draft.length)R.draft.push({n:'',u:'',g:''});R.edit=true;view();const n=$('#rn0');if(n)n.focus();return true}
 if(a==='rcan'){R.edit=false;view();const b=$('#view [data-a="redit"]');if(b)b.focus();return true}
 if(a==='radd'){if(R.draft.length>=200){say('Limite de 200 emissoras');return true}rdCollect();R.draft.push({n:'',u:''});view();const n=$('#rn'+(R.draft.length-1));if(n)n.focus();return true}
 if(a==='rrm'){rdCollect();R.draft.splice(i,1);view();const b=$('#view [data-a="rrm"][data-i="'+Math.min(i,R.draft.length-1)+'"]')||$('#view [data-a="radd"]');if(b)b.focus();say('Emissora removida');return true}
 if(a==='rsug'){rdCollect();const before=R.draft.filter(x=>x.n||x.u).length;R.draft=rdMerge(R.draft);view();say((R.draft.length-before)+' emissoras sugeridas adicionadas');return true}
 if(a==='rplay'){const s=R.list[R.cur];if(!s||!s.u){say('Esta rádio ainda não tem endereço de transmissão. Adicione em Editar emissoras ou escolha outra rádio');return true}
  if(rdPlaying()&&R.i===R.cur){rdStop();say('Rádio parada')}else rdPlay(R.cur);return true}
 if(a==='rimp'){$('#rimpf').click();return true}
 if(a==='rnext'){rdStep(1);return true}
 if(a==='rprev'){rdStep(-1);return true}
  if(a==='radSec'){RADIO.s.radSec=b.dataset.s;RADIO.s.modoBusca=false;RADIO.s.modoGer=false;S.radBusca='';RADIO.s.filtroPi=null;S.radGen='';view();return}
 if(a==='radGerenciar'){RADIO.s.modoGer=true;RADIO.s.modoBusca=false;RADIO.s.radSec='todas';view();return true}
 if(a==='radBuscar'){RADIO.s.modoBusca=true;RADIO.s.radSec='todas';S.radGen='';view();return true}
 if(a==='radGen'){S.radGen=b.dataset.g||'';view();return}
 
 if(a==='radMenu'){RADIO.s.radTela='menu';view();return}
 
 if(a==='rpick'){const k=+i;RADIO.s.cur=k;ls.set('rd_cur',k);if(RADIO.s.list[k]&&RADIO.s.list[k].u){rdPlay(k)}else{say('Esta rádio ainda não tem endereço de transmissão. Adicione em Editar emissoras')}view();const n=$('#view [data-a="rpick"][data-i="'+k+'"]');if(n)n.focus();return true}
 if(a==='rfonly'){R.onlyFav=!R.onlyFav;if(R.onlyFav&&!rdPool().includes(R.cur)){const p=rdPool();if(p.length)R.cur=p[0];else{R.onlyFav=true}}view();const b=$('#view [data-a="rfonly"]');if(b)b.focus();say(R.onlyFav?'Navegando apenas entre favoritas':'Mostrando todas as emissoras');return true}
 if(a==='rfav'){toggleFav(R.cur);view();const b=$('#view [data-a="rfav"]');if(b)b.focus();return true}
 if(a==='rrand'){rdRand();return true}
 return false}

function rsTopBoxHtml(){return '<details class="dt" id="rstopBox"'+(S.rsTopOpen?' open':'')+' style="margin:0.5rem 0"><summary>Mais acessadas por país (diretório)</summary><div class="redact" role="group" aria-label="Escolher país" style="margin-top:0.4rem">'+RS_PAISES.map(([c,n])=>'<button type="button" class="chip" data-a="rstop" data-cc="'+c+'">'+n+'</button>').join('')+'</div></details>'}

function radioExtrasDom(){const v=$('#view');if(!v||S.tab!=='radio')return;
 const rf=v.querySelector('#rsform');if(rf&&!v.querySelector('#rstopBox'))rf.insertAdjacentHTML('afterend',rsTopBoxHtml());
 v.querySelectorAll('#rweek').forEach(n=>n.remove());
 const noExplorar=!(RADIO.s.radSec==='explorar'&&RADIO.s.radTela!=='player');
 
 const listen=S.listenAll||(()=>{try{return JSON.parse(ls.get('listen')||'{}')||{}}catch(_){return {}}})();
 const dias=[...Array(7).keys()].reverse().map(i=>dayKey(new Date(Date.now()-i*864e5)));
 const tot={};dias.forEach(k=>{const d=listen[k];if(d&&d.r)Object.entries(d.r).forEach(([n,sec])=>{tot[n]=tot[n]||{sec:0,dia:{}};tot[n].sec+=sec;tot[n].dia[k]=(tot[n].dia[k]||0)+sec})});
 const top=Object.entries(tot).sort((a,b)=>b[1].sec-a[1].sec).slice(0,6);
 const sec2=x=>{const h=Math.floor(x/3600),m=Math.round((x%3600)/60);return h?h+' h '+m+' min':m+' min'};
 const totalSem=Object.values(tot).reduce((a,o)=>a+o.sec,0);const diasAnt=[...Array(7).keys()].map(i=>i+7).reverse().map(i=>dayKey(new Date(Date.now()-i*864e5)));const totalAnt=diasAnt.reduce((a,k)=>{const dd=listen[k];return a+(dd&&dd.r?Object.values(dd.r).reduce((x,y)=>x+y,0):0)},0);const cmpTxt=totalAnt?('Semana anterior: '+sec2(totalAnt)+' ('+(totalSem>=totalAnt?'+':'')+Math.round((totalSem-totalAnt)/totalAnt*100)+'%)'):'';
 const wk=document.createElement('section');wk.id='rweek';wk.setAttribute('aria-label','Tempo ouvido por emissora na semana');wk.className='tp-card';wk.style.margin='0 0 12px';
 wk.innerHTML='<div class="tp-k">Últimos 7 dias por emissora</div>'+(totalSem?'<div style="font-size:1.25rem;font-weight:700;margin:0.25rem 0">Total: '+sec2(totalSem)+'</div>'+(cmpTxt?'<div class="sub" style="margin-bottom:0.5rem">'+cmpTxt+'</div>':''):'')+(top.length?'<div style="margin-top:0.5rem">'+top.map(([n,o])=>'<div style="display:flex;justify-content:space-between;font-size:0.875rem"><span>'+esc(n)+'</span><b>'+sec2(o.sec)+'</b></div>').join('')+'</div>'+(()=>{const tot=dias.map(k=>top.reduce((t,[n,o])=>t+(o.dia[k]||0),0));const mx=Math.max(1,...tot);const barras=tot.map((v,q)=>'<div role="listitem" class="tr-bar"><span class="tr-bv">'+(v?sec2(v):'-')+'</span><span class="tr-bb" style="height:'+Math.max(6,Math.round(v/mx*100))+'%"></span><span class="tr-bd">'+esc(dias[q].slice(5))+'</span></div>').join('');return '<p class="sub" style="margin:0.6rem 0 0.25rem">Tempo de escuta por dia</p><div class="tr-bars" role="list" tabindex="0" aria-label="Tempo de escuta por dia na semana">'+barras+'</div>'})():'<p class="sub" style="margin:0.375rem 0 0">Ainda sem dados de escuta na semana.</p>');
 if(!noExplorar){const detW=v.querySelector('#rsvdet');if(detW)detW.after(wk);else(v.querySelector('.rad-root .mus-main')||v).appendChild(wk)}radioListDom();
 const det=v.querySelector('#rsvdet');
 if(det&&!det.querySelector('#rsearch')){const wrap=document.createElement('div');wrap.style.margin='8px 0';wrap.innerHTML='<label class="sr" for="rsearch">Buscar nas rádios salvas</label><input id="rsearch" hidden type="search" placeholder="Buscar rádio pelo nome" maxlength="40" autocomplete="off" style="width:100%;box-sizing:border-box;border-radius:0.75rem;padding:0.625rem;background:var(--row);color:var(--ink);border:0;font:inherit">';const sm=det.querySelector('summary');sm?sm.after(wrap):det.prepend(wrap)}
 const cur=RADIO.s.list[RADIO.s.cur];
 const ex=v.querySelector('#rvolstation');if(ex)ex.remove();
 if(cur&&cur.u){const box=document.createElement('div');box.id='rvolstation';box.className='rvol';box.style.flexWrap='wrap';
  box.innerHTML='<span class="sub">Volume desta emissora: '+(cur.v!=null?Math.round(cur.v*100)+'%':'geral')+'</span><button type="button" class="chip" data-a="rvolsave">Salvar volume para esta emissora</button>'+(cur.v!=null?'<button type="button" class="chip" data-a="rvolclr">Usar volume geral</button>':'');
  const rv=v.querySelector('#rvol');if(rv&&rv.parentElement)rv.parentElement.after(box);else{const r=v.querySelector('.rad-root .mus-main');(r||v).append(box)}}}

function radioListDom(){const v=$('#view');if(!v)return;v.querySelectorAll('#rlctl,#rload').forEach(n=>n.remove());
 if(RADIO.s.st==='load'&&RADIO.s.t0){const espera=Date.now()-RADIO.s.t0;if(espera<8000&&!RADIO.s.wt){RADIO.s.wt=setTimeout(()=>{RADIO.s.wt=0;if(S.tab==='radio')view()},8100-espera)}
  if(espera>=8000){const b=document.createElement('div');b.id='rload';b.setAttribute('role','status');b.className='note';b.innerHTML='A rádio está demorando para começar. <button type="button" class="chip" data-a="rretry" style="margin-left:0.375rem">Tentar de novo</button>';v.prepend(b)}}
 const det=v.querySelector('#rsvdet');if(!det)return;
 const grupos=[...new Set(RADIO.s.list.map(x=>x.g).filter(Boolean))];
 const ctl=document.createElement('div');ctl.id='rlctl';ctl.className='redact';ctl.setAttribute('role','group');ctl.setAttribute('aria-label','Organizar emissoras');ctl.style.margin='8px 0';
 ctl.innerHTML=(grupos.length?'<span class="sub" style="align-self:center">Grupo:</span><button type="button" class="chip" data-a="rgf" data-g="" aria-pressed="'+(!rdg)+'">Todos</button>'+grupos.map(g=>'<button type="button" class="chip" data-a="rgf" data-g="'+esc(g)+'" aria-pressed="'+(rdg===g)+'">'+esc(g)+'</button>').join(''):'')+
  '<span class="sub" style="align-self:center">Ordenar:</span><button type="button" class="chip" data-a="rsort" data-k="nome">Nome</button><button type="button" class="chip" data-a="rsort" data-k="tocada">Última tocada</button>';
 det.querySelector('summary').after(ctl);
 det.querySelectorAll('.svd').forEach(li=>{const b=li.querySelector('[data-i]');if(!b)return;const i=+b.dataset.i,x=RADIO.s.list[i];if(!x)return;
  li.hidden=!!rdg&&x.g!==rdg;if(x.c)li.style.borderLeft='4px solid '+x.c;if(x.img){const bt=li.querySelector('.svdbtn');if(bt&&!bt.querySelector('img.rlogo'))bt.insertAdjacentHTML('afterbegin','<img class="rlogo" src="'+esc(x.img)+'" alt="" width="28" height="28" style="border-radius:0.375rem;object-fit:cover;margin-right:0.5rem;flex:none">')}
  if(!li.querySelector('.rctl')){const box=document.createElement('span');box.className='rctl';box.style.display='flex';box.style.gap='4px';box.style.flexWrap='wrap';
   box.innerHTML='<button type="button" class="chip" data-a="rlogo" data-i="'+i+'" aria-label="Logotipo de '+esc(x.n)+'">Logo</button><button type="button" class="chip" data-a="rup" data-i="'+i+'" aria-label="Subir '+esc(x.n)+'"'+(i===0?' disabled':'')+'>↑</button><button type="button" class="chip" data-a="rdown" data-i="'+i+'" aria-label="Descer '+esc(x.n)+'"'+(i===RADIO.s.list.length-1?' disabled':'')+'>↓</button><button type="button" class="chip" data-a="rren" data-i="'+i+'" aria-label="Renomear '+esc(x.n)+'">Renomear</button><button type="button" class="chip" data-a="rgru" data-i="'+i+'" aria-label="Grupo de '+esc(x.n)+'">Grupo</button><button type="button" class="chip" data-a="rcor" data-i="'+i+'" aria-label="Cor de '+esc(x.n)+'">Cor</button><button type="button" class="chip" data-a="rtz" data-i="'+i+'" aria-label="Fuso horário de '+esc(x.n)+'">Fuso</button><button type="button" class="chip" data-a="rdel" data-i="'+i+'" aria-label="Remover '+esc(x.n)+'">Remover</button>';
   li.appendChild(box)}});
}

function rdSaveList(){ls.set('radios',JSON.stringify(RADIO.s.list))}

function rdMove(i,d){const j=i+d;if(j<0||j>=RADIO.s.list.length)return;const cur=RADIO.s.list[RADIO.s.cur];
 const sc=(()=>{try{return JSON.parse(ls.get('rd_sched')||'null')}catch(_){return null}})();const schedSt=sc&&RADIO.s.list[sc.i];
 const tmp=RADIO.s.list[i];RADIO.s.list[i]=RADIO.s.list[j];RADIO.s.list[j]=tmp;
 RADIO.s.cur=Math.max(0,RADIO.s.list.indexOf(cur));rdSaveList();ls.set('rd_cur',RADIO.s.cur);
 if(sc&&schedSt){sc.i=RADIO.s.list.indexOf(schedSt);if(sc.i>=0)ls.set('rd_sched',JSON.stringify(sc))}
 view();say('Emissora movida')}

function rdSortList(k){const cur=RADIO.s.list[RADIO.s.cur];const sc=(()=>{try{return JSON.parse(ls.get('rd_sched')||'null')}catch(_){return null}})();const schedSt=sc&&RADIO.s.list[sc.i];
 let hist=[];try{hist=JSON.parse(ls.get('rd_hist')||'[]')||[]}catch(e){radErro(e)}
 if(k==='nome')RADIO.s.list.sort((a,b)=>String(a.n).localeCompare(String(b.n),'pt-BR'));
 else RADIO.s.list.sort((a,b)=>{const ia=hist.indexOf(a.n),ib=hist.indexOf(b.n);return (ia<0?99:ia)-(ib<0?99:ib)});
 RADIO.s.cur=Math.max(0,RADIO.s.list.indexOf(cur));rdSaveList();ls.set('rd_cur',RADIO.s.cur);
 if(sc&&schedSt){sc.i=RADIO.s.list.indexOf(schedSt);if(sc.i>=0)ls.set('rd_sched',JSON.stringify(sc))}
 view();say('Lista ordenada: '+(k==='nome'?'por nome':'por última tocada'))}



function rsBox(){const R=RADIO.s;
 return `<details class="dt" id="rsdet"${R.rsOpen?' open':''}><summary>Buscar mais rádios</summary>
 <p class="sub" style="margin:0.375rem 0">Esta busca consulta o diretório público Radio Browser, um serviço de terceiros: os termos pesquisados são enviados a ele. Precisa de internet.</p>
 <div class="redact">${RS_PRE.map((p,k)=>`<button type="button" class="chip" data-a="rpre" data-k="${k}">${p.l}</button>`).join('')}</div>
 <form id="rsform" class="add"><input id="rsq" aria-label="Buscar rádio por nome ou estilo" placeholder="Nome ou estilo (ex.: lofi rock)" autocomplete="off" value="${esc(R.rsQ||'')}"><button>Buscar</button></form>
 <label class="cbz"><input type="checkbox" id="rsbr"${R.rsBr?' checked':''}> Só rádios do Brasil</label>
 <div id="rsres" aria-live="polite">${R.rsHtml||''}</div></details>`}

async function rsRun(preset){const R=RADIO.s,out=$('#rsres'),q=($('#rsq').value||'').trim(),br=$('#rsbr').checked,order=(preset&&preset.order)||(br&&!q?'clickcount':'votes');
 R.rsQ=q;R.rsBr=br;if(q.length<2&&!(preset&&(preset.br||preset.cc))){out.textContent='Digite pelo menos 2 letras ou use um dos atalhos.';return}
 out.textContent='Buscando…';
 const base={hidebroken:'true',order,reverse:'true',limit:'30'};if(br)base.countrycode='BR';{const idi=(($('#rsidioma')||{}).value||'').trim(),bit=+(($('#rsbit')||{}).value||0);if(idi)base.language=idi;if(bit)base.bitrateMin=String(bit)}if(preset&&preset.cc)base.countrycode=preset.cc;if(location.protocol==='https:')base.is_https='true';
 try{let lista=await rbFetch(q?{...base,name:q}:base);const pal=q.toLowerCase().split(/\s+/).filter(Boolean);
  if(q&&lista.length<8&&pal.length){const t=await rbFetch({...base,tag:pal[0]});lista=lista.concat(t.filter(x=>pal.every(w=>(String(x.name)+' '+String(x.tags)).toLowerCase().includes(w))))}
  const vis=new Set(),itens=lista.filter(x=>{const u=String(x.url_resolved||x.url||'');if(!/^https?:\/\/\S+$/i.test(u)||(location.protocol==='https:'&&!/^https:/i.test(u))||vis.has(u))return false;vis.add(u);return true}).slice(0,25);
  R.rsHtml=itens.length?itens.map(x=>{const u=String(x.url_resolved||x.url),n=String(x.name||'Rádio').trim().slice(0,40),img=String(x.favicon||'').replace(/^http:/i,'https:'),meta=[x.country,(x.codec||'').toUpperCase()+(x.bitrate?' '+x.bitrate+' kbps':''),(x.votes||0)+' votos',(x.clickcount||0)+' acessos no diretório'].filter(Boolean).join(' · ');
   return `<div class="row"><span class="grow">${esc(n)}<br><span class="sub">${esc(meta)}</span></span><button type="button" class="chip" data-a="rsprev" data-u="${esc(u)}">Prévia 15 s</button><button type="button" class="chip" data-a="rsadd" data-u="${esc(u)}" data-pais="${esc(String(x.country||''))}" data-idi="${esc(String(x.language||''))}" data-img="${esc(/^https:\/\/\S+$/i.test(img)?img:'')}" data-n="${esc(n)}" aria-label="Adicionar à lista: ${esc(n)}">Adicionar</button><button type="button" class="chip" data-a="rsplay" data-u="${esc(u)}" data-pais="${esc(String(x.country||''))}" data-idi="${esc(String(x.language||''))}" data-img="${esc(/^https:\/\/\S+$/i.test(img)?img:'')}" data-n="${esc(n)}" aria-label="Adicionar e ouvir: ${esc(n)}">Ouvir e salvar</button></div>`}).join(''):'Nada encontrado para essa busca.';
  out.innerHTML=R.rsHtml;say(itens.length+(itens.length===1?' rádio encontrada':' rádios encontradas'))}
 catch(_){R.rsHtml='';out.textContent='Não foi possível buscar agora. Confira a conexão com a internet.'}}

function radioTocando(){return !!(RADIO.s.i===RADIO.s.cur&&typeof RA!=='undefined'&&RA&&!RA.paused)}

function radFimMontar(){const m=document.querySelector('#view .rad-root .mus-main');
 if(!m){const r=document.getElementById('rweek'),v=document.getElementById('view'),nb=document.getElementById('navBaixo');if(r&&v&&nb&&!r.closest('.rad-semana-acc')&&r.nextElementSibling!==nb)v.insertBefore(r,nb);return}

 ['#rvolstation','.rad-chips','#rweek'].forEach(sel=>{const e=m.querySelector(sel);if(e&&e.parentElement===m&&m.lastElementChild!==e&&!e.closest('.rad-semana-acc'))m.appendChild(e)})}

/* Fundo da Rádio (padrão Apple): uma única camada atrás de todas as abas da Rádio.
   Usa a imagem escolhida pelo usuário (Música > Imagem de fundo) ou, sem escolha, um degradê neutro. */
/* Fundo da Rádio: uma camada atrás de todas as abas, com a cor escolhida em Ajustes (sem imagem nem degradê). */
function radFundoAplicar(){const v=document.querySelector('#view');if(!v)return;
 let f=v.querySelector(':scope > .rad-fundo');
 if(S.tab!=='radio'){if(f)f.remove();const pf=document.getElementById('radFlutuante');if(pf)pf.remove();return}
 if(!f){f=document.createElement('div');f.className='rad-fundo';f.setAttribute('aria-hidden','true');const h1=v.querySelector(':scope > h1.tela-titulo');h1?h1.after(f):v.prepend(f)}
 v.querySelectorAll('.rad-root,.rad-menu').forEach(e=>{e.style.backgroundImage='';e.style.backgroundSize='';e.style.backgroundPosition=''});
 v.querySelectorAll('.rad-bar *').forEach(e=>{if(e.children.length===0&&e.textContent.trim()==='Agora ouvindo')e.style.display='none'});
}

function rdDevId(){let d=ls.get('device_id');if(!d){d=Math.random().toString(36).slice(2,10);ls.set('device_id',d)}return d}

function rdAplicarCor(){const n=document.getElementById('notch');if(!n)return;const c=S.rdCor||'#0071E3';n.style.setProperty('--rdbg',c);
 const v=c[0]==='#'?[1,3,5].map(k=>parseInt(c.substr(k,2),16)):(c.match(/\d+/g)||[200,16,46]).slice(0,3).map(Number);
 const L=v.map(x=>{x=x/255;return x<=0.03928?x/12.92:Math.pow((x+0.055)/1.055,2.4)});const lum=0.2126*L[0]+0.7152*L[1]+0.0722*L[2];
 n.style.setProperty('--rdfg',lum>0.18?'#111111':'#ffffff');n.style.setProperty('--rdnav',lum>0.18?'rgba(0,0,0,0.08)':'rgba(255,255,255,0.14)')}

function rdCorDom(){const n=document.getElementById('notch');if(!n||S.tab!=='radio')return;
 const st=RADIO.s.list[RADIO.s.cur];const url=st&&st.img;if(!url){S.rdCor='#0071E3';rdAplicarCor();return}
 if(S.rdCorUrl===url){rdAplicarCor();return}
 S.rdCorUrl=url;const im=new Image();im.crossOrigin='anonymous';
 im.onload=()=>{try{const c=document.createElement('canvas');c.width=c.height=8;const x=c.getContext('2d');x.drawImage(im,0,0,8,8);const d=x.getImageData(0,0,8,8).data;let r=0,g=0,b=0,k=0;for(let i=0;i<d.length;i+=4){r+=d[i];g+=d[i+1];b+=d[i+2];k++}
   S.rdCor='rgb('+[r,g,b].map(v=>Math.round(v/k*0.8)).join(',')+')'}catch(_){S.rdCor='#0071E3'}rdAplicarCor()};
 im.onerror=()=>{S.rdCor='#0071E3';rdAplicarCor()};im.src=url}

function radioQualDom(){const v=$('#view');if(!v||S.tab!=='radio'||v.querySelector('#rqual'))return;const n=(RADIO.s.niveis||[]).length;if(n<2)return;
 const ref=v.querySelector('#rvol');if(!ref)return;const sel=document.createElement('label');sel.className='sub';sel.style.cssText='display:flex;gap:0.5rem;align-items:center;margin-top:0.4rem';
 const cur=RADIO.s.hls&&RADIO.s.hls.currentLevel>=0?RADIO.s.hls.currentLevel:-1;
 sel.innerHTML='Qualidade <select id="rqual" aria-label="Qualidade do áudio" style="padding:0.4rem;border-radius:0.6rem;font:inherit"><option value="-1"'+(cur===-1?' selected':'')+'>Automática</option>'+RADIO.s.niveis.map(x=>'<option value="'+x.i+'"'+(cur===x.i?' selected':'')+'>'+x.k+' kbps</option>').join('')+'</select>';
 ref.insertAdjacentElement('afterend',sel)}

function radioFiltrosDom(){const v=$('#view');if(!v||S.tab!=='radio'||v.querySelector('#rsfiltros'))return;const f=v.querySelector('#rsform');if(!f)return;
 const d=document.createElement('div');d.id='rsfiltros';d.style.cssText='display:flex;gap:0.5rem;flex-wrap:wrap;align-items:center;margin:0.4rem 0';
 d.innerHTML='<label class="sub" style="display:flex;gap:0.3rem;align-items:center">Idioma <input id="rsidioma" placeholder="ex.: portuguese" aria-label="Idioma das rádios" style="padding:0.4rem;border-radius:0.6rem;font:inherit;width:9rem"></label><label class="sub" style="display:flex;gap:0.3rem;align-items:center">Bitrate mínimo <select id="rsbit" aria-label="Bitrate mínimo" style="padding:0.4rem;border-radius:0.6rem;font:inherit"><option value="0">Qualquer</option><option value="64">64 kbps</option><option value="128">128 kbps</option><option value="192">192 kbps</option></select></label>';
 f.insertAdjacentElement('afterend',d)}

function rdLogoTent(){try{return JSON.parse(ls.get('rd_logo_tent')||'{}')||{}}catch(_){return {}}}

async function rdLogosBuscar(){if(S.rdLogoBusy)return;S.rdLogoBusy=true;let tent=rdLogoTent();let n=0;if(ls.get('rd_logo_v')!=='3'){tent={};ls.del('rd_logo_tent');ls.set('rd_logo_v','3')}
 try{const pend=RADIO.s.list.filter(x=>x&&x.u&&!x.img&&(tent[x.u]||0)<3).slice(0,15);
  if(!pend.length){say('Todas as emissoras já têm logotipo ou já foram tentadas');return}
  say('Buscando logotipos… '+pend.length+' emissora(s)');
  for(const x of pend){tent[x.u]=(tent[x.u]||0)+1;
   const porUrl=await rbPorUrl(x.u);const fv=(porUrl||[]).find(c=>c&&c.favicon&&/^https?:\/\/\S+$/i.test(String(c.favicon)));
   if(fv){x.img=String(fv.favicon).replace(/^http:/i,'https:');n++;await new Promise(res=>setTimeout(res,600));continue}
   let r=[];try{r=await rbFetch({name:String(x.n||''),limit:'10',hidebroken:'true'})}catch(_){r=[]}
   const nome=String(x.n||'').trim().toLowerCase();
   const cand=(Array.isArray(r)?r:[]).filter(c=>c&&c.favicon&&String(c.name||'').trim().toLowerCase()===nome&&/^https?:\/\/\S+$/i.test(String(c.favicon)));
   let host='';try{host=new URL(x.u).host}catch(e){radErro(e)}
   const best=cand.find(c=>{try{return new URL(c.url_resolved||c.url).host===host}catch(_){return false}})||cand[0];
   if(best){x.img=String(best.favicon).replace(/^http:/i,'https:');n++}
   await new Promise(res=>setTimeout(res,1200))}
  ls.set('rd_logo_tent',JSON.stringify(tent));
  if(n){rdSaveList();view()}
  say(n?n+' logotipo(s) encontrado(s)':'Nenhum logotipo encontrado nesta busca. Cole o endereço manualmente')
 }finally{S.rdLogoBusy=false}}

function rdJaSalva(u){return RADIO.s.list.some(x=>x&&x.u===u)}

function rdExplorarDom(){const v=$('#view');if(!v||S.tab!=='radio'||v.querySelector('#rdExplorar'))return;
 const box=document.createElement('details');box.id='rdExplorar';box.className='dt';box.style.margin='0.75rem 0';
 box.innerHTML='<summary>Explorar emissoras</summary>'+
  '<p class="sub" style="margin:0.4rem 0 0.2rem">Gênero</p><div role="group" aria-label="Gêneros" style="display:flex;gap:0.4rem;flex-wrap:wrap">'+RD_GENEROS.map(g=>'<button type="button" class="chip" data-a="rdexp" data-k="tag" data-v="'+g+'">'+g+'</button>').join('')+'</div>'+
  '<p class="sub" style="margin:0.6rem 0 0.2rem">Estado (Brasil)</p><div role="group" aria-label="Estados" style="display:flex;gap:0.4rem;flex-wrap:wrap">'+RD_ESTADOS.map(g=>'<button type="button" class="chip" data-a="rdexp" data-k="state" data-v="'+g+'">'+g.replace(/\b\w/g,c=>c.toUpperCase())+'</button>').join('')+'</div>'+
  '<div id="rdExpRes" role="region" aria-live="polite" style="margin-top:0.6rem"></div>';
 const f=v.querySelector('#rsfiltros')||v.querySelector('#rsform');if(f)f.insertAdjacentElement('afterend',box);else v.appendChild(box)}



function rdExpMais(){const st=S.rdExp;if(!st)return;const out=$('#rdExpRes');if(!out)return;st.off+=20;
 rbFetch(Object.assign({},st.par,{offset:String(st.off)})).then(r=>{const vis=new Set(RADIO.s.list.map(x=>x.u));const itens=(Array.isArray(r)?r:[]).filter(x=>{const u=String(x.url_resolved||x.url||'').replace(/^http:/i,'https:');if(!/^https:\/\/\S+$/i.test(u)||vis.has(u))return false;vis.add(u);x._u=u;return true});
  const ul=out.querySelector('ul');if(!ul||!itens.length){say('Não há mais resultados');return}
  ul.insertAdjacentHTML('beforeend',itens.map(x=>'<li style="display:flex;justify-content:space-between;gap:0.5rem;align-items:center"><span style="min-width:0;overflow-wrap:anywhere"><b>'+esc(String(x.name||'Rádio').trim().slice(0,40))+'</b></span><button type="button" class="chip" data-a="rdexpadd" data-u="'+esc(x._u)+'" data-n="'+esc(String(x.name||'Rádio').trim().slice(0,40))+'" data-img="">Adicionar</button></li>').join(''))}).catch(()=>{})}

function rdOrdenarDom(){const v=$('#view');const box=v&&v.querySelector('#rdGerenciar');if(!box||box.querySelector('#rdOrdem'))return;
 const p=document.createElement('label');p.className='sub';p.style.cssText='display:flex;gap:0.5rem;align-items:center;margin:0.5rem 0';
 p.innerHTML='Ordenar por <select id="rdOrdem" aria-label="Ordenar emissoras" style="padding:0.4rem;border-radius:0.6rem;font:inherit"><option value="">Ordem atual</option><option value="nome">Nome (A a Z)</option><option value="genero">Gênero</option></select>';
 box.querySelector('summary').insertAdjacentElement('afterend',p)}

function rdMoverDom(){const v=$('#view');const box=v&&v.querySelector('#rdGerenciar');if(!box)return;box.querySelectorAll('li[data-rdi]').forEach(li=>{if(li.querySelector('[data-a="rdmove"]'))return;const i=+li.dataset.rdi;const n=RADIO.s.list.length;
 const g=document.createElement('span');g.style.cssText='display:flex;gap:0.3rem';g.innerHTML='<button type="button" class="chip" data-a="rdmove" data-i="'+i+'" data-d="-1"'+(i===0?' disabled':'')+' aria-label="Subir '+esc(RADIO.s.list[i].n||'emissora')+'">↑</button><button type="button" class="chip" data-a="rdmove" data-i="'+i+'" data-d="1"'+(i===n-1?' disabled':'')+' aria-label="Descer '+esc(RADIO.s.list[i].n||'emissora')+'">↓</button>';li.insertBefore(g,li.querySelector('[data-a="rdrem"]'))})}

function radioHistHtml(){let h=[];try{h=JSON.parse(ls.get('rd_hist')||'[]')||[]}catch(e){radErro(e)}if(!Array.isArray(h)||!h.length)return '';
 return '<details class="dt" style="margin-top:0.75rem"><summary>Tocadas recentemente</summary><ul class="svlist">'+h.map(n=>{const i=RADIO.s.list.findIndex(x=>x.n===n);return i<0?'':'<li class="svd"><button type="button" class="svdbtn" data-a="rpick" data-i="'+i+'"><span class="grow">'+esc(n)+'</span></button></li>'}).join('')+'</ul></details>'}


/* Fachada: o restante do painel usa somente estas funções da Rádio */
/* agendamento de início removido da interface: a função é mantida vazia por compatibilidade com o agendador de notch.js */
function rdSchedCheck(){}
window.RADIO={emissoraForaAr,radFimMontar,radFundoAplicar,radGradeHtml,radioAct,radioExtrasDom,radioFiltrosDom,radioHistHtml,radioListDom,radioMenuHtml,radioQualDom,radioRoot,radioTocando,radioView,rdAplicarCor,rdCollect,rdCorDom,rdDetach,rdDevId,rdEmpty,rdExpMais,rdExplorarDom,rdFail,rdJaSalva,rdLogoTent,rdLogosBuscar,rdMedia,rdMerge,rdMove,rdMoverDom,rdOrdenarDom,rdPlay,rdPool,rdRand,rdRender,rdSaveList,rdSchedCheck,rdSort,rdSortList,rdStep,rdStop,rsBox,rsRun,rsTopBoxHtml,radBarraAjustes,radLayoutAjustes,radAcessibilidade,radApple,radToast,radMenuContexto,radOrdemPagina,radModoBusca};

/* Arrasto horizontal nos carrosséis (dedo ou mouse), como na Apple */
let radArrasto=null,radArrastou=false;
document.addEventListener('pointerdown',e=>{const c=e.target.closest&&e.target.closest('.rad-destaques');if(!c||e.target.closest('.rad-seta,.rad-mais'))return;const el=c.querySelector(':scope > .rad-grid')||c;radArrasto={el:el,x:e.clientX,esq:el.scrollLeft,id:e.pointerId};radArrastou=false;c.classList.add('arrastando')},true);
document.addEventListener('pointermove',e=>{if(!radArrasto)return;const dx=e.clientX-radArrasto.x;if(Math.abs(dx)>5)radArrastou=true;radArrasto.el.scrollLeft=radArrasto.esq-dx});
['pointerup','pointercancel'].forEach(t=>document.addEventListener(t,()=>{if(radArrasto){radArrasto.el.classList.remove('arrastando');radArrasto=null}},true));
document.addEventListener('click',e=>{if(radArrastou){e.stopPropagation();e.preventDefault();radArrastou=false}},true);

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
function radIniciarTimers(){
 agendar(()=>{try{radFaixaLer()}catch(e){radErro(e)}},45000);
 (function radPausaCruzada(){let spAntes=false,rdAntes=false;agendar(()=>{try{const sp=!!(S&&S.m&&S.m.play);const rd=!!RADIO.s.on;if(rd&&!rdAntes&&sp&&S.tok){const pr=spApi('/me/player/pause',{method:'PUT'});if(pr&&pr.catch)pr.catch(()=>{})}if(sp&&!spAntes&&rd){const bt=document.querySelector('#radFlutuante [data-a="rplay"]');if(bt)bt.click()}spAntes=sp;rdAntes=rd}catch(e){radErro(e)}},2000)})();
 agendar(()=>{try{radAutoVerif()}catch(e){radErro(e)}},30*60*1000);
 setTimeout(()=>{try{radAutoVerif()}catch(e){radErro(e)}},60000);
}
function radApagarBuscas(){try{ls.set('rd_buscas','[]');radToast('Buscas recentes apagadas')}catch(e){radErro(e)}}
/* Emissoras fora do ar: vão para o fim da lista (ou somem, se o usuário escolher ocultar). A ordem entre elas não muda. */
function radOcultarFora(){return ls.get('rd_ocultar_fora')==='1'}
function radOrdenaOcultar(pares){const f=new Set(radFalhas());const ok=pares.filter(([x])=>!f.has(x.u));const fora=pares.filter(([x])=>f.has(x.u));return radOcultarFora()?ok:ok.concat(fora)}

/* Estado da conexão, mostrado no cartão Agora */
function radEstadoHtml(){if(typeof navigator!=='undefined'&&navigator.onLine===false)return '<span class="rad-estado">Sem conexão</span>';const st=RADIO.s;if(st.on&&st.st==='live')return '<span class="rad-live">Ao vivo</span>';if(st.st==='load'||st.st==='wait')return '<span class="rad-estado">Conectando…</span>';if(st.st==='err')return '<span class="rad-estado">Falha ao conectar</span>';if(st.on)return '<span class="rad-live">Ao vivo</span>';return ''}

/* Campos sem rótulo recebem um nome acessível a partir do placeholder ou do nome do campo */
function radRotulaCampos(raiz){raiz.querySelectorAll('input,select,textarea').forEach(el=>{if(el.getAttribute('aria-label'))return;if(el.id&&raiz.querySelector('label[for="'+el.id+'"]'))return;if(el.closest&&el.closest('label'))return;const n=el.placeholder||el.name||el.dataset.a||el.type||'Campo';el.setAttribute('aria-label',n)})}
(function(){const v=document.getElementById('view');if(!v||typeof MutationObserver==='undefined')return;new MutationObserver(()=>{if(typeof S!=='undefined'&&S.tab==='radio')radRotulaCampos(v)}).observe(v,{childList:true,subtree:true})})();

/* Teclado na aba Rádio: espaço toca ou para; setas trocam de emissora. Não age quando o foco está em campo, botão ou diálogo. */
document.addEventListener('keydown',function(e){if(typeof S==='undefined'||S.tab!=='radio')return;const t=e.target;if(t&&(/^(INPUT|TEXTAREA|SELECT|BUTTON|A)$/.test(t.tagName)||t.isContentEditable))return;if(document.querySelector('dialog[open]'))return;
 if(e.key===' '||e.code==='Space'){e.preventDefault();if(RADIO.s.on||RADIO.s.i>=0)rdStop();else rdPlay(RADIO.s.cur||0);return}
 if(e.key==='ArrowDown'||e.key==='ArrowUp'){const L=RADIO.s.list;if(!L.length)return;e.preventDefault();let k=RADIO.s.i>=0?RADIO.s.i:(RADIO.s.cur||0);for(let n=0;n<L.length;n++){k=(k+(e.key==='ArrowDown'?1:-1)+L.length)%L.length;if(L[k]&&L[k].u)break}rdPlay(k)}});
