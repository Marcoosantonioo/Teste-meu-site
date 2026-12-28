// Funções de nível superior movidas de notch.js (seções: Música: histórico de buscas, episódio, artista, audiolivros; TV: canais ao vivo (links oficiais informados pelo usuário); Receber conteúdo compartilhado (Web Share Target, Android); Equipes: tarefas do Planner (somente leitura); Barra inferior única: relógio | abas | Apresentação, sincronização e avisos).
// Só declaram funções; nada executa aqui. Carregado antes de notch.js.
function notes(){const v=$('#view');if(!v)return;v.querySelectorAll('.note').forEach(n=>n.remove());
 if(S.tab==='cal'&&S.cweek)v.insertAdjacentHTML('afterbegin',weekHtml());
 if(S.tab==='radio')v.insertAdjacentHTML('beforeend',schedHtml());RADIO.radioExtrasDom();
 if(S.tab==='tv')v.insertAdjacentHTML('beforeend',tvSchedHtml());
 if(S.tab==='cal')v.insertAdjacentHTML('afterbegin',gapsHtml());
 if(S.tab==='pomo')v.insertAdjacentHTML('beforeend',pomoMonthHtml());if(S.tab==='pomo')v.insertAdjacentHTML('beforeend','<button type="button" class="chip" data-a="estudo" aria-pressed="'+(!!S.estudo)+'" style="margin-top:0.75rem">'+(S.estudo?'Desligar modo estudo':'Modo estudo: rádio de fundo')+'</button>');
 if(S.tab==='pomo')estudoAjusta();
 if(S.tab==='pomo'&&!S.focus)v.insertAdjacentHTML('beforeend','<button type="button" class="chip" data-a="focus" aria-pressed="false" style="margin-top:0.75rem">Modo foco</button>');if(S.tab==='pomo'&&S.focus)v.insertAdjacentHTML('beforeend','<button type="button" class="chip" data-a="focus" aria-pressed="true" style="margin-top:0.75rem">Sair do modo foco</button>');if(S.tab==='pomo'&&S.p.run&&S.p.mode==='focus')v.insertAdjacentHTML('afterbegin',distracaoNotaHtml());
 if(S.tab==='pomo'&&S.p.mode==='rest'){const dicas=['Levante e alongue os ombros por 30 segundos.','Beba um copo de água.','Olhe para longe da tela por 20 segundos.','Respire fundo três vezes.'];v.insertAdjacentHTML('afterbegin','<div class="note" role="status">Pausa: '+dicas[Math.floor(Date.now()/6e4)%dicas.length]+'</div>')}
 if(S.tab==='music'&&S.tok){v.insertAdjacentHTML('beforeend',musicExtra());v.insertAdjacentHTML('beforeend',topBoxHtml()+savedBoxHtml());v.insertAdjacentHTML('beforeend',lyricsBox());v.insertAdjacentHTML('beforeend',histHtml());spHistLoad();}
 if(S.tab==='cal')v.insertAdjacentHTML('afterbegin',nextEvHtml());
 if(S.tab==='tasks')v.insertAdjacentHTML('afterbegin',overdueHtml()+tplHtml()+tagsHtml());
 if(S.tab==='set'){onenoteAjusteDom();plannerAjusteDom();leitAjusteDom();autoAjusteDom();ntfyAjusteDom();dispAjusteDom();escutaAjusteDom();radioAjusteDom()}
 if(grupoFerr()){utilExtraDom();lixeiraDom()}
 if(S.tab==='kanban')plannerSecaoDom();
 listenAuto();
 if(S.tab==='radio'){RADIO.rdCorDom();semLogoDom();RADIO.radioQualDom();RADIO.rdExplorarDom();RADIO.rdOrdenarDom();RADIO.rdMoverDom();if(!S.rdLogoAuto){S.rdLogoAuto=1;RADIO.rdLogosBuscar()}}
 if(S.tab==='livros')livrosAutoSync();
 if(S.tab==='set'){bkParcialDom();bkCifradoDom();diarioSenhaDom()}
 if(S.tab==='kanban')kbFiltroDom();
 if(S.tab==='music')spSugsDatalist();
 if(S.tab==='dia')offDom();
 if(S.tab==='radio')RADIO.radioFiltrosDom();
 if(S.tab==='music')lfmDom();
 if(S.tab==='cal')evShareDom();
 
 if(S.tab==='kanban'&&S.kbFocar){const el=document.querySelector('[data-kb="'+S.kbFocar+'"]');S.kbFocar=null;if(el)el.focus()}
 
 if(S.tab==='music')spFiltrosEContinuar();
 if(S.tab==='music')npCorDom();
 sonoBtnDom();
 if(S.tab==='cal')feriadoAvisoDom();
 if(S.tab==='radio')v.insertAdjacentHTML('beforeend',RADIO.radioHistHtml());
 if(S.tab==='cal'){if(!S.cweek)v.insertAdjacentHTML('beforeend','<button type="button" class="chip" data-a="cweek" aria-pressed="false" style="margin-top:0.5rem">Ver semana</button>');v.insertAdjacentHTML('beforeend',linksHtml());v.insertAdjacentHTML('beforeend','<button type="button" class="chip" data-a="ics" style="margin-top:0.75rem">Exportar agenda (.ics)</button>');v.insertAdjacentHTML('beforeend',evForm());v.insertAdjacentHTML('beforeend',evDelHtml())}
 if(S.tab==='set')v.insertAdjacentHTML('beforeend','<details class="dt" style="margin-top:0.75rem"><summary>Animações</summary><label class="opt row" style="margin:0.5rem 0"><input type="checkbox" id="oBgAnim"'+(ls.get('bg_anim')!=='0'?' checked':'')+'><span>Fundo que muda com a hora (no modo escuro)</span></label><label class="opt row" style="margin:0.5rem 0"><input type="checkbox" id="oSlide"'+(ls.get('slide_on')!=='0'?' checked':'')+'><span>Deslizar ao trocar de aba</span></label><p class="sub" style="margin:0.25rem 0 0">Se o sistema pedir menos movimento, as animações ficam desligadas.</p></details><details class="dt" style="margin-top:0.75rem"><summary>Lembrete de backup</summary><p class="sub" style="margin:0.375rem 0">Avisa uma vez por semana para exportar um backup em arquivo. O backup do OneDrive continua automático.</p><button type="button" class="chip" data-a="bkrem" aria-pressed="'+(ls.get('bk_lembrete')==='1')+'">'+(ls.get('bk_lembrete')==='1'?'Desligar lembrete':'Ligar lembrete semanal')+'</button></details><details class="dt" style="margin-top:0.75rem"><summary>Pausa longa</summary><label style="display:flex;gap:0.625rem;align-items:center;margin:0.5rem 0">Após quantos ciclos <select id="plongN">'+[2,3,4,5,6,8].map(n=>'<option value="'+n+'"'+(pomoLongAfter()===n?' selected':'')+'>'+n+' ciclos</option>').join('')+'</select></label><p class="sub" style="margin:0">A pausa vira longa depois desse número de ciclos de foco.</p></details>');if(S.tab==='set'&&S.tok)v.insertAdjacentHTML('beforeend','');if(S.tab==='set')v.insertAdjacentHTML('beforeend','<details class="dt" style="margin-top:0.75rem"><summary>Sons do foco</summary><label style="display:flex;gap:0.625rem;align-items:center;margin:0.5rem 0">Início do foco <select id="sndIni">'+[[880,'Agudo'],[659,'Médio'],[784,'Alto']].map(([f,n])=>'<option value="'+f+'"'+((+ls.get('snd_ini')||880)===f?' selected':'')+'>'+n+'</option>').join('')+'</select></label><label style="display:flex;gap:0.625rem;align-items:center;margin:0.5rem 0">Fim do foco <select id="sndFim">'+[[523,'Grave'],[392,'Médio'],[659,'Agudo']].map(([f,n])=>'<option value="'+f+'"'+((+ls.get('snd_fim')||523)===f?' selected':'')+'>'+n+'</option>').join('')+'</select></label></details><details class="dt" style="margin-top:0.75rem"><summary>Tema</summary><div style="display:flex;gap:0.5rem;flex-wrap:wrap;margin:0.5rem 0"><button type="button" class="chip" data-a="tpreset" data-k="padrao">Padrão</button><button type="button" class="chip" data-a="tpreset" data-k="azul">Noite azul</button><button type="button" class="chip" data-a="tpreset" data-k="floresta">Floresta</button><button type="button" class="chip" data-a="tpreset" data-k="roxo">Roxo</button><button type="button" class="chip" data-a="tpreset" data-k="claro">Claro</button></div><label style="display:flex;gap:0.625rem;align-items:center;margin:0.5rem 0">Fundo <input type="color" id="thBg" value="'+(temaAtual().bg||'#000000')+'"></label><label style="display:flex;gap:0.625rem;align-items:center;margin:0.5rem 0">Texto <input type="color" id="thInk" value="'+(temaAtual().ink||'#ffffff')+'"></label><label style="display:flex;gap:0.625rem;align-items:center;margin:0.5rem 0">Cartões <input type="color" id="thRow" value="'+(temaAtual().row||'#1c1c1e')+'"></label><label style="display:flex;gap:0.625rem;align-items:center;margin:0.5rem 0">Destaque <input type="color" id="thAcc" value="'+(temaAtual().acc||'#0a84ff')+'"></label><button type="button" class="chip" data-a="thReset">Tema padrão</button></details><details class="dt" style="margin-top:0.75rem"><summary>Aparência</summary><button type="button" class="chip" data-a="mono" aria-pressed="'+(ls.get('opt_mono')==='1')+'">'+(ls.get('opt_mono')==='1'?'Usar ícones coloridos':'Usar ícones monocromáticos')+'</button></details>');if(S.tab==='set')v.insertAdjacentHTML('beforeend','<details class="dt" style="margin-top:0.75rem"><summary>Registro de erros</summary><p class="sub">Guarda os 20 erros mais recentes neste aparelho. Copie e envie para análise.</p><button type="button" class="chip" data-a="errcopy">Copiar registro de erros</button></details>');
 if(S.tab==='music'&&S.tok)v.insertAdjacentHTML('beforeend',spExtra());
 const add=t=>v.insertAdjacentHTML('afterbegin','<div class="note" role="status">'+t+'</div>');
 if(S.tab==='music'&&IS_IOS&&S.tok)add('Neste iPad e iPhone o painel não toca a música pelo próprio navegador. Abra o app do Spotify, toque uma faixa e escolha o aparelho na lista de aparelhos.');
  if(S.tab==='cal'&&WX.data&&WX.data.hourly&&WX.data.hourly.time){const h=WX.data.hourly,now=Date.now();
  (S.ev||[]).filter(r=>r[6]&&r[6]>now&&r[6]<now+4*36e5).forEach(r=>{const d=new Date(r[6]),tz=WX.data.timezone||undefined,key=cityKey(r[6]),i=h.time.indexOf(key),p=i>=0?h.precipitation_probability[i]:0;
   if(p>=60)add('Possível chuva forte em "'+r[1]+'" às '+d.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit',timeZone:tz})+' ('+p+'%). Leve guarda-chuva.')})}
 if(S.tab==='tasks')v.insertAdjacentHTML('afterbegin',tfHtml());
 if(S.tab==='pomo')v.insertAdjacentHTML('beforeend',pomoHistHtml())}

function tagsHtml(){const tg=[...new Set((S.tasks||[]).map(t=>t.tag).filter(Boolean))];if(!tg.length)return '';return '<div class="redact" role="group" aria-label="Filtrar por etiqueta" style="margin:0 0 10px">'+tg.map(g=>'<button type="button" class="chip" data-a="tagf" data-g="'+esc(g)+'" aria-pressed="'+(S.tagf===g)+'">#'+esc(g)+'</button>').join('')+'<button type="button" class="chip" data-a="tagf" data-g="" aria-pressed="'+(!S.tagf)+'">Todas</button></div>'}

function tfHtml(){return '<div class="redact" role="group" aria-label="Filtrar tarefas" style="margin:0 0 10px">'+[['todas','Todas'],['hoje','Hoje'],['semana','Últimos 7 dias'],['semdata','Sem data']].map(([k,l])=>'<button type="button" class="chip" data-a="tfilt" data-f="'+k+'" aria-pressed="'+((S.tf||'todas')===k)+'">'+l+'</button>').join('')+'</div>'}

function tfApply(){const f=S.tf||'todas',today=dayKey(new Date()),ago=dayKey(new Date(Date.now()-6*864e5)),ahead=dayKey(new Date(Date.now()+6*864e5));
 const ok=(cr,due)=>f==='todas'||(f==='hoje'&&(cr===today||due===today))||(f==='semana'&&((!!cr&&cr>=ago)||(!!due&&due>=today&&due<=ahead)))||(f==='semdata'&&!cr&&!due);
 document.querySelectorAll('#view li.tk').forEach(li=>{li.hidden=!ok(li.dataset.cr,li.dataset.due)||(!!S.tagf&&li.dataset.tag!==S.tagf)})}

function pdHistAdd(){const k=dayKey(new Date());let h={};try{h=JSON.parse(ls.get('pomo_hist')||'{}')||{}}catch(_){}h[k]=(h[k]||0)+1;const o={};Object.keys(h).sort().slice(-60).forEach(x=>{o[x]=h[x]});ls.set('pomo_hist',JSON.stringify(o))}

function pomoGoal(){const g=parseInt(ls.get('pomo_goal'),10);return g>=1&&g<=12?g:4}

function pomoHistHtml(){let h={};try{h=JSON.parse(ls.get('pomo_hist')||'{}')||{}}catch(_){}let wk=0;for(let i=0;i<7;i++)wk+=h[dayKey(new Date(Date.now()-i*864e5))]||0;
 const hoje=h[dayKey(new Date())]||0,g=pomoGoal(),pc=Math.min(100,Math.round(hoje/g*100));
 return '<div class="goal"><div class="gl"><span>Meta de hoje: <b>'+hoje+' de '+g+'</b> ciclos</span><span><button type="button" class="chip" data-a="pgoal" data-d="-1" aria-label="Diminuir meta">−</button> <button type="button" class="chip" data-a="pgoal" data-d="1" aria-label="Aumentar meta">+</button></span></div><div class="gb" role="progressbar" aria-label="Progresso da meta de hoje" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+pc+'"><i class="'+(hoje>=g?'ok':'')+'" style="width:'+pc+'%"></i></div><p class="sub" style="margin:0.25rem 0 0">Últimos 7 dias: '+wk+' ciclo(s)'+(hoje>=g?' · meta batida!':'')+'</p>'+pomoWeek(h)+'<p class="sub" style="margin:0.375rem 0 0">Este mês: '+Object.keys(h).filter(k=>k.slice(0,7)===dayKey(new Date()).slice(0,7)).reduce((t,k)=>t+(h[k]||0),0)+' ciclo(s)</p></div>'}

function pomoMonthHtml(){let h={};try{h=JSON.parse(ls.get('pomo_hist')||'{}')||{}}catch(_){}
 const dias=[...Array(30).keys()].reverse().map(i=>new Date(Date.now()-i*864e5));const max=Math.max(1,...dias.map(d=>h[dayKey(d)]||0));const tot=dias.reduce((t,d)=>t+(h[dayKey(d)]||0),0);
 return '<section class="tp-card" aria-label="Foco nos últimos 30 dias" style="margin-top:0.75rem"><div class="tp-k">Últimos 30 dias · '+tot+' ciclos</div><div style="display:flex;align-items:flex-end;gap:0.1875rem;height:4.375rem;margin-top:0.5rem" role="img" aria-label="Ciclos por dia nos últimos 30 dias: total '+tot+'">'+dias.map(d=>{const n=h[dayKey(d)]||0;return '<i style="flex:1;display:block;min-height:0.125rem;height:'+Math.round(n/max*100)+'%;background:var(--acc,#30d158);border-radius:0.1875rem 3px 1px 1px"></i>'}).join('')+'</div></section>'}

function pomoWeek(h){const dias=[...Array(7).keys()].reverse().map(i=>new Date(Date.now()-i*864e5));const max=Math.max(1,...dias.map(d=>h[dayKey(d)]||0));
 return '<div class="wk" role="img" aria-label="Ciclos concluídos nos últimos 7 dias: '+dias.map(d=>(h[dayKey(d)]||0)).join(', ')+'">'+dias.map(d=>{const n=h[dayKey(d)]||0;return '<div><i style="height:'+Math.round(n/max*100)+'%"></i><span>'+cap(fWd.format(d)).replace(/\.?$/,'').slice(0,3)+'</span></div>'}).join('')+'</div>'}

function view(){const p=focoMarcar();try{const r=viewRender();if(typeof S!=='undefined'&&S.tab==='radio'&&window.RADIO&&RADIO.radPagina)RADIO.radPagina(document.getElementById('view'));return r}finally{requestAnimationFrame(()=>focoRestaurar(p))}}
function viewRender(){if(S.grid){$('#view').innerHTML=gridView();artBg();return}if(tvHlsObj&&S.tab!=='tv'){tvHlsObj.destroy();tvHlsObj=null}viewInner();if(S.foco){focoIsola();return}if(S.tab==='tasks')tfApply();notes();addMoveBtns();extrasDom();notaCopiarDom();undoUI();musicPlusDom();musicMoreDom();navLabels();navBaixoMontar();livReaderDom();tempoExtrasDom();tempoNovosDom();shareAplicar();h1Aba();slideAplicar();bgAplicar();if(S.tab==='music')spLoadQueue();if(S.tab==='tempo')tpMapInit();if(S.tab==='tempo'&&ls.get('radar')==='1')radarDraw();artBg()}

function gridView(){return '<h2>Apps</h2><div class="appgrid">'+TABS.map(([id,l,i])=>`<button type="button" class="appbtn" data-a="gridpick" data-id="${id}" style="--tc:${TAB_COL[id]||'#636366'}" aria-label="${l}">${ic(i)}<span>${l}</span></button>`).join('')+'</div>'}

function gridPick(id){S.grid=false;$('#grid').setAttribute('aria-pressed','false');pick(id)}

function tick(paintOnly){tickInner(paintOnly);artBg()}

function accLift(r,g,b){const mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2/255;if(l>=.55)return [r,g,b];const k=.35;return [r+(255-r)*k,g+(255-g)*k,b+(255-b)*k]}

function accFor(url,cb){if(accCache.has(url))return cb(accCache.get(url));if(accPending.has(url))return;accPending.add(url);
 const im=new Image();im.crossOrigin='anonymous';
 const done=v=>{accPending.delete(url);accCache.set(url,v);cb(v)};
 im.onload=()=>{try{const c=document.createElement('canvas');c.width=c.height=24;const x=c.getContext('2d');if(!x)return done(null);x.drawImage(im,0,0,24,24);const p=x.getImageData(0,0,24,24).data;
   let r=0,g=0,b=0,k=0;for(let i=0;i<p.length;i+=4){const R=p[i],G=p[i+1],B=p[i+2],mx=Math.max(R,G,B),mn=Math.min(R,G,B),l=(mx+mn)/510,sat=mx===mn?0:(mx-mn)/(255-Math.abs(mx+mn-255));
    if(sat>.3&&l>.2&&l<.8){r+=R;g+=G;b+=B;k++}}
   if(!k){for(let i=0;i<p.length;i+=4){r+=p[i];g+=p[i+1];b+=p[i+2];k++}}
   const [lr,lg,lb]=accLift(r/k,g/k,b/k);done('rgb('+Math.round(lr)+','+Math.round(lg)+','+Math.round(lb)+')')}
  catch(_){done(null)}};
 im.onerror=()=>done(null);im.src=url}

function artBg(){const n=$('#notch');if(!n)return;if(S.tab!=='music'&&ls.get('tema_capa')==='1'&&document.documentElement.dataset.theme&&!ls.get('theme')){applyTheme()}const a=S.tab==='music'&&($('#view .np-art')||$('#view .mus-capa-grande')||$('#view .mus-barra-capa span'));const bg=a?(a.style.backgroundImage||''):'';
 if(bg&&bg!=='none'){n.style.setProperty('--art',bg);n.dataset.art='1';const m=bg.match(/url\(["']?(.*?)["']?\)/);
  if(m&&m[1])accFor(m[1],col=>{if(col&&n.dataset.art==='1'){n.style.setProperty('--acc',col);if(ls.get('tema_capa')==='1'){const rgb=col.match(/\d+/g).map(Number),lum=(rgb[0]*299+rgb[1]*587+rgb[2]*114)/1000;document.documentElement.dataset.theme=lum>150?'light':'dark'}}})}
 else{n.style.removeProperty('--art');n.style.removeProperty('--acc');n.dataset.art='0'}}

function paintWx(){if(S.tab==='tempo'&&S.open&&$('#view')){$('#view').innerHTML=tempoView();tempoExtrasDom();tempoNovosDom();h1Aba()}const w=$('#wcur');if(w)w.textContent=WX.loc.n}

async function wxLoad(){if(WX.busy)return;WX.busy=true;const loc=WX.loc;
 try{const r=await fetch('https://api.open-meteo.com/v1/forecast?'+new URLSearchParams({latitude:loc.lat,longitude:loc.lon,current:'temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,wind_direction_10m,weather_code,surface_pressure,dew_point_2m,visibility',hourly:'temperature_2m,relative_humidity_2m,weather_code,precipitation_probability,wind_speed_10m,wind_gusts_10m',daily:'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,uv_index_max,sunrise,sunset',timezone:'auto',forecast_days:'10'}));
  if(!r.ok)throw 0;const j=await r.json();if(!j.current||!j.daily)throw 0;if(loc===WX.loc){WX.data=j;WX.at=Date.now();try{ls.set('wx_cache',JSON.stringify({loc:loc.n,at:WX.at,d:j}))}catch(_){}}}
 catch(_){}
 WX.busy=false;paintWx();if(loc!==WX.loc)wxLoad()}

function paintClock(){const now=new Date(),el=$('#hclk');
 if(el){const t=fClock.format(now);if(el.textContent!==t)el.textContent=t}
 const mm=+now.toLocaleString('en-US',{timeZone:TZ,minute:'numeric'});
 if(mm!==lastMin){lastMin=mm;const d=cap(fDate.format(now)),hm2=now.toLocaleTimeString('pt-BR',{timeZone:TZ,hour:'2-digit',minute:'2-digit'}).replace(':',' horas e ')+' minutos';
  const dt=$('#hdate');if(dt)dt.textContent=d;const sr=$('#hsr');if(sr)sr.textContent='Horário de São Paulo: '+d+', '+hm2}}

async function wxFind(q){const r=await fetch('https://geocoding-api.open-meteo.com/v1/search?'+new URLSearchParams({name:q,count:'1',language:'pt',format:'json'}));if(!r.ok)throw 0;const j=await r.json();return (j.results||[])[0]||null}

async function wxSet(q){const m=$('#wmsg');m.textContent='Buscando…';
 try{const g=await wxFind(q);if(!g){m.textContent='Cidade não encontrada. Tente outro nome.';return}
  WX.loc={n:[g.name,g.admin1].filter(Boolean).join(', ').slice(0,60),lat:g.latitude,lon:g.longitude};ls.set('wx_loc',JSON.stringify(WX.loc));WX.data=null;
  paintWx();await wxLoad();m.textContent='Clima de '+WX.loc.n;say('Clima de '+WX.loc.n)}
 catch(_){m.textContent='Não foi possível buscar a cidade agora.'}}

function tvPlayer(c){if(c&&/^https:\/\/(www\.)?pluto\.tv\//i.test(c.u||'')){
  return '<div class="tvbox"><iframe src="'+esc(c.u)+'" title="'+esc(c.n)+'" allow="autoplay; fullscreen; encrypted-media" allowfullscreen sandbox="allow-scripts allow-same-origin allow-presentation allow-popups allow-forms"></iframe></div><p class="sub">Se a tela ficar em branco, o Pluto TV bloqueou a exibição aqui. <a href="'+esc(c.u)+'" target="_blank" rel="noopener">Abrir no Pluto TV</a></p>'}
 
 if(!c||!c.u)return '<div class="tvbox"><p class="sub">Sem link configurado para este canal. Adicione o link abaixo.</p></div>';
 if(tvYT(c.u))return '<div class="tvbox"><iframe src="'+esc(c.u)+'" title="'+esc(c.n)+'" allow="autoplay; fullscreen; encrypted-media" allowfullscreen sandbox="allow-scripts allow-same-origin allow-presentation allow-popups"></iframe></div>';
 if(tvM3u(c.u))return '<div class="tvbox"><video id="tvv" controls playsinline aria-label="'+esc(c.n)+'"></video></div>';
 return '<div class="tvbox"><p class="sub">Este link não pode ser exibido aqui. <a href="'+esc(c.u)+'" target="_blank" rel="noopener">&nbsp;Abrir em nova aba</a></p></div>'}

function tvHls(url){const v=$('#tvv');if(!v)return;
 if(v.canPlayType('application/vnd.apple.mpegurl')){v.src=url;return}
 const go=()=>{if(!window.Hls||!window.Hls.isSupported())return;if(tvHlsObj)tvHlsObj.destroy();tvHlsObj=new window.Hls();tvHlsObj.loadSource(url);tvHlsObj.attachMedia(v)};
 if(window.Hls)return go();
 if(window.__hlsLoading)return;window.__hlsLoading=true;const sc=document.createElement('script');sc.src='https://cdnjs.cloudflare.com/ajax/libs/hls.js/1.5.13/hls.min.js';sc.onload=go;sc.onerror=()=>{window.__hlsLoading=false;say('Não foi possível carregar o player de vídeo')};document.head.appendChild(sc)}

function tvAfter(){const c=S.tv.list[S.tv.cur];if(c&&tvM3u(c.u||''))tvHls(c.u)}

function tvView(){if(!S.tv.list.some(x=>x.n==='Pluto TV')&&!ls.get('tv_pluto_ok')){S.tv.list.push({n:'Pluto TV',u:'https://pluto.tv/'});ls.set('tv_pluto_ok','1');ls.set('tv_list',JSON.stringify(S.tv.list))}const L=S.tv.list,c=L[S.tv.cur];
 return `<h2>TV</h2>${tvPlayer(c)}
 <p class="sub" role="status">${c?esc(c.n)+' · '+(S.tv.cur+1)+' de '+L.length:'Nenhum canal cadastrado'}</p>
 <div class="ctrl"><button type="button" class="ib" data-a="tvprev" aria-label="Canal anterior">${ic('prev')}</button><button type="button" class="ib" data-a="tvnext" aria-label="Próximo canal">${ic('next')}</button></div>
 <h3 class="tkh">Canais</h3>
 ${L.map((x,i)=>`<div class="row"><button type="button" class="grow" data-a="tvsel" data-i="${i}" aria-current="${i===S.tv.cur?'true':'false'}" style="text-align:left;background:none;border:0;color:inherit;font:inherit;padding:0.375rem 0">${esc(x.n)}${x.u?'':' <span class="sub">(sem link)</span>'}</button><button type="button" class="ib sm" data-a="tvdel" data-i="${i}" aria-label="Remover canal: ${esc(x.n)}">${ic('x')}</button></div>`).join('')}
 <h3 class="tkh">Adicionar canal</h3>
 <form id="tvform" class="add"><label class="sr" for="tvn">Nome do canal</label><input id="tvn" placeholder="Nome do canal" maxlength="40" autocomplete="off"><label class="sr" for="tvu">Link de transmissão (https)</label><input id="tvu" placeholder="Link (https://…)" maxlength="300" autocomplete="off" inputmode="url"><button>Adicionar</button></form>
 <p class="err" id="tverr" role="alert"></p>
 <p class="sub">Use somente transmissões oficiais e gratuitas. Links do YouTube no formato youtube.com/embed/… tocam aqui. Endereços .m3u8 também.</p>`}

function tvAdd(){const n=$('#tvn').value.trim().slice(0,40),u=$('#tvu').value.trim();
 if(!n){$('#tverr').textContent='Informe o nome do canal.';$('#tvn').focus();return}
 if(!tvOk(u)){$('#tverr').textContent='O link precisa começar com https://';$('#tvu').focus();return}
 S.tv.list.push({n,u});if(S.tv.list.length>100)S.tv.list.shift();S.tv.cur=S.tv.list.length-1;tvSave();view();$('#tvn').focus();say('Canal adicionado: '+n)}

function tvAct(a,b){const T=S.tv,n=T.list.length;
 if(a==='tvprev'||a==='tvnext'){if(!n)return true;T.cur=(T.cur+(a==='tvnext'?1:-1)+n)%n;view();const x=$('#view [data-a="'+a+'"]');if(x)x.focus();say(T.list[T.cur].n+', canal '+(T.cur+1)+' de '+n);return true}
 if(a==='tvsel'){T.cur=+b.dataset.i;view();say(T.list[T.cur].n);return true}
 if(a==='tvdel'){const i=+b.dataset.i;const nm=T.list[i]&&T.list[i].n;T.list.splice(i,1);if(T.cur>=T.list.length)T.cur=Math.max(0,T.list.length-1);tvSave();view();const x=$('#view [data-a="tvdel"]')||$('#tvn');if(x)x.focus();say('Canal removido: '+(nm||''));return true}
 return false}

function clipAdd(text){
 if(ls.get('opt_clip')==='0')return;
 const t=String(text||'').replace(/\s+$/,'');
 if(!t.trim())return;
 const firstFree=S.clip.findIndex(c=>!c.pin);
 if(firstFree>=0&&S.clip[firstFree].t===t)return;
 const sens=clipSens(t);
 const item={id:'w'+Date.now()+Math.random().toString(36).slice(2,6),a:sens?'!':'T',c:sens?'#b45309':'#52525b',t:t.slice(0,2000),h:new Date().toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'}),pin:false,sens,hide:sens};
 S.clip.splice(firstFree<0?S.clip.length:firstFree,0,item);
 let n=0;S.clip=S.clip.filter(c=>c.pin||++n<=CLIP_MAX);
 if(S.tab==='clip'&&S.open)keepFocus(drawClip);
}

function shareInit(){try{const p=new URLSearchParams(location.search);const partes=[p.get('title'),p.get('text'),p.get('url')].map(x=>(x||'').trim()).filter(Boolean);
 if(!partes.length)return;const txt=[...new Set(partes)].join('\n').slice(0,2000);S.shareIn=txt;
 history.replaceState(null,'',location.pathname)}catch(_){}}

function shareBannerHtml(){const t=S.shareIn||'';if(!t)return '';const curto=t.length>160?t.slice(0,160)+'…':t;
 return '<section class="tp-card" aria-label="Conteúdo recebido de outro aplicativo" role="region" style="margin:0 0 12px"><div class="tp-k">Conteúdo recebido</div><p style="margin:0.375rem 0;font-size:0.9375rem;overflow-wrap:anywhere">'+esc(curto)+'</p><div class="redact" style="margin-top:0.375rem"><button type="button" class="chip" data-a="shTask">Criar tarefa</button><button type="button" class="chip" data-a="shNote">Criar nota</button><button type="button" class="chip" data-a="shDel">Descartar</button></div></section>'}

function shareAplicar(){const v=$('#view');if(!v||!S.shareIn)return;v.querySelectorAll('[aria-label="Conteúdo recebido de outro aplicativo"]').forEach(n=>n.remove());v.insertAdjacentHTML('afterbegin',shareBannerHtml())}

function pnrOn(){return ls.get('planner_on')==='1'&&ls.get('ms_planner')==='1'&&msOn()}

async function pnrCarregar(){if(!pnrOn())return null;
 const r=await gj('/me/planner/tasks?$select=id,title,dueDateTime,percentComplete,planId');if(!r.ok){if(r.status===403)return {erro:'Permissão do Planner não concedida. Autorize em Ajustes'};return {erro:'Não foi possível carregar o Planner agora'}}
 const itens=(r.j&&r.j.value)||[];const planos={};
 for(const id of [...new Set(itens.map(x=>x.planId).filter(Boolean))].slice(0,15)){const p=await gj('/planner/plans/'+id+'?$select=title');planos[id]=(p.ok&&p.j&&p.j.title)||'Plano'}
 pnrCache={itens,planos,em:Date.now()};return pnrCache}

function plannerHtml(d){if(!d)return '';if(d.erro)return '<p class="sub" role="status">'+esc(d.erro)+'</p>';
 if(!d.itens.length)return '<p class="sub">Nenhuma tarefa do Planner atribuída a você.</p>';
 const grupos={};d.itens.forEach(x=>{const k=d.planos[x.planId]||'Plano';(grupos[k]=grupos[k]||[]).push(x)});
 return Object.entries(grupos).map(([nome,lista])=>'<div style="margin-top:0.5rem"><b>'+esc(nome)+'</b><ul class="svlist">'+lista.map(x=>{const prazo=x.dueDateTime?new Date(x.dueDateTime).toLocaleDateString('pt-BR',{day:'2-digit',month:'short'}):'sem prazo';return '<li class="svd" style="font-size:0.9rem">'+esc(x.title||'Sem título')+' <span class="sub">· '+esc(prazo)+' · '+(x.percentComplete||0)+'%</span></li>'}).join('')+'</ul></div>').join('')}

function plannerSecaoDom(){const v=$('#view');if(!v||S.tab!=='tasks'||v.querySelector('#plannerBox'))return;if(ls.get('planner_on')!=='1')return;
 const box=document.createElement('details');box.id='plannerBox';box.className='dt';box.style.margin='0.6rem 0';
 box.innerHTML='<summary>Equipes · Planner</summary><p class="sub" style="margin:0.4rem 0">Suas tarefas atribuídas nos planos das equipes. Somente leitura.</p><div id="plannerCorpo"><p class="sub">Abra para carregar.</p></div>';
 v.insertAdjacentElement('afterbegin',box)}

function plannerAjusteDom(){const v=$('#view');if(!v||v.querySelector('#plannerAjuste'))return;const box=document.createElement('details');box.id='plannerAjuste';box.className='dt';box.style.marginTop='0.75rem';
 box.innerHTML='<summary>Equipes · Planner</summary><label class="opt row" style="margin:0.5rem 0"><input type="checkbox" id="oPlanner"'+(ls.get('planner_on')==='1'?' checked':'')+'><span>Mostrar tarefas do Planner da equipe na aba Tarefas</span></label><p class="sub" style="margin:0.25rem 0 0">Somente leitura. Exige conta Microsoft de trabalho ou escola. Para contas pessoais, o Planner não está disponível.</p>';
 v.appendChild(box)}

function barraBaseMontar(){const n=document.getElementById('notch');if(!n)return;let b=document.getElementById('barraBase');if(!b){b=document.createElement('div');b.id='barraBase';n.appendChild(b)}
 const hdr=n.querySelector('.hdr');if(!hdr)return;
 const hora=hdr.querySelector('.hclk');if(hora&&hora.parentElement!==b)b.appendChild(hora);
 const tabs=document.getElementById('tabs');if(tabs&&tabs.parentElement!==b)b.appendChild(tabs);if(tabs){tabs.tabIndex=0;tabs.setAttribute('aria-label','Abas do painel (use as setas para rolar)')}
 const achados=[...hdr.children].filter(c=>c.id==='apresHdr'||c.id==='syncIco'||(c.tagName==='BUTTON'&&c.classList.contains('syncIco')));
 BARRA_EXTRAS=[...(BARRA_EXTRAS||[]),...achados.filter(x=>!(BARRA_EXTRAS||[]).includes(x))];
 barraExtrasMontar();
}

function barraExtrasMontar(){const t=document.getElementById('tabs');if(!t)return;
 if(!t._extrasObs){t._extrasObs=new MutationObserver(barraExtrasMontar);t._extrasObs.observe(t,{childList:true})}
 const rank=x=>x.id==='apresHdr'?0:(x.id==='syncIco'?1:2);
 BARRA_FIXOS={foco:document.getElementById('focoBtn')||(BARRA_FIXOS&&BARRA_FIXOS.foco),quick:document.getElementById('quick')||(BARRA_FIXOS&&BARRA_FIXOS.quick)};
 const itens=[...(BARRA_EXTRAS||[]).slice().sort((a,b)=>rank(a)-rank(b)),BARRA_FIXOS.foco,BARRA_FIXOS.quick].filter(Boolean);
 const fim=[...t.children].slice(-itens.length);if(fim.length===itens.length&&fim.every((e,i)=>e===itens[i]))return;
 itens.forEach(e=>t.appendChild(e))}

function telaEstreita(){const f=window.innerWidth<=640;const n=document.getElementById('notch');if(n)n.classList.toggle('auto-celular',f);document.body.classList.toggle('auto-celular',f)}

function textoMinimoCelular(){const n=document.getElementById('notch');if(!n||!(n.classList.contains('dev-celular')||n.classList.contains('auto-celular')))return;const v=document.getElementById('view');if(!v)return;
 v.querySelectorAll('*').forEach(e=>{if(!e.childNodes.length||![...e.childNodes].some(c=>c.nodeType===3&&c.textContent.trim()))return;const fs=parseFloat(getComputedStyle(e).fontSize);if(fs&&fs<11)e.style.fontSize='11px'})}

/* ===== Música: ordenação da biblioteca ===== */
function musCmp(ord){const txt=x=>String(x&&x.n||'').toLowerCase();
 if(ord==='az')return (a,b)=>txt(a).localeCompare(txt(b),'pt-BR');
 if(ord==='artista')return (a,b)=>String(a.sub||'').localeCompare(String(b.sub||''),'pt-BR')||txt(a).localeCompare(txt(b),'pt-BR');
 return ()=>0}
function musOrdemHtml(){const o=S.musOrd||'padrao';return '<label class="sr" for="musOrd">Ordenar</label><select id="musOrd" style="min-height:2.5rem;border-radius:0.6rem;padding:0 0.5rem;font:inherit">'+[['padrao','Padrão'],['az','A a Z'],['artista','Artista']].map(([v,l])=>'<option value="'+v+'"'+(o===v?' selected':'')+'>'+l+'</option>').join('')+'</select>'}

/* ===== Música: página de artista ===== */
async function musCarregarArtista(id){S.musArtCache=S.musArtCache||{};if(S.musArtCache[id]||!S.tok)return;
 const [a,t,b,f]=await Promise.all([spApi('/artists/'+id),spApi('/artists/'+id+'/top-tracks?market=BR'),spApi('/artists/'+id+'/albums?include_groups=album,single&market=BR&limit=20'),spApi('/me/following/contains?type=artist&ids='+id)]);
 if(!a||!a.id)return;
 S.musArtCache[id]={name:a.name,img:(a.images&&a.images[0]&&a.images[0].url)||'',genres:a.genres||[],followers:(a.followers&&a.followers.total)||0,
  top:(t&&t.tracks)||[],albuns:((b&&b.items)||[]).filter(Boolean).map(x=>({id:x.id,name:x.name,uri:x.uri,release_date:x.release_date||'',img:(x.images&&x.images[0]&&x.images[0].url)||''})),
  seguindo:!!(Array.isArray(f)&&f[0])};
 if(S.tab==='music')view()}
function musArtistaHtml(){const id=S.musArtistaId;const d=(S.musArtCache||{})[id];
 if(!d)return '<button type="button" class="chip" data-a="musMenuVoltar">‹ Biblioteca</button><p class="sub" role="status">Carregando artista…</p>';
 const top=(d.top||[]).slice(0,5).map(x=>'<li class="svd" style="display:flex;justify-content:space-between;gap:0.5rem;align-items:center"><span style="min-width:0;overflow-wrap:anywhere">'+esc(x.name)+'</span><button type="button" class="chip" data-a="musFaixaFila" data-uri="'+esc(x.uri)+'">▶ Tocar</button></li>').join('');
 const alb=(d.albuns||[]).map(x=>'<button type="button" class="mus-card" data-a="musAbrirItem" data-id="'+esc(x.id)+'" data-uri="'+esc(x.uri)+'"><span class="mus-capa"'+(x.img?' style="background-image:url(\''+esc(x.img)+'\')"':'')+' aria-hidden="true"></span><b>'+esc(x.name)+'</b><span class="sub">'+esc(String(x.release_date).slice(0,4))+'</span></button>').join('');
 const gen=(d.genres||[]).slice(0,3).join(', ');
 return '<button type="button" class="chip" data-a="musMenuVoltar">‹ Biblioteca</button>'+
  '<div style="display:flex;gap:0.8rem;align-items:center;margin:0.6rem 0">'+(d.img?'<img src="'+esc(d.img)+'" alt="" width="96" height="96" style="border-radius:50%;object-fit:cover">':'')+
  '<div style="min-width:0"><h2 class="mus-h" style="margin:0;overflow-wrap:anywhere">'+esc(d.name)+'</h2><p class="sub" style="margin:0.2rem 0">'+esc(gen)+(d.followers?' · '+Number(d.followers).toLocaleString('pt-BR')+' seguidores':'')+'</p>'+
  '<button type="button" class="chip" data-a="musArtSeguir" aria-pressed="'+!!d.seguindo+'">'+(d.seguindo?'Seguindo':'Seguir')+'</button></div></div>'+
  (top?'<h3 class="mus-h">Populares</h3><ul class="svlist">'+top+'</ul>':'')+
  (alb?'<h3 class="mus-h">Álbuns e singles</h3><div class="mus-grid">'+alb+'</div>':'')}

/* ===== Música: cabeçalho do álbum ===== */
async function musCarregarAlbum(id){S.musAlbInfo=S.musAlbInfo||{};if(S.musAlbInfo[id]||!S.tok)return;
 const a=await spApi('/albums/'+id+'?market=BR');const c=await spApi('/me/albums/contains?ids='+id);
 if(!a||!a.id)return;
 S.musAlbInfo[id]={id:a.id,nome:a.name,artista:(a.artists||[]).map(x=>x.name).join(', '),ano:String(a.release_date||'').slice(0,4),total:a.total_tracks||0,img:(a.images&&a.images[0]&&a.images[0].url)||'',salvo:!!(Array.isArray(c)&&c[0])};
 if(S.tab==='music')view()}
function musAlbumCab(){if(S.musPlKind!=='album'||!S.musPlId)return '';const i=(S.musAlbInfo||{})[S.musPlId];
 if(!i){musCarregarAlbum(S.musPlId);return '<p class="sub" role="status">Carregando álbum…</p>'}
 return '<div style="display:flex;gap:0.8rem;align-items:center;margin:0 0 0.6rem">'+(i.img?'<img src="'+esc(i.img)+'" alt="" width="80" height="80" style="border-radius:0.5rem;object-fit:cover">':'')+
  '<div style="min-width:0"><h2 class="mus-h" style="margin:0;overflow-wrap:anywhere">'+esc(i.nome)+'</h2><p class="sub" style="margin:0.2rem 0">'+esc(i.artista)+(i.ano?' · '+esc(i.ano):'')+' · '+i.total+' faixas</p>'+
  '<button type="button" class="chip" data-a="musAlbSalvar" aria-pressed="'+!!i.salvo+'">'+(i.salvo?'Salvo na biblioteca':'Salvar na biblioteca')+'</button></div></div>'}

/* ===== Música: busca "Tudo" e abas ===== */
function spBuscaTudoHtml(r){const secoes=[['track','Músicas','tracks'],['artist','Artistas','artists'],['album','Álbuns','albums'],['playlist','Playlists','playlists'],['show','Podcasts','shows']];
 const html=secoes.map(([t,nome,k])=>{const it=((r&&r[k]&&r[k].items)||[]).filter(Boolean);if(!it.length)return '';
  return '<h3 class="mus-h" style="margin:0.6rem 0 0.3rem">'+nome+'</h3><ul class="svlist">'+it.map(x=>{
   const sub=(t==='track'||t==='album')?(x.artists||[]).map(a=>a.name).join(', '):t==='playlist'?((x.owner&&x.owner.display_name)||'Spotify'):t==='show'?(x.publisher||'Podcast'):'Artista';
   const btn=t==='track'?'<button type="button" class="chip" data-a="spTocar" data-uri="'+esc(x.uri)+'">▶ Tocar</button>':
    t==='playlist'?'<button type="button" class="chip" data-a="spPlay" data-uri="'+esc(x.uri)+'" data-id="'+esc(x.id||'')+'">▶ Tocar</button>':
    t==='artist'?'<button type="button" class="chip" data-a="musArtista" data-id="'+esc(x.id)+'">Abrir</button>':
    t==='album'?'<button type="button" class="chip" data-a="musAbrirItem" data-id="'+esc(x.id)+'" data-uri="'+esc(x.uri)+'">Abrir</button>':
    '<a class="chip" href="https://open.spotify.com/show/'+encodeURIComponent(x.id)+'" target="_blank" rel="noopener">Abrir no Spotify</a>';
   return '<li style="display:flex;gap:0.6rem;align-items:center;justify-content:space-between"><span style="min-width:0;overflow-wrap:anywhere"><b>'+esc(x.name||'Item')+'</b><br><span class="sub" style="font-size:0.8rem">'+esc(sub)+'</span></span>'+btn+'</li>'}).join('')+'</ul>'}).join('');
 return html||'<p class="sub">Nada encontrado.</p>'}
async function spBuscarTudo(q){const out=$('#spBuscaRes');if(!out)return;if(!S.tok){say('Conecte ao Spotify para pesquisar');return}
 out.innerHTML='<p class="sub" role="status">Pesquisando…</p>';
 const r=await spApi('/search?'+new URLSearchParams({q,type:'track,artist,album,playlist,show',limit:'5',market:'BR'}));
 if(!r){out.innerHTML='<p class="sub">Não foi possível pesquisar agora.</p>';return}
 out.innerHTML=spBuscaTudoHtml(r)}
function spAbasAtualiza(){const sel=S.spBuscaAba||'tudo';document.querySelectorAll('#spBusca .mus-aba').forEach(b=>{const on=b.dataset.t===sel;b.setAttribute('aria-selected',String(on));b.tabIndex=on?0:-1})}

/* ===== Música: tela de reprodução com capa grande ===== */
function musPlayerHtml(){const m=S.m,tr=m.list[m.i]||{t:'Nada tocando',a:'',al:'',d:0,img:''};const pos=m.pos||0,dur=tr.d||0;
 return '<section class="mus-player" aria-label="Reprodução">'+
  '<div><button type="button" class="chip" data-a="musMenuVoltar">‹ Biblioteca</button></div>'+
  '<div class="mus-player-capa" style="margin:0.6rem auto;width:min(70vw,280px);aspect-ratio:1;border-radius:1rem;overflow:hidden;background:var(--row,#1c1c1e)">'+(tr.img?'<img src="'+esc(tr.img)+'" alt="Capa de '+esc(tr.al||tr.t||'')+'" width="280" height="280" style="width:100%;height:100%;object-fit:cover">':'<span aria-hidden="true" style="display:flex;height:100%;align-items:center;justify-content:center;font-size:3rem">♪</span>')+'</div>'+
  '<h2 class="mus-h" style="text-align:center;margin:0.4rem 0 0;overflow-wrap:anywhere">'+esc(tr.t||'Nada tocando')+'</h2>'+
  '<p class="sub" style="text-align:center;margin:0.2rem 0 0.6rem">'+esc(tr.a||'')+(tr.al?' · '+esc(tr.al):'')+'</p>'+
  '<label class="sr" for="mseek">Posição da faixa</label><input id="mseek" type="range" min="0" max="'+dur+'" value="'+pos+'" style="width:100%;--p:'+(dur?(pos/dur*100).toFixed(1):0)+'%" aria-valuetext="'+fmt(pos)+' de '+fmt(dur)+'">'+
  '<div class="sub" style="display:flex;justify-content:space-between"><span>'+fmt(pos)+'</span><span>'+fmt(dur)+'</span></div>'+
  '<div class="mus-player-ctl" role="group" aria-label="Controles" style="display:flex;gap:0.8rem;justify-content:center;align-items:center;margin:0.6rem 0">'+
  '<button class="ib" data-a="prev" aria-label="Faixa anterior">'+ic('prev')+'</button><button class="ib big" data-a="play" aria-label="'+(m.play?'Pausar':'Tocar')+'">'+ic(m.play?'pause':'play')+'</button><button class="ib" data-a="next" aria-label="Próxima faixa">'+ic('next')+'</button></div>'+
  '<div class="mus-player-extra" role="group" aria-label="Opções da faixa" style="display:flex;gap:0.5rem;flex-wrap:wrap;justify-content:center">'+musExtraBtns()+'</div></section>'}
