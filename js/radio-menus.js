/* Menus e ações do rádio: menu de contexto, botão Mais opções, ações da lista e acabamento dos cartões. Só declara funções; carregado antes de radio.js. */
function radPerguntar(msg,onSim){const d=document.createElement('dialog');d.className='rad-dialogo';d.setAttribute('aria-label',msg);
 d.innerHTML='<p>'+esc(msg)+'</p><div class="tr-acoes"><button type="button" class="chip" data-r="nao">Cancelar</button><button type="button" class="chip" data-r="sim">Excluir</button></div>';
 document.body.appendChild(d);const fim=()=>{try{d.remove()}catch(e){radErro(e)}};
 d.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-r]');if(!b)return;const sim=b.dataset.r==='sim';try{d.close()}catch(e){radErro(e)}fim();if(sim)onSim()});
 d.addEventListener('cancel',()=>fim());
 if(typeof d.showModal==='function'){d.showModal();const f=d.querySelector('[data-r="nao"]');if(f)f.focus()}
 else{fim();if(window.confirm(msg))onSim()}}

function radToast(t){let h=document.getElementById('radHud');if(!h){h=document.createElement('div');h.id='radHud';h.className='rad-hud';h.setAttribute('role','status');document.body.appendChild(h)}
 h.innerHTML='<span class="rad-hud-ic" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" focusable="false"><path d="M20 6L9 17l-5-5"/></svg></span><span>'+esc(t)+'</span>';
 h.classList.add('on');clearTimeout(h._t);h._t=setTimeout(()=>h.classList.remove('on'),1600)}

function radMenuContexto(i){const x=RADIO.s.list[i];if(!x)return;document.querySelectorAll('.rad-ctx').forEach(e=>e.remove());
 const era=isFav(x.u);const o=document.createElement('div');o.className='rad-ctx';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-label','Ações da emissora '+(x.n||''));
 o.innerHTML='<div class="rad-ctx-card"><div class="rad-ctx-prev"><span class="rad-ctx-logo" aria-hidden="true">'+(x.img?'<span style="background-image:url(\''+esc(x.img)+'\')"></span>':esc((x.n||'Em').slice(0,2).toUpperCase()))+'</span><span class="rad-ctx-txt"><b>'+esc(x.n||'Emissora')+'</b><span class="sub">'+esc(x.g||'')+'</span></span></div><button type="button" class="rad-ctx-op" data-ctx="tocar">Tocar agora</button><button type="button" class="rad-ctx-op" data-ctx="sonoPick">Definir temporizador…</button><button type="button" class="rad-ctx-op" data-ctx="sonoCancel">Cancelar temporizador</button><button type="button" class="rad-ctx-op" data-ctx="histRem">Remover do histórico</button><button type="button" class="rad-ctx-op" data-ctx="favSobe">Mover para cima nas favoritas</button><button type="button" class="rad-ctx-op" data-ctx="favDesce">Mover para baixo nas favoritas</button><button type="button" class="rad-ctx-op" data-ctx="sonoMais">Estender temporizador em 15 min</button><button type="button" class="rad-ctx-op" data-ctx="fav">'+(era?'Remover dos favoritos':'Adicionar aos favoritos')+'</button><button type="button" class="rad-ctx-op" data-ctx="radExcluir">Excluir da minha lista</button><button type="button" class="rad-ctx-op" data-ctx="radShare">Compartilhar emissora</button><button type="button" class="rad-ctx-op" data-ctx="radCast">Enviar para outro aparelho</button><button type="button" class="rad-ctx-op" data-ctx="radFila">Tocar em seguida</button><button type="button" class="rad-ctx-op" data-ctx="radQual">Trocar qualidade (principal/alternativa)</button><button type="button" class="rad-ctx-op rad-ctx-cancel" data-ctx="fechar">Cancelar</button></div>';
 radMenuEnxuga(o,x,i);document.body.appendChild(o);const origem=document.activeElement;const primeiro=o.querySelector('button');if(primeiro)primeiro.focus();
 const tecla=e=>{if(e.key==='Escape'){e.preventDefault();fechar();return}if(e.key==='Tab'){const f=[...o.querySelectorAll('button')];if(!f.length)return;const k=f.indexOf(document.activeElement);if(e.shiftKey&&k<=0){e.preventDefault();f[f.length-1].focus()}else if(!e.shiftKey&&(k===f.length-1||k<0)){e.preventDefault();f[0].focus()}}};
 const fechar=()=>{o.remove();document.removeEventListener('keydown',tecla,true);if(origem&&origem.focus&&document.contains(origem))origem.focus()};
 document.addEventListener('keydown',tecla,true);
 const abertoEm=Date.now();o.addEventListener('click',e=>{const b=e.target.closest('[data-ctx]');if(!b){if(e.target===o&&Date.now()-abertoEm>400)fechar();return}
  const op=b.dataset.ctx;
  
  if(op==='radQual'){if(!x.u2){radToast('Esta emissora não tem endereço alternativo')}else{x.prefAlt=!x.prefAlt;rdSaveList();radToast(x.prefAlt?'Usando qualidade alternativa':'Usando qualidade principal');if(RADIO.s.i===i)rdPlay(i)}}
  if(op==='radShare'){radCompartilhar(i)}
  if(op==='radCast'){radEnviarOutro()}
  if(op==='radFila'){radFilaAdd(i)}
  if(op==='radExcluir'){radPerguntar('Excluir '+(x.n||'esta emissora')+' da sua lista?',()=>radExcluirEmissora(i))}
  if(op==='fav'){const f=isFav(x.u);toggleFav(i);radToast(f?'Removida dos favoritos':'Adicionada aos favoritos')}
  if(op==='tocar'){const c=document.querySelector('#view .rad-card[data-i="'+i+'"]');if(c)c.click()}
  
  if(op==='sonoCancel')radSonoCancelar();
  if(op==='sonoPick')radSonoEscolher();
  if(op==='sonoMais'){if(radSonoFim>Date.now()){radSonoArmar(radSonoFim+15*60000);radToast('Temporizador estendido em 15 min');view()}else radToast('Nenhum temporizador ativo')}
  if(op==='histRem'){const u=x.u;ls.set('rd_hist',JSON.stringify(radListaLS('rd_hist').filter(q=>q!==u)));radToast('Removida do histórico');view()}
  if(op==='favSobe'||op==='favDesce'){const ok=radFavMover(x.u,op==='favSobe'?-1:1);radToast(ok?'Ordem das favoritas atualizada':'Já está no limite da lista de favoritas');if(ok)view()}
  
   
  fechar()})}

function radItensMais(v){
 v.querySelectorAll('.rad-todas .rad-grid > .rad-card').forEach(c=>{
  if(c.parentElement.classList.contains('rad-item'))return;
  const x=RADIO.s.list&&RADIO.s.list[+c.dataset.i];const nome=x?x.n:'emissora';
  const item=document.createElement('div');item.className='rad-item';c.before(item);item.appendChild(c);
  const m=document.createElement('button');m.type='button';m.className='rad-mais';m.dataset.i=c.dataset.i;m.setAttribute('aria-label','Mais opções de '+nome);m.setAttribute('title','Mais opções');
  m.innerHTML='<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true" focusable="false"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>';
  item.appendChild(m)});
 const mm=v.querySelector('.rad-menu > section.mus-main');
 
 if(mm&&mm.querySelector('.rad-rodape')){mm.appendChild(mm.querySelector('.rad-rodape'))}
}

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

function radAcabamentoDom(v){
 /* R-06: remove atributos id vazios (id="") dos títulos de seção */
 {v.querySelectorAll('[id=""]').forEach(e=>e.removeAttribute('id'))}
 /* Emissoras sem logotipo: iniciais do nome no lugar do ícone */
 v.querySelectorAll('.rad-card[data-i] .rad-logo.sem').forEach(lg=>{const c=lg.closest('.rad-card');const nome=((c&&c.querySelector('b'))||{}).textContent||'';const ini=nome.trim().split(/\s+/).slice(0,2).map(p=>p[0]||'').join('').toUpperCase().slice(0,2)||'?';if(lg.dataset.ini!==ini)lg.dataset.ini=ini});
 /* Agrupa Explorar, Minhas e Gerenciar na barra de navegação (completa o grupo a cada renderização) */
 {const nv=v.querySelector('.rad-menu aside.mus-side .mus-navs');if(nv){const alvo=[...nv.querySelectorAll(':scope > button')].filter(b=>{const t=((b.querySelector('.mus-nav-tx')||{}).textContent||'').trim();return ['Explorar','Minhas','Minhas rádios'].includes(t)});if(alvo.length){let g=nv.querySelector(':scope > .rad-nav-grupo');if(!g){g=document.createElement('div');g.className='rad-nav-grupo';g.setAttribute('role','group');g.setAttribute('aria-label','Explorar, minhas rádios e gerenciar');alvo[0].before(g)}alvo.forEach(b=>{if(b.parentElement!==g)g.appendChild(b)})}}}
 /* Arrastar para reordenar as favoritas */
 /* Modo carro: botão ao lado do título, e estado aplicado a cada renderização */
 {const tit=v.querySelector('.rad-titulo-grande');let bt=v.querySelector('#radCarroBt');const on=ls.get('rd_carro')==='1';if(tit&&!bt){bt=document.createElement('button');bt.id='radCarroBt';bt.type='button';bt.className='chip';bt.dataset.a='radCarro';tit.after(bt)}if(bt){bt.textContent=on?'Sair do modo carro':'Modo carro';bt.setAttribute('aria-pressed',String(on))}radCarroAplicar()}
/* Emissoras parecidas: mesmo gênero ou mesmo país da emissora atual */
 {const ag=v.querySelector('.rad-menu > section.mus-main > .rad-agora');const cur=RADIO.s.i>=0?RADIO.s.i:RADIO.s.cur;const s0=RADIO.s.list[cur];let sec=v.querySelector('#radParecidas');if(!ag||!s0){if(sec)sec.remove()}else{const par=radUnicos(RADIO.s.list.map((x,k)=>[x,k]).filter(([x,k])=>k!==cur&&((x.g&&x.g===s0.g)||(x.pais&&x.pais===s0.pais))&&!radNoAtalho(x))).slice(0,6);if(!par.length){if(sec)sec.remove()}else{const chave=cur+'|'+par.map(q=>q[1]).join(',');if(!sec){sec=document.createElement('section');sec.id='radParecidas';sec.className='rad-parecidas';ag.after(sec)}if(sec.dataset.chave!==chave){sec.dataset.chave=chave;sec.innerHTML='<h2 class="rad-sec-tit">Parecidas com '+esc((s0.n||'esta emissora').slice(0,22))+((s0.n||'').length>22?'…':'')+'</h2><div class="rad-parecidas-lista">'+par.map(([x,k])=>'<button type="button" class="chip" data-a="rpick" data-i="'+k+'" title="'+esc(x.n||'Emissora')+'">'+esc(x.n||'Emissora')+'</button>').join('')+'</div>'}}}}
/* Falhas: a emissora que volta a tocar sai da lista de fora do ar; a pílula mostra "No ar" ou a faixa */
 {const cur=RADIO.s.list[RADIO.s.i];if(cur&&RADIO.s.on&&RADIO.s.st!=='err')radFalhaSet(cur.u,false);const sp=document.querySelector('#radFlutuante .rf-txt span');const no=radNoAr(cur);if(sp&&RADIO.s.on&&RADIO.s.st!=='load'){const t=no?'No ar: '+no:(RADIO.s.faixa||(RADIO.s.on&&RADIO.s.faixaTent?'Esta emissora não informa a faixa':null));if(t&&sp.textContent!==t)sp.textContent=t}}
/* Filtros de país e idioma: marca os que estão ativos */
 v.querySelectorAll('.rad-filtro-pi .chip').forEach(b=>{const f=RADIO.s.filtroPi||{};const on=f[b.dataset.k]===b.dataset.v;b.setAttribute('aria-pressed',String(on));b.classList.toggle('on',on)});
/* Backup: último backup e aviso quando faz mais de 14 dias */
 {const bd=v.querySelector('#radBackupDet');if(bd){let pst=bd.querySelector('.rad-backup-st');if(!pst){pst=document.createElement('p');pst.className='sub rad-backup-st';pst.style.margin='0.375rem 0';const p0=bd.querySelector('p');if(p0)p0.after(pst)}const u=+(ls.get('rd_backup_ok')||0);const dias=u?Math.floor((Date.now()-u)/864e5):-1;const txt=u?('Último backup: '+new Date(u).toLocaleDateString('pt-BR')+(dias>=14?'. Faça um novo backup.':'')):'Nenhum backup feito ainda.';if(pst.textContent!==txt)pst.textContent=txt}}
/* Faixas tocadas: lista com o nome da música e da emissora (atualiza quando a quantidade muda) */
 {const mmF=v.querySelector('.rad-menu > section.mus-main');if(mmF){const fx=radListaLS('rd_faixas');let d=mmF.querySelector('#radFaixasDet');if(!d){d=document.createElement('details');d.className='dt';d.id='radFaixasDet';mmF.appendChild(d)}if(d.dataset.n!==String(fx.length)){d.dataset.n=String(fx.length);d.innerHTML='<summary>Faixas recentes</summary>'+(fx.length?'<ul style="margin:0.5rem 0;padding-left:1.1rem">'+fx.slice(0,15).map(f=>'<li>'+esc(f.t)+' <span class="sub">· '+esc(f.n)+'</span></li>').join('')+'</ul><button type="button" class="chip" data-a="radFaixasLimpar">Limpar faixas</button>':'<p class="sub" style="margin:0.5rem 0">Nenhuma faixa registrada. Aparece quando a emissora envia o nome da música.</p>')}}}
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

 try{}catch(e){radErro(e)}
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
 {const mm1=v.querySelector('.rad-menu > section.mus-main');if(mm1&&!mm1.querySelector('#radHistDet')){const d=document.createElement('details');d.className='dt';d.id='radHistDet';d.innerHTML='<summary>Histórico de buscas</summary><div style="display:flex;flex-wrap:wrap;gap:0.5rem;margin:0.5rem 0 0.75rem"><button type="button" class="chip" data-a="radLimparHist">Limpar tocadas recentes</button><button type="button" class="chip" data-a="radLimparBuscas">Limpar buscas recentes</button></div>';mm1.appendChild(d)}}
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
 v.querySelectorAll('.rad-gen-tabs .chip').forEach(c=>{const g=c.dataset.g||'';const n=g===''?RADIO.s.list.length:(c.textContent.trim()==='Favoritas'?RADIO.s.list.filter(s=>isFav(s.u)).length:RADIO.s.list.filter(s=>(radGeneroBase(s.g))===g).length);c.dataset.cont=String(n)});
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

function radDesktopClaro(){try{return window.matchMedia('(min-width:1025px) and (pointer:fine)').matches}catch(_){return false}}

function radioMenuHtml(){const R=RADIO.s;const L=R.list;const sec=RADIO.s.radSec||'todas';const q=livNorm(S.radBusca||'');const gen=S.radGen||'';
 const generos=[...new Set(L.map(x=>radGeneroBase(x.g)).filter(Boolean))].slice(0,12);
 const resumoGen=generos.slice(0,3).join(', ');
 const ico=(d)=>'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'+d+'</svg>';
 const IC={todas:ico('<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>'),favs:ico('<path d="M12 21s-7-4.5-9.5-9A5.5 5.5 0 0 1 12 6a5.5 5.5 0 0 1 9.5 6c-2.5 4.5-9.5 9-9.5 9z"/>'),gen:ico('<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="7.5" r="1.2"/>'),explorar:ico('<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>'),salvas:ico('<path d="M4 6h16M4 12h16M4 18h10"/>'),config:ico('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>')};
 const itemNav=(k,l,sub)=>'<button type="button" class="mus-nav'+(sec===k?' on':'')+'" data-a="radSec" data-s="'+k+'"'+(sec===k?' aria-current="true"':'')+'><span class="mus-nav-ic">'+IC[k]+'</span><span class="mus-nav-tx">'+l+(sub?'<span class="mus-nav-sub">'+esc(sub)+'</span>':'')+'</span></button>';
 const nav=[['favs','Estações favoritas',''],['todas','Todas as estações',''],['gen','Gêneros',resumoGen],['explorar','Explorar',''],['salvas','Minhas rádios','']].map(([k,l,sub])=>itemNav(k,l,sub)).join('')+'<button type="button" class="mus-nav" data-a="redit"><span class="mus-nav-ic">'+IC.config+'</span><span class="mus-nav-tx">Configurações</span></button>';
 const titulo={todas:'Todas as estações',favs:'Estações favoritas',gen:'Gêneros',explorar:'Explorar',salvas:'Minhas rádios',ouvidas:'Ouvidas recentemente'}[sec]||'';
 let corpo='';
 if(sec==='explorar')corpo=rsBox()+rsTopBoxHtml();
 else if(sec==='salvas')corpo=savedBox();
 else{let itens=L.map((x,i)=>[x,i]);
  if(sec==='favs')itens=itens.filter(([x])=>isFav(x.u));if(sec==='ouvidas'){const h=radListaLS('rd_hist');const rank=([x,i])=>{const k=h.indexOf(x.u);if(k>=0)return k;const k2=h.indexOf(rdName(i));return k2>=0?k2:1e9};itens=itens.filter(p=>rank(p)<1e9).sort((a,b)=>rank(a)-rank(b))}
  if(sec==='gen'&&gen)itens=itens.filter(([x])=>radGeneroBase(x.g)===gen);
  if(q)itens=itens.filter(([x])=>livNorm((x.n||'')+' '+(x.g||'')).includes(q));itens=radOrdenaOcultar(itens);
  {const fpi=RADIO.s.filtroPi||{};const ks=Object.keys(fpi);if(ks.length)itens=itens.filter(([x])=>ks.every(k=>((x[k]||'').trim())===fpi[k]));}
  const chips=sec==='explorar'||sec==='salvas'?'':'<div class="rad-chips" role="group" aria-label="Filtrar por gênero">'+(()=>{const lista=['',...generos];const extra=lista.length>7&&!RADIO.s.genTodos;let vis=extra?lista.slice(0,6):lista;if(extra&&gen&&!vis.includes(gen))vis=[...vis.slice(0,5),gen];return vis.map(g=>'<button type="button" class="chip'+(g===gen?' on':'')+'" data-a="radGen" data-g="'+esc(g)+'" title="'+esc(radSubgeneros(g))+'" aria-pressed="'+(g===gen)+'">'+esc(g||'Todos os gêneros')+'</button>').join('')+(lista.length>7?'<button type="button" class="chip" data-a="radGenMais" aria-expanded="'+(!!RADIO.s.genTodos)+'">'+(RADIO.s.genTodos?'Mostrar menos gêneros':'Ver todos os gêneros ('+(lista.length-1)+')')+'</button>':'')})()+'</div>';
  const vazio=sec==='favs'&&!itens.length?'<p class="sub">Nenhuma estação favorita ainda. Toque em ♡ na tela de reprodução para favoritar.</p>':'';
  corpo='<p class="sub" style="margin:0 0 0.5rem">'+itens.length+' estaç'+(itens.length===1?'ão':'ões')+'</p>'+(RADIO.s.list.some(x=>radFalhas().includes(x.u))?'<div class="rad-chips"><button type="button" class="chip" data-a="radOcultarFora" aria-pressed="'+(radOcultarFora()?'true':'false')+'">Ocultar emissoras fora do ar</button></div>':'')+(sec==='favs'&&itens.length?'<div class="rad-chips"><button type="button" class="chip" data-a="radExportM3u">Exportar favoritas (.m3u)</button></div>':'')+vazio+(sec==='todas'&&!q&&!gen?radTodasHtml(itens,chips):radGradeHtml(itens)+chips)}
 return '<div class="mus-menu rad-menu"><aside class="mus-glass mus-side" aria-label="Rádio"><h2 class="mus-h">Rádio</h2><nav class="mus-navs">'+nav+'</nav>'+'</aside><section class="mus-glass mus-main" aria-label="'+esc(titulo)+'"><div class="rad-head"><h3 class="mus-h">'+esc(titulo)+'</h3><div class="rad-search"><label class="sr" for="radBuscaQ">Buscar emissora</label><input id="radBuscaQ" type="search" value="'+esc(S.radBusca||'')+'" placeholder="Buscar por nome, gênero ou cidade" data-a="radBusca"></div></div>'+corpo+'</section></div>'}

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

function rdExpMais(){const st=S.rdExp;if(!st)return;const out=$('#rdExpRes');if(!out)return;st.off+=20;
 rbFetch(Object.assign({},st.par,{offset:String(st.off)})).then(r=>{const vis=new Set(RADIO.s.list.map(x=>x.u));const itens=(Array.isArray(r)?r:[]).filter(x=>{const u=String(x.url_resolved||x.url||'').replace(/^http:/i,'https:');if(!/^https:\/\/\S+$/i.test(u)||vis.has(u))return false;vis.add(u);x._u=u;return true});
  const ul=out.querySelector('ul');if(!ul||!itens.length){say('Não há mais resultados');return}
  ul.insertAdjacentHTML('beforeend',itens.map(x=>'<li style="display:flex;justify-content:space-between;gap:0.5rem;align-items:center"><span style="min-width:0;overflow-wrap:anywhere"><b>'+esc(String(x.name||'Rádio').trim().slice(0,40))+'</b></span><button type="button" class="chip" data-a="rdexpadd" data-u="'+esc(x._u)+'" data-n="'+esc(String(x.name||'Rádio').trim().slice(0,40))+'" data-img="">Adicionar</button></li>').join(''))}).catch(()=>{})}

/* Menu de ações da emissora: só mostra o que faz sentido agora (estado da emissora, favoritas, histórico, temporizador e recursos do navegador) */
function radMenuEnxuga(o,x,i){
 const oculta=(ctx)=>{const b=o.querySelector('[data-ctx="'+ctx+'"]');if(b)b.remove()};
 const tocando=!!(RADIO.s.on&&RADIO.s.i===i);
 if(tocando)oculta('tocar');
 if(!isFav(x.u)){oculta('favSobe');oculta('favDesce')}
 if(!radListaLS('rd_hist').includes(x.u))oculta('histRem');
 if(!(radSonoFim>Date.now())){oculta('sonoMais');oculta('sonoCancel')}
 if(!x.u2)oculta('radQual');
 const airplay=(RA&&(typeof RA.webkitShowPlaybackTargetPicker==='function'||(RA.remote&&typeof RA.remote.prompt==='function')));
 if(!airplay)oculta('radCast');
}

/* Parecidas não repete o que já aparece nos atalhos (favoritas e ouvidas recentes) */
function radNoAtalho(x){return isFav(x.u)||radListaLS('rd_hist').slice(0,8).includes(x.u)}
/* Subgêneros de um gênero base, para o tooltip do chip (ex.: Lo-fi → "Lo-fi · beats, Lo-fi · foco") */
function radSubgeneros(b){const s=new Set();(RADIO.s.list||[]).forEach(x=>{const g=String(x.g||'').split(',')[0].trim();if(g&&g!==b&&radGeneroBase(g)===b)s.add(g)});return [...s].join(', ')}

