// Funções de nível superior movidas de notch.js (seções: inicio; Spotify (login PKCE, sem servidor); Tarefas salvas, Pomodoro com alerta, Outlook e Teams, tema e atalho; Rádio, tarefas editáveis e ordenáveis, tempos do Pomodoro; Notificações em segundo plano; Tarefas com vencimento e sincronização com o Microsoft To Do; Backup automático no OneDrive; Rádio: buscar mais rádios no diretório Radio Browser).
// Só declaram funções; nada executa aqui. Carregado antes de notch.js.
function agendar(fn,ms){const p=Math.max(1000,ms||1000);TAREFAS.push({fn,p,prox:Date.now()+p});if(!tarefasT)tarefasT=setInterval(rodarTarefas,1000);return TAREFAS.length}

function rodarTarefas(){const agora=Date.now();for(const t of TAREFAS){if(agora>=t.prox){t.prox=agora+t.p;try{t.fn()}catch(e){logErr('tarefa: '+(e&&e.message))}}}}

function say(x){avisoRegistrar(x);if(ls.get('nop')==='1'&&S.p&&S.p.run&&S.p.mode==='focus')return;$('#live').textContent='';setTimeout(()=>$('#live').textContent=x,30)}

function iconOn(h){const c=(h||'#636366').replace('#','');const l=[0,2,4].map(i=>parseInt(c.substr(i,2),16)/255).map(v=>v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4));const L=0.2126*l[0]+0.7152*l[1]+0.0722*l[2];const cb=1.05/(L+0.05);return cb>=3?'#'+c:'#111111'}

function renderTabs(){
 const focoAnt=(document.activeElement&&document.activeElement.closest&&document.activeElement.closest('#tabs'))?document.activeElement.id:'';
 $('#notch').dataset.tab=S.tab;const visiveis=(S.tabsAll||(document.getElementById('notch')&&['dev-celular','dev-tablet','dev-computador'].some(c=>document.getElementById('notch').classList.contains(c))))?TABS:TABS.slice(0,TABS_TOPO);const botaoMais=`<button class="tab" id="tabsMore" data-a="tabsMore" aria-expanded="${!!S.tabsAll}" aria-label="${S.tabsAll?'Mostrar menos botões':'Mostrar todos os botões'}" title="${S.tabsAll?'Mostrar menos':'Mostrar todos'}" style="--tc:#8e8e93;--tt:#111"><span aria-hidden="true" style="font-size:1.625rem;line-height:1">${S.tabsAll?'«':'⋯'}</span><span>${S.tabsAll?'Menos':'Mais'}</span></button>`;
 $('#tabs').innerHTML='<div class="tabs-lista" role="tablist" style="display:contents">'+visiveis.map(([id,l,i])=>(id==='radio'?'<span class="sp" role="presentation"></span>':'')+`<button class="tab" style="--tc:${TAB_COL[id]||'#636366'};--tt:${iconOn(TAB_COL[id])}" id="t-${id}" role="tab" aria-selected="${S.tab===id}" aria-controls="view" tabindex="${S.tab===id?0:-1}" aria-label="${l}" title="${l}" data-tab="${id}">${ic(id==='radio'?(RADIO.s&&RADIO.s.on?'radio-on':'radio-off'):i)}<span>${l}</span></button>`).join('')+'</div>';let mb=document.getElementById('tabsMoreBox');if(!mb){mb=document.createElement('div');mb.id='tabsMoreBox';$('#tabs').insertAdjacentElement('afterend',mb)}mb.innerHTML=botaoMais;if(focoAnt){const el=document.getElementById(focoAnt);if(el)el.focus({preventScroll:true})}}

function viewInner(){
 const v=$('#view');v.setAttribute('aria-labelledby','t-'+S.tab);if(S.foco){v.innerHTML=focoHtml();return}

if(S.tab==='music')v.innerHTML=musicoHtml();
 if(S.tab==='cal')v.innerHTML=calView();
 
 if(S.tab==='kanban')v.innerHTML=kanbanView();
 if(S.tab==='treino')v.innerHTML=treinoView();
 if(S.tab==='dia'){v.innerHTML=diaView();diaAutoSync();diaModelosDom()}
 if(S.tab==='casa'){v.innerHTML=casaView();contasDom();contasAvDom()}
 if(S.tab==='radio')v.innerHTML=RADIO.radioView();
 if(S.tab==='clip'){drawClip();if(!window.notchApp){const v=$('#view');if(v)v.insertAdjacentHTML('afterbegin','<button type="button" class="chip" data-a="cpaste" style="margin-bottom:0.625rem">Colar da área de transferência</button>')}}
 if(S.tab==='pomo'){const p=S.p;v.innerHTML=taskSel()+`<div class="pomo ${p.mode!=='focus'?'rest':''}" id="pm"><div class="big"><span class="time" id="ptime" role="timer">${fmt(p.left)}</span><span class="mode">${pnome(p.mode)}</span></div>
  <div class="pr"><button class="ib go" data-a="pgo" aria-label="${p.run?'Pausar':'Iniciar'}">${ic(p.run?'pause':'play')}</button><button class="ib" data-a="prs" aria-label="Reiniciar">${ic('reset')}</button><button class="ib" data-a="psk" aria-label="Pular etapa">${ic('next')}</button>
  <div class="cyc" role="img" aria-label="${p.done} de 4 ciclos de foco concluídos">${[0,1,2,3].map(i=>`<i class="${i<p.done?'on':''}" style="--f:${i<p.done?100:(i===p.done&&p.mode==='focus')?(100*(1-p.left/(S.p.f||1))).toFixed(1):0}%">${i<p.done?ic('check').replace('<svg','<svg width="20" height="20"'):''}</i>`).join('')}</div></div></div>`+pform(p)}
 
 if(S.tab==='tv'){if(tvHlsObj){tvHlsObj.destroy();tvHlsObj=null}v.innerHTML=tvView();tvAfter()}
 if(S.tab==='tempo'){v.innerHTML=tempoView();if(!WX.data&&!WX.busy)wxLoad()}
 if(S.tab==='grupo'){v.innerHTML=grupoView();if((S.grupoSec||'ferr')==='ferr')swTick()}
 if(S.tab==='notas'){v.innerHTML=notasView()}

 
 if(S.tab==='livros'){v.innerHTML=livrosView()+anotacoesHtml();livrosAfter();livAtivoDom()}
    if(S.tab==='metas'){v.innerHTML=metasView()}
 if(S.tab==='diario'){v.innerHTML=diarioView();diarioAbrirSync()}

 if(S.tab==='set')v.innerHTML=setView();tick(true)}

function drawClip(){const v=$('#view');const f=S.clip.filter(c=>!q||(c.t+c.a).toLowerCase().includes(q));
 v.innerHTML=`<div class="add" style="display:flex;gap:0.5rem;margin-bottom:0.625rem"><input id="cq" type="search" aria-label="Buscar na área de transferência" placeholder="Buscar" value="${esc(q)}"><button class="chip" data-a="cclr" style="height:2.75rem;border-radius:1.375rem;padding:0 18px">Limpar</button></div>`+
 (f.length?f.map(c=>{const k=S.clip.indexOf(c);return `<div class="row"><span class="app" style="background:${c.c}" aria-hidden="true">${esc(c.a)}</span>${c.sens&&c.hide?`<span class="grow sub"><span class="blur" aria-hidden="true">${esc(c.t)}</span> <span class="sr">Conteúdo sensível oculto</span> Número de cartão ou conta</span>`:`<button class="copy" data-a="ccopy" data-i="${k}" aria-label="Copiar: ${esc(c.t)}">${esc(c.t)}</button>`}
 <span class="acts">${c.sens?`<button class="ib sm" data-a="ceye" data-i="${k}" aria-label="${c.hide?'Mostrar':'Ocultar'} conteúdo">${ic('eye')}</button>`:''}<button class="ib sm" data-a="cpin" data-i="${k}" aria-pressed="${!!c.pin}" aria-label="Fixar">${ic('pin')}</button><button class="ib sm" data-a="cdel" data-i="${k}" aria-label="Remover">${ic('x')}</button></span><span class="tag t">${c.pin?'fixado':c.h}</span></div>`}).join(''):'<p class="sub">Nada encontrado. Copie algo em qualquer app para ele aparecer aqui.</p>')}

function tickInner(paintOnly){const m=S.m,tr=m.list[m.i];let dt=0;
 if(!paintOnly){const now=Date.now();tickAcc+=now-lastTick;lastTick=now;dt=Math.floor(tickAcc/1000);tickAcc-=dt*1000}
 if(dt>0){
  if(m.play){m.pos+=dt;if(m.pos>=tr.d){if(m.rep)m.pos=0;else go(1)}}
  const p=S.p;if(p.run){p.left-=dt;if(p.left<=0){if(p.mode==='focus'){p.done=Math.min(pomoLongAfter(),p.done+1);pdSave();pdHistAdd();bump();p.mode=p.done>=pomoLongAfter()?'long':'rest'}else{if(p.mode==='long'){p.done=0;pdSave()}p.mode='focus'}p.left=pdur(p.mode);if(S.tab==='pomo')view();say(pmsg(p.mode));alarm()}}}
 pTitle();pillPaint();alertTick();const mbp=$('#mbarprog');if(mbp&&m.list[m.i]){mbp.firstElementChild.style.width=((m.list[m.i].d?m.pos/m.list[m.i].d*100:0).toFixed(1))+'%'}const mp=$('#mpos');if(mp&&!S.seeking){const sk=$('#mseek'),dd=m.list[m.i].d;if(!sk||document.activeElement!==sk){mp.textContent=fmt(m.pos);if(sk){sk.max=dd;sk.value=m.pos;sk.style.setProperty('--p',(m.pos/dd*100)+'%');sk.setAttribute('aria-valuetext',fmt(m.pos)+' de '+fmt(dd))}}}
const pt=$('#ptime');if(pt)pt.textContent=fmt(S.p.left);cycPaint();
 $('#notch').classList.toggle('playing',m.play||!!(RADIO.s&&RADIO.s.on))}

function go(d){const m=S.m;m.i=m.shuf?Math.floor(Math.random()*m.list.length):(m.i+d+m.list.length)%m.list.length;m.pos=0;if(S.tab==='music')view()}

function setOpen(abrir,_q){const novo=abrir===undefined?!S.open:!!abrir;const n=$('#notch'),pill=$('#pill');
 if(novo===S.open&&$('#tabs').children.length){if(pill)pill.setAttribute('aria-expanded',String(novo));return}
 S.open=novo;
 if(novo){n.dataset.open='true';renderTabs();view()}
 else{n.dataset.open='false';if(pill&&n.contains(document.activeElement))pill.focus()}
 if(pill)pill.setAttribute('aria-expanded',String(novo))}

function pick(id){if(id==='tasks')id='kanban';if(GRUPO_LEGADO[id]){S.grupoSec=GRUPO_LEGADO[id];id='grupo'}usoRegistrar(id);if(id!=='tasks')S.undo=null;S.slideDir=Math.sign(TABS.findIndex(t=>t[0]===id)-TABS.findIndex(t=>t[0]===S.tab))||1;S.slideGo=true;S.tab=id;renderTabs();view();{const tb=$('#t-'+id);if(tb)tb.focus()}if(id==='cal'&&msOn()&&Date.now()-(S.msAt||0)>30000)msSync();if(id==='music'&&S.tok)spDevs()}

function spBox(){
 if(S.tok)return '<div class="sp-box"><span class="sub">Spotify conectado</span><button class="chip" data-a="sdis">Desconectar</button></div>';
 if(!SPOTIFY_CLIENT_ID)return '<div class="sp-box"><span class="sub">Modo demonstração. Para usar o Spotify, preencha SPOTIFY_CLIENT_ID no código.</span></div>';
 return '<div class="sp-box"><span class="sub">Modo demonstração</span><button class="chip" data-a="sconn">Conectar ao Spotify</button></div>'}

async function spLogin(){
 const v=b64(crypto.getRandomValues(new Uint8Array(48)));ls.set('sp_v',v);
 const ch=b64(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(v)));
 location.href='https://accounts.spotify.com/authorize?'+new URLSearchParams({response_type:'code',client_id:SPOTIFY_CLIENT_ID,scope:SP_SCOPES,code_challenge_method:'S256',code_challenge:ch,redirect_uri:SPOTIFY_REDIRECT})}

async function spToken(body){
 const r=await fetch('https://accounts.spotify.com/api/token',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({client_id:SPOTIFY_CLIENT_ID,...body})});
 if(!r.ok)throw new Error('token');const j=await r.json();
 S.tok=j.access_token;ls.set('sp_at',j.access_token);if(j.refresh_token)ls.set('sp_rt',j.refresh_token)}

async function spApi(path,opt={},retry=true){
 if(!S.tok){S.err=401;return null}
 const r=await fetch('https://api.spotify.com/v1'+path,{...opt,headers:{...(opt.headers||{}),Authorization:'Bearer '+S.tok}});
 if(r.status===401){
  if(retry&&ls.get('sp_rt')){try{await spToken({grant_type:'refresh_token',refresh_token:ls.get('sp_rt')});return spApi(path,opt,false)}catch(_){}}
  S.err=401;spOut();return null}
 S.err=r.ok?0:r.status;if(!r.ok||r.status===204)return null;const tx=await r.text();try{return JSON.parse(tx)}catch(_){return {}}}

function spOut(){['sp_at','sp_rt','sp_v'].forEach(ls.del);S.tok=null;if(S.tab==='music'&&S.open)view()}

async function spSync(){
 if(!S.tok)return;const d=await spApi('/me/player');if(!d||!d.item){await spLast();return}
 const m=S.m,it=d.item,key=[it.id,d.is_playing,d.shuffle_state,d.repeat_state].join();
 m.list=[{t:it.name,a:(it.artists||[]).map(a=>a.name).join(', '),al:(it.album&&it.album.name)||'',d:Math.round(it.duration_ms/1000),img:it.album&&it.album.images&&(it.album.images[0]||{}).url}];
 m.i=0;m.pos=Math.round(d.progress_ms/1000);m.play=d.is_playing;m.shuf=d.shuffle_state;m.rep=d.repeat_state!=='off';m.repState=d.repeat_state;
 m.uri=it.uri;m.vol=d.device?d.device.volume_percent:m.vol;m.volOK=d.device?d.device.supports_volume!==false:m.volOK;
 const sv=$('#svol');if(sv&&document.activeElement!==sv&&m.vol!=null){sv.value=m.vol;sv.setAttribute('aria-valuetext',m.vol+'%')}
 if(m.uri&&m.uri!==m.likeFor){m.likeFor=m.uri;m.liked=false;spLikeCheck(m.uri)}
 if(key!==m.key){m.key=key;if(S.tab==='music'&&S.open){const f=document.activeElement&&document.activeElement.dataset&&document.activeElement.dataset.a;view();if(f){const n=$('#view [data-a="'+f+'"]');if(n)n.focus()}}}
 $('#notch').classList.toggle('playing',m.play||!!(RADIO.s&&RADIO.s.on))}

function spInitPlayer(){
 if(spPlayer||spBlocked||!S.tok)return;
 if(!window.Spotify){if(!spSdk){spSdk=true;const sc=document.createElement('script');sc.src='https://sdk.scdn.co/spotify-player.js';sc.async=true;sc.onerror=()=>say('Não foi possível carregar o player do Spotify neste navegador');document.head.appendChild(sc)}return}
 spPlayer=new Spotify.Player({name:'Painel de utilidades',getOAuthToken:cb=>cb(S.tok),volume:.8});
 spPlayer.addListener('ready',({device_id})=>{spDeviceId=device_id});
 spPlayer.addListener('not_ready',()=>{spDeviceId=null});
 spPlayer.addListener('initialization_error',()=>{spBlocked=true;say('Este navegador não suporta reproduzir pelo Spotify')});
 spPlayer.addListener('account_error',()=>{spBlocked=true;say('Reproduzir neste navegador exige Spotify Premium')});
 spPlayer.connect();
}

async function spCmd(a){const m=S.m;
 const c={play:['PUT',m.play?'/me/player/pause':'/me/player/play'+(spDeviceId?'?device_id='+spDeviceId:'')],next:['POST','/me/player/next'],prev:['POST','/me/player/previous'],shuf:['PUT','/me/player/shuffle?state='+!m.shuf],rep:['PUT','/me/player/repeat?state='+(m.rep?'off':'context')]}[a];
 await spApi(c[1],{method:c[0]});
 if(S.err)say(S.err===403?'Controlar a reprodução exige Spotify Premium':S.err===404?'Nenhum dispositivo ativo. Abra o Spotify e toque uma faixa':'Não foi possível controlar o Spotify');
 setTimeout(spSync,500)}

async function spLast(){if(Date.now()-(S.lastAt||0)<60000)return;S.lastAt=Date.now();
 const r=await spApi('/me/player/recently-played?limit=1');
 if(S.err===403){if(S.open&&S.tab==='music')say('Para ver a última música, desconecte e conecte o Spotify de novo');return}
 const it=r&&r.items&&r.items[0]&&r.items[0].track;if(!it)return;
 const m=S.m;if(m.key==='last:'+it.id)return;
 m.key='last:'+it.id;m.list=[{t:it.name,a:(it.artists||[]).map(a=>a.name).join(', '),al:(it.album&&it.album.name)||'',d:Math.round(it.duration_ms/1000),img:it.album&&it.album.images&&(it.album.images[0]||{}).url,uri:it.uri}];
 m.i=0;m.pos=0;m.play=false;m.uri=it.uri;m.liked=false;m.likeFor=it.uri;spLikeCheck(it.uri);
 if(S.tab==='music'&&S.open)spPaint()}

function msScopes(){let w={};try{w=JSON.parse(ls.get('ms_want')||'{}')}catch(_){}
 const drv=w.drv||ls.get('ms_drv')||'';
 return MS_SCOPES+((w.todo||ls.get('ms_todo')==='1'||w.planner||ls.get('ms_planner')==='1')?' Tasks.ReadWrite':'')+((w.notes||ls.get('ms_notes')==='1')?' Notes.ReadWrite':'')+(drv==='app'?' Files.ReadWrite.AppFolder':drv==='full'?' Files.ReadWrite':'')}

function msPromote(){try{const w=JSON.parse(ls.get('ms_want')||'{}');if(w.todo)ls.set('ms_todo','1');if(w.notes)ls.set('ms_notes','1');if(w.planner)ls.set('ms_planner','1');if(w.drv)ls.set('ms_drv',w.drv)}catch(_){}}

function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}

function save(){ls.set('tasks',JSON.stringify(S.tasks));todoSoon()}

function demoLimpar(){if(!S.tasks.some(t=>t.demo))return;S.tasks=S.tasks.filter(t=>!t.demo);ls.set('tasks',JSON.stringify(S.tasks))}

function bump(){const t=S.tasks.find(t=>String(t.id)===String(S.p.task));if(t){t.c=(t.c||0)+1;save()}}

function taskSel(){const op=S.tasks.filter(t=>!t.d);if(!op.some(t=>String(t.id)===String(S.p.task)))S.p.task='';
 const o=op.map(t=>`<option value="${t.id}"${String(S.p.task)===String(t.id)?' selected':''}>${esc(t.t)}${t.c?' ('+t.c+(t.c>1?' ciclos':' ciclo')+')':''}</option>`).join('');
 return `<div class="tsel"><label for="ptask" class="sub">Tarefa em foco</label><select id="ptask"><option value="">Sem tarefa</option>${o}</select></div>`+(op.length?'':'<p class="sub" style="margin:-4px 2px 10px">Nenhuma tarefa pendente. Adicione na aba Tarefas.</p>')}

function setView(){const th=ls.get('theme')||'auto',on=k=>ls.get(k)==='1'?' checked':'';
 return `<h2>Ajustes</h2><fieldset class="fs"><legend>Tema da página</legend>${[['auto','Automático'],['light','Claro'],['dark','Escuro']].map(([v,l])=>`<label class="opt"><input type="radio" name="th" value="${v}"${th===v?' checked':''}>${l}</label>`).join('')}</fieldset>
 <label class="opt row"><input type="checkbox" id="osnd"${on('opt_snd')}>Som ao fim de cada etapa do Pomodoro</label>
 <label class="opt row"><input type="checkbox" id="ontf"${on('opt_ntf')}>Notificação do navegador quando a aba estiver em segundo plano</label>
 <label class="opt row"><input type="checkbox" id="opill"${ls.get('opt_pill')!=='0'?' checked':''}>Mostrar status no notch fechado (Pomodoro, próxima reunião, música ou rádio)</label>
 <label class="opt row" for="oalert"><span style="flex:1">Avisar antes das reuniões</span><select id="oalert">${[[0,'Desligado'],[1,'1 min antes'],[5,'5 min antes'],[10,'10 min antes'],[15,'15 min antes']].map(([v,l])=>`<option value="${v}"${(ls.get('al_min')===null?5:+ls.get('al_min'))===v?' selected':''}>${l}</option>`).join('')}</select></label>
 ${window.notchApp?`<fieldset class="fs"><legend>Aplicativo de desktop</legend>
 <label class="opt row"><input type="checkbox" id="oclip"${ls.get('opt_clip')!=='0'?' checked':''}>Guardar o histórico da área de transferência (só na memória, até fechar o app)</label>
 <label class="opt row"><input type="checkbox" id="ohov"${ls.get('opt_hover')!=='0'?' checked':''}>Abrir ao encostar o mouse no topo da tela</label>
 <label class="opt row"><input type="checkbox" id="oleave"${ls.get('opt_leave')==='1'?' checked':''}>Fechar quando o mouse sair (só se foi aberto pelo mouse e você não está usando o teclado)</label>
 <p class="sub" style="margin:0.375rem 0 0" id="cofrenota">Logins do Spotify e da Microsoft: ${notchApp.secretMode==='seguro'?'guardados no cofre do sistema (Keychain, Credential Manager ou chaveiro do Linux).':'guardados só na memória, porque o sistema não oferece um cofre seguro. Você terá de entrar de novo a cada abertura.'}</p></fieldset>`:''}
 <fieldset class="fs"><legend>Relógio e clima</legend>
 <p class="sub" style="margin:0 0 8px">Horário e data de São Paulo. Clima de: <span id="wcur"></span></p>
 <form id="wform" class="add"><label for="wcity" class="sr">Cidade para a previsão</label><input id="wcity" placeholder="Ex.: Jundiaí" maxlength="60" autocomplete="off"><button class="chip">Buscar cidade</button></form>
 <p class="sub" id="wmsg" role="status" style="margin:0 0 8px"></p>
 <span class="redact" style="margin:0"><button type="button" class="chip" data-a="wdef">Usar São Bernardo do Campo</button></span></fieldset>
 <fieldset class="fs"><legend>Endereço para os logins</legend><p class="sub" style="margin:0 0 6px">Use este endereço como URI de redirecionamento no Spotify e na Microsoft:</p><p><code id="ruri">${esc(location.origin+location.pathname)}</code> <button class="chip" data-a="cuib">Copiar</button></p><p class="sub" style="margin:0.375rem 0 0">${addrHint()}</p></fieldset>
 ${msFieldset()}
 <fieldset class="fs"><legend>Backup dos dados</legend><p class="sub" style="margin:0 0 8px">Salva tarefas, rádios, tempos do Pomodoro, ajustes em um arquivo. Os logins do Spotify e da Microsoft não entram no arquivo.</p><span class="redact" style="margin:0"><button class="chip" data-a="expb">Exportar dados</button><button class="chip" data-a="impb">Importar dados</button></span><input type="file" id="impf" accept="application/json,.json" class="sr" tabindex="-1" aria-hidden="true"><p class="err" id="bkerr" role="alert"></p></fieldset>
 <p class="sub">${window.notchApp?'Atalho global, que funciona com qualquer app em foco: Ctrl+Shift+Espaço.':'Atalho para abrir e fechar o painel: Ctrl+Shift+Espaço, com esta página em foco.'}</p>${window.notchApp?'<button class="chip" data-a="appquit">Sair do aplicativo</button>':''}`}

function applyTheme(){const t=ls.get('theme'),r=document.documentElement;if(t==='light'||t==='dark')r.dataset.theme=t;else r.removeAttribute('data-theme')}

function ac(){return S.ac||(S.ac=new (window.AudioContext||window.webkitAudioContext)())}

function beep(f){try{const c=ac(),o=c.createOscillator(),g=c.createGain();o.frequency.value=f||880;o.connect(g);g.connect(c.destination);g.gain.setValueAtTime(.15,c.currentTime);g.gain.exponentialRampToValueAtTime(.001,c.currentTime+.7);o.start();o.stop(c.currentTime+.7)}catch(_){}}

function estudoAjusta(){const n=$('#notch');if(n)n.dataset.estudo=S.estudo?'1':'0';if(!S.estudo)return;
 if(S.p.mode==='focus'&&S.p.run&&!RADIO.s.on&&RADIO.s.list[RADIO.s.cur]&&RADIO.s.list[RADIO.s.cur].u){RA.volume=0.2;RADIO.rdPlay(RADIO.s.cur)}
 if(S.p.mode!=='focus'&&RADIO.s.on)RADIO.rdStop()}

function alarm(){const msg=pmsg(S.p.mode);
 if(ls.get('opt_snd')==='1')beep(S.p.mode==='focus'?(+ls.get('snd_ini')||880):(+ls.get('snd_fim')||523));
 notifyBg('Pomodoro',msg)}

function cBox(){const b=t=>`<div class="sp-box">${t}</div>`;
 if(msOn())return b(`<span class="sub">${S.msLoad?'Carregando a agenda…':'Outlook conectado. '+(S.msAt?'Atualizado às '+hm(S.msAt)+'.':'')}</span><span class="redact" style="margin:0"><button class="chip" data-a="mref">Atualizar agora</button><button class="chip" data-a="mdis">Desconectar</button></span>`);
 if(!MS_CLIENT_ID)return b('<span class="sub">Eventos de demonstração. Para usar Outlook e Teams, preencha MS_CLIENT_ID no código.</span>');
 return b('<span class="sub">Eventos de demonstração</span><button class="chip" data-a="mconn">Conectar ao Outlook</button>')}

function chipEl(e){const t=e[5]?'a':'button',at=e[5]?` href="${e[5]}" target="_blank" rel="noopener"`:'';
 return `<${t} class="chip"${at} aria-label="Entrar no ${e[2]}: ${e[1]}${e[5]?' (abre em nova aba)':''}">${ic('video').replace('<svg','<svg width="16" height="16"')}${e[2]}</${t}>`}

async function mAuth(want){ls.set('ms_want',JSON.stringify(want||{}));
 const v=b64(crypto.getRandomValues(new Uint8Array(48))),st='ms.'+b64(crypto.getRandomValues(new Uint8Array(12)));
 ls.set('ms_v',v);ls.set('ms_st',st);
 const ch=b64(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(v)));
 location.href=MS_AUTH+'/authorize?'+new URLSearchParams({client_id:MS_CLIENT_ID,response_type:'code',redirect_uri:MS_REDIRECT,response_mode:'query',scope:msScopes(),state:st,code_challenge:ch,code_challenge_method:'S256'})}

async function msToken(body){
 const r=await fetch(MS_AUTH+'/token',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({client_id:MS_CLIENT_ID,scope:msScopes(),...body})});
 if(!r.ok){const e=new Error('token');e.status=r.status;throw e}
 const j=await r.json();S.ms=j.access_token;S.msExp=Date.now()+(j.expires_in-120)*1000;if(j.refresh_token)ls.set('ms_rt',j.refresh_token)}

function mapEv(e,td,mp){const n=new Date(),p=x=>new Date(x.dateTime.split('.')[0]+'Z'),ad=e.isAllDay,s=!ad&&p(e.start),f=!ad&&p(e.end);
 let u=(e.onlineMeeting&&e.onlineMeeting.joinUrl)||'';if(!/^https:/.test(u))u='';
 const lb=!u?'':e.onlineMeetingProvider==='teamsForBusiness'||/teams\.(microsoft|live)\.com/.test(u)?'Teams':/zoom/.test(u)?'Zoom':'Entrar';
 let tag='dia todo',pr=0;
 if(s&&td===false)tag=s.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})+' – '+f.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'});
 else if(s){const m=Math.round((s-n)/6e4);
  if(n>=s&&n<f){tag='faltam '+Math.ceil((f-n)/6e4)+' min';pr=Math.round((n-s)/(f-s)*100)}
  else if(m>0&&m<360)tag='em '+(m>=60?Math.floor(m/60)+'h ':'')+(m%60?m%60+'min':'');
  else tag=s.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})}
 if(mp&&s){pr=0;tag=mp.i===0?s.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})+' →':mp.i===mp.n-1?'até '+f.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'}):'dia todo'}else if(mp)tag='dia '+(mp.i+1)+' de '+mp.n;
 return [s?'#5b8cff':'#3ecf8e',esc(e.subject||'(sem título)'),lb,tag.trim(),pr,esc(u),s?s.getTime():0,e.id||'',f?f.getTime():0]}

async function msSync(manual){if(!msOn())return;
 if(!S.ms||Date.now()>S.msExp){
  try{await msToken({grant_type:'refresh_token',refresh_token:ls.get('ms_rt')||''})}
  catch(e){if(e.status===400||e.status===401){ls.del('ms_rt');S.ms=null;S.ev=null;say('Sessão da Microsoft expirada. Conecte de novo')}else say('Não foi possível ler a agenda');S.msErr=true;S.msLoad=false;if(S.tab==='cal'&&S.open)view();return}}
 const key=calKey(),days=S.cm==='next'?nextDays():[cd()],a=new Date(days[0]),b=new Date(days[days.length-1]);b.setDate(b.getDate()+1);
 try{const r=await fetch('https://graph.microsoft.com/v1.0/me/calendarView?'+new URLSearchParams({startDateTime:a.toISOString(),endDateTime:b.toISOString(),'$orderby':'start/dateTime','$top':String(days.length>1?100:25),'$select':'subject,start,end,isAllDay,isCancelled,onlineMeeting,onlineMeetingProvider'}),{headers:{Authorization:'Bearer '+S.ms,Prefer:'outlook.timezone="UTC"'}});
  if(r.status===401){S.ms=null;S.msExp=0}
  else if(r.ok){const js=(await r.json()).value.filter(e=>!e.isCancelled);if(days.some(d=>isToday(d)))S.td=pillEv(js);else msToday();if(key!==calKey())return;
  S.evg=days.map(d=>({k:dayKey(d),d,rows:[]}));
  js.forEach(e=>{const ks=evDays(e);ks.forEach((k,i)=>{const g=S.evg.find(x=>x.k===k);if(g)g.rows.push(mapEv(e,isToday(g.d),ks.length>1?{i,n:ks.length}:null))})});
  S.ev=S.evg.flatMap(g=>g.rows);S.evk=key;S.msAt=Date.now();S.msErr=false}else{S.msErr=true;say('Não foi possível ler a agenda')}}catch(_){S.msErr=true;say('Não foi possível ler a agenda')}
 S.msLoad=false;if(S.tab==='cal'&&S.open)keepFocus(view);
 if(manual)say(S.msAt&&Date.now()-S.msAt<5000?'Agenda atualizada às '+hm(S.msAt):'Não foi possível atualizar a agenda agora')}

function pomoLongAfter(){const n=parseInt(ls.get('pomo_long'),10);return n>=2&&n<=8?n:4}

function cycPaint(){const p=S.p,t=(p.mode==='focus'?p.f:p.mode==='long'?p.l:p.r)||1;document.querySelectorAll('.cyc i').forEach((x,i)=>{const f=i<p.done?100:(i===p.done&&p.mode==='focus')?100*(1-p.left/t):0;x.style.setProperty('--f',Math.min(100,Math.max(0,f)).toFixed(1)+'%')})}

function pTitle(){const p=S.p;document.title=p.run?fmt(p.left)+' · '+pnome(p.mode)+' | Painel do notch':'Painel do notch'}

function parseT(v){const m=/^(\d{1,3})(?::([0-5]\d))?$/.exec(String(v).trim());if(!m)return null;const t=+m[1]*60+(m[2]?+m[2]:0);return t>=5&&t<=10800?t:null}

function pform(p){return `<p class="sub" id="pleg" style="margin:0.625rem 2px 0">Cada círculo é um foco concluído: ${p.done} de 4 nesta rodada. Depois do 4º foco vem a pausa longa, e a contagem recomeça quando ela termina.</p><form id="pform" class="pf"><div class="pfr"><label for="pfoc">Foco (min:seg)</label><input id="pfoc" autocomplete="off" value="${fmt(p.f)}" aria-describedby="phint"></div><div class="pfr"><label for="pbrk">Pausa (min:seg)</label><input id="pbrk" autocomplete="off" value="${fmt(p.r)}" aria-describedby="phint"></div><div class="pfr"><label for="plng">Pausa longa (min:seg)</label><input id="plng" autocomplete="off" value="${fmt(p.l)}" aria-describedby="phint"></div><button class="chip">Aplicar</button></form><p class="sub" id="phint" style="margin:0.5rem 2px 0">Use minutos ou minutos:segundos, de 0:05 a 180:00. Exemplos: 25, 2:40, 3:10.</p><p class="err" id="perr" role="alert"></p>`}

function endEdit(i){S.edit=null;view();const b=$('#view [data-a="ted"][data-i="'+i+'"]');if(b)b.focus()}

function nextDue(t){const b=t.due?new Date(t.due+'T12:00:00'):new Date();b.setDate(b.getDate()+(t.r==='d'?1:7));return dayKey(b)}

function fDm(k){return k.slice(8)+'/'+k.slice(5,7)}

function remCheck(){const now=new Date(),hoje=dayKey(now),mins=now.getHours()*60+now.getMinutes();
 (S.tasks||[]).forEach(t=>{if(t.d||!t.due||t.due!==hoje||!t.dt||t.rn===hoje)return;const [h,m]=t.dt.split(':').map(Number),alvo=h*60+m;
  if(mins>=alvo-30&&mins<alvo+60){t.rn=hoje;save();say('Lembrete: "'+t.t+'" às '+t.dt);notifyBg('Tarefa: '+t.t,'Vence às '+t.dt)}})}

function taskAct(a,i){const T=S.tasks;
 
 
 
 
 
 
 
 
 if(a==='trep'){const t=T[i],nx={'':'d',d:'w',w:''}[t.r||''];if(nx)t.r=nx;else delete t.r;t.mod=Date.now();t.dy=true;save();view();const b=$('#view [data-a="trep"][data-i="'+i+'"]');if(b)b.focus();say(t.r==='d'?'Repete todo dia':t.r==='w'?'Repete toda semana':'Não repete');return true}
 if(a==='tsort'){const key=t=>t.d?2:t.due?0:1;const ord=T.map((t,k)=>({t,k})).sort((x,y)=>key(x.t)-key(y.t)||(key(x.t)===0?(x.t.due<y.t.due?-1:x.t.due>y.t.due?1:0):0)||x.k-y.k).map(o=>o.t);
  S.tasks=ord;save();view();const b=$('#view [data-a="tsort"]');if(b)b.focus();say('Tarefas ordenadas por vencimento');return true}
 if(a==='ted'){S.edit=T[i].id;view();const n=$('#ted');n.focus();n.select();return true}
 
 
 return false}

function pdSave(){ls.set('pomo_done',JSON.stringify({d:new Date().toDateString(),n:S.p.done}))}

function loadHls(){if(window.Hls)return Promise.resolve(window.Hls);if(RADIO.s.hlsP)return RADIO.s.hlsP;
 const tenta=(src,cdn)=>new Promise((ok,no)=>{const sc=document.createElement('script');sc.src=src;sc.integrity=HLS_SRI;if(cdn)sc.crossOrigin='anonymous';sc.onload=()=>window.Hls?ok(window.Hls):no(new Error('hls'));sc.onerror=()=>no(new Error('hls'));document.head.appendChild(sc)});
 const cdn='https://cdn.jsdelivr.net/npm/hls.js@'+HLS_VER+'/dist/hls.min.js';
 RADIO.s.hlsP=(location.protocol==='file:'?tenta(cdn,true):tenta('/vendor/hls.min.js',false).catch(()=>tenta(cdn,true))).catch(e=>{RADIO.s.hlsP=null;throw e});return RADIO.s.hlsP}

function toggleFav(i){const u=RADIO.s.list[i]&&RADIO.s.list[i].u;if(!u){say('Adicione o link desta emissora antes de favoritar');return}
 const k=RADIO.s.favs.indexOf(u);if(k>=0){RADIO.s.favs.splice(k,1);say('Removida dos favoritos')}else{if(RADIO.s.favs.length>=200)RADIO.s.favs.shift();RADIO.s.favs.push(u);say('Adicionada aos favoritos')}
 ls.set('rd_favs',JSON.stringify(RADIO.s.favs))}

function subExtra(e){const f=e.target;
 if(f.id==='qform'){spSrch();return true}
 if(f.id==='rsform'){RADIO.rsRun();return true}
   
 if(f.id==='evform'){evCreate();return true}
  if(f.id==='pwform'){senhaGerar();return true}
 if(f.id==='livbusca'){if(LIV_OPEN.tipo==='pdf')pdfBuscar($('#livq').value);else livroBuscar($('#livq').value);return true}
 if(f.id==='linkform'){linkAdd();return true}
 if(f.id==='metaform'){const v=parseFloat(String($('#metah').value).replace(',','.'));if(v>0&&v<=168){ls.set('meta_escuta',String(v));view();say('Meta: '+v+' horas por semana')}else say('Informe entre 1 e 168 horas');return true}
 if(f.id==='tphrform'){const dd=$('#tphday').value,hh=$('#tphtime').value;if(/^([01]\d|2[0-3]):[0-5]\d$/.test(hh)){ls.set('tp_hour',dd+'_'+hh);view()}else say('Informe um horário');return true}
 
 
 
 if(f.id==='tvform'){tvAdd();return true}
 if(f.id==='pform'){const a=parseT($('#pfoc').value),b=parseT($('#pbrk').value),c=parseT($('#plng').value);
  if(a==null||b==null||c==null){const bad=a==null?$('#pfoc'):b==null?$('#pbrk'):$('#plng');$('#perr').textContent='Tempo inválido em '+(a==null?'Foco':b==null?'Pausa':'Pausa longa')+'. Use minutos ou min:seg, de 0:05 a 180:00. Exemplos: 25, 2:40, 3:10.';bad.setAttribute('aria-invalid','true');bad.focus();return true}
  S.p.f=a;S.p.r=b;S.p.l=c;ls.set('pomo_f',a);ls.set('pomo_r',b);ls.set('pomo_l',c);const run=S.p.run;if(!run)S.p.left=pdur(S.p.mode);view();
  say(run?'Tempos salvos. Valem a partir da próxima etapa':'Tempos salvos: foco '+fmt(a)+', pausa '+fmt(b)+', pausa longa '+fmt(c));return true}
 if(f.classList&&f.classList.contains('ef')){const i=+f.dataset.r,v=$('#ted').value.trim();
  if(!v){say('Digite o texto da tarefa ou cancele com Esc');$('#ted').focus();return true}
  const dd=($('#ted-d')||{}).value;S.tasks[i].t=v;S.tasks[i].due=/^\d{4}-\d\d-\d\d$/.test(dd||'')?dd:undefined;S.tasks[i].mod=Date.now();S.tasks[i].dy=true;save();say('Tarefa atualizada');endEdit(i);return true}
 if(f.id==='rform'){RADIO.rdCollect();const out=[];
  for(let k=0;k<RADIO.s.draft.length;k++){const n=RADIO.s.draft[k].n.trim().slice(0,40),u=RADIO.s.draft[k].u.trim();
   if(!n&&!u)continue;
   if(u&&!/^https?:\/\/\S+$/i.test(u)){$('#rerr').textContent='Link inválido na emissora '+(k+1)+'. Ele deve começar com http:// ou https://.';const x=$('#ru'+k);x.setAttribute('aria-invalid','true');x.focus();return true}
   if(u&&location.protocol==='https:'&&/^http:/i.test(u)){$('#rerr').textContent='Emissora '+(k+1)+': esta página está em https, então o link também precisa começar com https://.';const x=$('#ru'+k);x.setAttribute('aria-invalid','true');x.focus();return true}
   if(u&&/\.(pls|m3u)(\?|#|$)/i.test(u)){$('#rerr').textContent='Emissora '+(k+1)+': este link é uma lista de reprodução (.pls ou .m3u). Baixe o arquivo e use Importar playlist.';const x=$('#ru'+k);x.setAttribute('aria-invalid','true');x.focus();return true}
   out.push({...RADIO.s.draft[k],n:n||'Emissora '+(out.length+1),u,g:RADIO.s.draft[k].g||''})}
  RADIO.rdStop();RADIO.s.list=out;RADIO.s.cur=Math.min(RADIO.s.cur,Math.max(0,out.length-1));ls.set('radios',JSON.stringify(out));ls.set('rd_cur',RADIO.s.cur);RADIO.s.edit=false;view();const b=$('#view [data-a="redit"]');if(b)b.focus();say('Emissoras salvas');return true}
 return false}

function spVol(){if(!S.tok)return '';const m=S.m,v=m.vol==null?50:m.vol,off=m.volOK===false;
 return `<div class="rvol"><label for="svol" class="sub">Volume</label><input id="svol" type="range" min="0" max="100" step="5" value="${v}" aria-valuetext="${v}%"${off?' disabled aria-describedby="svolnote"':''}>${off?'<span class="sub" id="svolnote">Este aparelho não permite ajustar o volume por aqui.</span>':''}</div>`}

function spPaint(){if(S.tab!=='music'||!S.open)return;const a=document.activeElement,f=a&&a.dataset&&a.dataset.a,id=a&&a.id;view();const n=f?$('#view [data-a="'+f+'"]'):id?$('#'+id):null;if(n)n.focus()}

function spAviso(m){say(m);if(typeof radToast==='function')radToast(m)}

function spFail(def){spAviso(S.err===401?'A sessão do Spotify expirou. Toque em Conectar de novo na aba Música':S.err===403?'O Spotify recusou. Controlar a reprodução exige Premium; para favoritos, desconecte e conecte de novo e aceite o acesso à biblioteca':S.err===404?'Nenhum dispositivo ativo. Abra o Spotify e toque uma faixa':def)}

async function spLikeCheck(uri){const r=await spApi('/me/library/contains?uris='+encodeURIComponent(uri));if(S.m.uri!==uri)return;if(Array.isArray(r)){S.m.liked=!!r[0];spPaint()}}

async function spSeek(v){await spApi('/me/player/seek?position_ms='+Math.round(v*1000),{method:'PUT'});if(S.err)spFail('Não foi possível mudar a posição');setTimeout(spSync,500)}

async function spVolSet(v){await spApi('/me/player/volume?volume_percent='+v,{method:'PUT'});if(S.err){S.m.volOK=S.err===403?false:S.m.volOK;spFail('Não foi possível ajustar o volume');if(S.err===403)spPaint()}}

function addrHint(){const l=location;
 if(l.protocol==='file:')return 'A página foi aberta como arquivo. Os logins não funcionam assim: use o servidor local (servir.py) ou hospede em https.';
 if(l.protocol==='https:')return 'Endereço https: serve para Spotify e Microsoft ao mesmo tempo.';
 if(l.hostname==='127.0.0.1')return 'O Spotify aceita este endereço, mas a Microsoft não aceita 127.0.0.1 pelo portal. Para usar os dois, abra https://localhost:8443/ (veja o LEIA-ME).';
 if(l.hostname==='localhost')return 'A Microsoft aceita este endereço, mas o Spotify não aceita http://localhost. Para usar os dois, abra https://localhost:8443/ (veja o LEIA-ME).';
 return 'Confirme que este endereço está cadastrado nos dois serviços.'}

function miscAct(a,b){
 
 
 if(a==='drvnow'){drvUpload(true);return true}
 if(a==='drvrest'){drvRestore(false);return true}
 if(a==='drvyes'){drvRestore(true);return true}
 if(a==='drvno'){const o=S.drv.offer;if(o)ls.set('drv_at',String(o.at));S.drv.offer=null;S.drv.hold=false;say('Backup do OneDrive ignorado. Os dados daqui serão mantidos');repaintSet();return true}
 if(a==='rpre'){const p=RS_PRE[+b.dataset.k];if(p){$('#rsq').value=p.q;RADIO.s.rsQ=p.q;$('#rsbr').checked=!!p.br;RADIO.rsRun(p)}return true}
 if(a==='rsprev'){radPrevia(b.dataset.u);return true}
  if(a==='rsadd'||a==='rsplay'){const u=b.dataset.u,n=b.dataset.n,L=RADIO.s.list;let k=L.findIndex(x=>x.u===u);
  if(k<0){if(L.length>=200){say('Limite de 200 emissoras');return true}L.push({n:n.slice(0,40),u,g:'Busca',img:b.dataset.img||'',pais:b.dataset.pais||'',idioma:b.dataset.idi||''});ls.set('radios',JSON.stringify(L));k=L.length-1;try{ls.set('rd_excl',JSON.stringify((JSON.parse(ls.get('rd_excl')||'[]')||[]).filter(x=>x!==u)))}catch(_){};say('Adicionada à lista: '+n)}else say('Já está na lista: '+n);
  if(k>=0&&!L[k].img&&b.dataset.img){L[k].img=b.dataset.img;ls.set('radios',JSON.stringify(L))}
  if(a==='rsplay')RADIO.rdPlay(k);else{b.textContent='Na lista';b.setAttribute('aria-disabled','true')}return true}
 if(window.notchApp&&notchApp.clip&&(a==='ccopy'||a==='cpin'||a==='cdel'||a==='cclr')){
  const it=S.clip[+(b&&b.dataset.i)];
  if(a==='cclr'){q='';notchApp.clip.clear();say('Histórico limpo, itens fixados mantidos')}
  else if(it){if(a==='ccopy'){notchApp.clip.copy(it.id);say('Copiado')}else if(a==='cpin')notchApp.clip.pin(it.id);else{notchApp.clip.del(it.id);say('Item removido')}}
  return true}
 if(a==='mref'){msSync(true);return true}
 if(a==='cprev'||a==='cnext'){S.cd=stepDay(cd(),a==='cnext'?1:-1,S.cb);calGo();return true}
 if(a==='ctoday'){S.cd=null;calGo();return true}  if(a==='cday'){S.cd=dayOf(b.dataset.k);calGo();return true}
 if(a==='cmode'){S.cm=b.dataset.m==='next'?'next':'day';calGo();return true}
 if(a==='expb'){bkExport();return true}
 if(a==='impb'){$('#impf').click();return true}
 if(a==='qadd'){if(b.getAttribute('aria-disabled')==='true')return true;
  spApi('/me/player/queue?uri='+encodeURIComponent(b.dataset.u),{method:'POST'}).then(()=>{if(S.err){spFail('Não foi possível adicionar à fila');return}b.textContent='Na fila';b.setAttribute('aria-disabled','true');say('Adicionada à fila: '+b.dataset.n)});return true}
 if(a==='cuib'){const u=location.origin+location.pathname;try{navigator.clipboard.writeText(u);say('Endereço copiado')}catch(_){say('Não foi possível copiar')}return true}
 if(a==='appquit'){if(window.notchApp)notchApp.quit();return true}
 return false}

async function spDevs(){if(!S.tok)return;const r=await spApi('/me/player/devices');if(!r||!r.devices)return;S.devs=r.devices;
 devPaint()}

function devPaint(){const tx=$('#sdevtxt');if(tx)tx.textContent='Tocando em: '+((((S.devs||[]).find(x=>x.is_active))||{}).name||'nenhum aparelho');const l=$('#sdevl');if(!l)return;if(!l.contains(document.activeElement))l.innerHTML=devList();
 const b=$('#view [data-a="devtoggle"]');if(!b)return;const act=(S.devs||[]).find(x=>x.is_active),d=b.querySelector('.dot-on');
 b.setAttribute('aria-label','Reproduzir em: '+(act?act.name:'nenhum aparelho'));
 if(act&&!d)b.insertAdjacentHTML('beforeend','<span class="dot-on" aria-hidden="true"></span>');else if(!act&&d)d.remove()}

function spDev(){if(!S.tok)return '';if(!S.devs)setTimeout(spDevs,0);
 return (S.musVolOpen?'<div class="mus-volpop">'+spVol()+'</div>':'')+`<p class="sub" id="sdevtxt">Tocando em: ${((S.devs||[]).find(x=>x.is_active)||{}).name||'nenhum aparelho'}</p><div id="sdevl" class="devl" ${S.devOpen?'':'hidden'}>${devList()}</div>
 <details class="dt"><summary>Buscar e adicionar à fila</summary><form id="qform" class="add" style="margin-top:0.5rem"><input id="qq" aria-label="Buscar faixa" placeholder="Nome da faixa ou artista" autocomplete="off"><button>Buscar</button></form><div id="qres" aria-live="polite"></div></details>`}

function spExtra(){const q=(S.queue||[]).slice(0,5);
 const fila=q.length?'<ol>'+q.map(x=>'<li>'+esc(x.name)+' <span class="sub">· '+esc((x.artists||[]).map(a=>a.name).join(', '))+'</span></li>').join('')+'</ol>':'<p class="sub">Nada na fila. Use "Buscar e adicionar à fila" para montar sua lista, ou toque em uma música para começar.</p>';
 return '<div class="spx"><h2>A seguir</h2>'+fila+'</div>'}

async function spLoadQueue(){if(!S.tok||Date.now()-(S.qAt||0)<15000)return;S.qAt=Date.now();const r=await spApi('/me/player/queue');if(r&&Array.isArray(r.queue)){S.queue=r.queue;if(S.tab==='music')view()}}

function devList(){const d=S.devs||[];if(!d.length)return '<p class="sub">Nenhum aparelho encontrado. Abra o Spotify em algum aparelho.</p>';
 const sem=!d.some(x=>x.is_active);
 return (sem?'<p class="sub" role="status">Nenhum aparelho está tocando. Escolha um abaixo ou inicie a música no app do Spotify.</p>':'')+'<p class="sub" id="sdevh">Reproduzir em</p><ul class="devs" aria-labelledby="sdevh">'+d.map(x=>{const v=x.volume_percent;const ok=typeof v==='number'&&!x.is_restricted;
  return '<li style="display:flex;flex-direction:column;gap:0.35rem"><button class="devbtn" data-a="devpick" data-id="'+esc(x.id)+'" aria-pressed="'+!!x.is_active+'">'+esc(x.name)+(x.is_active?' · tocando':'')+'</button>'+
  '<label style="display:flex;gap:0.5rem;align-items:center;font-size:0.8rem">Volume de '+esc(x.name)+' <input type="range" min="0" max="100" value="'+(ok?v:0)+'" data-a="devvol" data-id="'+esc(x.id)+'"'+(ok?'':' disabled')+' style="flex:1"><span aria-hidden="true">'+(ok?v+'%':'indisponível')+'</span></label></li>'}).join('')+'</ul>'}

async function devVolSet(id,v){const r=await spApi('/me/player/volume?volume_percent='+v+'&device_id='+encodeURIComponent(id),{method:'PUT'});
 if(S.err===0){const x=(S.devs||[]).find(y=>y.id===id);if(x)x.volume_percent=v;if(S.m&&S.devs.find(y=>y.id===id&&y.is_active))S.m.vol=v;}
 else if(S.err===403)say('Controlar o volume exige Spotify Premium');else if(S.err===404)say('Aparelho indisponível. Abra o Spotify nele');else say('Não foi possível ajustar o volume');return r}

async function plsLoad(){const a=(S.m.list[0]||{}).a||'',q=a.split(',')[0].trim()||'lofi';const out=$('#plsres');if(!out)return;if(!S.tok){out.textContent='Conecte ao Spotify para buscar playlists.';return}out.textContent='Buscando…';
 const r=await spApi('/search?'+new URLSearchParams({q,type:'playlist',limit:'5'}));
 if(S.err||!r){out.textContent='Não foi possível buscar playlists agora.';return}
 const it=((r.playlists&&r.playlists.items)||[]).filter(Boolean);
 out.innerHTML=it.length?'<ul class="devs">'+it.map(p=>`<li class="row" style="margin:0 0 6px"><span class="grow">${esc(p.name)}<br><span class="sub">${esc((p.owner&&p.owner.display_name)||'Spotify')}</span></span><button class="chip" data-a="plsplay" data-u="${esc(p.uri)}" aria-label="Tocar playlist: ${esc(p.name)}">Tocar</button></li>`).join('')+'</ul>':'Nenhuma playlist encontrada.'}

async function spSrch(){const q=spQueryFiltro(),out=$('#qres');buscaHistPush(q);
 if(q.length<2){out.textContent='Digite pelo menos 2 letras.';return}
 out.textContent='Buscando…';const r=await spApi('/search?'+new URLSearchParams({q,type:'track',limit:'5'}));
 if(S.err||!r||!r.tracks){out.textContent='Não foi possível buscar agora.';return}
 const it=r.tracks.items||[];
 out.innerHTML=it.length?it.map(t=>{const a=(t.artists||[]).map(x=>x.name).join(', ');return `<div class="row"><span class="grow">${esc(t.name)}<br><span class="sub">${esc(a)}</span></span><button class="chip" data-a="qadd" data-u="${esc(t.uri)}" data-n="${esc(t.name)}" aria-label="Adicionar à fila: ${esc(t.name)}, ${esc(a)}">Adicionar</button></div>`}).join(''):'Nada encontrado para essa busca.'}

function notifyBg(titulo,corpo){if(document.hidden)ntfyEnviar('Painel de utilidades','Há um aviso novo. Abra o painel para ver.');if(ls.get('opt_ntf')!=='1'||!document.hidden)return;if(!('Notification' in window)||Notification.permission!=='granted')return;
 const opts={body:corpo,icon:'icon-192.png',tag:titulo};
 const local=()=>{try{new Notification(titulo,opts)}catch(_){}};
 if(navigator.serviceWorker&&navigator.serviceWorker.ready){navigator.serviceWorker.ready.then(reg=>reg.showNotification(titulo,opts)).catch(local)}else local()}

async function bkExport(){ls.set('bk_last',String(Date.now()));const data={};BK_KEYS.forEach(k=>{const v=bkLe(k);if(v!==null)data[k]=v});
 const nome='painel-notch-backup-'+new Date().toISOString().slice(0,10)+'.json',a=document.createElement('a');
 a.href=URL.createObjectURL(new Blob([JSON.stringify({app:'notch-panel',v:1,em:new Date().toISOString(),sum:'sha256:'+await shaHex(JSON.stringify(data)),data},null,1)],{type:'application/json'}));a.download=nome;document.body.appendChild(a);a.click();
 setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500);const temDiario=!!(data.diario_registros_v1||data.diario_lixeira_v1);say('Backup gerado: '+nome+(temDiario?'. Atenção: o diário está neste arquivo sem cifragem. Use Exportar cifrado para protegê-lo.':''))}

function bkLe(k){return bkDiario(k)?localStorage.getItem(k):ls.get(k)}

function bkGrava(k,v){if(bkDiario(k)){try{localStorage.setItem(k,v)}catch(_){}}else ls.set(k,v)}

function bkErr(m){const e=document.getElementById('bkerr');if(e)e.textContent=m||''}

function bkClean(raw,keepMid){const d={},num=(v,a,b)=>Math.min(b,Math.max(a,Math.round(+v)||0));
 BK_NOVAS.forEach(k=>{if(typeof raw[k]!=='string'||raw[k].length>(/^diario_/.test(k)?4000000:300000))return;if(/^[\[{]/.test(raw[k])){try{JSON.parse(raw[k])}catch(_){return}}d[k]=raw[k]});
 const J=k=>{try{return JSON.parse(raw[k])}catch(_){return null}};
 const T=J('tasks');if(Array.isArray(T))d.tasks=JSON.stringify(T.slice(0,500).map((x,i)=>({id:String((x&&x.id)??('i'+i)).replace(/[^\w-]/g,'').slice(0,20)||('i'+i),t:unesc(String((x&&x.t)||'')).slice(0,300),w:esc(String((x&&x.w)||'').slice(0,20)),c:num(x&&x.c,0,9999),cr:Number(x&&x.cr)>0?Number(x.cr):undefined,d:!!(x&&x.d),due:/^\d{4}-\d\d-\d\d$/.test(String((x&&x.due)||''))?String(x.due):undefined,r:(x&&(x.r==='d'||x.r==='w'))?x.r:undefined,ev:(x&&/^[\w=+/-]{8,500}$/.test(String(x.ev)))?String(x.ev):undefined,dt:(x&&/^([01]\d|2[0-3]):[0-5]\d$/.test(String(x.dt)))?String(x.dt):undefined,mid:keepMid&&/^[\w=-]{8,200}$/.test(String((x&&x.mid)||''))?String(x.mid):undefined,tl:keepMid&&/^[\w=-]{8,200}$/.test(String((x&&x.tl)||''))?String(x.tl):undefined})).filter(x=>x.t));
 const Rd=J('radios');if(Array.isArray(Rd)){d.radios=JSON.stringify(Rd.slice(0,200).map(x=>({n:String((x&&x.n)||'').slice(0,40),u:/^https?:\/\/\S+$/i.test(String((x&&x.u)||''))?String(x.u):'',g:String((x&&x.g)||'').slice(0,30),v:(typeof (x&&x.v)==='number'&&x.v>=0&&x.v<=1)?x.v:undefined,c:/^#[0-9a-f]{6}$/i.test(String((x&&x.c)||''))?String(x.c):undefined,tz:String((x&&x.tz)||'').slice(0,40)||undefined,img:/^https:\/\/\S+$/i.test(String((x&&x.img)||''))?String(x.img):undefined})));d.radios_v4='1'}
 if(raw.rd_cur!==undefined)d.rd_cur=String(num(raw.rd_cur,0,199));
 const Fv=J('rd_favs');if(Array.isArray(Fv))d.rd_favs=JSON.stringify(Fv.filter(x=>typeof x==='string'&&/^https?:\/\/\S+$/i.test(x)).slice(0,200));
  const Lk=J('links');if(Array.isArray(Lk))d.links=JSON.stringify(Lk.slice(0,200).map((x,i)=>({id:(String((x&&x.id)||'k'+i).replace(/[^\w-]/g,'').slice(0,20))||'k'+i,n:String((x&&x.n)||'').slice(0,60),u:/^https:\/\/\S+$/i.test(String((x&&x.u)||''))?String(x.u).slice(0,300):''})).filter(x=>x.n&&x.u));
  const Tv=J('tv_list');if(Array.isArray(Tv))d.tv_list=JSON.stringify(Tv.slice(0,100).map(x=>({n:String((x&&x.n)||'').slice(0,40),u:String((x&&x.u)||'').slice(0,300)})).filter(x=>x.n&&(!x.u||/^https:\/\/\S+$/i.test(x.u))));
 const GEN=['desejos','livro_stats','semana_prios','projetos','habitos','humor','estudo_sessoes','estudo_run','notas_list','notas_cur','notas_at','rd_hist','rd_sched','tv_sched','tema','opt_mono','pomo_goal','pomo_hist','notas','wx_loc','wx_extra','wx_alert'];GEN.forEach(k=>{if(typeof raw[k]==='string'&&raw[k].length<=((k==='notas_list'||k==='livros')?4000000:20000))d[k]=raw[k]});
 if(raw.rd_vol!==undefined)d.rd_vol=String(Math.min(1,Math.max(0,+raw.rd_vol||0)));
 if(['auto','light','dark'].includes(raw.theme))d.theme=raw.theme;
 ['opt_snd','opt_ntf'].forEach(k=>{if(raw[k]==='0'||raw[k]==='1')d[k]=raw[k]});
 ['pomo_f','pomo_r','pomo_l'].forEach(k=>{if(raw[k]!==undefined)d[k]=String(num(raw[k],5,10800))});
 return d}

function stepDay(d,dir,biz){const x=new Date(d);do{x.setDate(x.getDate()+dir)}while(biz&&isWe(x));return x}

function nextDays(){let x=new Date(cd());if(S.cb&&isWe(x))x=stepDay(x,1,true);const o=[x];while(o.length<5)o.push(stepDay(o[o.length-1],1,S.cb));return o}

function keepFocus(fn){const a=document.activeElement,ok=a&&a.closest&&a.closest('#view'),sel=ok?(a.id?'#'+a.id:a.dataset&&a.dataset.a?'[data-a="'+a.dataset.a+'"]'+(a.dataset.m?'[data-m="'+a.dataset.m+'"]':'')+(a.dataset.i!==undefined?'[data-i="'+a.dataset.i+'"]':''):''):'',ss=ok&&a.selectionStart!==undefined?[a.selectionStart,a.selectionEnd]:null;fn();if(sel){const n=$('#view '+sel);if(n){n.focus();if(ss&&n.setSelectionRange)try{n.setSelectionRange(ss[0],ss[1])}catch(_){}}}}

function calView(){const c=cd(),conn=msOn(),nx=S.cm==='next';
 const days=nx?nextDays():[c];const groups=conn?(S.evk===calKey()&&S.evg?S.evg:null):days.map(d=>({k:dayKey(d),d,rows:isToday(d)?DEMO_EV:[]}));
 const hoje=dayKey(new Date()),kc=dayKey(c);const h=new Date().getHours();const saud=h<12?'Bom dia':h<18?'Boa tarde':'Boa noite';
 const nEv=(!nx&&groups&&groups[0])?groups[0].rows.length:0;const tarefasDia=S.tasks.filter(t=>!t.d&&t.due===kc).length;
 const titulo=isToday(c)?'Hoje':dayLabel(c);
 const longa=c.toLocaleDateString('pt-BR',{year:'numeric',month:'long',day:'numeric'});
 const semana=[...Array(12).keys()].map(i=>{const d=new Date(c.getTime());d.setDate(d.getDate()+i);return d});
 const faixa='<div class="agnd-week" role="group" aria-label="Dias">'+semana.map(d=>{const k=dayKey(d);const sel=k===kc;return '<button type="button" class="agnd-day" data-a="cday" data-k="'+k+'" aria-pressed="'+sel+'" aria-label="'+esc(d.toLocaleDateString('pt-BR',{weekday:'long',day:'numeric',month:'long'}))+'"><span class="agnd-dn">'+d.getDate()+'</span><span class="agnd-dw">'+esc(d.toLocaleDateString('pt-BR',{weekday:'short'}).replace('.',''))+'</span></button>'}).join('')+'</div>';
 const topo='<header class="agnd-top"><div><h2 id="chead" class="agnd-h">'+esc(nx?'Próximos dias':titulo)+'</h2><p class="sub" style="margin:0.15rem 0 0">'+esc(longa)+'</p></div><div class="calnav" role="group" aria-label="Navegar pelos dias"><button class="chip" data-a="ctoday">Hoje</button><button class="ib" data-a="cprev" aria-label="'+(S.cb?'Dia útil anterior':'Dia anterior')+'">'+ic('chl')+'</button><button class="ib" data-a="cnext" aria-label="'+(S.cb?'Próximo dia útil':'Próximo dia')+'">'+ic('chr')+'</button></div></header>';
 const resumo=nx?'':'<div class="agnd-sum" role="status">'+esc(saud)+', você tem <b>'+nEv+(nEv===1?' evento':' eventos')+'</b> e <b>'+tarefasDia+(tarefasDia===1?' tarefa':' tarefas')+'</b> '+(isToday(c)?'hoje':'neste dia')+'.</div>';
 const ctrl='<div class="agnd-ctrl"><span role="group" aria-label="Modo de exibição" style="display:inline-flex;gap:0.375rem;flex-wrap:wrap"><button class="chip" data-a="cmode" data-m="day" aria-pressed="'+(!nx)+'">Um dia</button><button class="chip" data-a="cmode" data-m="next" aria-pressed="'+nx+'">Próximos dias</button></span><label class="cbz"><input type="checkbox" id="cbiz"'+(S.cb?' checked':'')+'> Só dias úteis</label><input type="date" id="cdate" value="'+kc+'" aria-label="Escolher uma data no calendário"></div>';
 const lista=!groups?'<p class="sub">Carregando a agenda…</p>':(!nx?rowsHtml(groups[0].rows,conn?'Nenhum evento neste dia.':'Sem eventos de demonstração neste dia.'):groups.map(g=>'<h3 class="dh">'+esc(dayLabel(g.d))+(isToday(g.d)?' (hoje)':'')+'</h3>'+rowsHtml(g.rows,conn?'Sem eventos.':'Sem eventos de demonstração.')).join(''));
 const main='<section class="agnd-main" aria-label="Agenda">'+topo+faixa+resumo+ctrl+'<div class="agnd-lista">'+lista+'</div>'+cBox()+'</section>';
 const abertas=S.tasks.map((t,i)=>({t,i})).filter(x=>!x.t.d);
 const atrasadas=abertas.filter(x=>x.t.due&&x.t.due<hoje),semData=abertas.filter(x=>!x.t.due),paraHoje=abertas.filter(x=>x.t.due===hoje);
 const linha=x=>'<li class="agnd-task"><button class="chk" role="checkbox" aria-checked="false" aria-label="Concluir: '+esc(x.t.t)+'" data-i="'+x.i+'"></button><span class="agnd-tt">'+esc(x.t.t)+(x.t.due?'<span class="sub"> · '+esc(x.t.due)+'</span>':'')+'</span></li>';
 const grupo=(nome,l)=>l.length?'<h3 class="agnd-gh">'+nome+' <span class="sub">('+l.length+')</span></h3><ul class="agnd-tl">'+l.map(linha).join('')+'</ul>':'';
 const lateral='<aside class="agnd-side" aria-label="Caixa de entrada"><h2 class="agnd-h" style="font-size:1.25rem">Caixa de entrada</h2>'+grupo('Atrasadas',atrasadas)+grupo('Hoje',paraHoje)+grupo('Sem data',semData)+(!abertas.length?'<p class="sub">Nenhuma tarefa aberta.</p>':'')+'</aside>';
 return '<div class="agnd">'+main+lateral+'</div>'}

function calGo(){S.evg=null;S.evk='';S.msErr=false;if(msOn())S.msLoad=true;keepFocus(view);
 const nd=S.cm==='next'?nextDays():null;
 say(nd?'Próximos dias, a partir de '+dayLabel(nd[0]):'Agenda de '+dayLabel(cd()));
 if(msOn())msSync()}

function evDays(e){const o=[];
 if(e.isAllDay){const a=dayOf(e.start.dateTime.slice(0,10)),z=dayOf(e.end.dateTime.slice(0,10));for(let d=new Date(a),i=0;d<z&&i<31;d.setDate(d.getDate()+1),i++)o.push(dayKey(d));return o.length?o:[dayKey(a)]}
 const s=new Date(e.start.dateTime.split('.')[0]+'Z'),f=new Date(e.end.dateTime.split('.')[0]+'Z'),a=new Date(s),z=new Date(f.getTime()-1);a.setHours(0,0,0,0);z.setHours(0,0,0,0);
 for(let d=new Date(a),i=0;d<=z&&i<31;d.setDate(d.getDate()+1),i++)o.push(dayKey(d));return o.length?o:[dayKey(s)]}

function pillEv(js){return js.filter(e=>!e.isCancelled&&!e.isAllDay).map(e=>{const s=new Date(e.start.dateTime.split('.')[0]+'Z').getTime(),f=new Date(e.end.dateTime.split('.')[0]+'Z').getTime();let u=(e.onlineMeeting&&e.onlineMeeting.joinUrl)||'';if(!/^https:/.test(u))u='';
 return {t:e.subject||'(sem título)',s,f,url:u,key:(e.subject||'')+'|'+s}}).filter(e=>dayKey(new Date(e.s))===dayKey(new Date()))}

async function msToday(){const a=todayD(),b=new Date(a);b.setDate(b.getDate()+1);
 try{const r=await fetch('https://graph.microsoft.com/v1.0/me/calendarView?'+new URLSearchParams({startDateTime:a.toISOString(),endDateTime:b.toISOString(),'$orderby':'start/dateTime','$top':'25','$select':'subject,start,end,isAllDay,isCancelled,onlineMeeting,onlineMeetingProvider'}),{headers:{Authorization:'Bearer '+S.ms,Prefer:'outlook.timezone="UTC"'}});
  if(r.ok)S.td=pillEv((await r.json()).value)}catch(_){}}

function pillInfo(){const p=S.p;
 if(p.run)return {t:fmt(p.left)+' '+pnome(p.mode),l:pnome(p.mode)+', '+Math.max(1,Math.ceil(p.left/60))+' min restantes'};
 if(S.td){const n=Date.now(),ev=S.td.find(e=>e.f>n&&e.s-n<=15*60000);
  if(ev){const m=Math.ceil((ev.s-n)/60000);return m>0?{t:cut(ev.t,18)+' em '+m+' min',l:ev.t+', em '+m+' minutos'}:{t:cut(ev.t,18)+' agora',l:ev.t+', em andamento'}}}
 if(S.tok&&S.m.uri&&S.m.play)return {t:cut(S.m.list[0].t+' · '+S.m.list[0].a,30),l:'Tocando '+S.m.list[0].t};
 if(RADIO.s&&RADIO.s.on)return {t:cut(rdName(RADIO.s.i),30),l:'Rádio '+rdName(RADIO.s.i)};
 return null}

function pillPaint(){if(!window.__pronto)return;const nt=$('#notch'),pb=$('#pill');if(!nt||!pb)return;
 const i=ls.get('opt_pill')!=='0'&&!S.open?pillInfo():null,e=$('#pst'),t=i?i.t:'';
 if(e&&e.textContent!==t)e.textContent=t;nt.classList.toggle('has-st',!!i||!!S.al);
 const lab=(S.open?'Fechar painel de utilidades':'Abrir painel de utilidades')+(i?'. '+i.l:'');
 if(pb.getAttribute('aria-label')!==lab)pb.setAttribute('aria-label',lab)}

function alertMsg(ev){const m=Math.ceil((ev.s-Date.now())/60000);return m>0?ev.t+' começa em '+m+' min':ev.t+' já começou'}

function alertShow(ev){S.al={ev};S.alSeen.add(ev.key);const b=$('#alertbar');b.hidden=false;$('#alert-t').textContent=alertMsg(ev);
 const j=$('#alert-join');if(ev.url){j.hidden=false;j.href=ev.url;j.setAttribute('aria-label','Entrar em '+ev.t+' (abre em nova aba)')}else{j.hidden=true;j.removeAttribute('href')}
 $('#alert-x').setAttribute('aria-label','Dispensar aviso: '+ev.t);pillPaint();
 const msg=alertMsg(ev);say(msg);
 notifyBg('Reunião',msg)}

function alertHide(){const b=$('#alertbar');if(!b)return;const f=b.contains(document.activeElement);S.al=null;b.hidden=true;if(f)$('#pill').focus();pillPaint()}

function alertTick(){if(!window.__pronto||!$('#alertbar'))return;const lead=ls.get('al_min')===null?5:+ls.get('al_min'),n=Date.now();
 if(S.al){const ev=S.al.ev;if(!lead||n>ev.s+5*60000)alertHide();else{const t=alertMsg(ev),e=$('#alert-t');if(e.textContent!==t)e.textContent=t}return}
 if(!lead||!S.td)return;
 const ev=S.td.find(e=>!S.alSeen.has(e.key)&&e.s-n<=lead*60000&&n<e.s+5*60000&&n<e.f);if(ev)alertShow(ev)}

function parsePlaylist(tx){tx=String(tx).replace(/^\uFEFF/,'');
 if(/#EXT-X-(STREAM-INF|TARGETDURATION|MEDIA-SEQUENCE|VERSION)/.test(tx))return {hls:true,items:[]};
 const items=[],seen=new Set(),add=(u,n)=>{u=String(u||'').trim();if(!/^https?:\/\/\S+$/i.test(u)||seen.has(u))return;seen.add(u);let nome=String(n||'').replace(/[\u0000-\u001f]/g,'').trim();if(!nome){try{nome=new URL(u).hostname}catch(_){nome='Emissora'}}items.push({u,n:nome.slice(0,40)})};
 const L=tx.split(/\r?\n/);
 if(/^\s*\[playlist\]/im.test(tx)){const f={},t={};L.forEach(l=>{const m=/^\s*(File|Title)(\d+)\s*=\s*(.*)$/i.exec(l);if(m)(m[1].toLowerCase()==='file'?f:t)[m[2]]=m[3]});Object.keys(f).sort((a,b)=>a-b).forEach(k=>add(f[k],t[k]))}
 else{let nome='';L.forEach(l=>{l=l.trim();if(!l)return;if(l[0]==='#'){const m=/^#EXTINF:(?:[^",]|"[^"]*")*,(.*)$/i.exec(l);if(m)nome=m[1];return}add(l,nome);nome=''})}
 return {hls:false,items:items.slice(0,200)}}

async function gj(path,o={}){if(!S.ms)return {ok:false,status:401,j:null};
 let r;try{r=await fetch('https://graph.microsoft.com/v1.0'+path,{...o,headers:{Authorization:'Bearer '+S.ms,...(o.body?{'Content-Type':'application/json'}:{}),...(o.headers||{})}})}catch(e){if(o.method&&o.method!=='GET'&&typeof o.body==='string'){const f=filaLer();f.push({path,method:o.method,body:o.body,ts:Date.now()});filaGravar(f)}return {ok:false,status:0,j:null,erro:e}}
 let j=null;try{const tx=await r.text();j=tx?JSON.parse(tx):null}catch(_){}return {ok:r.ok,status:r.status,j}}

async function msEnsure(){if(!msOn())return false;if(!S.ms||Date.now()>S.msExp){try{await msToken({grant_type:'refresh_token',refresh_token:ls.get('ms_rt')||''})}catch(e){logErr('msEnsure: '+(e&&e.message));return false}}return !!S.ms}

function todoSoon(){if(!todoOn()||!S.todo)return;S.todo.dirty=true;clearTimeout(S.tdT);S.tdT=setTimeout(()=>todoSync(),4000)}

async function todoSync(manual){demoLimpar();
 const Z=S.todo;
 if(Z.busy||!msOn())return;
 if(!manual&&!Z.dirty&&Date.now()-Z.at<270000)return;
 Z.busy=true;Z.err='';Z.dirty=false;
 try{
  if(!await msEnsure())throw {k:'auth'};
  const bad=r=>r.status===401||r.status===403?'scope':r.status===404?'lista':'api';
  let lid=ls.get('todo_list');
  if(!lid){const r=await gj('/me/todo/lists');if(!r.ok)throw {k:bad(r)};const L=(r.j&&r.j.value)||[],d=L.find(x=>x.wellknownListName==='defaultList')||L[0];if(!d)throw {k:'lista'};lid=d.id;ls.set('todo_list',lid)}
  const base='/me/todo/lists/'+encodeURIComponent(lid)+'/tasks';let url=base+'?$top=100',rem=[];
  for(let n=0;url&&n<10;n++){const r=await gj(url);if(!r.ok){if(r.status===404)ls.del('todo_list');throw {k:bad(r)}}rem=rem.concat((r.j&&r.j.value)||[]);const nx=r.j&&r.j['@odata.nextLink'];url=nx?nx.replace('https://graph.microsoft.com/v1.0',''):''}
  // 1. exclusões feitas aqui
  let q=[];try{q=JSON.parse(ls.get('todo_del')||'[]')}catch(_){}
  const gone=new Set();for(const x of q){if(x.l&&x.l!==lid)continue;const r=await gj(base+'/'+encodeURIComponent(x.id),{method:'DELETE'});if(r.ok||r.status===404)gone.add(x.id)}
  ls.set('todo_del',JSON.stringify(q.filter(x=>!gone.has(x.id))));
  // 2. mescla
  const by=new Map(S.tasks.filter(t=>t.mid&&t.tl===lid).map(t=>[t.mid,t])),seen=new Set(rem.map(r=>r.id));
  for(const r of rem){if(gone.has(r.id))continue;const t=by.get(r.id),rdone=r.status==='completed',rdue=r.dueDateTime&&r.dueDateTime.dateTime?r.dueDateTime.dateTime.slice(0,10):undefined,rmod=Date.parse(r.lastModifiedDateTime)||0;
   if(!t){if(!rdone)S.tasks.push({id:'m'+r.id.slice(-10)+S.tasks.length,t:r.title||'(sem título)',w:hm(Date.now()),d:false,c:0,due:rdue,mid:r.id,tl:lid,mod:rmod,rv:rmod});continue}
   const mudouLa=rmod!==(t.rv||0);
   if(t.dy&&(!mudouLa||(t.mod||0)>rmod)){const p=await gj(base+'/'+encodeURIComponent(r.id),{method:'PATCH',body:JSON.stringify(toDo(t))});if(p.ok&&p.j){t.rv=Date.parse(p.j.lastModifiedDateTime)||Date.now();t.dy=false}}
   else if(mudouLa){t.t=r.title||'(sem título)';t.d=rdone;t.due=rdue;t.mod=rmod;t.rv=rmod;t.dy=false}}
  // 3. apagadas no To Do somem aqui; vínculos de outra lista viram tarefas locais
  S.tasks=S.tasks.filter(t=>!(t.mid&&t.tl===lid&&!seen.has(t.mid)&&!gone.has(t.mid)));
  S.tasks.forEach(t=>{if(t.mid&&t.tl!==lid){delete t.mid;delete t.tl}});
  // 4. novas daqui vão para o To Do
  for(const t of S.tasks.filter(t=>!t.mid)){const r=await gj(base,{method:'POST',body:JSON.stringify(toDo(t))});if(r.ok&&r.j){t.mid=r.j.id;t.tl=lid;t.rv=Date.parse(r.j.lastModifiedDateTime)||Date.now();t.mod=t.rv;t.dy=false}else if(r.status===401||r.status===403)throw {k:'scope'}}
  ls.set('tasks',JSON.stringify(S.tasks));Z.at=Date.now();
  if(manual)syncOk('Tarefas sincronizadas com o Microsoft To Do às '+hm(Z.at));
 }catch(e){Z.err=(e&&e.k)||'api';if(manual)say(Z.err==='scope'?'Falta autorizar o acesso às tarefas':'Não consegui sincronizar com o Microsoft To Do')}
 Z.busy=false;if(S.tab==='tasks'&&S.open&&!S.edit)keepFocus(view);else if(S.tab==='set'&&S.open)repaintSet()}

async function shaHex(t){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}

function bkSnapshot(){const data={};BK_KEYS.forEach(k=>{const v=bkLe(k);if(v!==null)data[k]=v});return JSON.stringify({app:'notch-panel',v:1,data})}

function repaintSet(){if(S.tab==='set'&&S.open)keepFocus(view)}

async function drvUpload(manual){const D=S.drv;if(D.busy||!msOn())return;D.busy=true;D.err='';
 try{if(!await msEnsure())throw {k:'auth'};const snap=bkSnapshot(),r=await gj(drvPath()+':/content',{method:'PUT',body:snap,headers:{'Content-Type':'application/json'}});
  if(!r.ok)throw {k:r.status===401||r.status===403?'scope':'api'};
  D.at=Date.now();ls.set('drv_hash',hash(snap));ls.set('drv_at',String(Date.parse(r.j&&r.j.lastModifiedDateTime)||Date.now()));
  if(manual)syncOk('Backup salvo no OneDrive às '+hm(D.at))}
 catch(e){D.err=(e&&e.k)||'api';if(manual)say(drvErrTxt()||'Não consegui salvar o backup')}
 D.busy=false;repaintSet()}

async function drvStart(){const D=S.drv;if(!drvOn()||!msOn()||D.checked)return;D.checked=true;
 try{if(!await msEnsure())throw {k:'auth'};const r=await gj(drvPath());
  if(r.status===404){D.hold=false}
  else if(!r.ok)throw {k:r.status===401||r.status===403?'scope':'api'};
  else{const rt=Date.parse(r.j.lastModifiedDateTime)||0,mine=+(ls.get('drv_at')||0);
   if(rt>mine+2000){D.offer={at:rt,url:r.j['@microsoft.graph.downloadUrl']||''};D.hold=true;say('Há um backup mais novo no OneDrive. Veja em Ajustes.')}}}
 catch(e){D.err=(e&&e.k)||'api'}
 repaintSet()}

function drvTick(){const D=S.drv;if(!drvOn()||!msOn()||D.hold||D.busy||D.err==='scope')return;if(!D.checked){drvStart();return}
 if(hash(bkSnapshot())!==ls.get('drv_hash')&&Date.now()-D.at>60000)drvUpload()}

function mergeData(d){const out={};
 try{const uni=(k,key)=>{const L=JSON.parse(ls.get(k)||'[]')||[],R=d[k]?JSON.parse(d[k])||[]:[];if(!Array.isArray(L)||!Array.isArray(R))return;const m=new Map();[...L,...R].forEach(x=>{const id=typeof key==='function'?key(x):String(x[key]);if(!m.has(id))m.set(id,x)});out[k]=JSON.stringify([...m.values()].slice(0,500))};
  uni('peso',x=>String(x.d));uni('compras',x=>String(x.id));uni('contas',x=>String(x.id));uni('estoque',x=>String(x.id));uni('manutencao',x=>String(x.id));uni('lixeira',x=>x.tipo+':'+x.id+':'+x.quando);uni('sp_hist',x=>x.q+'|'+x.t)}catch(_){}
 try{const L=diaMapa(),R=d.meu_dia_dias?JSON.parse(d.meu_dia_dias)||{}:{};const o=Object.assign({},R,L);out.meu_dia_dias=JSON.stringify(o)}catch(_){}
 try{const L=JSON.parse(ls.get('meu_dia_feito')||'{}')||{},R=d.meu_dia_feito?JSON.parse(d.meu_dia_feito)||{}:{};const o={};new Set([...Object.keys(L),...Object.keys(R)]).forEach(k=>{o[k]=Object.assign({},L[k]||{},R[k]||{})});out.meu_dia_feito=JSON.stringify(o)}catch(_){}
 try{const L=JSON.parse(ls.get('treino_hist')||'[]')||[],R=d.treino_hist?JSON.parse(d.treino_hist)||[]:[];if(Array.isArray(L)&&Array.isArray(R)){const m=new Map();[...L,...R].forEach(x=>{const id=String(x&&x.id);if(!m.has(id))m.set(id,x)});out.treino_hist=JSON.stringify([...m.values()].slice(0,300))}}catch(_){}
 try{const L=JSON.parse(ls.get('treino_ex')||'[]')||[],R=d.treino_ex?JSON.parse(d.treino_ex)||[]:[];if(Array.isArray(L)&&Array.isArray(R))out.treino_ex=JSON.stringify([...new Set([...L,...R])])}catch(_){}
 try{const L=JSON.parse(ls.get('kanban')||'{}')||{},R=d.kanban?JSON.parse(d.kanban)||{}:{};const m=new Map();[...(L.cards||[]),...(R.cards||[])].forEach(c=>{const o=m.get(c.id);if(!o||(c.mod||0)>(o.mod||0))m.set(c.id,c)});out.kanban=JSON.stringify({cards:[...m.values()].slice(0,500),seq:Math.max(L.seq||0,R.seq||0)})}catch(_){}
 for(const k of ['meu_dia','kb_plano','kb_rev','kb_distr','kb_cols','fer_ok','listen','treino_atual','kb_del','uso','rd_hist','tv_list','radios_v6','tpl_custom','todo_list','inbox','clip_web']){if(!ls.get(k)&&d[k])out[k]=d[k]}
 try{const L=JSON.parse(ls.get('tasks')||'[]'),R=d.tasks?JSON.parse(d.tasks):[];if(Array.isArray(L)&&Array.isArray(R)){const m=new Map();[...L,...R].forEach(t=>{const k=String(t.id);const o=m.get(k);if(!o||(t.mod||0)>(o.mod||0))m.set(k,t)});out.tasks=JSON.stringify([...m.values()].slice(0,500))}}catch(_){}
 try{const L=JSON.parse(ls.get('pomo_hist')||'{}')||{},R=d.pomo_hist?JSON.parse(d.pomo_hist)||{}:{};const o={};new Set([...Object.keys(L),...Object.keys(R)]).forEach(k=>{o[k]=Math.max(L[k]||0,R[k]||0)});out.pomo_hist=JSON.stringify(o)}catch(_){}
 try{const L=JSON.parse(ls.get('rd_favs')||'[]')||[],R=d.rd_favs?JSON.parse(d.rd_favs)||[]:[];if(Array.isArray(L)&&Array.isArray(R))out.rd_favs=JSON.stringify([...new Set([...L,...R])])}catch(_){}
 try{const L=JSON.parse(ls.get('notas_list')||'[]')||[],R=d.notas_list?JSON.parse(d.notas_list)||[]:[];if(Array.isArray(L)&&Array.isArray(R)){const m=new Map();[...L,...R].forEach(n=>{const o=m.get(n.id);if(!o||(n.at||0)>(o.at||0))m.set(n.id,n)});out.notas_list=JSON.stringify([...m.values()].slice(0,200))}}catch(_){}
 try{const m=diarioMesclar({registros:diarioLer(DIARIO_CHAVES.registros,[]),lixeira:diarioLer(DIARIO_CHAVES.lixeira,[]),config:{}},{registros:d.diario_registros_v1?JSON.parse(d.diario_registros_v1)||[]:[],lixeira:d.diario_lixeira_v1?JSON.parse(d.diario_lixeira_v1)||[]:[],config:{}});out.diario_registros_v1=JSON.stringify(m.registros);out.diario_lixeira_v1=JSON.stringify(m.lixeira)}catch(e){logErr('backup diario: '+(e&&e.message))}
 const la=+(ls.get('notas_at')||0),ra=+(d.notas_at||0);if(d.notas!==undefined&&ra>la){out.notas=d.notas;out.notas_at=String(ra)}
 return out}

async function drvRestore(fromOffer){
 if(!confirm('Combinar com o backup do OneDrive? Tarefas e histórico são unidos, e em notas e temas vale o mais recente. Nada é apagado.'))return;
 try{if(!await msEnsure())throw 0;let url=fromOffer&&S.drv.offer?S.drv.offer.url:'',at=fromOffer&&S.drv.offer?S.drv.offer.at:0;
  if(!url){const m=await gj(drvPath());if(!m.ok)throw 0;url=m.j['@microsoft.graph.downloadUrl'];at=Date.parse(m.j.lastModifiedDateTime)||Date.now()}
  const tx=await (await fetch(url)).text(),j=JSON.parse(tx);if(!j||j.app!=='notch-panel'||!j.data)throw 1;
  const d=bkClean(j.data,true);if(!Object.keys(d).length)throw 2;
  const M=mergeData(d);BK_KEYS.forEach(k=>{if(k in M)bkGrava(k,M[k]);else if(k in d)bkGrava(k,d[k])});ls.set('drv_at',String(at));ls.del('drv_hash');try{sessionStorage.setItem('bk_ok','1')}catch(_){}location.reload()}
 catch(_){syncErr('Não consegui restaurar o backup do OneDrive')}}

function todoNote(){const e=S.todo.err;return !ls.get('ms_todo')?'Ao ativar, a Microsoft pede a permissão de Tarefas. Você será levado à tela de login.':e==='scope'?'Falta autorizar o acesso às tarefas. Desative e ative de novo.':e?'Não consegui sincronizar agora.':S.todo.at?'Última sincronização às '+hm(S.todo.at)+'.':ls.get('todo_sync')==='1'?'Aguardando a primeira sincronização.':''}

function drvNote(){const D=S.drv,o=D.offer;
 if(o)return `Há um backup mais novo no OneDrive (${new Date(o.at).toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'})}). <span class="redact" style="margin:0.375rem 0 0"><button type="button" class="chip" data-a="drvyes">Combinar com este backup</button><button type="button" class="chip" data-a="drvno">Manter os dados daqui</button></span>`;
 if(D.err)return esc(drvErrTxt());
 if(!ls.get('ms_drv'))return 'Ao ativar, a Microsoft pede a permissão de arquivos do OneDrive. Você será levado à tela de login.';
 const at=+(ls.get('drv_at')||0);return drvOn()?(at?'Último backup às '+hm(at)+'. O painel salva sozinho quando algo muda.':'Nenhum backup salvo ainda.'):''}

function msFieldset(){
 if(!MS_CLIENT_ID)return '<fieldset class="fs"><legend>Microsoft: To Do e OneDrive</legend><p class="sub" style="margin:0">Disponível depois de preencher MS_CLIENT_ID no código (veja o LEIA-ME).</p></fieldset>';
 const L=(id,c,t)=>`<label class="opt row"><input type="checkbox" id="${id}"${c?' checked':''}>${t}</label>`,m=ls.get('ms_drv_pref')||ls.get('ms_drv')||'app';
 return `<fieldset class="fs"><legend>Microsoft: To Do e OneDrive</legend>
 ${L('otodo',ls.get('todo_sync')==='1','Sincronizar tarefas com o Microsoft To Do (lista padrão)')}
 <p class="sub" id="todonote" style="margin:0 0 6px">${todoNote()}</p>
 ${L('odrv',ls.get('drv_sync')==='1','Guardar backup automático no OneDrive')}
 <label class="opt row" for="odrvm"><span style="flex:1">Onde guardar</span><select id="odrvm"><option value="app"${m!=='full'?' selected':''}>Pasta do aplicativo (acesso restrito)</option><option value="full"${m==='full'?' selected':''}>Pasta Apps/PainelNotch (acesso amplo)</option></select></label>
 <p class="sub" id="drvnote" style="margin:0">${drvNote()}</p>
 <span class="redact" style="margin:0.375rem 0 0"><button type="button" class="chip" data-a="drvnow">Salvar backup agora</button><button type="button" class="chip" data-a="drvrest">Restaurar do OneDrive</button></span></fieldset>`}

async function rbFetch(par){let ult;for(const b of RB){try{const r=await fetch(b+'/json/stations/search?'+new URLSearchParams(par));if(r.ok)return await r.json()}catch(e){ult=e}}throw ult||new Error('rb')}

async function rbPorUrl(u){for(const b of RB){try{const r=await fetch(b+'/json/stations/byurl/'+encodeURIComponent(u));if(r.ok){const j=await r.json();if(Array.isArray(j))return j}}catch(_){/* tenta a próxima base */}}return []}
