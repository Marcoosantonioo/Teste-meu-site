/* Configurações e dados do rádio: backup, sincronização, importação, logotipos, estatísticas e verificação. Declarações movidas de radio.js; carregadas antes dele (não executam nada na carga). */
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

async function radLogosAuto(){let n=0;for(const s of RADIO.s.list){if(s.img)continue;try{const pu=await rbPorUrl(s.u);const fv=(pu||[]).find(c=>c&&c.favicon&&/^https?:\/\/\S+$/i.test(String(c.favicon)));if(fv){s.img=String(fv.favicon).replace(/^http:/i,'https:');n++}}catch(e){radErro(e)}await new Promise(res=>setTimeout(res,250))}rdSaveList();radToast(n?n+' logotipo(s) encontrado(s)':'Nenhum logotipo novo encontrado');view()}

function radEscutaDados(){try{return (S&&S.listenAll)||JSON.parse(ls.get('listen')||'{}')||{}}catch(_){return {}}}

function radEscutaExp(){const L=radEscutaDados();const linhas=['dia;emissora;segundos'];Object.keys(L).sort().forEach(k=>{const dd=L[k];if(dd&&dd.r)Object.entries(dd.r).forEach(([nm,sec])=>linhas.push(k+';'+String(nm).replace(/;/g,',')+';'+sec))});const blob=new Blob(['\ufeff'+linhas.join('\n')],{type:'text/csv;charset=utf-8'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='escuta-radio.csv';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1000);radToast('Escuta exportada')}

function economiaAtiva(){const c=navigator.connection;return ls.get('rd_economia')==='1'||!!(c&&(c.saveData||/2g/.test(c.effectiveType||'')))}

function radTesteEndereco(u){return new Promise(res=>{let feito=false;const a=new Audio();a.muted=true;a.preload='metadata';
 const fim=ok=>{if(feito)return;feito=true;clearTimeout(to);try{a.removeAttribute('src');a.load()}catch(e){radErro(e)}res(ok)};
 const to=setTimeout(()=>fim(false),10000);
 a.addEventListener('loadedmetadata',()=>fim(true));a.addEventListener('canplay',()=>fim(true));a.addEventListener('playing',()=>fim(true));
 a.addEventListener('error',()=>fim(false));
 try{a.src=String(u).replace(/^http:/i,'https:')}catch(e){radErro(e);fim(false)}})}

async function radVerificarTodas(silencioso){const out=document.getElementById('radVerifStatus');const L=RADIO.s.list;let ruins=0,feitos=0;const fila=L.map((x,k)=>k);const N=Math.min(4,L.length);const trabalhador=async()=>{while(fila.length){const k=fila.shift();const s=L[k];const ok=await radTesteEndereco(s.u);radFalhaSet(s.u,!ok);if(!ok)ruins++;feitos++;RADIO.s.verifMsg='Verificando '+feitos+' de '+L.length+'…';if(out)out.textContent=RADIO.s.verifMsg}};await Promise.all(Array.from({length:N},trabalhador));RADIO.s.verifMsg='Verificação concluída: '+ruins+' sem resposta de '+L.length+'.';if(out)out.textContent=RADIO.s.verifMsg;if(!silencioso||ruins)radToast(ruins?ruins+' emissora(s) sem resposta':'Todas as emissoras responderam');view()}

async function radAutoVerif(){if(document.hidden||!RADIO.s.list.length||RADIO.s.verifando)return;const ult=+(ls.get('rd_verif_ult')||0);if(Date.now()-ult<6*3600*1000)return;RADIO.s.verifando=true;try{ls.set('rd_verif_ult',String(Date.now()));await radVerificarTodas(true)}finally{RADIO.s.verifando=false}}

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

function radAgrupaConfig(v){const mm=v.querySelector('.rad-menu > section.mus-main');if(!mm||mm.querySelector(':scope > details.rad-config'))return;const grupos=[...mm.querySelectorAll(':scope > .rad-grupo-ger')];if(!grupos.length)return;const det=document.createElement('details');det.className='rad-config';det.innerHTML='<summary>Configurações do rádio</summary>';const dup=radDuplicatasProvaveis(RADIO.s.list);if(dup.length)det.insertAdjacentHTML('beforeend','<p class="sub">Possíveis duplicatas para revisar (não são removidas): '+dup.map(o=>esc(o.nomes.join(' / '))).join('; ')+'</p>');if(RADIO.s.abrirCfg){det.open=true;RADIO.s.abrirCfg=false}grupos[0].before(det);grupos.forEach(g=>det.appendChild(g))}
