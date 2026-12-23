/* Cartões e menus do rádio: montagem da grade, cartões, menus de contexto e ações de lista. Só declara funções; carregado antes de radio.js. */
function rdMerge(list){const out=list.filter(x=>x.n||x.u).map(x=>({n:x.n,u:x.u,g:x.g||''}));
 RD_DEF.forEach(d=>{const i=out.findIndex(x=>nrm(x.n)===nrm(d.n)||(d.u&&x.u===d.u));if(i<0)out.push({n:d.n,u:d.u,g:d.g});else if(!out[i].g)out[i].g=d.g});return out}

function rdSort(list){const rank=new Map(RD_DEF.map((d,i)=>[nrm(d.n),i]));return list.map((x,i)=>({x,i,r:rank.has(nrm(x.n))?rank.get(nrm(x.n)):1e6})).sort((a,b)=>a.r-b.r||a.i-b.i).map(o=>o.x)}

function rdMedia(){if(!('mediaSession' in navigator))return;try{const ms=navigator.mediaSession;ms.metadata=new MediaMetadata({title:rdName(RADIO.s.i>=0?RADIO.s.i:RADIO.s.cur),artist:'Rádio'});
 ms.setActionHandler('nexttrack',()=>rdStep(1));ms.setActionHandler('previoustrack',()=>rdStep(-1));ms.setActionHandler('pause',()=>rdStop());ms.setActionHandler('play',()=>rdPlay(RADIO.s.cur))}catch(e){radErro(e)}}

function rdRender(){$('#notch').classList.toggle('playing',S.m.play||RADIO.s.on);const rtIc=document.querySelector('#t-radio svg');if(rtIc)rtIc.outerHTML=ic(RADIO.s.on?'radio-on':'radio-off');if(S.tab!=='radio'||RADIO.s.edit)return;
 const a=document.activeElement,sel=a&&a.dataset&&a.dataset.a?'[data-a="'+a.dataset.a+'"]'+(a.dataset.i!==undefined?'[data-i="'+a.dataset.i+'"]':''):'';view();if(sel){const n=$('#view '+sel);if(n)n.focus()}}

function emissoraForaAr(){const k=RADIO.s.i;if(k<0||!RADIO.s.list[k])return;const stF=RADIO.s.list[k];if(stF.u2&&!RADIO.s.altUsado){RADIO.s.altUsado=true;RADIO.s.altFlag=true;rdPlay(k);return}RADIO.s.altUsado=false;radFalhaSet(stF.u,true);const n=rdName(k);say('Não foi possível reproduzir: '+n);notifyBg('Falha ao reproduzir',n+' não conseguiu tocar')}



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

function radSemanaAcordeon(){ const wk=document.querySelector('#view #rweek');
 if(wk&&!(wk.parentElement&&wk.parentElement.classList.contains('rad-semana-acc'))){
  const d=document.createElement('details');d.className='dt rad-semana-acc';const sm=document.createElement('summary');sm.textContent='Últimos 7 dias por emissora';d.appendChild(sm);
  wk.parentElement.insertBefore(d,wk);d.appendChild(wk);const t=wk.querySelector('.tp-k');if(t)t.hidden=true}
}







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

function radCorDe(txt,fixa){if(fixa)return fixa;let h=0;for(const ch of String(txt||''))h=(h*31+ch.charCodeAt(0))>>>0;return RAD_PALETA[h%RAD_PALETA.length]}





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
 if(RADIO.s.modoGer){mm.querySelectorAll(':scope > h2,:scope > h3,:scope > .rad-todas,:scope > .rad-ctl-linha,:scope > .rad-agora,:scope > .rad-sugest').forEach(e=>{e.style.display='none'})}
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

function radPolimento(v){
 const mm=v.querySelector('.rad-menu > section.mus-main');
 v.querySelectorAll('.rad-menu > aside.mus-side .mus-nav-tx').forEach(s=>{if(s.textContent.trim()==='Estações favoritas')s.textContent='Favoritas'});
 const x=RADIO.s.list[RADIO.s.cur];
 const nuncaTocou=!!x&&!RADIO.s.on&&RADIO.s.st!=='err'&&RADIO.s.st!=='load'&&radUltimaTocada!==RADIO.s.cur;
 const fl=document.getElementById('radFlutuante');
 if(fl&&nuncaTocou){const st=fl.querySelector('.rf-txt span');if(st&&st.textContent==='Parada')st.textContent='Toque para ouvir'}
 const ag=v.querySelector('.rad-agora');
 if(ag&&x&&nuncaTocou){const sub=ag.querySelector('.rad-agora-txt .sub');if(sub)sub.innerHTML=esc(x.g||'Rádio')+' · Toque para ouvir'}
 const grade=mm&&mm.querySelector('.rad-todas');
 if(mm&&grade&&!mm.querySelector('.rad-ctl-linha')){const li=document.createElement('div');li.className='rad-ctl-linha';grade.before(li);[v.querySelector('.rad-vista'),v.querySelector('.rad-so-fav'),v.querySelector('.rad-ord')].filter(Boolean).forEach(el=>li.appendChild(el))}
 const rod=mm&&mm.querySelector('.rad-rodape');if(rod)rod.remove();
 /* 15 · conexão lenta: depois de 8 s conectando, a pílula avisa */
 const flc=document.getElementById('radFlutuante');const stc=flc&&flc.querySelector('.rf-txt span');
 {const tent=flc&&flc.querySelector('.rf-tentar');if(RADIO.s.st==='err'&&flc&&!tent){const bt=document.createElement('button');bt.type='button';bt.className='chip rf-tentar';bt.dataset.a='rplay';bt.textContent='Tentar de novo';const info=flc.querySelector('.rf-txt');if(info)info.after(bt)}else if(RADIO.s.st!=='err'&&tent)tent.remove()}
  if(RADIO.s.st==='load'){if(!window.radLoadDesde)window.radLoadDesde=Date.now();const lento=Date.now()-window.radLoadDesde>8000;if(stc)stc.textContent=lento?'Conexão lenta, aguarde…':'Conectando…';if(!lento&&!window.radLoadT)window.radLoadT=setTimeout(()=>{window.radLoadT=null;view()},8200)}else{window.radLoadDesde=0}
 radTrilhoIpad(v);
}





function radDlgFechar(d){if(typeof d.close==='function')d.close();else d.removeAttribute('open')}

function radMostraDesfazer(msg,acao){const old=document.getElementById('radDesfazer');if(old)old.remove();const d=document.createElement('div');d.id='radDesfazer';d.setAttribute('role','status');d.style.cssText='position:fixed;left:50%;transform:translateX(-50%);bottom:calc(140px + env(safe-area-inset-bottom,0px));z-index:950;background:#1D1D1F;color:#FFFFFF;border-radius:14px;padding:10px 14px;display:flex;gap:12px;align-items:center;box-shadow:0 8px 24px rgba(0,0,0,.3);font-size:15px';d.innerHTML='<span></span><button type="button" class="chip" style="min-height:40px">Desfazer</button>';d.querySelector('span').textContent=msg;d.querySelector('button').addEventListener('click',()=>{d.remove();acao()});document.body.appendChild(d);setTimeout(()=>{if(d.isConnected)d.remove()},7000)}

function radNoAr(s){const g=s&&s.grade;if(!g||!g.length)return null;const d=new Date();const m=d.getHours()*60+d.getMinutes();const x=g.find(q=>radHM(q.a)<=m&&m<radHM(q.b));return x?x.n:null}

function radCompartilhar(i){const s=RADIO.s.list[i];if(!s)return;const texto=(s.n||'Emissora')+(s.g?' · '+s.g:'');if(navigator.share){navigator.share({title:s.n||'Emissora',text:texto,url:s.u}).catch(()=>{})}else if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(s.u).then(()=>radToast('Link copiado')).catch(()=>radToast('Copie o link: '+s.u))}else radToast('Copie o link: '+s.u)}

function radEnviarOutro(){try{const el=RA;if(el.remote&&typeof el.remote.prompt==='function'){el.remote.prompt().catch(()=>radToast('Nenhum aparelho disponível'));return}if(typeof el.webkitShowPlaybackTargetPicker==='function'){el.webkitShowPlaybackTargetPicker();return}}catch(e){radErro(e)}radToast('Este navegador não permite enviar para outro aparelho')}

function radFilaAdd(i){const s=RADIO.s.list[i];if(!s)return;RADIO.s.fila=RADIO.s.fila||[];if(!RADIO.s.fila.includes(s.u))RADIO.s.fila.push(s.u);radToast('Em seguida: '+(s.n||'emissora'));if(S.tab==='radio')view()}

function radCarroAplicar(){const nt=document.getElementById('notch');if(nt)nt.classList.toggle('rad-modo-carro',ls.get('rd_carro')==='1')}

function radMudoToggle(bt){const mudo=!RADIO.s.mudo;RADIO.s.mudo=mudo;try{if(mudo){RADIO.s.volAntes=(RADIO.s.vol!=null?RADIO.s.vol:1);RA.volume=0}else{RA.volume=(RADIO.s.volAntes!=null?RADIO.s.volAntes:(RADIO.s.vol!=null?RADIO.s.vol:1))}}catch(e){radErro(e)}if(bt){bt.setAttribute('aria-pressed',String(mudo));bt.setAttribute('aria-label',mudo?'Som desligado. Tocar para ligar':'Volume. Tocar para silenciar. Use o menu para ajustar')}radToast(mudo?'Som desligado':'Som ligado')}

function radEntradaSuave(v){if(!(v>0)||RADIO.s.mudo)return;try{RA.volume=0}catch(e){radErro(e)}let p=0;const iv=setInterval(()=>{p++;try{RA.volume=Math.min(v,v*p/8)}catch(e){radErro(e)}if(p>=8)clearInterval(iv)},200)}

function radAltSalvar(){const sel=document.getElementById('radAltSel');const inp=document.getElementById('radAltUrl');const k=sel?+sel.value:-1;const s=RADIO.s.list[k];if(!s){radToast('Escolha uma emissora');return}const u=((inp&&inp.value)||'').trim();if(u&&!/^https?:\/\/\S+$/i.test(u)){radToast('Endereço inválido');return}s.u2=u;rdSaveList();radToast(u?'Endereço alternativo salvo':'Endereço alternativo removido');view()}

function radRankMes(){const L=radEscutaDados();const h=new Date();const tot={};for(let d=1;d<=h.getDate();d++){const k=dayKey(new Date(h.getFullYear(),h.getMonth(),d));const dd=L[k];if(dd&&dd.r)Object.entries(dd.r).forEach(([nm,sec])=>{tot[nm]=(tot[nm]||0)+sec})}return Object.entries(tot).sort((a,b)=>b[1]-a[1]).slice(0,5)}

function radPrevia(u){if(!u)return;try{if(PV){PV.pause();PV=null}}catch(e){radErro(e)}clearTimeout(pvT);if(RADIO.s.on){const bt=document.querySelector('#radFlutuante [data-a="rplay"]');if(bt)bt.click()}try{PV=new Audio(u.replace(/^http:/i,'https:'));PV.volume=RADIO.s.vol!=null?RADIO.s.vol:1;PV.play().catch(()=>radToast('Não foi possível tocar a prévia'))}catch(_){radToast('Não foi possível tocar a prévia');return}radToast('Prévia de 15 segundos');pvT=setTimeout(()=>{try{if(PV)PV.pause()}catch(e){radErro(e)}PV=null},15000)}

function radColLer(){try{const o=JSON.parse(ls.get('rd_colecoes')||'{}');return o&&typeof o==='object'&&!Array.isArray(o)?o:{}}catch(_){return {}}}

function radColSalvar(o){try{ls.set('rd_colecoes',JSON.stringify(o))}catch(e){radErro(e)}}

async function radSurpreenda(){radToast('Procurando uma emissora…');let lista=[];for(const b of RB){try{const r=await fetch(b+'/json/stations/topclick/100?hidebroken=true');if(r.ok){lista=await r.json();break}}catch(e){radErro(e)}}const novas=(lista||[]).filter(x=>x&&typeof x.url_resolved==='string'&&/^https?:\/\//i.test(x.url_resolved)&&!RADIO.s.list.some(s=>s.u===x.url_resolved));if(!novas.length){radToast('Nenhuma emissora nova encontrada');return}if(RADIO.s.list.length>=200){radToast('Limite de 200 emissoras');return}const x=novas[Math.floor(Math.random()*novas.length)];const n=String(x.name||'Emissora').trim().slice(0,40);RADIO.s.list.push({n,u:x.url_resolved,img:x.favicon?String(x.favicon).replace(/^http:/i,'https:'):'',g:(String(x.tags||'').split(',')[0]||'Surpresa').trim(),pais:x.country||'',idioma:x.language||''});rdSaveList();radToast('Surpresa: '+n);rdPlay(RADIO.s.list.length-1);view()}

function radTocandoAtualiza(){const d=document.getElementById('radTocando');if(!d||(!d.open&&!d.hasAttribute('open')))return;const s=RADIO.s.list[RADIO.s.i>=0?RADIO.s.i:RADIO.s.cur]||{};d.querySelector('#radTocTit').textContent=s.n||'Nenhuma emissora';const no=radNoAr(s);d.querySelector('#radTocSub').textContent=(RADIO.s.on?'Tocando':'Pausada')+(no?' · No ar: '+no:(RADIO.s.faixa?' · '+RADIO.s.faixa:''));const capa=d.querySelector('#radTocCapa');if(s.img){capa.style.backgroundImage='url("'+String(s.img).replace(/"/g,'')+'")';capa.textContent=''}else{capa.style.backgroundImage='none';capa.textContent=(s.n||'?').split(/\s+/).slice(0,2).map(p=>p[0]||'').join('').toUpperCase()}d.querySelector('#radTocPlay').textContent=RADIO.s.on?'II':'>';d.querySelector('#radTocVol').value=String(RADIO.s.vol!=null?RADIO.s.vol:1)}

function radTocandoAbrir(){let d=document.getElementById('radTocando');if(!d){d=document.createElement('dialog');d.id='radTocando';d.setAttribute('aria-labelledby','radTocTit');d.innerHTML='<div class="rad-toc-corpo"><button type="button" class="chip rad-toc-fechar" id="radTocFechar">Fechar</button><div class="rad-toc-capa" id="radTocCapa"></div><h2 id="radTocTit"></h2><p class="sub" id="radTocSub"></p><div class="rad-toc-ctl"><button type="button" class="chip" id="radTocPrev" aria-label="Emissora anterior">&laquo;</button><button type="button" class="chip rad-toc-play" id="radTocPlay" aria-label="Tocar ou pausar">&gt;</button><button type="button" class="chip" id="radTocNext" aria-label="Próxima emissora">&raquo;</button></div><label class="rad-toc-vol">Volume <input type="range" id="radTocVol" min="0" max="1" step="0.05"></label><div class="rad-toc-acoes"><button type="button" class="chip" id="radTocTempo">Temporizador</button><button type="button" class="chip" id="radTocShare">Compartilhar</button></div></div>';document.body.appendChild(d);const clica=(sel)=>{const b=document.querySelector('#radFlutuante [data-a="'+sel+'"]');if(b)b.click();setTimeout(radTocandoAtualiza,300)};d.querySelector('#radTocFechar').addEventListener('click',()=>radDlgFechar(d));d.querySelector('#radTocPrev').addEventListener('click',()=>clica('rprev'));d.querySelector('#radTocNext').addEventListener('click',()=>clica('rnext'));d.querySelector('#radTocPlay').addEventListener('click',()=>clica('rplay'));d.querySelector('#radTocVol').addEventListener('input',e=>{const q=+e.target.value;RADIO.s.vol=q;RADIO.s.mudo=false;try{RA.volume=q;ls.set('rd_vol',String(q))}catch(e){radErro(e)}});d.querySelector('#radTocTempo').addEventListener('click',()=>{radDlgFechar(d);radSonoEscolher()});d.querySelector('#radTocShare').addEventListener('click',()=>radCompartilhar(RADIO.s.i>=0?RADIO.s.i:RADIO.s.cur))}if(typeof d.showModal==='function'){if(!d.open)d.showModal()}else d.setAttribute('open','');radTocandoAtualiza()}

function radExclLer(){try{const a=JSON.parse(ls.get('rd_excl')||'[]');return Array.isArray(a)?a:[]}catch(_){return []}}

function radExclAdd(u){if(!u)return;const a=radExclLer().filter(x=>x!==u);a.push(u);try{ls.set('rd_excl',JSON.stringify(a.slice(-300)))}catch(e){radErro(e)}}

function radExcluirEmissora(k){say('Emissora removida.');const e=RADIO.s.list[k];if(!e)return;const u=e.u;radExclAdd(u);const favAnt=radListaLS('rd_fav_ord'),histAnt=radListaLS('rd_hist'),iAnt=RADIO.s.i,curAnt=RADIO.s.cur;RADIO.s.list.splice(k,1);
 if(RADIO.s.i===k){try{RA.pause()}catch(e){radErro(e)}RADIO.s.on=false;RADIO.s.st=''}
 if(RADIO.s.i>k)RADIO.s.i--;
 if(RADIO.s.cur>k)RADIO.s.cur--;
 RADIO.s.i=Math.max(0,Math.min(RADIO.s.i,RADIO.s.list.length-1));RADIO.s.cur=Math.max(0,Math.min(RADIO.s.cur,RADIO.s.list.length-1));
 try{ls.set('rd_fav_ord',JSON.stringify(radListaLS('rd_fav_ord').filter(q=>q!==u)));ls.set('rd_hist',JSON.stringify(radListaLS('rd_hist').filter(q=>q!==u)))}catch(e){radErro(e)}
 rdSaveList();view();radMostraDesfazer('Emissora excluída.',()=>{RADIO.s.list.splice(k,0,e);try{ls.set('rd_fav_ord',JSON.stringify(favAnt));ls.set('rd_hist',JSON.stringify(histAnt))}catch(e){radErro(e)}RADIO.s.i=iAnt;RADIO.s.cur=curAnt;rdSaveList();view();radToast('Exclusão desfeita')})}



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

function radSalvaBusca(q){q=(q||'').trim();if(q.length<2)return;try{ls.set('rd_buscas',JSON.stringify([q,...radListaLS('rd_buscas').filter(t=>t!==q)].slice(0,5)))}catch(e){radErro(e)}}



function radFavMover(u,d){const ord=radFavOrdem();const i=ord.indexOf(u),j=i+d;if(i<0||j<0||j>=ord.length)return false;[ord[i],ord[j]]=[ord[j],ord[i]];ls.set('rd_fav_ord',JSON.stringify(ord));return true}



function radPhoneTela(){try{return window.matchMedia('(max-width:640px)').matches}catch(_){return false}}

function radTrilhoTela(){return radIpadTela()||radPhoneTela()}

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



function radIpadTela(){try{return window.matchMedia('(min-width:700px) and (max-width:1400px) and (pointer:coarse)').matches}catch(_){return false}}

function radVisualApple(v){
 radOrganizacao(v);
 radItensMais(v);
 /* 1 · cartões de estação coloridos, com o nome grande dentro */
 v.querySelectorAll('.rad-todas .rad-card').forEach(c=>{if(c.dataset.rc)return;const x=RADIO.s.list&&RADIO.s.list[+c.dataset.i];const cor=radCorDe(x&&x.n,x&&x.c);c.dataset.rc=cor;c.style.setProperty('--rc',cor)});
 /* 1 · textos dos cartões coloridos em branco (prioridade máxima, sobre as cores do tema) */
 v.querySelectorAll('.rad-todas .rad-card').forEach(c=>{if(c.closest('.rad-todas')&&(ls.get('rd_vista')||'grade')==='lista')return;if(!radIpadTela()&&!radPhoneTela()&&!radDesktopClaro())c.querySelectorAll('b,span,p,.rad-logo').forEach(e=>{e.style.setProperty('color',e.classList.contains('sub')?'rgba(255,255,255,.9)':'#fff','important')})});
 /* 1 · cartões de gênero coloridos (lugar das abas de gênero) */
 v.querySelectorAll('.rad-gen-tabs .chip').forEach(b=>{if(b.dataset.rc)return;const cor=radCorDe(b.textContent.trim());b.dataset.rc=cor;b.style.setProperty('--rc',cor)});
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
 v.querySelectorAll('.rad-todas .rad-card').forEach(c=>{if(c.querySelector('.rad-host'))return;const x=RADIO.s.list&&RADIO.s.list[+c.dataset.i];let host='';try{host=new URL(x&&x.u||'').hostname}catch(_){host=''}if(!host)return;void host});
}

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





function radioRoot(corpo){const R=RADIO.s;const L=R.list,k=R.cur,s=L[k]||{n:'',u:'',img:''};const on=rdPlaying()&&R.i===k;
 return '<section class="mus-root rad-root npc" aria-label="Rádio" style="background:linear-gradient(160deg,#2a2a33 0%,#0b0b0d 100%)">'+corpo+'</section>'}

function radioView(){const R=RADIO.s;
 if(R.edit)return radioRoot(`<div class="mus-menu rad-menu rad-menu-solo"><section class="mus-glass mus-main rad-edit" aria-label="Editar emissoras"><div class="rad-head"><h3 class="mus-h">Editar emissoras</h3></div><form id="rform">${R.draft.map((s,k)=>`<div class="rrow"><input id="rn${k}" aria-label="Nome da emissora ${k+1}" placeholder="Nome" maxlength="40" value="${esc(s.n)}" autocomplete="off"><input id="ru${k}" type="url" inputmode="url" aria-label="Link do stream da emissora ${k+1}" placeholder="https://..." value="${esc(s.u)}" autocomplete="off"><button type="button" class="ib sm" data-a="rrm" data-i="${k}" aria-label="Remover emissora ${k+1}${s.n?': '+esc(s.n):''}">${ic('x')}</button></div>`).join('')}<div class="redact"><button type="button" class="chip" data-a="radd">Adicionar emissora</button><button type="button" class="chip" data-a="rsug">Adicionar sugeridas</button><button type="button" class="chip" data-a="rimp">Importar playlist (.m3u ou .pls)</button><input type="file" id="rimpf" accept=".m3u,.m3u8,.pls,text/plain,audio/x-mpegurl,audio/x-scpls" class="sr" tabindex="-1" aria-hidden="true"></div><p class="sub" id="rimsg" role="status" style="margin:0"></p><p class="err" id="rerr" role="alert"></p><div style="display:flex;justify-content:flex-end;gap:0.5rem"><button type="button" class="chip" data-a="rcan">Cancelar</button><button class="chip">Salvar</button></div></form></section></div>`);
 return radioRoot(radioMenuHtml())}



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



function rdJaSalva(u){return RADIO.s.list.some(x=>x&&x.u===u)}





function rdOrdenarDom(){const v=$('#view');const box=v&&v.querySelector('#rdGerenciar');if(!box||box.querySelector('#rdOrdem'))return;
 const p=document.createElement('label');p.className='sub';p.style.cssText='display:flex;gap:0.5rem;align-items:center;margin:0.5rem 0';
 p.innerHTML='Ordenar por <select id="rdOrdem" aria-label="Ordenar emissoras" style="padding:0.4rem;border-radius:0.6rem;font:inherit"><option value="">Ordem atual</option><option value="nome">Nome (A a Z)</option><option value="genero">Gênero</option></select>';
 box.querySelector('summary').insertAdjacentElement('afterend',p)}

function rdMoverDom(){const v=$('#view');const box=v&&v.querySelector('#rdGerenciar');if(!box)return;box.querySelectorAll('li[data-rdi]').forEach(li=>{if(li.querySelector('[data-a="rdmove"]'))return;const i=+li.dataset.rdi;const n=RADIO.s.list.length;
 const g=document.createElement('span');g.style.cssText='display:flex;gap:0.3rem';g.innerHTML='<button type="button" class="chip" data-a="rdmove" data-i="'+i+'" data-d="-1"'+(i===0?' disabled':'')+' aria-label="Subir '+esc(RADIO.s.list[i].n||'emissora')+'">↑</button><button type="button" class="chip" data-a="rdmove" data-i="'+i+'" data-d="1"'+(i===n-1?' disabled':'')+' aria-label="Descer '+esc(RADIO.s.list[i].n||'emissora')+'">↓</button>';li.insertBefore(g,li.querySelector('[data-a="rdrem"]'))})}

function radioHistHtml(){let h=[];try{h=JSON.parse(ls.get('rd_hist')||'[]')||[]}catch(e){radErro(e)}if(!Array.isArray(h)||!h.length)return '';
 return '<details class="dt" style="margin-top:0.75rem"><summary>Faixas recentes</summary><ul class="svlist">'+h.map(n=>{const i=RADIO.s.list.findIndex(x=>x.n===n);return i<0?'':'<li class="svd"><button type="button" class="svdbtn" data-a="rpick" data-i="'+i+'"><span class="grow">'+esc(n)+'</span></button></li>'}).join('')+'</ul></details>'}

function radApagarBuscas(){try{ls.set('rd_buscas','[]');radToast('Buscas recentes apagadas')}catch(e){radErro(e)}}

function radOcultarFora(){return ls.get('rd_ocultar_fora')==='1'}

function radOrdenaOcultar(pares){const f=new Set(radFalhas());const ok=pares.filter(([x])=>!f.has(x.u));const fora=pares.filter(([x])=>f.has(x.u));return radOcultarFora()?ok:ok.concat(fora)}

function radRotulaCampos(raiz){raiz.querySelectorAll('input,select,textarea').forEach(el=>{if(el.getAttribute('aria-label'))return;if(el.id&&raiz.querySelector('label[for="'+el.id+'"]'))return;if(el.closest&&el.closest('label'))return;const n=el.placeholder||el.name||el.dataset.a||el.type||'Campo';el.setAttribute('aria-label',n)})}



function radRotulaCards(raiz){raiz.querySelectorAll('.rad-card,.rad-mais').forEach(el=>{if(el.dataset.base===undefined)el.dataset.base=el.getAttribute('aria-label')||'';const sec=radSecaoNome(el);const base=el.dataset.base;el.setAttribute('aria-label',sec?base+' · '+sec:base)})}

/* Tela inicial: uma grade "Todas as estações" com filtros (Todas, Favoritas, Ouvidas recentemente).
   Os carrosséis de destaques e de favoritas saem da tela inicial, para que cada emissora apareça uma vez. */


/* Ponto único de ajustes depois de cada renderização da aba Rádio */


