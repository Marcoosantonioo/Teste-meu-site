// Funções de nível superior movidas de notch.js (seções: Agrupamento: Utilidades e bem-estar (Ferramentas, Bem-estar, Links e busca); Dispositivo: computador, tablet ou celular (escolha na primeira abertura, trocável em Ajustes); Diário: página separada (diario.html), carregada dentro da aba; Diário: sincronização com o OneDrive (arquivo diario.json na pasta do aplicativo); Integrações: wger (instruções do treino), Google Books (cadastro de livro) e ntfy (avisos no celular); Escuta entre dispositivos (OneDrive, pasta do aplicativo); Música: fundo com a cor média da capa (estilo CarPlay); Rádio: fundo com a cor média do logotipo da emissora; Meu dia: linha do tempo editável, com treino selecionável; Livros: arquivos em partes, lista e andamento de leitura sincronizados entre aparelhos; Meu dia: concluído por item e por dia; Música: pesquisa de música/playlist e sugestões que mudam com o gênero da faixa; Backup dos livros sem conta: baixa uma cópia de cada arquivo; Música: histórico de pesquisa, fila, rádios favoritas; Compartilhar pelo sistema (tarefa, nota e compromisso); Meu dia: sincronizado entre aparelhos (OneDrive, pasta do aplicativo); Aparelho: bateria baixa, tela acesa, última aba, modo noturno agendado; Última aba e rolagem; Estatísticas de uso (apenas neste aparelho); Calculadora de tempo; Lixeira: 30 dias para recuperar tarefas, notas e cartões; Bem-estar: registro de peso com média móvel de 7 dias; Alarme de postura: lembrar de levantar e alongar; Casa: listas de compras, estoque doméstico e manutenção recorrente).
// Só declaram funções; nada executa aqui. Carregado antes de notch.js.
function grupoView(){const sec=S.grupoSec||'ferr';const secoes=[['ferr','Ferramentas'],['bem','Bem-estar'],['links','Links e busca']];
 const nav=secoes.map(([k,l])=>'<button type="button" class="mus-nav'+(sec===k?' on':'')+'" data-a="grupoSec" data-s="'+k+'"'+(sec===k?' aria-current="true"':'')+'><span class="mus-nav-tx">'+l+'</span></button>').join('');
 const corpo=sec==='bem'?bemView():sec==='links'?'<div style="display:flex;flex-direction:column;gap:0.75rem"><div id="linksSec">'+linksView()+'</div><div id="buscaSec" style="border-top:1px solid rgba(255,255,255,.14);padding-top:0.75rem">'+buscaView()+'</div></div>':utilView();
 return '<section class="mus-root grupo-root npc" aria-label="Utilidades e bem-estar" style="background:linear-gradient(160deg,#2a2a33 0%,#0b0b0d 100%)"><div class="mus-menu"><aside class="mus-glass mus-side" aria-label="Seções"><h2 class="mus-h">Utilidades</h2><nav class="mus-navs">'+nav+'</nav></aside><section class="mus-glass mus-main">'+corpo+'</section></div></section>'}

function dispAtual(){return ls.get('dispositivo')||''}

function dispAplicar(d){const n=document.getElementById('notch');DISP_OPCOES.forEach(([k])=>{if(n)n.classList.remove('dev-'+k);document.body.classList.remove('dev-'+k)});if(d){if(n)n.classList.add('dev-'+d);document.body.classList.add('dev-'+d)}}

function dispSugerido(){const w=window.innerWidth,toque=window.matchMedia&&window.matchMedia('(pointer:coarse)').matches;if(w<=640)return 'celular';if(toque&&w<=1200)return 'tablet';return 'computador'}

function dispSalvar(d){if(!DISP_OPCOES.some(o=>o[0]===d))return;ls.set('dispositivo',d);dispAplicar(d)}

function dispEscolhaInicial(){if(dispAtual()){dispAplicar(dispAtual());return}
 const sug=dispSugerido();const ov=document.createElement('div');ov.id='dispOverlay';ov.className='disp-overlay';
 ov.innerHTML='<div class="disp-caixa" role="dialog" aria-modal="true" aria-labelledby="dispTitulo"><h2 id="dispTitulo" class="disp-titulo">Em qual aparelho você vai usar o painel?</h2><p class="disp-sub">Isso ajusta o layout. Você pode trocar depois em Ajustes.</p><div class="disp-opcoes">'+DISP_OPCOES.map(([k,l,d])=>'<button type="button" class="disp-btn" data-disp="'+k+'"><b>'+l+'</b><span>'+d+'</span>'+(k===sug?'<em>Sugerido</em>':'')+'</button>').join('')+'</div></div>';
 document.body.appendChild(ov);const primeiro=ov.querySelector('[data-disp="'+sug+'"]')||ov.querySelector('button');if(primeiro)primeiro.focus();
 ov.addEventListener('click',e=>{const b=e.target.closest('[data-disp]');if(!b)return;dispSalvar(b.dataset.disp);ov.remove();view()})}

function dispAjusteDom(){const v=$('#view');if(!v||v.querySelector('#dispdet'))return;const atual=dispAtual();
 v.insertAdjacentHTML('beforeend','<details class="dt" id="dispdet" style="margin-top:0.75rem"><summary>Dispositivo e layout</summary><fieldset class="disp-campos"><legend>Layout para este navegador</legend>'+DISP_OPCOES.map(([k,l,d])=>'<label class="disp-linha"><input type="radio" name="dispRadio" value="'+k+'"'+(atual===k?' checked':'')+'> <span><b>'+l+'</b> · '+d+'</span></label>').join('')+'</fieldset><div class="tr-acoes"><button type="button" class="chip" data-a="dispSalvar">Aplicar layout</button></div></details>')}

function diarioView(){return '<section class="diario-root" aria-label="Diário">'+
 '<div class="diario-top"><h2 class="tr-h">Diário</h2><a class="chip" href="diario.html" target="_blank" rel="noopener">Abrir em nova aba</a></div>'+'<div class="sub" role="status" style="margin:0.25rem 0 0.5rem;display:flex;gap:0.5rem;align-items:center;flex-wrap:wrap"><span>'+esc(diarioEstadoSync())+'</span><button type="button" class="chip" data-a="diarioSincAgora">Sincronizar agora</button></div>'+
 '<iframe class="diario-frame" src="diario.html" title="Diário" loading="lazy"></iframe>'+
 '</section>'}

function navBaixoMontar(){const v=document.getElementById('view');if(!v)return;
 if(!NAV_REF.back)NAV_REF.back=document.getElementById('back');if(!NAV_REF.fwd)NAV_REF.fwd=document.getElementById('fwd');
 if(!NAV_REF.w){NAV_REF.w=document.createElement('div');NAV_REF.w.id='navBaixo';NAV_REF.w.className='nav-baixo'}
 const w=NAV_REF.w;
 if(NAV_REF.back&&NAV_REF.back.parentElement!==w)w.appendChild(NAV_REF.back);
 if(NAV_REF.fwd&&NAV_REF.fwd.parentElement!==w)w.appendChild(NAV_REF.fwd);
 if(v.lastElementChild!==w)v.appendChild(w)}

function musAjustesBarra(){document.querySelectorAll('#view .mus-bar').forEach(b=>{const vol=b.querySelector(':scope > .mus-vol');if(!vol)return;
 vol.dataset.a='musVolAtalho';vol.setAttribute('aria-label','Volume');vol.setAttribute('title','Volume');vol.setAttribute('aria-expanded',String(!!S.musVolOpen));
 if(!b.querySelector('#musDevBtn')){const d=document.createElement('button');d.type='button';d.id='musDevBtn';d.className='mus-ico';d.dataset.a='devtoggle';const act=(S.devs||[]).find(x=>x.is_active);
  d.setAttribute('aria-label','Escolher aparelho'+(act?': '+act.name:''));d.setAttribute('title','Escolher aparelho');d.innerHTML=ic('dev');vol.parentElement.insertBefore(d,vol)}})}

function musCurtidasFixo(){document.querySelectorAll('#view button[data-id="curtidas"]').forEach(b=>{b.dataset.a='musCurtidas';b.removeAttribute('data-uri')})}

function transpAjustes(){const n=document.getElementById('notch');if(!n)return;const red=ls.get('ui_reduzir_transp')==='1';n.classList.toggle('reduzir-transp',red);
 if(S.tab!=='set')return;const v=$('#view');if(!v||v.querySelector('#transpBox'))return;
 const box=document.createElement('details');box.id='transpBox';box.className='dt';box.style.marginTop='0.75rem';
 box.innerHTML='<summary>Aparência</summary><label style="display:flex;gap:0.6rem;align-items:center;margin:0.5rem 0;cursor:pointer"><input type="checkbox" id="transpRed"'+(red?' checked':'')+'> <span>Reduzir transparência do vidro</span></label><p class="sub" style="margin:0">Deixa as superfícies mais opacas, para melhorar a leitura.</p>';
 v.appendChild(box);box.querySelector('#transpRed').addEventListener('change',e=>{ls.set('ui_reduzir_transp',e.target.checked?'1':'0');transpAjustes()})}

function corHexRgba(h,a){const n=parseInt(h.slice(1),16);return 'rgba('+(n>>16&255)+','+(n>>8&255)+','+(n&255)+','+a+')'}

function corLuminancia(h){const n=parseInt(h.slice(1),16);const r=n>>16&255,g=n>>8&255,b=n&255;return (0.299*r+0.587*g+0.114*b)/255}

function corAplicar(){const n=document.getElementById('notch');if(!n)return;
 const bg=ls.get('app_cor_fundo'),fg=ls.get('app_cor_letra');
 if(bg){n.style.setProperty('--app-bg',bg);n.style.setProperty('--rad-vidro',corHexRgba(bg,0.55));n.style.setProperty('--rad-vidro-forte',corHexRgba(bg,0.75));n.style.setProperty('--rad-vidro-borda',corHexRgba(corLuminancia(bg)>0.6?'#000000':'#ffffff',0.22))}
 else{['--app-bg','--rad-vidro','--rad-vidro-forte','--rad-vidro-borda'].forEach(v=>n.style.removeProperty(v))}
 /* sem letra escolhida, a cor da letra acompanha o fundo para manter o contraste */
 const letra=fg||(bg?(corLuminancia(bg)>0.6?'#1d1d1f':'#f5f5f7'):null);
 if(letra){n.style.setProperty('--rad-texto',letra);n.style.setProperty('--rad-texto-2',corHexRgba(letra,0.82))}
 else{n.style.removeProperty('--rad-texto');n.style.removeProperty('--rad-texto-2')}
 /* o fundo de imagem (versões anteriores) é removido */
 ls.del('mus_bg');ls.del('rd_fundo');
 document.querySelectorAll('.mus-fundo-ctl').forEach(e=>e.remove());
}

function corAjustes(){if(S.tab!=='set')return;const v=$('#view');if(!v||v.querySelector('#corBox'))return;
 const bg=ls.get('app_cor_fundo'),fg=ls.get('app_cor_letra');
 const box=document.createElement('details');box.id='corBox';box.className='dt';box.open=true;box.style.marginTop='0.75rem';
 const sw=(lista,ativa,rot,chave)=>lista.map(([nome,hex])=>'<button type="button" class="chip" data-cor-'+chave+'="'+hex+'" aria-label="'+rot+': '+nome+'" title="'+nome+'" aria-pressed="'+(ativa===hex)+'" style="width:44px;min-height:40px;padding:0;background:'+hex+';border:2px solid '+(ativa===hex?'#111':'rgba(0,0,0,.2)')+'"></button>').join('');
 box.innerHTML='<summary>Cor de fundo e da letra</summary>'+
  '<p class="sub" style="margin:0.5rem 0 0.25rem">Cor de fundo</p><div style="display:flex;gap:8px;flex-wrap:wrap">'+sw(COR_FUNDO_PRESETS,bg,'Cor de fundo','fundo')+'</div>'+
  '<div style="display:flex;gap:8px;align-items:center;margin:8px 0;flex-wrap:wrap"><label class="sub">Outra cor <input type="color" id="corFundoOutra" value="'+(bg||'#1e2430')+'"></label><button type="button" class="chip" data-cor-reset="fundo">Cor padrão</button></div>'+
  '<p class="sub" style="margin:0.75rem 0 0.25rem">Cor da letra</p><div style="display:flex;gap:8px;flex-wrap:wrap">'+sw(COR_LETRA_PRESETS,fg,'Cor da letra','letra')+'</div>'+
  '<div style="display:flex;gap:8px;align-items:center;margin:8px 0;flex-wrap:wrap"><label class="sub">Outra cor <input type="color" id="corLetraOutra" value="'+(fg||'#2b1f24')+'"></label><button type="button" class="chip" data-cor-reset="letra">Cor padrão da letra</button></div>'+
  '<p class="sub" style="margin:0">As cores ficam salvas neste aparelho. Sem escolher a letra, ela acompanha o fundo para manter o contraste.</p>';
 v.appendChild(box);
 box.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.corFundo){ls.set('app_cor_fundo',b.dataset.corFundo);corAplicar();view()}
  else if(b.dataset.corLetra){ls.set('app_cor_letra',b.dataset.corLetra);corAplicar();view()}
  else if(b.dataset.corReset==='fundo'){ls.del('app_cor_fundo');corAplicar();view()}
  else if(b.dataset.corReset==='letra'){ls.del('app_cor_letra');corAplicar();view()}});
 box.querySelector('#corFundoOutra').addEventListener('change',e=>{ls.set('app_cor_fundo',e.target.value);corAplicar();view()});
 box.querySelector('#corLetraOutra').addEventListener('change',e=>{ls.set('app_cor_letra',e.target.value);corAplicar();view()});
}

function musExtrasDom(){
 const nt=document.getElementById('notch');const v=document.getElementById('view');if(!nt||!v)return;
 /* 2 · grupos na lateral: Biblioteca, Descobrir e Fila */
 const nav=v.querySelector('.mus-side nav.mus-navs');
 if(nav){[['Biblioteca',['adicionadas','albuns','musicas','artistas','playlists','podcasts','fila']],['Descobrir',['novos','recentes','estatisticas']]].forEach(([nome,chaves])=>{
   const primeiro=chaves.map(k=>nav.querySelector('[data-s="'+k+'"]')).find(Boolean);if(!primeiro)return;
   if(!nav.querySelector('.mus-nav-grupo-tit[data-g="'+nome+'"]')){const t=document.createElement('div');t.className='mus-nav-grupo-tit';t.dataset.g=nome;t.setAttribute('role','presentation');t.textContent=nome;primeiro.before(t)}})}
 /* Campo de busca do Spotify: fica na lateral, acima de "Adicionadas". No computador, dentro do grupo Biblioteca;
    no celular, acima da faixa de chips, para não empurrar os chips para fora da tela. Os resultados ficam no conteúdo. */
 {const linhaBusca=document.querySelector('#spBusca > div');const aside=v.querySelector('.mus-side');const nvB=aside&&aside.querySelector('nav.mus-navs');const alvoB=nvB&&nvB.querySelector('[data-s="adicionadas"]');
  if(linhaBusca&&aside&&nvB&&alvoB){let w=document.getElementById('spBuscaSide');if(!w){w=document.createElement('div');w.id='spBuscaSide';w.className='mus-busca-side';w.setAttribute('role','group');w.setAttribute('aria-label','Pesquisar no Spotify')}
   const celular=!!(window.matchMedia&&window.matchMedia('(max-width:640px)').matches);
   if(celular){if(w.parentElement!==aside||w.nextElementSibling!==nvB)nvB.before(w)}
   else{if(w.parentElement!==nvB||w.nextElementSibling!==alvoB)alvoB.before(w)}
   if(linhaBusca.parentElement!==w)w.appendChild(linhaBusca);const histB=document.getElementById('spHist');if(histB&&histB.parentElement!==w)w.appendChild(histB);const resB=document.getElementById('spBuscaRes'),secB=document.getElementById('spBusca');if(resB&&secB&&resB.parentElement!==secB)secB.appendChild(resB)}}
 /* Fila dentro de Biblioteca: o item da lateral fica depois de Podcasts e a seção FILA vai para o painel da biblioteca */
 if(nav){nav.querySelectorAll('.mus-nav-grupo-tit[data-g="Fila"]').forEach(x=>x.remove());const bFila=nav.querySelector('[data-s="fila"]'),bPod=nav.querySelector('[data-s="podcasts"]');if(bFila&&bPod&&bPod.nextElementSibling!==bFila)bPod.after(bFila)}
 {const secF=document.getElementById('spFila')&&document.getElementById('spFila').closest('section.mus-grupo');const painel=v.querySelector('.mus-main');if(secF&&painel&&!painel.contains(secF))painel.appendChild(secF)}
 /* Estações e paradas: seção no topo de Descobrir, antes de "Sugestões de playlists" */
 {const sug=document.getElementById('spSug');if(sug&&S.tok){let sec=document.getElementById('spEst');if(!sec){sec=document.createElement('section');sec.id='spEst';sec.className='sp-est';sug.before(sec)}
   if(!S.spEst){spEstCarregar().then(()=>{if(S.tab==='music')view()})}else{const k=String(S.spEst.at);if(sec.dataset.k!==k){sec.dataset.k=k;sec.innerHTML=spEstHtml()}}}}
 /* 4 · poucos itens na grade: viram lista de linhas */
 const grid=v.querySelector('.mus-grid');
 if(grid){const n=grid.querySelectorAll(':scope > .mus-card').length;const quer=n>0&&n<=4;if(grid.classList.contains('mus-lista-linhas')!==quer)grid.classList.toggle('mus-lista-linhas',quer)}
 /* 5 · "Tocando em" passa para dentro da barra do player; 7 · tempo fica abaixo do título */
 const bar=document.querySelector('.mus-bar');
 if(bar){const txt=bar.querySelector('.mus-barra-txt');if(txt){const sd=document.getElementById('sdevtxt');if(sd&&!txt.contains(sd))txt.appendChild(sd);const tp=bar.querySelector('.mus-tempo');if(tp&&!txt.contains(tp))txt.appendChild(tp)}}
 /* 11 · marca de "botões secundários abertos" no celular */
 nt.classList.toggle('mus-bar-abre',!!S.musBarAbre);
}

function musLayoutTela(){musExtrasDom();const nt=document.getElementById('notch');if(nt)nt.classList.toggle('mus-sem-sessao',S.tab==='music'&&!S.tok);const v=document.getElementById('view');if(!v||S.tab!=='music')return;
 const h1=v.querySelector('h1'),sp=v.querySelector('.sp-box');
 if(h1&&sp&&h1.nextElementSibling!==sp)h1.after(sp);
 const dets=[...v.querySelectorAll('details.dt')];
 if(dets.length&&!v.querySelector('.mus-grupo')){
  const grupos=[['Fila',['Buscar e adicionar à fila','Próximas na fila']],['Descobrir',['Sugestões de playlists','Mais ouvidos','Faixas salvas','Histórico de faixas']],['Opções e letra',['Mais opções','Letra']]];
  grupos.forEach(([titulo,nomes])=>{const itens=dets.filter(d=>{const s=d.querySelector('summary');return s&&nomes.includes(s.textContent.trim())});if(!itens.length)return;const g=document.createElement('section');g.className='mus-grupo';g.innerHTML='<h2 class="mus-grupo-tit">'+titulo+'</h2>';itens[0].before(g);itens.forEach(d=>g.appendChild(d))});
 }}

function musCapaNaCapsula(){/* a capa e o progresso ficam como filhos diretos da barra (layout em uma linha) */}

function diarioLer(k,fallback){try{const v=JSON.parse(localStorage.getItem(k)||'null');return v===null?fallback:v}catch(_){return fallback}}

function diarioMesclar(loc,rem){
 const r=mesclaRegistros(loc.registros||[],rem.registros||[],{validar:x=>!!(x&&x.id),dispositivoLocal:dispositivoLocal()});const registros=r.lista.sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time));
 const lix={};[...(loc.lixeira||[]),...(rem.lixeira||[])].forEach(t=>{if(t&&t.entry&&t.entry.id&&!lix[t.entry.id])lix[t.entry.id]=t});
 const cfg=Object.assign({},rem.config||{},loc.config||{});
 DIARIO_CONFIG_LOCAL.forEach(k=>{if(loc.config&&loc.config[k]!==undefined)cfg[k]=loc.config[k];else delete cfg[k]});
 return {registros,lixeira:Object.values(lix),config:cfg,deOutroAparelho:r.deOutroAparelho}}

function diarioEstadoSync(){const _er=ls.get('diario_sync_erro');if(_er&&msOn())return 'Última sincronização falhou: '+_er+'.';if(!msOn())return 'Conecte a Microsoft em Ajustes para sincronizar entre aparelhos.';if(!ls.get('diario_senha'))return 'Defina a senha de sincronização em Ajustes para sincronizar.';const t=+(ls.get('diario_sync_ok')||0);return t?'Sincronizado às '+new Date(t).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'}):'Ainda não sincronizado.'}

function diarioAbrirSync(){if(!msOn()||!ls.get('diario_senha'))return;if(window._diarioUlt&&Date.now()-window._diarioUlt<60000)return;window._diarioUlt=Date.now();diarioSyncNuvem(true)}

/* Motivo da última falha da sincronização do Diário. Fica visível no estado da sincronização, inclusive quando a falha é automática e silenciosa. */
function diarioErro(t){ls.set('diario_sync_erro',t)}
async function diarioSyncNuvem(auto,opt){
 if(!msOn()||window._diarioBusy)return;window._diarioBusy=true;
 try{if(!await msEnsure()){diarioErro('a conta Microsoft precisa ser conectada de novo');return}
  const senha=ls.get('diario_senha');const senhaLer=(opt&&opt.senhaAnterior)||senha;
  if(!senha){diarioErro('falta a senha de sincronização neste aparelho');if(!auto)say('Defina a senha de sincronização do Diário em Ajustes');return}
  const loc={registros:diarioLer(DIARIO_CHAVES.registros,[]),config:diarioLer(DIARIO_CHAVES.config,{}),lixeira:diarioLer(DIARIO_CHAVES.lixeira,[])};
  const r=await gj(DIARIO_CAMINHO);
  if(!r.ok&&r.status!==404){diarioErro('a nuvem respondeu com erro '+r.status);if(!auto)say('Não foi possível sincronizar o Diário');return}
  let rem={};
  if(r.ok&&r.j&&typeof r.j==='object'){
   if(r.j.enc){
    try{rem=JSON.parse(await bkDecifrarTxt(r.j,senhaLer))}
    catch(_){diarioErro('a senha deste aparelho não é a mesma usada na nuvem');if(!auto)say('A senha deste aparelho não corresponde à usada na nuvem. O Diário não foi alterado.');return}
   }else rem=r.j; // versão anterior, sem criptografia: é lida e regravada cifrada
  }
  const m=diarioMesclar(loc,rem);
  localStorage.setItem(DIARIO_CHAVES.registros,JSON.stringify(m.registros));
  localStorage.setItem(DIARIO_CHAVES.lixeira,JSON.stringify(m.lixeira));
  localStorage.setItem(DIARIO_CHAVES.config,JSON.stringify(m.config));
  if(m.deOutroAparelho&&m.deOutroAparelho.length)say(m.deOutroAparelho.length+' lançamento(s) do diário foram editados em outro aparelho e atualizados aqui.');
  const payload=JSON.stringify({registros:m.registros,lixeira:m.lixeira,config:Object.fromEntries(Object.entries(m.config).filter(([k])=>!DIARIO_CONFIG_LOCAL.includes(k)))});
  const cifrado=await bkCifrarTxt(payload,senha);
  const w=await gj(DIARIO_CAMINHO,{method:'PUT',body:cifrado,headers:{'Content-Type':'application/json'}});
  if(w.ok){ls.set('diario_sync_ok',String(Date.now()));ls.set('diario_sync_erro','')}else{diarioErro('não foi possível enviar as alterações para a nuvem');if(!auto)say('Não foi possível enviar o Diário')}
 }catch(e){logErr('diario sync: '+(e&&e.message))}finally{window._diarioBusy=false}}

function diarioSenhaDom(){const v=$('#view');if(!v||S.tab!=='set'||v.querySelector('#diarioSenha'))return;
 const box=document.createElement('details');box.id='diarioSenha';box.className='dt';box.style.marginTop='0.75rem';
 box.innerHTML='<summary>Senha da sincronização do Diário</summary><p class="sub" style="margin:0.4rem 0">O Diário é enviado ao OneDrive já cifrado com esta senha. Use a mesma senha em todos os aparelhos. Sem ela, o conteúdo não pode ser lido, nem por você.</p><button type="button" class="chip" id="diarioSenhaBtn">Definir ou trocar senha</button>';
 v.querySelector('details#bkCifrado')?.after(box)||v.appendChild(box);
 box.querySelector('#diarioSenhaBtn').addEventListener('click',diarioSenhaDefinir)}

async function diarioTestarSenha(senha){
 const r=await gj(DIARIO_CAMINHO);
 if(!r.ok){return r.status===404}
 if(!(r.j&&typeof r.j==='object'&&r.j.enc))return true;
 try{await bkDecifrarTxt(r.j,senha);return true}catch(_){return false}}

async function diarioSenhaDefinir(){
 if(!window.crypto||!crypto.subtle){say('Este navegador não suporta criptografia');return}
 const atual=ls.get('diario_senha');let senhaAnt=null;
 if(atual){
  senhaAnt=prompt('Digite a senha ATUAL da sincronização do Diário.');
  if(!senhaAnt)return;
  if(msOn()){if(!await diarioTestarSenha(senhaAnt)){say('A senha atual não confere com a usada na nuvem. Nada foi alterado.');return}}
  else if(senhaAnt!==atual){say('A senha atual não confere. Nada foi alterado.');return}
 }
 const s1=prompt('Digite a NOVA senha (mínimo de 10 caracteres). Guarde-a: sem ela o Diário na nuvem não pode ser lido.');
 if(!s1)return;if(s1.length<10){say('A senha precisa ter pelo menos 10 caracteres');return}
 const s2=prompt('Repita a nova senha');if(s2!==s1){say('As senhas não coincidem');return}
 ls.set('diario_senha',s1);say('Senha definida neste aparelho');
 diarioSyncNuvem(false,{senhaAnterior:senhaAnt});
}

function htmlTexto(h){return String(h||'').replace(/<br\s*\/?>/gi,' ').replace(/<[^>]+>/g,'').replace(/&nbsp;/g,' ').replace(/\s+/g,' ').trim()}

function wgerCache(){try{const o=JSON.parse(ls.get('wger_cache')||'{}');return o&&typeof o==='object'?o:{}}catch(_){return {}}}

async function wgerBuscar(nome){const cache=wgerCache();if(cache[nome])return cache[nome];
 const termo=WGER_TERMOS[nome]||nome;
 const r=await fetch('https://wger.de/api/v2/exercise/search/?language=english&term='+encodeURIComponent(termo));
 if(!r.ok)throw new Error('wger '+r.status);
 const j=await r.json();const sug=(j.suggestions||[])[0];if(!sug||!sug.data||!sug.data.id)return null;
 const r2=await fetch('https://wger.de/api/v2/exerciseinfo/'+sug.data.id+'/');if(!r2.ok)throw new Error('wger '+r2.status);
 const info=await r2.json();const tr=(info.translations||[]).find(t=>t.language===2)||(info.translations||[])[0]||{};
 const out={nome,descricao:htmlTexto(tr.description),musculos:(info.muscles||[]).map(m=>m.name_en||m.name).filter(Boolean)};
 const c=wgerCache();c[nome]=out;ls.set('wger_cache',JSON.stringify(c));return out}

function wgerBloco(ex){const v=S.wgerView;
 if(!v||v.nome!==ex)return '<div class="tr-acoes" style="margin:0 0 0.5rem"><button type="button" class="chip" data-a="wgerVer" data-ex="'+esc(ex)+'">Ver instruções (wger)</button></div>';
 if(v.estado==='carregando')return '<p class="sub" role="status" style="margin:0 0 0.5rem">Carregando instruções…</p>';
 if(v.estado==='erro')return '<p class="sub" role="status" style="margin:0 0 0.5rem">Não foi possível carregar as instruções agora. Verifique a conexão.</p>';
 const d=v.d;if(!d)return '<p class="sub" style="margin:0 0 0.5rem">Sem instruções cadastradas para este exercício no wger.</p>';
 return '<div style="margin:0 0 0.5rem"><p class="sub" style="margin:0 0 0.25rem">'+(d.musculos.length?'Músculos: '+esc(d.musculos.join(', ')):'')+'</p><p style="margin:0;font-size:0.875rem">'+esc(d.descricao||'Sem descrição disponível.')+'</p><p class="sub" style="margin:0.25rem 0 0;font-size:0.75rem">Fonte: wger.de</p></div>'}

function gbQuery(q){const s=String(q||'').trim();const isbn=s.replace(/[-\s]/g,'');return /^(\d{10}|\d{13})$/.test(isbn)?'isbn:'+isbn:s}

async function gbBuscarLivros(q){const termo=gbQuery(q);if(!termo)return [];
 const r=await fetch('https://www.googleapis.com/books/v1/volumes?maxResults=8&q='+encodeURIComponent(termo));if(!r.ok)throw new Error('gbooks '+r.status);
 const j=await r.json();return (j.items||[]).map(it=>{const v=it.volumeInfo||{};return {id:'gb-'+it.id,t:v.title||'(sem título)',a:(v.authors||[]).join(', ')||'Autor desconhecido',capa:String((v.imageLinks&&(v.imageLinks.thumbnail||v.imageLinks.smallThumbnail))||'').replace(/^http:/,'https:'),pg:v.pageCount||0,desc:htmlTexto(v.description).slice(0,600),pct:0,origem:'gbooks',isbn:String(((v.industryIdentifiers||[]).find(i=>/ISBN/.test(i.type||''))||{}).identifier||'')}})}

function gbResHtml(){const R=S.gbRes;if(S.gbErr)return '<p class="sub" role="status">'+esc(S.gbErr)+'</p>';if(!R)return '';
 return '<p class="sub" style="margin:0 0 6px">Adicionar à biblioteca adiciona os dados do livro. Para lê-lo no painel, adicione um arquivo EPUB ou PDF.</p><ul class="svlist">'+R.map((b,i)=>'<li class="svd" style="display:flex;gap:0.6rem;align-items:center;padding:0.5rem 0">'+(b.capa?'<img src="'+esc(b.capa)+'" alt="" width="40" height="56" style="border-radius:0.3rem;object-fit:cover;flex:none">':'')+'<span class="grow" style="min-width:0"><b style="overflow-wrap:anywhere">'+esc(b.t)+'</b><br><span class="sub">'+esc(b.a)+(b.pg?' · '+b.pg+' páginas':'')+'</span></span><button type="button" class="chip" data-a="gbAdd" data-i="'+i+'">Adicionar à biblioteca</button></li>').join('')+'</ul>'}

function ntfyEnviar(titulo,msg){const t=(ls.get('ntfy_topic')||'').trim();if(!t)return Promise.resolve(false);
 const cab=String(titulo||'Painel').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^\x20-\x7e]/g,'').slice(0,120)||'Painel';
 return fetch('https://ntfy.sh/'+encodeURIComponent(t),{method:'POST',headers:{'Title':cab},body:String(msg||'').slice(0,500)}).then(r=>r.ok).catch(()=>false)}

function ntfyAjusteDom(){const v=$('#view');if(!v||v.querySelector('#ntfydet'))return;const t=ls.get('ntfy_topic')||'';
 v.insertAdjacentHTML('beforeend','<details class="dt" id="ntfydet" style="margin-top:0.75rem"><summary>Notificações no celular (ntfy)</summary><div class="tr-form"><label>Tópico do ntfy<input id="nfTopico" type="text" autocomplete="off" value="'+esc(t)+'" placeholder="um nome difícil de adivinhar"></label></div><div class="tr-acoes"><button type="button" class="chip" data-a="ntfySalvar">Salvar tópico</button><button type="button" class="chip" data-a="ntfyGerar">Gerar nome aleatório</button><button type="button" class="chip" data-a="ntfyTeste">Enviar teste</button></div><p class="sub">Instale o app ntfy no celular e assine este tópico. Quem souber o nome do tópico pode ler as mensagens, então use um nome difícil de adivinhar. Os avisos saem enquanto o painel estiver aberto em algum navegador.</p></details>')}

async function listenSync(){if(!msOn()||S.listenBusy)return;S.listenBusy=true;S.listenAt=Date.now();
 try{if(!await msEnsure())return;
  let own={};try{own=JSON.parse(ls.get('listen')||'{}')||{}}catch(_){}
  const w=await gj('/me/drive/special/approot:/listen_'+RADIO.rdDevId()+'.json:/content',{method:'PUT',body:JSON.stringify(own),headers:{'Content-Type':'application/json'}});
  if(!w.ok){say(w.status===401||w.status===403?'Ative o backup OneDrive em Ajustes para sincronizar a escuta':'Não foi possível sincronizar a escuta');return}
  const lst=await gj('/me/drive/special/approot/children?$select=name');
  const arquivos=((lst.j&&lst.j.value)||[]).filter(x=>/^listen_.*\.json$/.test(x.name));
  const tot={};
  for(const f of arquivos){const r=await gj('/me/drive/special/approot:/'+f.name+':/content');if(!r.ok||!r.j||typeof r.j!=='object')continue;
   Object.entries(r.j).forEach(([dia,v])=>{const t=tot[dia]=tot[dia]||{r:{}};Object.entries((v&&v.r)||{}).forEach(([n,sec])=>{t.r[n]=(t.r[n]||0)+sec})})}
  S.listenAll=tot;if(S.tab==='radio')view();syncOk('Escuta somada de '+arquivos.length+' dispositivo(s)')
 }catch(e){say(erroCatch(e,'a escuta de rádio'))}finally{S.listenBusy=false}}

function listenAuto(){if(S.tab!=='radio'||batBaixa()||!escutaNuvemOn())return;const w=document.getElementById('rweek');
 if(w&&!document.getElementById('listSync')){const b=document.createElement('button');b.type='button';b.id='listSync';b.className='chip';b.dataset.a='listsync';b.textContent='Somar dispositivos';b.style.marginTop='0.5rem';w.appendChild(b)}
 if(msOn()&&(!S.listenAt||Date.now()-S.listenAt>300000))listenSync()}

function npAplicarCor(){const n=document.getElementById('notch');const sec=document.querySelector('#view .np.npc');const cor=S.npCor||'#c8102e';
 if(n)n.style.setProperty('--npbg',cor);if(sec)sec.style.setProperty('--npbg',cor)}

function npCorDom(){const sec=document.querySelector('#view .np.npc');if(!sec){return}
 const art=sec.querySelector('.np-art');const m=art&&(art.style.backgroundImage||'').match(/url\(['"]?([^'")]+)/);
 if(!m){npAplicarCor();return}const url=m[1];
 if(S.npCorUrl===url){npAplicarCor();return}
 S.npCorUrl=url;const im=new Image();im.crossOrigin='anonymous';
 im.onload=()=>{try{const c=document.createElement('canvas');c.width=c.height=8;const x=c.getContext('2d');x.drawImage(im,0,0,8,8);const d=x.getImageData(0,0,8,8).data;let r=0,g=0,b=0,n=0;for(let i=0;i<d.length;i+=4){r+=d[i];g+=d[i+1];b+=d[i+2];n++}
   S.npCor='rgb('+[r,g,b].map(v=>Math.round(v/n*0.8)).join(',')+')'}catch(_){S.npCor='#c8102e'}
   npAplicarCor()};
 im.onerror=()=>{S.npCor='#c8102e';npAplicarCor()};im.src=url}

function semLogoDom(){const v=$('#view');if(!v||S.tab!=='radio'||v.querySelector('#semLogo'))return;
 const sem=RADIO.s.list.filter(x=>!x.img).map(x=>x.n);if(!sem.length)return;
 const box=document.createElement('details');box.id='semLogo';box.className='dt';box.style.margin='0.75rem 0';
 box.innerHTML='<summary>Emissoras sem logotipo ('+sem.length+')</summary><p class="sub" style="margin:0.4rem 0">Procure o logotipo destas e cole no botão de logotipo de cada emissora.</p><ul style="margin:0 0 0.5rem;padding-left:1.1rem">'+sem.map(n=>'<li>'+esc(n)+'</li>').join('')+'</ul><button type="button" class="chip" data-a="semlogocopy">Copiar lista</button> <button type="button" class="chip" data-a="rdlogos">Buscar logotipos</button>';
 v.appendChild(box)}

function diaMapa(){try{return JSON.parse(ls.get('meu_dia_dias')||'{}')||{}}catch(_){return {}}}

function diaLista(){const hoje=feriadoChave(new Date());const m=diaMapa();
 if(Array.isArray(m[hoje])&&m[hoje].length)return m[hoje];
 let base=null;try{base=JSON.parse(ls.get('meu_dia_ultima')||'null')}catch(_){}
 if(!Array.isArray(base)||!base.length){try{const antigo=JSON.parse(ls.get('meu_dia')||'null');if(Array.isArray(antigo)&&antigo.length)base=antigo}catch(_){}}
 if(!Array.isArray(base)||!base.length)base=DIA_PADRAO;
 return base.map(x=>Object.assign({},x))}

function diaConflitoHtml(){let c={};try{c=JSON.parse(ls.get('meu_dia_conflitos')||'{}')||{}}catch(_){}const ks=Object.keys(c);if(!ks.length)return '';
 const k=ks[0];const hoje=feriadoChave(new Date());const data=k.split('-').reverse().join('/');
 return '<section id="diaConflito" role="alert" aria-labelledby="diaConflitoTit" style="background:var(--row);border-radius:1rem;padding:0.9rem;margin:0 0 0.75rem;border:2px solid #ff9f0a"><h2 id="diaConflitoTit" class="tr-h">Rotina alterada em outro aparelho ('+esc(data)+')</h2><p class="sub">Esta data foi alterada nos dois aparelhos. Escolha qual versão manter.</p><div class="tr-acoes"><button type="button" class="chip" data-a="diaconf" data-k="'+esc(k)+'" data-op="outra">Usar a versão do outro aparelho</button><button type="button" class="chip" data-a="diaconf" data-k="'+esc(k)+'" data-op="manter">Manter a deste aparelho</button></div>'+(k===hoje?'':'<p class="sub">Este conflito é de outro dia.</p>')+'</section>'}

function diaSalvar(l){const hoje=feriadoChave(new Date());const m=diaMapa();m[hoje]=l;
 const limite=new Date();limite.setDate(limite.getDate()-90);
 Object.keys(m).forEach(k=>{if(new Date(k+'T00:00')<limite)delete m[k]});
 ls.set('meu_dia_dias',JSON.stringify(m));ls.set('meu_dia_ultima',JSON.stringify(l));ls.set('meu_dia','1');diaAgendarSync()}

function diaCopiarProximos(l,diasSemana){const m=diaMapa();for(let i=1;i<=7;i++){const d=new Date();d.setDate(d.getDate()+i);if(diasSemana&&!diasSemana.includes(d.getDay()))continue;m[feriadoChave(d)]=l.map(x=>Object.assign({},x))}ls.set('meu_dia_dias',JSON.stringify(m))}

function diaOpcoesTreino(){const o=[['','Sem treino']];
 TR_PLANO.forEach((p,i)=>o.push(['p'+i,p[0]+' · '+p[1]]));
 o.push(['a','Treino A (casa, terça)'],['b','Treino B (casa, quinta)']);
 trHist().slice(0,20).forEach((s,i)=>o.push(['h'+i,'Histórico · '+(s.nome||'Treino')+' ('+s.data+')']));
 return o}

function diaLinhasTreino(k){if(!k)return [];
 if(k==='a')return TR_CASA.A;if(k==='b')return TR_CASA.B;
 if(k[0]==='p'){const p=TR_PLANO[+k.slice(1)];if(!p)return [];const ex=TR_MUSC[p[1]];return ex?ex.map(trMetaTxt):[p[2]]}
 if(k[0]==='h'){const s=trHist()[+k.slice(1)];return s?s.series.map(x=>x.ex+' · '+x.reps+' reps · '+x.kg+' kg'):[]}
 return []}

function diaItemHtml(it,i,n){const feito=!!diaFeitosHoje()[it.id];const ic=(DIA_ICONES.find(x=>x[0]===it.ic)||DIA_ICONES[0]);const tipo=it.tipo||'livre';const linhas=diaLinhasTreino(it.tr);
 const selIco='<select data-k="ic" data-i="'+i+'" aria-label="Ícone de '+esc(it.t)+'">'+DIA_ICONES.map(([v,e,nome])=>'<option value="'+v+'"'+(it.ic===v?' selected':'')+'>'+e+' '+esc(nome)+'</option>').join('')+'</select>';
 const selCor='<select data-k="cor" data-i="'+i+'" aria-label="Cor de '+esc(it.t)+'">'+DIA_CORES.map(c=>'<option value="'+c+'"'+(it.cor===c?' selected':'')+' style="background:'+c+'">'+c+'</option>').join('')+'</select>';
 const selTipo='<select data-k="tipo" data-i="'+i+'" aria-label="Tipo de '+esc(it.t)+'">'+[['livre','Livre'],['exercicio','Exercícios'],['refeicao','Refeição'],['cardio','Cardio / caminhada']].map(([v,t])=>'<option value="'+v+'"'+(tipo===v?' selected':'')+'>'+t+'</option>').join('')+'</select>';
 const selTr='<select data-k="tr" data-i="'+i+'" aria-label="Treino de '+esc(it.t)+'">'+diaOpcoesTreino().map(([v,t])=>'<option value="'+v+'"'+((it.tr||'')===v?' selected':'')+'>'+esc(t)+'</option>').join('')+'</select>';
 let det='';
 if(tipo==='exercicio'){det='<div class="dia-treino"><label>Treino do dia'+selTr+'</label>'+(linhas.length?'<ul class="dia-lin">'+linhas.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>':'')+'<label>Exercícios (um por linha: Nome · séries x reps · kg)<textarea data-k="exs" data-i="'+i+'" rows="4" aria-label="Exercícios de '+esc(it.t)+'">'+esc(it.exs||'')+'</textarea></label></div>'}
 else if(tipo==='refeicao'){det='<div class="dia-treino"><label>O que comeu<textarea data-k="ref" data-i="'+i+'" rows="2" aria-label="Refeição de '+esc(it.t)+'">'+esc(it.ref||'')+'</textarea></label><label>Calorias (kcal, opcional)<input data-k="kcal" data-i="'+i+'" inputmode="numeric" value="'+esc(it.kcal||'')+'" aria-label="Calorias"></label></div>'}
 else if(tipo==='cardio'){det='<div class="dia-treino"><div class="dia-campos"><label>Tempo (min)<input data-k="min" data-i="'+i+'" inputmode="numeric" value="'+esc(it.min||'')+'" aria-label="Tempo em minutos"></label><label>Distância (m)<input data-k="m" data-i="'+i+'" inputmode="numeric" value="'+esc(it.m||'')+'" aria-label="Distância em metros"></label></div></div>'}
 const resumo=tipo==='cardio'&&(it.min||it.m)?'<span class="sub">'+(it.min?esc(it.min)+' min':'')+(it.min&&it.m?' · ':'')+(it.m?esc(it.m)+' m':'')+'</span>':(tipo==='refeicao'&&it.kcal?'<span class="sub">'+esc(it.kcal)+' kcal</span>':'');
 return '<div class="dia-row"><div class="dia-h"><input type="time" data-k="h" data-i="'+i+'" value="'+esc(it.h)+'" aria-label="Horário de '+esc(it.t)+'"></div>'+
  '<div class="dia-ico" style="background:'+esc(it.cor)+'" role="img" aria-label="'+esc(ic[2])+'">'+ic[1]+'</div>'+
  '<div class="dia-card'+(feito?' feito':'')+'"><div class="dia-top"><div class="dia-tx"><input data-k="t" data-i="'+i+'" value="'+esc(it.t)+'" aria-label="Título do item" class="dia-tit"><input data-k="sub" data-i="'+i+'" value="'+esc(it.sub||'')+'" aria-label="Detalhe de '+esc(it.t)+'" placeholder="Detalhe (duração, notas)" class="dia-sub">'+resumo+'</div>'+
  '<div class="dia-acoes"><button type="button" class="chip tr-mini" data-a="diafeito" data-id="'+esc(it.id)+'" aria-pressed="'+feito+'" aria-label="Marcar '+esc(it.t)+' como concluído">'+(feito?'✓':'○')+'</button><button type="button" class="chip tr-mini" data-a="diasobe" data-i="'+i+'"'+(i===0?' disabled':'')+' aria-label="Mover para cima">↑</button><button type="button" class="chip tr-mini" data-a="diadesce" data-i="'+i+'"'+(i===n-1?' disabled':'')+' aria-label="Mover para baixo">↓</button><button type="button" class="chip tr-mini" data-a="diadel" data-i="'+i+'" aria-label="Remover '+esc(it.t)+'">×</button></div></div>'+
  '<div class="dia-campos"><label>Tipo'+selTipo+'</label><label>Ícone'+selIco+'</label><label>Cor'+selCor+'</label></div>'+det+
  '</div></div>'}

function diaView(){const l=diaLista();let mud=false;l.forEach(it=>{if(!it.id){it.id='i'+Math.random().toString(36).slice(2,8);mud=true}});if(mud)diaSalvar(l);const feitos=diaFeitosHoje();const nFeitos=l.filter(it=>feitos[it.id]).length;
 return '<h1 class="ttl">Meu dia</h1>'+diaConflitoHtml()+'<p class="sub tr-intro">Monte sua rotina. Todos os campos podem ser alterados; no item de treino, escolha o treino que pretende fazer.</p>'+
  '<p class="sub" role="status" style="margin:0 0 0.5rem">'+nFeitos+' de '+l.length+' itens concluídos hoje</p><progress value="'+nFeitos+'" max="'+Math.max(1,l.length)+'" aria-label="Progresso do dia" style="width:100%;height:0.5rem;margin-bottom:0.75rem"></progress><section class="dia-lin-tl" aria-label="Linha do tempo do dia">'+l.map((it,i)=>diaItemHtml(it,i,l.length)).join('')+'</section>'+'<section class="dia-resumo" aria-label="Resumo do dia"><h2 class="tr-h">Resumo do dia</h2><p class="sub">Concluídos: '+esc(l.filter(it=>feitos[it.id]).map(it=>it.t).join(', ')||'nenhum ainda')+'</p><p class="sub">Pendentes: '+esc(l.filter(it=>!feitos[it.id]).map(it=>it.t).join(', ')||'nenhum')+'</p></section>'+
  '<div class="dia-semana" role="group" aria-label="Dias da semana para copiar a rotina">'+['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'].map((n,i)=>'<label><input type="checkbox" data-k="diasem" value="'+i+'"'+(i>0&&i<6?' checked':'')+'> '+n+'</label>').join('')+'</div><div class="tr-acoes"><button type="button" class="chip" data-a="diaadd">+ Adicionar item</button><button type="button" class="chip" data-a="diacopia">Aplicar esta rotina aos dias marcados</button><button type="button" class="chip" data-a="diareset">Restaurar rotina padrão</button></div>'}

async function livroNuvemEnviarGrande(id,blob){if(!msOn())return false;if(blob.size<=3500000)return livroNuvemEnviar(id,blob);
 try{if(!await msEnsure())return false;
  const s=await gj(livroNuvemCaminho(id,blob.type)+':/createUploadSession',{method:'POST',body:JSON.stringify({item:{'@microsoft.graph.conflictBehavior':'replace'}})});
  if(!s.ok||!s.j||!s.j.uploadUrl)return false;
  for(let a=0;a<blob.size;a+=LIV_PARTE){const b=Math.min(blob.size,a+LIV_PARTE);
   const r=await fetch(s.j.uploadUrl,{method:'PUT',headers:{'Content-Range':'bytes '+a+'-'+(b-1)+'/'+blob.size},body:blob.slice(a,b)});
   if(!r.ok&&r.status!==202)return false}
  return true}catch(_){return false}}

function livAgendarSync(){if(!msOn())return;clearTimeout(livTimer);livTimer=setTimeout(livrosSyncNuvem,4000)}

function livrosDelLista(){try{const o=JSON.parse(ls.get('livros_del')||'{}');return o&&typeof o==='object'?o:{}}catch(_){return {}}}

function livrosDelMarcar(id){const o=livrosDelLista();o[String(id)]=Date.now();ls.set('livros_del',JSON.stringify(o))}

async function livrosSyncNuvem(){if(!msOn()||S.livSync)return;S.livSync=true;S.livSyncAt=Date.now();
 try{if(!await msEnsure())return;
  const local=livrosMeta();
  const rr=await gj('/me/drive/special/approot:/livros_meta.json:/content');
  const rem=(rr.ok&&Array.isArray(rr.j))?rr.j:[];
  const naNuvem=new Set(rem.map(x=>x.id));
  for(const x of local){if(naNuvem.has(x.id))continue;const b=await idbGet(x.id);if(!b)continue;if(await livroNuvemEnviarGrande(x.id,b))naNuvem.add(x.id)}
  const del=Object.assign({},livrosDelLista(),Object.fromEntries(rem.filter(x=>x.del).map(x=>[String(x.id),x.at||Date.now()])));const m=new Map();[...local,...rem.filter(x=>!x.del)].forEach(x=>{const o=m.get(x.id);if(!o||(x.at||0)>(o.at||0))m.set(x.id,Object.assign({},o||{},x))});
  const mesclado=[...m.values()].filter(x=>!del[String(x.id)]).slice(0,300);const tumulos=Object.keys(del).map(id=>({id,del:true,at:del[id]})).slice(-300);
  const w=await gj('/me/drive/special/approot:/livros_meta.json:/content',{method:'PUT',body:JSON.stringify([...mesclado,...tumulos]),headers:{'Content-Type':'application/json'}});
  if(!w.ok){syncMarcarErro(erroRede(w));say(erroRede(w));return}
  ls.set('livros_del',JSON.stringify(del));livrosSave(mesclado);syncMarcarOk();if(S.tab==='livros')view();S.livSyncAt=Date.now();syncOk('Livros sincronizados')
 }catch(e){syncMarcarErro(erroCatch(e,'os livros'));say(erroCatch(e,'os livros'))}finally{S.livSync=false}}

function livrosAutoSync(){if(S.tab!=='livros'||!msOn()||batBaixa())return;if(!S.livSyncAt||Date.now()-S.livSyncAt>300000)livrosSyncNuvem()}

function diaFeitos(){try{return JSON.parse(ls.get('meu_dia_feito')||'{}')||{}}catch(_){return {}}}

function diaFeitosHoje(){return diaFeitos()[feriadoChave(new Date())]||{}}

function spGeneroDaFaixa(){const t=S.m&&S.m.list&&S.m.list[S.m.i];const txt=String((t&&(t.t+' '+t.a))||'x');let h=0;for(let i=0;i<txt.length;i++)h=(h*31+txt.charCodeAt(i))>>>0;return SP_GENEROS[h%SP_GENEROS.length]}

function spCritHtml(q){return '<p class="sub" style="margin:0 0 0.4rem">Explore um gênero: '+esc(q)+' (escolhido pelo texto do título e do artista, não pelo gênero da faixa)</p>'}

function spSugTermo(){const e=S.spSugEst||{};if(e.art)return '';if(e.cat)return e.cat;if(e.mom)return e.mom;return e.gen||spSugQ||SP_GENEROS[0]}

function spSugModo(k,v){const e=S.spSugEst||{};if(k==='art')return !!e.art;if(k==='gen')return !e.art&&!e.cat&&!e.mom&&e.gen===v;if(k==='mom')return !!e.mom&&e.mom===v;if(k==='cat')return !!e.cat&&e.cat===v;return false}

function spSugChips(){
 const gens=SP_GENEROS.map(g=>'<button type="button" class="chip" data-a="spSugGen" data-g="'+esc(g)+'" aria-pressed="'+String(spSugModo('gen',g))+'">'+esc(g)+'</button>').join('');
 const moms=SP_MOMENTOS.map(([l,q])=>'<button type="button" class="chip" data-a="spSugMom" data-q="'+esc(q)+'" aria-pressed="'+String(spSugModo('mom',q))+'">'+esc(l)+'</button>').join('');
 const cats=(S.spCats||[]).map(c=>'<button type="button" class="chip" data-a="spSugCat" data-q="'+esc(c.n)+'" aria-pressed="'+String(spSugModo('cat',c.n))+'">'+esc(c.n)+'</button>').join('');
 const linha=(rot,html)=>html?'<div style="margin:0 0 0.5rem"><div class="sub" style="margin:0 0 0.3rem">'+rot+'</div><div style="display:flex;gap:6px;flex-wrap:wrap">'+html+'</div></div>':'';
 return '<div class="sp-sug-chips">'+linha('Gêneros',gens)+linha('Momentos',moms)+linha('Categorias do Spotify',cats)+linha('Seus artistas','<button type="button" class="chip" data-a="spSugArt" aria-pressed="'+String(spSugModo('art'))+'">Playlists dos seus artistas</button>')+'</div>'}

function spSugCardHtml(p){const img=(p.images&&p.images[0]&&p.images[0].url)||'';const dono=(p.owner&&p.owner.display_name)||'Spotify';const tot=p.tracks?(p.tracks.total!=null?p.tracks.total:(p.tracks.items&&p.tracks.items.total)):null;return '<article class="sp-card"><button type="button" class="sp-cov" data-a="spPlay" data-uri="'+esc(p.uri)+'" data-id="'+esc(p.id||'')+'" aria-label="Tocar playlist '+esc(p.name||'')+'" style="display:block;width:100%;aspect-ratio:1;border:0;border-radius:0.9rem;cursor:pointer;background:#1d1d1f center/cover no-repeat;'+(img?"background-image:url('"+esc(img)+"')":'')+'"></button><div class="sp-nome">'+esc(p.name||'Playlist')+'</div><div class="sub sp-dono">'+esc(dono)+(tot!=null?' · '+tot+' faixas':'')+'</div><button type="button" class="chip" data-a="plFol" data-id="'+esc(p.id||'')+'" style="margin-top:0.25rem;min-height:36px">Seguir</button></article>'}

async function spArtistasTop(){if(S.spTopArtNomes&&S.spTopArtNomes.length)return S.spTopArtNomes;const r=await spApi('/me/top/artists?time_range=medium_term&limit=5');S.spTopArtNomes=((r&&r.items)||[]).map(a=>a&&a.name).filter(Boolean).slice(0,5);return S.spTopArtNomes}

async function spCategorias(){if(S.spCats)return S.spCats;const r=await spApi('/browse/categories?limit=30&country=BR');S.spCats=(r&&r.categories&&Array.isArray(r.categories.items))?r.categories.items.filter(Boolean).map(c=>({id:c.id,n:c.name})):[];return S.spCats}

async function spSugCarregar(q,mais){
 const c=$('#spSugCorpo');if(!c||!S.tok)return;
 const e=S.spSugEst=S.spSugEst||{};
 if(!mais){S.spSugOff=0;S.spSugItens=[];S.spSugMais=false}
 await spCategorias().catch(()=>{});const termo=spSugTermo();spSugQ=termo||spSugQ;
 const cabeca='<p class="sub" style="margin:0 0 0.4rem">'+(e.art?'Playlists dos seus artistas mais ouvidos':'Explore: '+esc(termo))+'</p>'+spSugChips();
 if(!mais)c.innerHTML=cabeca+'<p class="sub">Carregando…</p>';
 let novas=[];
 try{
   await spCategorias();
   if(e.art){const nomes=await spArtistasTop();const res=await Promise.all(nomes.map(nm=>spApi('/search?'+new URLSearchParams({q:nm,type:'playlist',limit:'4',market:'BR'}))));res.forEach(r=>((r&&r.playlists&&r.playlists.items)||[]).forEach(p=>{if(p&&p.uri)novas.push(p)}))}
   else{const r=await spApi('/search?'+new URLSearchParams({q:termo,type:'playlist',limit:'20',offset:String(S.spSugOff||0),market:'BR'}));const arr=((r&&r.playlists&&r.playlists.items)||[]).filter(p=>p&&p.uri);novas=arr;S.spSugMais=arr.length>=20}
 }catch(_){c.innerHTML=cabeca+'<p class="sub">Não foi possível carregar as sugestões agora.</p>';return}
 const vistos=new Set((S.spSugItens||[]).map(p=>p.id));
 novas=novas.filter(p=>!vistos.has(p.id));
 S.spSugItens=(mais?(S.spSugItens||[]):[]).concat(novas);
 const grade=S.spSugItens.length?'<div class="sp-grid" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(8.5rem,1fr));gap:0.9rem">'+S.spSugItens.map(spSugCardHtml).join('')+'</div>':'<p class="sub">Sem sugestões agora.</p>';
 const maisBt=(!e.art&&S.spSugMais)?'<button type="button" class="chip" data-a="spSugMais" style="margin-top:0.75rem">Carregar mais</button>':'';
 c.innerHTML=cabeca+grade+maisBt;
}

async function musIrParaRadio(){
 let uri=S.m&&S.m.uri;
 if(!uri){const cp=await spApi('/me/player/currently-playing');uri=cp&&cp.item&&cp.item.uri;if(!uri){radToast('Nenhuma faixa tocando. Toque em uma música e tente de novo.');return}}
 const dv=await spApi('/me/player/devices');
 const ativo=!!(dv&&Array.isArray(dv.devices)&&dv.devices.some(d=>d&&d.is_active));
 if(!ativo){radToast('Nenhum aparelho com o Spotify ativo. Abra o Spotify em um aparelho e toque em Tocar.');return}
 const id=spIdDoUri(uri);
 radToast('Montando a rádio…');
 const falhas=[];
 const passo=async(nome,path)=>{S.err=0;const r=await spApi(path);if(S.err&&S.err!==0){falhas.push(nome+': erro '+S.err);return null}if(!r){falhas.push(nome+': sem resultado');return null}return r};
 // 1 · gêneros do artista da faixa atual (o campo "genres" do artista não é restrito para apps novos)
 const tr=await passo('dados da faixa','/tracks/'+encodeURIComponent(id));
 const art=tr&&tr.artists&&tr.artists[0];
 if(!art||!art.id){radToast('Não consegui identificar o artista desta música. Detalhes: '+(falhas.join('; ')||'sem resposta'));return}
 const ar=await passo('gêneros do artista','/artists/'+encodeURIComponent(art.id));
 const generos=((ar&&ar.genres)||[]).map(g=>String(g).trim()).filter(Boolean).slice(0,2);
 if(!generos.length){radToast('Este artista não tem gênero cadastrado no Spotify, então não dá para montar a rádio.');return}
 // 2 · faixas dos mesmos gêneros (busca com o filtro genre:); no máximo 3 por artista, para haver variedade
 const uris=[];const porArtista={};
 for(const g of generos){
  const r=await passo('busca do gênero '+g,'/search?'+new URLSearchParams({q:'genre:"'+g+'"',type:'track',limit:'20',market:'BR'}));
  ((r&&r.tracks&&r.tracks.items)||[]).forEach(t=>{
   const u=t&&t.uri;if(!u||u===uri||uris.includes(u))return;
   const a=(t.artists&&t.artists[0]&&t.artists[0].id)||'';
   porArtista[a]=(porArtista[a]||0)+1;if(porArtista[a]>3)return;
   uris.push(u)});
 }
 const lista=uris.slice(0,20);
 if(!lista.length){radToast('Não encontrei faixas do mesmo gênero. Detalhes: '+(falhas.join('; ')||'nenhuma resposta'));return}
 const origem='gênero'+(generos.length>1?'s':'')+': '+generos.join(', ');
 let ok=0;
 for(const u of lista){S.err=0;await spApi('/me/player/queue?uri='+encodeURIComponent(u),{method:'POST'});if(S.err&&S.err!==0){radToast(S.err===404?'Não foi possível adicionar à fila: abra o Spotify em um aparelho':'Não foi possível adicionar à fila (erro '+S.err+')');break}ok++}
 if(ok)radToast('Rádio: '+ok+' faixas de '+origem+' na fila');
}

function spSugAtualizar(){const det=$('#spSug');if(!det||!det.open||!S.tok)return;const q=spGeneroDaFaixa();if(q===spSugQ)return;spSugQ=q;spSugCarregar(q)}

function spBuscaDom(){const v=$('#view');if(!v||S.tab!=='music'||v.querySelector('#spBusca'))return;
 const box=document.createElement('section');box.id='spBusca';box.setAttribute('aria-label','Pesquisar no Spotify');box.style.cssText='margin:0 0 0.75rem';
 box.innerHTML='<p class="sub" style="margin:0 0 0.4rem">Resultados para o mercado brasileiro (BR).</p><div style="display:flex;gap:0.5rem;flex-wrap:wrap;align-items:center"><label class="sr" for="spBuscaQ">Buscar no Spotify</label><input id="spBuscaQ" type="search" placeholder="Buscar no Spotify" style="flex:1;min-width:10rem;padding:0.55rem 0.7rem;border-radius:0.8rem;border:1px solid rgba(0,0,0,.25);font:inherit;background:#fff;color:#000"><label class="sr" for="spBuscaTipo">Tipo</label><select id="spBuscaTipo" hidden style="padding:0.5rem;border-radius:0.8rem;font:inherit;background:#fff;color:#000"><option value="tudo">Tudo</option><option value="track">Música</option><option value="playlist">Playlist</option><option value="album">Álbum</option><option value="artist">Artista</option><option value="show">Podcast</option></select><button type="button" class="chip" data-a="spBuscar">Pesquisar</button></div><div class="mus-abas" role="tablist" aria-label="Tipo de resultado">'+[['tudo','Tudo'],['track','Músicas'],['artist','Artistas'],['album','Álbuns'],['playlist','Playlists'],['show','Podcasts']].map(([k,l])=>'<button type="button" role="tab" class="chip mus-aba" data-a="spAba" data-t="'+k+'" aria-selected="'+(((S.spBuscaAba||'tudo')===k))+'" tabindex="'+(((S.spBuscaAba||'tudo')===k)?0:-1)+'">'+l+'</button>').join('')+'</div><div id="spHist" style="margin-top:0.5rem"></div><div id="spBuscaRes" role="region" aria-live="polite" style="margin-top:0.5rem"></div>';
 const npSec=v.querySelector('section.npc');if(npSec)npSec.insertAdjacentElement('afterend',box);else v.insertAdjacentElement('afterbegin',box);spHistRender()}

function spBuscaRender(items,tipo){const out=$('#spBuscaRes');if(!out)return;
 if(!['track','playlist'].includes(tipo)){out.innerHTML='<ul style="list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:0.4rem">'+items.map(x=>{const t=tipo==='artist'?'artist':tipo==='show'?'show':'album';const nome=x.name||'Item';const sub=tipo==='artist'?'Artista':(tipo==='show'?((x.publisher)||'Podcast'):((x.artists||[]).map(a=>a.name).join(', ')));return '<li style="display:flex;gap:0.6rem;align-items:center;justify-content:space-between"><span style="min-width:0;overflow-wrap:anywhere"><b>'+esc(nome)+'</b><br><span class="sub" style="font-size:0.8rem">'+esc(sub)+'</span></span>'+(x.id?'<a class="chip" href="https://open.spotify.com/'+t+'/'+encodeURIComponent(x.id)+'" target="_blank" rel="noopener" aria-label="Abrir '+esc(nome)+' no Spotify" title="Abre em outra aba">Abrir no Spotify</a>':'')+'</li>'}).join('')+'</ul>';return}
 if(!items.length){out.innerHTML='<p class="sub">Nenhum resultado.</p>';return}
 if(tipo==='track'){out.innerHTML='<ul style="list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:0.4rem">'+items.map(t=>'<li style="display:flex;gap:0.6rem;align-items:center;justify-content:space-between"><span style="min-width:0;overflow-wrap:anywhere"><b>'+esc(t.name||'Faixa')+'</b><br><span class="sub" style="font-size:0.8rem">'+esc((t.artists||[]).map(a=>a.name).join(', '))+'</span></span><button type="button" class="chip" data-a="spTocar" data-uri="'+esc(t.uri)+'" aria-label="Tocar '+esc(t.name||'')+'">▶ Tocar</button></li>').join('')+'</ul>';return}
 out.innerHTML='<ul style="list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:0.4rem">'+items.map(p=>'<li style="display:flex;gap:0.6rem;align-items:center;justify-content:space-between"><span style="min-width:0;overflow-wrap:anywhere"><b>'+esc(p.name||'Playlist')+'</b><br><span class="sub" style="font-size:0.8rem">'+esc((p.owner&&p.owner.display_name)||'Spotify')+'</span></span><button type="button" class="chip" data-a="spPlay" data-uri="'+esc(p.uri)+'" data-id="'+esc(p.id||'')+'" aria-label="Tocar playlist '+esc(p.name||'')+'">▶ Tocar</button></li>').join('')+'</ul>'}

async function spBuscar(mais){const q=(($('#spBuscaQ')||{}).value||'').trim();const tipo=(($('#spBuscaTipo')||{}).value)||'track';if(!q){say('Digite o que pesquisar');return}if(tipo==='tudo'){spBuscarTudo(q);return}
 if(!mais){S.spBuscaOff=0;S.spBuscaAcum=[];spHistSalvar(q,tipo)}
 if(!S.tok){say('Conecte ao Spotify para pesquisar');return}
 const out=$('#spBuscaRes');if(out)out.innerHTML='<p class="sub">Pesquisando…</p>';
 const r=await spApi('/search?'+new URLSearchParams({q,type:tipo,limit:'10',offset:String(S.spBuscaOff||0),market:'BR'}));
 if(!r){if(out)out.innerHTML='<p class="sub">Não foi possível pesquisar agora.</p>';return}
 const chave={track:'tracks',playlist:'playlists',album:'albums',artist:'artists',show:'shows'}[tipo]||'tracks';const items=(r&&r[chave]&&r[chave].items)||[];
 S.spBuscaOff=(S.spBuscaOff||0)+10;S.spBuscaAcum=(S.spBuscaAcum||[]).concat(items.filter(Boolean));spBuscaRender(S.spBuscaAcum,tipo);if(items.length===10){const o=$('#spBuscaRes');if(o)o.insertAdjacentHTML('beforeend','<p><button type="button" class="chip" data-a="spBuscarMais">Ver mais</button></p>')}}

async function livrosBaixarCopia(){const L=livrosMeta();if(!L.length){say('Nenhum livro para baixar');return}let n=0;
 for(const x of L){const b=await idbGet(x.id);if(!b)continue;const a=document.createElement('a');a.href=URL.createObjectURL(b);
  a.download=String(x.t||'livro').replace(/[\\/:*?"<>|]+/g,'_').slice(0,80)+(b.type==='application/pdf'?'.pdf':'.epub');document.body.appendChild(a);a.click();
  setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},4000);n++;await new Promise(r=>setTimeout(r,600))}
 say(n?'Cópia de '+n+' livro(s) baixada':'Nenhum arquivo de livro está neste aparelho')}

function spHist(){try{return JSON.parse(ls.get('sp_hist')||'[]')||[]}catch(_){return []}}

function spHistSalvar(q,tipo){const h=spHist().filter(x=>!(x.q===q&&x.t===tipo));h.unshift({q,t:tipo});ls.set('sp_hist',JSON.stringify(h.slice(0,8)));spHistRender()}

function spHistRender(){const c=$('#spHist');if(!c)return;const h=spHist();
 c.innerHTML=h.length?'<div role="group" aria-label="Pesquisas recentes" style="display:flex;gap:0.4rem;flex-wrap:wrap;align-items:center"><span class="sub" style="font-size:0.8rem">Recentes:</span>'+h.map((x,i)=>'<button type="button" class="chip" data-a="spHistUsar" data-i="'+i+'">'+esc(x.q)+(x.t==='playlist'?' (playlist)':'')+'</button>').join('')+'<button type="button" class="chip" data-a="spHistLimpar">Limpar</button></div>':''}

function spFilaDom(){const v=$('#view');if(!v||S.tab!=='music'||v.querySelector('#spFila'))return;
 const box=document.createElement('details');box.id='spFila';box.className='dt';box.style.margin='0 0 0.75rem';
 box.innerHTML='<summary>Próximas na fila</summary><div id="spFilaCorpo" style="margin-top:0.5rem"><p class="sub">Abra para carregar.</p></div><p class="sub" style="font-size:0.8rem">A fila pode ser vista aqui. O Spotify não permite reordenar nem remover faixas pelo painel.</p>';
 spDepoisMais(v,box)}

async function shareItem(titulo,texto,url){const dados={title:titulo,text:texto};if(url)dados.url=url;
 if(navigator.share){try{await navigator.share(dados);return}catch(e){if(e&&e.name==='AbortError')return}}
 const t=[titulo,texto,url].filter(Boolean).join('\n');try{await navigator.clipboard.writeText(t);say('Copiado para a área de transferência')}catch(_){say('Não foi possível compartilhar')}}

function evShareDom(){const v=$('#view');if(!v||S.tab!=='cal')return;v.querySelectorAll('.agnd-lista .row').forEach(r=>{if(r.querySelector('[data-a="evshare"]'))return;const t=(r.querySelector('.grow')||{}).textContent||'';const h=(r.querySelector('.tag')||{}).textContent||'';
 const b=document.createElement('button');b.type='button';b.className='chip tr-mini';b.dataset.a='evshare';b.dataset.t=t.trim();b.dataset.h=h.trim();b.textContent='Compartilhar';b.setAttribute('aria-label','Compartilhar '+t.trim());b.style.marginLeft='auto';r.appendChild(b)})}

async function diaSyncNuvem(){if(!msOn()||S.diaSync)return;S.diaSync=true;S.diaSyncAt=Date.now();
 try{if(!await msEnsure())return;
  const r=await gj('/me/drive/special/approot:/meu_dia.json:/content');
  const rem=(r.ok&&r.j&&typeof r.j==='object')?r.j:{};
  let ultLoc=null;try{ultLoc=JSON.parse(ls.get('meu_dia_ultima')||'null')}catch(_){}
  const locDias=diaMapa();const conf=(()=>{try{return JSON.parse(ls.get('meu_dia_conflitos')||'{}')||{}}catch(_){return {}}})();
  Object.keys(rem.dias||{}).forEach(k=>{const a=locDias[k],b=(rem.dias||{})[k];if(Array.isArray(a)&&Array.isArray(b)&&JSON.stringify(a)!==JSON.stringify(b)){let ign={};try{ign=JSON.parse(ls.get('meu_dia_ignorado')||'{}')||{}}catch(_){}if(ign[k]!==JSON.stringify(b))conf[k]=b}});ls.set('meu_dia_conflitos',JSON.stringify(conf));
  const dias=Object.assign({},rem.dias||{},locDias);
  const fLoc=diaFeitos(),fRem=rem.feito||{},feito={};
  new Set([...Object.keys(fRem),...Object.keys(fLoc)]).forEach(k=>{feito[k]=Object.assign({},fRem[k]||{},fLoc[k]||{})});
  const ultima=ultLoc||rem.ultima||null;
  ls.set('meu_dia_dias',JSON.stringify(dias));ls.set('meu_dia_feito',JSON.stringify(feito));if(ultima)ls.set('meu_dia_ultima',JSON.stringify(ultima));
  const w=await gj('/me/drive/special/approot:/meu_dia.json:/content',{method:'PUT',body:JSON.stringify({dias,feito,ultima}),headers:{'Content-Type':'application/json'}});
  if(!w.ok){say('Ative o backup OneDrive em Ajustes para sincronizar o Meu dia');return}
  if(S.tab==='dia')view();syncMarcarOk();syncOk('Meu dia sincronizado')
 }catch(e){syncMarcarErro(erroCatch(e,'o Meu dia'));say(erroCatch(e,'o Meu dia'))}finally{S.diaSync=false}}

function diaAgendarSync(){if(!msOn())return;clearTimeout(diaT);diaT=setTimeout(diaSyncNuvem,4000)}

function diaAutoSync(){if(S.tab!=='dia'||!msOn()||batBaixa())return;if(!S.diaSyncAt||Date.now()-S.diaSyncAt>300000)diaSyncNuvem()}

function batBaixa(){return !!S.batBaixa}

async function batIniciar(){try{if(!navigator.getBattery)return;const b=await navigator.getBattery();const ver=()=>{const lim=+(ls.get('bat_lim')||20)/100;S.batBaixa=!b.charging&&b.level<=lim;document.documentElement.classList.toggle('lowbat',S.batBaixa)};ver();b.addEventListener('levelchange',ver);b.addEventListener('chargingchange',ver)}catch(e){logErr('sync: '+(e&&e.message))}}

async function bateriaBaixa(){try{if(!navigator.getBattery)return false;const b=await navigator.getBattery();return !b.charging&&b.level<0.2}catch(_){return false}}

async function wakeAtualizar(){const quer=ls.get('wake_on')==='1'&&!!(S.p&&S.p.run)&&document.visibilityState==='visible'&&!(await bateriaBaixa());if(quer&&!wakeInicio)wakeInicio=Date.now();if(!quer)wakeInicio=0;
 try{if(quer&&!wakeLock&&navigator.wakeLock){wakeLock=await navigator.wakeLock.request('screen');wakeLock.addEventListener('release',()=>{wakeLock=null})}
  else if(!quer&&wakeLock){await wakeLock.release();wakeLock=null}}catch(_){wakeLock=null}}

function noturnoAplicar(){const ini=ls.get('noturno_ini'),fim=ls.get('noturno_fim');if(ini===null||fim===null||ini===''||fim===''){if(S.noturnoOn){document.documentElement.setAttribute('data-theme',S.noturnoAnt||'light');S.noturnoOn=false}return}
 const h=new Date().getHours(),a=+ini,b=+fim;const dentro=a<=b?(h>=a&&h<b):(h>=a||h<b);
 if(dentro&&!S.noturnoOn){S.noturnoAnt=ls.get('theme')||'auto';document.documentElement.setAttribute('data-theme','dark');S.noturnoOn=true}
 else if(!dentro&&S.noturnoOn){document.documentElement.setAttribute('data-theme',S.noturnoAnt||'light');S.noturnoOn=false}}

function abaSalvar(){try{ls.set('tab_last',S.tab);const v=$('#view');ls.set('tab_scroll',JSON.stringify({y:window.scrollY,v:v?v.scrollTop:0}))}catch(_){}}

function abaRestaurar(){const lt=ls.get('tab_last');if(!lt||lt===S.tab||!TABS.some(t=>t[0]===lt))return;S.tab=lt;renderTabs();view();
 try{const p=JSON.parse(ls.get('tab_scroll')||'{}');requestAnimationFrame(()=>{window.scrollTo(0,p.y||0);const v=$('#view');if(v)v.scrollTop=p.v||0})}catch(_){}}

function usoRegistrar(id){try{const u=JSON.parse(ls.get('uso')||'{}')||{};u.abas=u.abas||{};u.horas=u.horas||{};u.abas[id]=(u.abas[id]||0)+1;const h=String(new Date().getHours());u.horas[h]=(u.horas[h]||0)+1;ls.set('uso',JSON.stringify(u))}catch(_){}}

function usoHtml(){let u={};try{u=JSON.parse(ls.get('uso')||'{}')||{}}catch(_){}const abas=Object.entries(u.abas||{}).sort((a,b)=>b[1]-a[1]).slice(0,6);const horas=Object.entries(u.horas||{}).sort((a,b)=>b[1]-a[1]).slice(0,3);
 const nome=id=>(TABS.find(t=>t[0]===id)||[id,id])[1];
 return abas.length?'<p class="sub" style="margin:0 0 0.4rem">Abas mais usadas:</p><ol style="margin:0 0 0.5rem;padding-left:1.2rem">'+abas.map(([k,n])=>'<li>'+esc(nome(k))+' ('+n+')</li>').join('')+'</ol><p class="sub" style="margin:0">Horários de pico: '+horas.map(([h,n])=>String(h).padStart(2,'0')+'h ('+n+')').join(', ')+'</p>':'<p class="sub">Ainda sem dados de uso.</p>'}

function tempoParaSeg(t){const p=String(t||'').trim().split(':').map(x=>parseInt(x,10));if(p.some(isNaN)||p.length<2||p.length>3)return null;return p.length===3?p[0]*3600+p[1]*60+p[2]:p[0]*60+p[1]}

function segParaTempo(x){const neg=x<0;x=Math.abs(Math.round(x));const h=Math.floor(x/3600),m=Math.floor(x/60)%60,s=x%60;return (neg?'-':'')+h+':'+String(m).padStart(2,'0')+':'+String(s).padStart(2,'0')}

function utilExtraDom(){const v=$('#view');if(!v||v.querySelector('#utilExtra'))return;
 const box=document.createElement('section');box.id='utilExtra';box.style.margin='0.75rem 0';
 box.innerHTML='<details class="dt" open><summary>Calculadora de tempo</summary><div class="tr-form" style="margin-top:0.5rem"><label>Primeiro<input id="tcA" placeholder="01:20:00" aria-label="Primeiro tempo"></label><label>Operação<select id="tcOp" aria-label="Operação"><option value="+">Somar</option><option value="-">Subtrair</option></select></label><label>Segundo<input id="tcB" placeholder="00:35:30" aria-label="Segundo tempo"></label></div><div class="tr-acoes"><button type="button" class="chip" data-a="tcalc">Calcular</button></div><p id="tcRes" role="status" class="sub"></p></details>'+
  '<details class="dt"><summary>Estatísticas de uso (neste aparelho)</summary><div style="margin-top:0.5rem">'+usoHtml()+'</div></details>';
 v.appendChild(box)}

function lixLer(){try{return JSON.parse(ls.get('lixeira')||'[]')||[]}catch(_){return []}}

function lixGravar(l){ls.set('lixeira',JSON.stringify(l.slice(-300)))}

function lixVerificar(){try{const ant=JSON.parse(ls.get('lx_snap')||'null');const agora={tasks:S.tasks.map(x=>x.id),notas:notesList().map(x=>x.id),cards:kbLoad().cards.map(x=>x.id)};
 if(ant){const L=lixLer();const achar=(lista,ids,tipo,mapa)=>{ (ant[tipo]||[]).forEach(id=>{if(!ids.includes(id)){const item=mapa[id];if(item)L.push({tipo,id,item,quando:Date.now()})}})};
  const mT={},mN={},mK={};(ant.itemT||[]).forEach(x=>mT[x.id]=x);(ant.itemN||[]).forEach(x=>mN[x.id]=x);(ant.itemK||[]).forEach(x=>mK[x.id]=x);
  achar(null,agora.tasks,'tasks',mT);achar(null,agora.notas,'notas',mN);achar(null,agora.cards,'cards',mK);
  const lim=Date.now()-30*864e5;lixGravar(L.filter(x=>x.quando>=lim))}
 ls.set('lx_snap',JSON.stringify({tasks:agora.tasks,notas:agora.notas,cards:agora.cards,itemT:S.tasks.map(x=>({id:x.id,...x})),itemN:notesList(),itemK:kbLoad().cards}))}catch(_){}}

function lixRestaurar(i){const L=lixLer();const r=L[i];if(!r)return;L.splice(i,1);lixGravar(L);
 if(r.tipo==='tasks'){S.tasks.push(r.item);save()}
 else if(r.tipo==='notas'){const n=notesList();n.push(r.item);notesSave(n)}
 else if(r.tipo==='cards'){const K=kbLoad();K.cards.push(r.item);kbPersistir()}
 say('Item restaurado');view()}

function lixeiraDom(){const v=$('#view');if(!v||!grupoFerr()||v.querySelector('#lixeira'))return;const L=lixLer();
 const box=document.createElement('details');box.id='lixeira';box.className='dt';box.style.margin='0.75rem 0';
 const nome=x=>{const it=x.item||{};return (it.t||it.n||'Item')+(x.tipo==='tasks'?' (tarefa)':x.tipo==='notas'?' (nota)':' (cartão)')};
 box.innerHTML='<summary>Lixeira (últimos 30 dias)</summary>'+(L.length?'<ul style="list-style:none;margin:0.5rem 0 0;padding:0;display:flex;flex-direction:column;gap:0.4rem">'+L.map((x,i)=>'<li style="display:flex;justify-content:space-between;gap:0.5rem;align-items:center"><span style="min-width:0;overflow-wrap:anywhere">'+esc(nome(x))+'</span><button type="button" class="chip" data-a="lixrest" data-i="'+i+'">Restaurar</button></li>').join('')+'</ul>':'<p class="sub">A lixeira está vazia.</p>');
 v.appendChild(box)}

function pesoLista(){try{const l=JSON.parse(ls.get('peso')||'[]');return Array.isArray(l)?l:[]}catch(_){return []}}

function pesoSalvar(p){p.sort((a,b)=>a.d<b.d?-1:1);ls.set('peso',JSON.stringify(p.slice(-365)))}

function pesoMedia(p,dia){const ini=new Date(dia+'T00:00');ini.setDate(ini.getDate()-6);const k=feriadoChave(ini);const j=p.filter(x=>x.d>=k&&x.d<=dia);return j.length?j.reduce((a,x)=>a+x.kg,0)/j.length:null}

function pesoBarrasHtml(regs){const ult=[...regs].sort((a,b)=>a.d<b.d?-1:1).slice(-14);if(!ult.length)return '';
 const kg=ult.map(x=>x.kg);const mn=Math.floor(Math.min(...kg)-1),mx=Math.ceil(Math.max(...kg)+1);const span=Math.max(2,mx-mn);
 const media=kg.reduce((t,v)=>t+v,0)/kg.length;const variacao=kg[kg.length-1]-kg[0];
 const barras=ult.map(x=>'<div role="listitem" class="tr-bar"><span class="tr-bv">'+x.kg.toFixed(1)+' kg</span><span class="tr-bb" style="height:'+Math.max(6,Math.round((x.kg-mn)/span*100))+'%"></span><span class="tr-bd">'+esc(x.d.slice(5))+'</span></div>').join('');
 return '<div class="tr-resumo"><span><b>'+ult.length+'</b> registros</span><span><b>'+media.toFixed(1)+'</b> kg média</span><span><b>'+(variacao>=0?'+':'')+variacao.toFixed(1)+'</b> kg variação</span></div>'+
  '<p class="sub" style="margin:0.5rem 0 0.25rem">Peso em jejum dos últimos '+ult.length+' registros</p><div class="tr-bars" role="list" tabindex="0" aria-label="Peso em jejum por registro">'+barras+'</div>'}

function pesoHtml(){const p=pesoLista();const hoje=feriadoChave(new Date());
 const ini=new Date();ini.setDate(ini.getDate()-29);const dias=[];for(let i=0;i<30;i++){const d=new Date(ini);d.setDate(d.getDate()+i);dias.push(feriadoChave(d))}
 const pts=dias.map(d=>({d,media:pesoMedia(p,d)})).filter(x=>x.media!==null);
 const regs=dias.map(d=>({d,kg:(p.find(x=>x.d===d)||{}).kg})).filter(x=>x.kg!=null);
 const ult=pts.length?pts[pts.length-1].media:null,primeiro=pts.length?pts[0].media:null;
 const tend=(ult!==null&&primeiro!==null&&pts.length>1)?(ult-primeiro):null;
 const grafico=regs.length>=2?pesoBarrasHtml(regs):'<p class="sub">Registre pelo menos dois dias para ver a tendência.</p>';
 return trCartao('Peso (em jejum)','<div class="tr-form"><label>Peso (kg)<input id="pesoKg" type="number" inputmode="decimal" step="0.1" min="20" max="300" aria-label="Peso em quilos"></label><label>Data<input id="pesoDia" type="date" value="'+hoje+'" aria-label="Data do registro"></label><label style="flex-direction:row;align-items:center;gap:0.4rem"><input id="pesoJejum" type="checkbox" checked> Em jejum</label></div><div class="tr-acoes"><button type="button" class="chip" data-a="pesoSalvar">Registrar peso</button></div>'+
   '<div class="tr-resumo"><span><b>'+(ult!==null?ult.toFixed(1):'—')+'</b> kg (média 7 dias)</span><span><b>'+(tend===null?'—':(tend>0?'+':'')+tend.toFixed(1))+'</b> kg em 30 dias</span></div>'+grafico)}

function posturaIniciar(){clearInterval(posturaT);if(ls.get('postura_on')!=='1')return;const min=+(ls.get('postura_min')||45);
 posturaT=setInterval(()=>{const prox=+(ls.get('postura_prox')||0);if(!prox){ls.set('postura_prox',String(Date.now()+min*60000));return}
  if(Date.now()>=prox){ls.set('postura_prox',String(Date.now()+min*60000));say('Hora de levantar e alongar por 1 minuto');notifyBg('Postura','Levante, alongue os ombros e beba água')}},15000)}

function posturaDom(){const on=ls.get('postura_on')==='1',min=ls.get('postura_min')||'45';
 return trCartao('Alarme de postura','<label class="opt row" style="margin:0.25rem 0"><input type="checkbox" id="posturaOn"'+(on?' checked':'')+'><span>Lembrar de levantar e alongar</span></label><label class="sub" style="display:flex;gap:0.5rem;align-items:center">A cada <select id="posturaMin" aria-label="Intervalo do alarme de postura">'+[[30,'30 min'],[45,'45 min'],[60,'1 hora'],[90,'90 min']].map(([v,t])=>'<option value="'+v+'"'+(String(min)===String(v)?' selected':'')+'>'+t+'</option>').join('')+'</select></label><p class="sub" style="font-size:0.8rem">Funciona com o painel aberto.</p>')}

function casaLer(k,def){try{const v=JSON.parse(ls.get(k)||'null');return v===null?def:v}catch(_){return def}}

function casaSalvar(k,v){ls.set(k,JSON.stringify(v));if(typeof diaAgendarSync==='function'){}}

function casaId(){return 'c'+Math.random().toString(36).slice(2,9)}

function casaDiasDesde(d){if(!d)return null;const a=new Date(d+'T00:00'),b=new Date(feriadoChave(new Date())+'T00:00');return Math.round((b-a)/864e5)}
