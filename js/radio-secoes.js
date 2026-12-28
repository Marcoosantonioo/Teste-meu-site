/* Seções da tela do rádio: destaques, filtros, ordem da página e pós-render. Só declara funções; carregado antes de radio.js. */
function radCorDestaque(){const notch=document.getElementById('notch');if(!notch)return;const x=RADIO.s.list&&RADIO.s.list[RADIO.s.i];
 const aplica=c=>{if(c)notch.style.setProperty('--rad-accent',c);else notch.style.removeProperty('--rad-accent')};
 if(!x){aplica(null);return}
 if(x.c){aplica(x.c);return}
 if(!x.img){aplica(null);return}
 if(radCorCache[x.img]!==undefined){aplica(radCorCache[x.img]);return}
 try{const im=new Image();im.crossOrigin='anonymous';im.onload=()=>{try{const cv=document.createElement('canvas');cv.width=cv.height=8;const g=cv.getContext('2d');g.drawImage(im,0,0,8,8);const d=g.getImageData(0,0,8,8).data;let R=0,G=0,B=0,n=0;for(let k=0;k<d.length;k+=4){R+=d[k];G+=d[k+1];B+=d[k+2];n++}const c='rgb('+Math.round(R/n*.8)+','+Math.round(G/n*.8)+','+Math.round(B/n*.8)+')';radCorCache[x.img]=c;aplica(c)}catch(_){radCorCache[x.img]=null;aplica(null)}};im.onerror=()=>{radCorCache[x.img]=null;aplica(null)};im.src=x.img}catch(_){aplica(null)}}

function radFavOrdem(){const favs=RADIO.s.list.map(s=>s.u).filter(u=>isFav(u));const o=radListaLS('rd_fav_ord');return favs.sort((a,b)=>{const ia=o.indexOf(a),ib=o.indexOf(b);return (ia<0?999:ia)-(ib<0?999:ib)})}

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
 
 /* 4 · Explore por gênero: título e faixa de gêneros */
 const gen=mm.querySelector('.rad-gen-tabs');
 if(gen){const antes=gen.previousElementSibling;const tit=antes&&antes.matches&&antes.matches('h3,.rad-sec-tit,.rad-sec-head')?antes:null;if(tit&&/Gênero/.test(tit.textContent))tit.textContent='Explore por gênero';[tit,gen].filter(Boolean).forEach(el=>{ancora.after(el);ancora=el})}
 /* 5 · Todas as estações: título, Lista/Grade, Navegar apenas entre favoritas, dica e grade (com busca no topo) */
 const todasTs=[...mm.querySelectorAll('h2,h3')].filter(h=>/Todas as estações/.test(h.textContent)&&!h.closest('.rad-head'));const todasT=todasTs[0];todasTs.slice(1).forEach(h=>h.remove());
 [todasT,mm.querySelector('.rad-ctl-linha')||mm.querySelector('.rad-vista'),(mm.querySelector('.rad-ctl-linha')?null:mm.querySelector('.rad-so-fav')),mm.querySelector('.rad-dica-f'),mm.querySelector('.rad-todas')].filter(Boolean).forEach(el=>{ancora.after(el);ancora=el});
}

function radTodasHtml(itens,chips){const lim=RADIO.s.gradeLimite||24;const vis=itens.slice(0,lim);const resto=itens.length-vis.length;
 return '<h3 class="rad-sec-tit">Todas as estações</h3><div class="rad-todas">'+radGradeHtml(vis)+'</div>'+(resto>0?'<div class="rad-chips"><button type="button" class="chip" data-a="radMaisGrade">Mostrar mais ('+resto+')</button></div>':'')+'<h3 class="rad-sec-tit">Gêneros</h3><div class="rad-gen-tabs" role="group" aria-label="Gêneros">'+chips+'</div>'}

function rsBox(){const R=RADIO.s;
 return `<details class="dt" id="rsdet"${R.rsOpen?' open':''}><summary>Buscar mais rádios</summary>
 <p class="sub" style="margin:0.375rem 0">Esta busca consulta o diretório público Radio Browser, um serviço de terceiros: os termos pesquisados são enviados a ele. Precisa de internet.</p>
 <div class="redact">${RS_PRE.map((p,k)=>`<button type="button" class="chip" data-a="rpre" data-k="${k}">${p.l}</button>`).join('')}</div>
 <form id="rsform" class="add"><input id="rsq" aria-label="Buscar rádio por nome ou estilo" placeholder="Nome ou estilo (ex.: lofi rock)" autocomplete="off" value="${esc(R.rsQ||'')}"><button>Buscar</button></form>
 <label class="cbz"><input type="checkbox" id="rsbr"${R.rsBr?' checked':''}> Só rádios do Brasil</label>
 <div id="rsres" aria-live="polite">${R.rsHtml||''}</div></details>`}

function radioFiltrosDom(){const v=$('#view');if(!v||S.tab!=='radio'||v.querySelector('#rsfiltros'))return;const f=v.querySelector('#rsform');if(!f)return;
 const d=document.createElement('div');d.id='rsfiltros';d.style.cssText='display:flex;gap:0.5rem;flex-wrap:wrap;align-items:center;margin:0.4rem 0';
 d.innerHTML='<label class="sub" style="display:flex;gap:0.3rem;align-items:center">Idioma <input id="rsidioma" placeholder="ex.: portuguese" aria-label="Idioma das rádios" style="padding:0.4rem;border-radius:0.6rem;font:inherit;width:9rem"></label><label class="sub" style="display:flex;gap:0.3rem;align-items:center">Bitrate mínimo <select id="rsbit" aria-label="Bitrate mínimo" style="padding:0.4rem;border-radius:0.6rem;font:inherit"><option value="0">Qualquer</option><option value="64">64 kbps</option><option value="128">128 kbps</option><option value="192">192 kbps</option></select></label>';
 f.insertAdjacentElement('afterend',d)}

function rdExplorarDom(){const v=$('#view');if(!v||S.tab!=='radio'||v.querySelector('#rdExplorar'))return;
 const box=document.createElement('details');box.id='rdExplorar';box.className='dt';box.style.margin='0.75rem 0';
 box.innerHTML='<summary>Explorar emissoras</summary>'+
  '<p class="sub" style="margin:0.4rem 0 0.2rem">Gênero</p><div role="group" aria-label="Gêneros" style="display:flex;gap:0.4rem;flex-wrap:wrap">'+RD_GENEROS.map(g=>'<button type="button" class="chip" data-a="rdexp" data-k="tag" data-v="'+g+'">'+g+'</button>').join('')+'</div>'+
  '<p class="sub" style="margin:0.6rem 0 0.2rem">Estado (Brasil)</p><div role="group" aria-label="Estados" style="display:flex;gap:0.4rem;flex-wrap:wrap">'+RD_ESTADOS.map(g=>'<button type="button" class="chip" data-a="rdexp" data-k="state" data-v="'+g+'">'+g.replace(/\b\w/g,c=>c.toUpperCase())+'</button>').join('')+'</div>'+
  '<div id="rdExpRes" role="region" aria-live="polite" style="margin-top:0.6rem"></div>';
 const f=v.querySelector('#rsfiltros')||v.querySelector('#rsform');if(f)f.insertAdjacentElement('afterend',box);else v.appendChild(box)}

function radSecaoNome(el){const g=el.closest('.rad-todas');if(g){const m=RADIO.s.radSec||'todas';return m==='favs'?'Suas favoritas':m==='ouvidas'?'Ouvidas recentemente':'Todas as estações'}const raiz=el.closest('.rad-menu')||document;let nome='';raiz.querySelectorAll('.rad-sec-tit,h2,h3').forEach(h=>{if(h.compareDocumentPosition(el)&Node.DOCUMENT_POSITION_FOLLOWING){const tx=h.textContent.replace(/Ver todas|Ver emissoras/g,'').trim();if(tx)nome=tx}});return nome}

function radSimplificaHome(v){const mm=v.querySelector('.rad-menu > section.mus-main');if(!mm||mm.querySelector(':scope > .rad-filtros'))return;
 const sec=RADIO.s.radSec||'todas';if(!['todas','favs','ouvidas'].includes(sec))return;
   const f=document.createElement('div');f.className='rad-filtros';f.setAttribute('role','group');f.setAttribute('aria-label','Filtrar emissoras');
 f.innerHTML=[['todas','Todas as estações','radFiltroTodas'],['favs','Favoritas','radFiltroFavs'],['ouvidas','Ouvidas recentemente','radFiltroOuvidas']].map(([k,l,a])=>'<button type="button" class="chip" data-a="'+a+'" aria-pressed="'+(sec===k)+'">'+l+'</button>').join('');
  const alvo=mm.querySelector(':scope > .rad-todas')||mm.querySelector(':scope > .rad-ctl-linha');
 if(alvo)alvo.before(f);else mm.appendChild(f);

 if(sec==='favs'&&!RADIO.s.favs.length&&!mm.querySelector(':scope > .rad-favs-vazio')){const av=document.createElement('p');av.className='sub rad-favs-vazio';av.textContent='Nenhuma emissora favorita ainda. Abra as opções de uma emissora e escolha Favoritar.';f.after(av)}}

function radPosRender(v){radRotulaCampos(v);radRotulaCards(v);radSimplificaHome(v);radOrdenaHome(v.querySelector('.rad-menu > section.mus-main'));radAvisaOuvidas(v.querySelector('.rad-menu > section.mus-main'));radAgrupaConfig(v)}

/* Tela inicial: atalhos de favoritas e ouvidas recentemente logo abaixo de "Ouça agora"; a grade "Todas as estações" sobe para logo depois. */
function radOrdenaHome(mm){
 if(!mm||(RADIO.s.radSec||'todas')!=='todas')return;
 const L=RADIO.s.list||[];const pares=L.map((x,i)=>[x,i]);
 const favs=radOrdenaOcultar(pares.filter(([x])=>isFav(x.u))).slice(0,8);
 const ouv=radOrdenaOcultar(radListaLS('rd_hist').map(u=>pares.find(([x])=>x.u===u)).filter(Boolean)).slice(0,8);
 const key=JSON.stringify([favs.map(p=>p[1]),ouv.map(p=>p[1]),L.length]);
 const agora=mm.querySelector(':scope > .rad-agora');
 const todasH=[...mm.children].find(c=>c.tagName==='H2'&&/^Todas as estações/.test(c.textContent.trim()));
 const todas=mm.querySelector(':scope > .rad-todas');
 if(!agora||!todasH||!todas)return;
 const chip=([x,i])=>'<button type="button" class="chip" data-a="rpick" data-i="'+i+'" aria-label="Tocar '+esc(x.n||'emissora')+'">'+esc(x.n||'Emissora')+'</button>';
 const linha=(tit,lista)=>lista.length?'<h3 class="rad-sec-tit">'+tit+'</h3><div class="rad-atalhos-l">'+lista.map(chip).join('')+'</div>':'';
 const bloco=linha('Suas favoritas',favs)+linha('Ouvidas recentemente',ouv);
 let ja=mm.querySelector(':scope > .rad-atalhos');
 if(!bloco){if(ja){ja.remove();ja=null}}
 else if(!ja||ja.dataset.key!==key){
  const novo=document.createElement('div');novo.className='rad-atalhos';novo.dataset.key=key;novo.innerHTML=bloco;
  if(ja)ja.replaceWith(novo);else agora.after(novo);
  ja=novo;
 }
 // atalhos logo depois de Ouça agora; grade "Todas as estações" logo depois dos atalhos
 if(ja&&ja.previousElementSibling!==agora)agora.after(ja);
 const antes=ja||agora;
 if(todasH.previousElementSibling!==antes){
  const bloc=[];let c=todasH;
  while(c){bloc.push(c);if(c===todas)break;c=c.nextElementSibling}
  let ref=antes;bloc.forEach(e=>{ref.after(e);ref=e});
 }
}

/* Ponto único de montagem da aba Rádio. Roda no laço de acompanhamento da #view (notch.js).
   Ordem fixa: seções, pós-render (rótulos, filtros, atalhos, configurações), rodapé.
   Cada etapa é idempotente: só mexe no DOM quando algo está fora do lugar, então não entra em loop. */
/* Status do cartão "Ouça agora" (ao vivo, conectando, falha, parada): atualizado a cada renderização. Só escreve quando muda. */
function radAtualizaAgora(v){const ag=v.querySelector('.rad-agora-txt');if(!ag)return;const btn=ag.closest('.rad-agora-card')?.querySelector('[data-i]');const x=btn&&RADIO.s.list[Number(btn.dataset.i)];if(!x)return;const sub=ag.querySelector('.sub:not(.rad-faixa-agora)');if(!sub)return;const est=radEstadoHtml();const novo=esc(x.g||'Rádio')+(est?' · '+est:'');if(sub.innerHTML!==novo)sub.innerHTML=novo}
function radPagina(v){if(!v||typeof S==='undefined'||S.tab!=='radio')return;
 radOrdemPagina(v);
 radAcabamentoDom(v);
 radPosRender(v);
 radAtualizaAgora(v);
 radFimMontar();
 radOrdemFinal(v.querySelector('.rad-menu > section.mus-main'));
}

/* Ouvidas: avisa emissoras do histórico que não estão mais na lista, com botão para limpar */
function radAvisaOuvidas(mm){if(!mm||(RADIO.s.radSec||'todas')!=='ouvidas'||mm.querySelector(':scope > .rad-aviso-ouv'))return;
 const falt=radListaLS('rd_hist').filter(u=>!RADIO.s.list.some(x=>x.u===u));if(!falt.length)return;
 const d=document.createElement('div');d.className='rad-aviso-ouv';d.innerHTML='<p class="sub" role="status">'+falt.length+' emissora(s) do histórico não estão mais na sua lista.</p><button type="button" class="chip" data-a="radLimpaOuvidas">Limpar do histórico</button>';
 const f=mm.querySelector(':scope > .rad-filtros');if(f)f.after(d);else mm.prepend(d)}

/* Ordem final da seção do rádio, definida num só lugar e aplicada uma vez por montagem.
   Grupos: cabeçalho, Ouça agora, atalhos, bloco "Todas as estações", avisos, Parecidas, gêneros, depois o restante e o rodapé.
   Só reatribui os filhos quando a ordem atual é diferente (idempotente). */
function radOrdemFinal(mm){if(!mm)return;
 const kids=[...mm.children];
 const pega=(sel)=>kids.find(c=>c.matches&&c.matches(sel));
 const bloco=(h,fim)=>{const i=kids.indexOf(h),j=kids.indexOf(fim);return(i>=0&&j>=i)?kids.slice(i,j+1):[]};
 const todasH=kids.find(c=>c.tagName==='H2'&&/^Todas as estações/.test(c.textContent.trim()));
 const todas=pega('.rad-todas');
 const genTabs=pega('.rad-gen-tabs');
 const genH=genTabs?kids[kids.indexOf(genTabs)-1]:null;
 const grupoTodas=todasH&&todas?bloco(todasH,todas):[];
 const grupoGen=genH&&genTabs&&genH.tagName==='H2'?bloco(genH,genTabs):[];
 const cabeca=[pega('.rad-titulo-grande'),pega('.rad-head'),pega('.rad-agora'),pega('.rad-atalhos')];
 const avisos=[pega('.rad-aviso-ouv'),pega('#radParecidas')];
 const fim=[pega('.rad-dica'),pega('.rvol'),pega('details.rad-config')];
 const usados=new Set([...cabeca,...grupoTodas,...avisos,...grupoGen,...fim].filter(Boolean));
 const cauda=kids.filter(c=>c.matches('#rvolstation,.rad-chips,#rweek')&&!usados.has(c));
 cauda.forEach(c=>usados.add(c));
 const resto=kids.filter(c=>!usados.has(c));
 const ordem=[...cabeca.filter(Boolean),...grupoTodas,...avisos.filter(Boolean),...grupoGen,...resto,...fim.filter(Boolean),...cauda];
 const ja=ordem.length===kids.length&&ordem.every((c,i)=>c===kids[i]);
 if(!ja)mm.replaceChildren(...ordem)
}

