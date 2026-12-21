// Funções de nível superior movidas de notch.js (seções: Kanban: cartões próprios + tarefas do painel, sincronizados com o Microsoft To Do; Feriados de São Paulo: aviso de feriado da semana na Agenda; Kanban: foco e rotina (planejar, revisar, distrações) e nomes das colunas; Spotify: filtros de busca (artist:, album:, year:, genre:) e "Continuar ouvindo" (podcasts); Spotify: sugestões de playlists (cards com capa, como no Spotify); Modo sono: saída sempre visível e pausa programada do Spotify; Treinos: cardio (tempo, distância, inclinação, calorias); Treinos: histórico de cardio importado da planilha (uma vez por aparelho); Treino guiado, sugestão de carga, leitura confortável e backup semanal; Livros: meta anual, sessões de leitura, destaques, estantes, séries e duplicados; Música: menu de biblioteca, tela de reprodução e fundo personalizável; Música: biblioteca do usuário (álbuns, músicas, artistas, recentemente adicionadas); Metas 2027 e datas especiais (contagem regressiva e lembrete no dia); Modo foco: só a tarefa atual e o cronômetro; Agrupamento: Utilidades e bem-estar (Ferramentas, Bem-estar, Links e busca)).
// Só declaram funções; nada executa aqui. Carregado antes de notch.js.
function kbPersistir(){const K=kbLoad();ls.set('kanban',JSON.stringify({cards:K.cards,seq:K.seq}))}

function kbSave(){kbPersistir();kbAgendar()}

function kbDeTarefa(t){return {id:'T:'+t.id,t:t.t||'',desc:t.desc||'',col:t.d?'done':(t.kcol||'todo'),pri:t.pri||'',due:t.due||'',labels:t.tag?[t.tag]:[],ass:'',_task:t}}

function kbTodos(){const K=kbLoad();return K.cards.concat((S.tasks||[]).map(kbDeTarefa))}

function kbCartao(id){return kbTodos().find(c=>c.id===id)}

function kbCommit(c){if(c._task){const t=c._task;t.t=c.t;t.desc=c.desc;t.due=c.due;t.pri=c.pri;t.tag=(c.labels&&c.labels[0])||'';t.d=c.col==='done';t.kcol=c.col;t.mod=Date.now();save()}
 else{c.mod=Date.now();kbSave()}}

function kbCardHtml(c,sel){const p=KB_PRI.find(x=>x[0]===c.pri);
 return '<div class="kb-card'+(sel?' sel':'')+(c._task?' kb-tarefa':'')+'" draggable="true" role="button" tabindex="0" data-kb="'+esc(c.id)+'" data-a="kbsel" data-id="'+esc(c.id)+'" aria-label="'+esc(c.id.replace(/^T:/,'Tarefa ')+' '+c.t)+'" aria-pressed="'+!!sel+'">'+
  '<span class="kb-cid">'+esc(c._task?'Tarefa':c.id)+(c.due?' · '+esc(c.due):'')+'</span><span class="kb-ct">'+esc(c.t||'Sem título')+'</span>'+
  (p&&p[0]?'<span class="kb-pri kb-p'+p[0]+'">'+esc(p[1])+'</span>':'')+
  (c.labels&&c.labels.length?'<span class="kb-labels">'+c.labels.map(l=>'<span class="kb-lbl">'+esc(l)+'</span>').join('')+'</span>':'')+
  (c.ass?'<span class="sub kb-ass">'+esc(c.ass)+'</span>':'')+'</div>'}

function kbSyncBarra(){const on=kbSyncOn();return '<div class="kb-sync" role="status">'+(on?'Sincronizado com o Microsoft To Do (lista Kanban). ':'Sincronização com o Microsoft To Do desligada. ')+'<button type="button" class="chip" data-a="kbsync">'+(on?'Sincronizar agora':'Ativar sincronização')+'</button></div>'}

function kanbanView(){const K=kbLoad();const todos=kbTodos();const sel=todos.find(c=>c.id===K.sel);
 const colunas=kbColunas().map(([id,nome])=>{const cs=todos.filter(c=>c.col===id);
  return '<section class="kb-col" data-col="'+id+'" aria-label="'+esc(nome)+'"><header class="kb-ch"><span>'+esc(nome)+'</span><span class="sub">'+cs.length+'</span><button type="button" class="ib sm" data-a="kbadd" data-col="'+id+'" aria-label="Novo cartão em '+esc(nome)+'">+</button></header><div class="kb-cards">'+(cs.map(c=>kbCardHtml(c,sel&&sel.id===c.id)).join('')||'<p class="sub kb-vazio">Sem cartões</p>')+'</div></section>'}).join('');
 const det=sel?'<aside class="kb-det" aria-label="Editar '+esc(sel.c||'cartão')+'"><div class="kb-dh"><b>'+esc(sel._task?'Tarefa do painel':sel.id)+'</b><button type="button" class="chip" data-a="kbfechar">Fechar</button></div>'+
  '<label>Título<input data-k="t" value="'+esc(sel.t)+'" autocomplete="off"></label>'+
  '<label>Descrição<textarea data-k="desc" rows="4">'+esc(sel.desc||'')+'</textarea></label>'+
  '<label>Coluna<select data-k="col">'+kbColunas().map(([v,n])=>'<option value="'+v+'"'+(sel.col===v?' selected':'')+'>'+esc(n)+'</option>').join('')+'</select></label>'+
  '<label>Prioridade<select data-k="pri">'+KB_PRI.map(([v,n])=>'<option value="'+v+'"'+(String(sel.pri||'')===v?' selected':'')+'>'+esc(n)+'</option>').join('')+'</select></label>'+
  '<label>Prazo<input type="date" data-k="due" value="'+esc(sel.due||'')+'"></label>'+
  '<label>Etiquetas (separe por vírgula)<input data-k="labels" value="'+esc((sel.labels||[]).join(', '))+'"></label>'+
  (sel._task?'':'<label>Responsável<input data-k="ass" value="'+esc(sel.ass||'')+'"></label>')+
  '<div style="display:flex;gap:0.5rem;flex-wrap:wrap"><button type="button" class="chip" data-a="kbshare">Compartilhar</button><button type="button" class="chip" data-a="kbdel">Excluir cartão</button></div></aside>'
  :'<aside class="kb-det kb-vazio-det" aria-label="Detalhes do cartão"><p class="sub">Toque em um cartão para editar título, descrição, coluna, prioridade, prazo e etiquetas.</p></aside>';
 return '<h1 class="ttl">Kanban</h1><div class="kb-top"><p class="sub" style="margin:0">'+todos.length+' cartões ('+(todos.length-K.cards.length)+' do painel). Arraste ou edite para mudar de coluna.</p><button type="button" class="chip" data-a="kbadd" data-col="backlog">+ Novo cartão</button></div>'+kbSyncBarra()+kbRotinaHtml()+
  '<div class="kb-wrap"><div class="kb-board" role="region" aria-label="Quadro Kanban">'+colunas+'</div>'+det+'</div>'}

function kbSyncOn(){return ls.get('kb_sync')==='1'&&ls.get('ms_todo')==='1'&&msOn()}

function kbAgendar(){if(!kbSyncOn())return;clearTimeout(kbTimer);kbTimer=setTimeout(kbSync,3000)}

async function kbListaId(){const salvo=ls.get('kb_list');if(salvo)return salvo;
 const r=await gj('/me/todo/lists?$select=id,displayName');const achada=r.j&&r.j.value&&r.j.value.find(x=>x.displayName==='Kanban');
 if(achada){ls.set('kb_list',achada.id);return achada.id}
 const c=await gj('/me/todo/lists',{method:'POST',body:JSON.stringify({displayName:'Kanban'})});
 if(c.j&&c.j.id){ls.set('kb_list',c.j.id);return c.j.id}return null}

function kbParaRemoto(c){return {title:c.t||'Sem título',body:{contentType:'text',content:c.desc||''},importance:KB_IMP[c.pri||'']||'normal',status:KB_ST[c.col]||'notStarted',dueDateTime:c.due?{dateTime:c.due+'T00:00:00',timeZone:'America/Sao_Paulo'}:null,categories:c.labels||[]}}

function kbDeRemoto(x){return {t:x.title||'',desc:(x.body&&x.body.content)||'',col:KB_ST_INV[x.status]||'todo',pri:KB_IMP_INV[x.importance]||'',due:x.dueDateTime?String(x.dueDateTime.dateTime).slice(0,10):'',labels:x.categories||[]}}

async function kbSync(){if(!kbSyncOn()||S.kbBusy)return;S.kbBusy=true;let conflitos=0;
 try{const lid=await kbListaId();if(!lid){syncErr('Não foi possível acessar a lista Kanban no To Do');return}
  const K=kbLoad();
  // 1) envia ao To Do os cartões alterados no painel
  for(const c of K.cards){if(!c.mod||(c.sy&&c.sy>=c.mod))continue;
   const corpo=JSON.stringify(kbParaRemoto(c));
   const r=c.mid?await gj('/me/todo/lists/'+lid+'/tasks/'+c.mid,{method:'PATCH',body:corpo}):await gj('/me/todo/lists/'+lid+'/tasks',{method:'POST',body:corpo});
   if(r.ok&&r.j){if(!c.mid)c.mid=r.j.id;c.rsy=Date.parse(r.j.lastModifiedDateTime)||Date.now();c.sy=Date.now()}
   else if(r.status===404&&c.mid){c.mid=null}
   else if(r.status===403){say('Permissão do To Do não concedida. Autorize em Ajustes');return}}
  // 2) apaga no To Do os cartões excluídos no painel
  const apagados=JSON.parse(ls.get('kb_del')||'[]');const restam=[];
  for(const mid of apagados){const r=await gj('/me/todo/lists/'+lid+'/tasks/'+mid,{method:'DELETE'});if(!r.ok&&r.status!==404)restam.push(mid)}
  ls.set('kb_del',JSON.stringify(restam));
  // 3) recebe do To Do as alterações feitas lá
  const r=await gj('/me/todo/lists/'+lid+'/tasks?$top=200');
  if(r.ok&&r.j){const remotos=r.j.value||[];const ids=new Set(remotos.map(x=>x.id));
   for(const x of remotos){const c=K.cards.find(y=>y.mid===x.id);const rem=Date.parse(x.lastModifiedDateTime)||0;
    if(c){const limpo=!c.mod||(c.sy&&c.sy>=c.mod);if(limpo&&rem>(c.rsy||0)+1000){Object.assign(c,kbDeRemoto(x));c.rsy=rem;c.sy=c.mod=Date.now()}
    else if(!limpo&&rem>(c.rsy||0)+1000){conflitos++;if(rem>(c.mod||0)){Object.assign(c,kbDeRemoto(x));c.rsy=rem;c.sy=c.mod=Date.now()}}}
    else{const n=Object.assign({id:'KB-'+(K.seq=(K.seq||0)+1),mid:x.id,ass:''},kbDeRemoto(x));n.rsy=rem;n.sy=n.mod=Date.now();K.cards.push(n)}}
   K.cards=K.cards.filter(c=>!(c.mid&&!ids.has(c.mid)&&(!c.mod||(c.sy&&c.sy>=c.mod))))}
  kbPersistir();if(S.tab==='kanban')view();syncMarcarOk();syncOk('Kanban sincronizado com o To Do'+(conflitos?'. '+conflitos+' cartão(ões) mudaram nos dois lados: ficou a alteração mais recente':''))
 }catch(e){syncMarcarErro(erroCatch(e,'o Kanban'));say(erroCatch(e,'o Kanban'))}finally{S.kbBusy=false}}

function pascoa(ano){const a=ano%19,b=Math.floor(ano/100),c=ano%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),mes=Math.floor((h+l-7*m+114)/31),dia=((h+l-7*m+114)%31)+1;return new Date(ano,mes-1,dia)}

function feriadosSP(ano){const L=[];const add=(m,d,n)=>L.push({d:new Date(ano,m-1,d),n});
 add(1,1,'Confraternização universal');add(1,25,'Aniversário de São Paulo');add(4,21,'Tiradentes');add(5,1,'Dia do Trabalho');
 add(7,9,'Revolução Constitucionalista');add(9,7,'Independência do Brasil');add(10,12,'Nossa Senhora Aparecida');
 add(11,2,'Finados');add(11,15,'Proclamação da República');add(11,20,'Dia da Consciência Negra');add(12,25,'Natal');
 const p=pascoa(ano);const mv=(off,n)=>{const d=new Date(p);d.setDate(d.getDate()+off);L.push({d,n})};
 mv(-48,'Carnaval (segunda-feira)');mv(-47,'Carnaval (terça-feira)');mv(-2,'Sexta-feira Santa');mv(60,'Corpus Christi');
 return L.sort((x,y)=>x.d-y.d)}

function feriadoChave(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}

function feriadoDaSemana(){const hoje=new Date();hoje.setHours(0,0,0,0);const fim=new Date(hoje);fim.setDate(fim.getDate()+6);
 const fechados=(ls.get('fer_ok')||'').split(',').filter(Boolean);
 const lista=feriadosDoAno(hoje.getFullYear()).concat(feriadosDoAno(hoje.getFullYear()+1));
 return lista.find(f=>f.d>=hoje&&f.d<=fim&&!fechados.includes(feriadoChave(f.d)))||null}

function feriadoAvisoDom(){const v=$('#view');if(!v)return;v.querySelectorAll('#feriadoAviso').forEach(n=>n.remove());
 const f=feriadoDaSemana();if(!f)return;
 const dia=f.d.toLocaleDateString('pt-BR',{weekday:'long',day:'numeric',month:'long'});
 const b=document.createElement('section');b.id='feriadoAviso';b.setAttribute('role','status');b.setAttribute('aria-label','Feriado da semana');b.className='tp-card';b.dataset.fer=feriadoChave(f.d);b.style.margin='0 0 0.75rem';
 b.innerHTML='<div style="display:flex;justify-content:space-between;gap:0.5rem;align-items:flex-start"><p style="margin:0;font-size:0.95rem">🗓️ Feriado nesta semana: <b>'+esc(f.n)+'</b>, '+esc(dia)+' (São Paulo).</p><button type="button" class="chip" data-a="ferFechar" aria-label="Fechar aviso de feriado" style="flex:none">×</button></div>';
 v.prepend(b)}

function kbColunas(){let o={};try{o=JSON.parse(ls.get('kb_cols')||'{}')||{}}catch(_){}return KB_COLS.map(([id,n])=>[id,(o[id]&&String(o[id]).trim())||n])}

function kbDia(){return feriadoChave(new Date())}

function kbPlano(){let p=null;try{p=JSON.parse(ls.get('kb_plano')||'null')}catch(_){}return(p&&p.d===kbDia())?p:{d:kbDia(),ids:[]}}

function kbRev(){let r=null;try{r=JSON.parse(ls.get('kb_rev')||'null')}catch(_){}return(r&&r.d===kbDia())?r:{d:kbDia(),itens:{}}}

function kbDistr(){try{return JSON.parse(ls.get('kb_distr')||'[]')||[]}catch(_){return []}}

function kbAbertas(){return kbTodos().filter(c=>c.col!=='done')}

function kbCompromissosHoje(){if(msOn()&&S.evg&&S.evg[0]&&S.evg[0].rows)return S.evg[0].rows;return isToday(new Date())?DEMO_EV:[]}

function kbPlanoHtml(){const p=kbPlano();const ab=kbAbertas();const n=p.ids.length;
 const aviso=n<3?'Escolha de 3 a 5 prioridades ('+n+' escolhida'+(n===1?'':'s')+').':n>5?'Máximo de 5 prioridades.':n+' prioridades escolhidas.';
 const lista=ab.length?ab.map(c=>'<label class="kb-opt"><input type="checkbox" data-a="plsel" data-id="'+esc(c.id)+'"'+(p.ids.includes(c.id)?' checked':'')+'> '+esc(c.t||'Sem título')+'</label>').join(''):'<p class="sub">Nenhum cartão aberto. Crie cartões primeiro.</p>';
 const agenda=kbCompromissosHoje();
 const compr=agenda.length?agenda.map(r=>'<li><b>'+esc(r[3]||'')+'</b> '+esc(r[1]||'')+'</li>').join(''):'<li class="sub">Sem compromissos hoje.</li>';
 return '<div class="kb-cols2"><div><h3 class="kb-ph">Prioridades de hoje</h3><p class="sub" role="status">'+esc(aviso)+'</p>'+lista+'</div><div><h3 class="kb-ph">Compromissos de hoje</h3><ul class="kb-agenda">'+compr+'</ul></div></div>'}

function kbRevHtml(){const p=kbPlano();const r=kbRev();const itens=p.ids.map(id=>kbTodos().find(c=>c.id===id)).filter(Boolean);
 if(!itens.length)return '<p class="sub">Você não planejou prioridades hoje. Use "Planejar o dia" primeiro.</p>';
 return '<h3 class="kb-ph">1. O que foi feito?</h3>'+itens.map(c=>{const it=r.itens[c.id]||{};const feito=it.st==='feito';const adiado=it.st==='adiado';
  return '<div class="kb-rv"><span class="kb-rvt">'+esc(c.t||'Sem título')+'</span><div role="group" aria-label="Situação de '+esc(c.t||'')+'" style="display:flex;gap:0.4rem;flex-wrap:wrap"><button type="button" class="chip" data-a="rvst" data-id="'+esc(c.id)+'" data-v="feito" aria-pressed="'+feito+'">Feito</button><button type="button" class="chip" data-a="rvst" data-id="'+esc(c.id)+'" data-v="adiado" aria-pressed="'+adiado+'">Adiado</button></div>'+
   (adiado?'<h3 class="kb-ph" style="margin-top:0.5rem">2. Por que foi adiado?</h3><input data-k="rvmotivo" data-id="'+esc(c.id)+'" value="'+esc(it.motivo||'')+'" placeholder="Motivo" aria-label="Motivo do adiamento de '+esc(c.t||'')+'" style="width:100%">':'')+'</div>'}).join('')}

function kbDistrHtml(){const L=kbDistr();return '<h3 class="kb-ph">Apps a evitar durante o foco</h3><p class="sub">Um por linha. O lembrete aparece no Pomodoro enquanto o foco estiver rodando.</p><textarea id="kbDistrTxt" rows="5" aria-label="Apps a evitar" style="width:100%">'+esc(L.join('\n'))+'</textarea><div style="margin-top:0.5rem"><button type="button" class="chip" data-a="distrsave">Salvar lista</button></div>'}

function kbColsHtml(){return '<h3 class="kb-ph">Nomes das colunas</h3><div class="kb-cols2">'+kbColunas().map(([id,n])=>'<label class="kb-opt">'+esc(KB_COLS.find(x=>x[0]===id)[1])+'<input class="kb-nome-in" data-id="'+id+'" value="'+esc(n)+'" aria-label="Nome da coluna '+esc(KB_COLS.find(x=>x[0]===id)[1])+'"></label>').join('')+'</div><div style="display:flex;gap:0.5rem;margin-top:0.5rem"><button type="button" class="chip" data-a="colsave">Salvar nomes</button><button type="button" class="chip" data-a="colreset">Restaurar padrão</button></div>'}

function kbRotinaHtml(){const r=S.rot;const b=(k,l)=>'<button type="button" class="chip" data-a="rt" data-r="'+k+'" aria-pressed="'+(r===k)+'">'+l+'</button>';
 const corpo=r==='plano'?kbPlanoHtml():r==='rev'?kbRevHtml():r==='distr'?kbDistrHtml():r==='cols'?kbColsHtml():'';
 return '<section class="kb-rotina" aria-label="Foco e rotina"><div role="group" aria-label="Foco e rotina" class="kb-rtb">'+b('plano','Planejar o dia')+b('rev','Revisar o dia')+b('distr','Distrações')+b('cols','Nomes das colunas')+'</div>'+(corpo?'<div class="kb-rcorpo">'+corpo+'</div>':'')+'</section>'}

function distracaoNotaHtml(){const L=kbDistr();const extra=L.length?' Evite: '+esc(L.join(', '))+'.':'';return '<div class="note" role="status">Guarde o celular e deixe-o longe de você durante o foco.'+extra+'</div>'}

function spDepoisPlayer(v,box){const np=v.querySelector('.np');if(np)np.insertAdjacentElement('afterend',box);else v.insertAdjacentElement('afterbegin',box)}

function spQueryFiltro(){const t=(($('#qq')||{}).value||'').trim();const c=(($('#qcampo')||{}).value)||'todos';if(c==='todos'||!t)return t;return c+':'+(/\s/.test(t)?'"'+t+'"':t)}

function spFiltrosDom(){const v=$('#view');if(!v||S.tab!=='music')return;const inp=$('#qq');if(!inp||$('#qcampo'))return;
 const sel=document.createElement('select');sel.id='qcampo';sel.setAttribute('aria-label','Campo da busca');sel.style.cssText='margin-bottom:0.4rem;padding:0.5rem;border-radius:0.6rem;font:inherit';
 sel.innerHTML=[['todos','Tudo'],['artist','Artista'],['album','Álbum'],['year','Ano'],['genre','Gênero']].map(([v,n])=>'<option value="'+v+'">'+n+'</option>').join('');
 inp.insertAdjacentElement('beforebegin',sel);
 const ajuda=document.createElement('p');ajuda.className='sub';ajuda.style.margin='0.25rem 0';ajuda.textContent='Ex.: escolha "Artista" e digite Legião Urbana, ou "Ano" e digite 1985.';sel.insertAdjacentElement('afterend',ajuda)}

function spFiltrosEContinuar(){spFiltrosDom();spSugestoesDom();spBuscaDom();spFilaDom()}

function spDepoisMais(v,box){const m=v.querySelector('#musMais');if(m)m.after(box);else spDepoisPlayer(v,box)}

function spSugestoesDom(){const v=$('#view');if(!v||S.tab!=='music'||!S.tok||v.querySelector('#spSug'))return;
 const box=document.createElement('details');box.id='spSug';box.className='dt';box.style.margin='0 0 0.75rem';
 box.innerHTML='<summary>Sugestões de playlists</summary><div id="spSugCorpo" style="margin-top:0.5rem">'+spCritHtml(spGeneroDaFaixa())+'<p class="sub">Abra para carregar.</p></div>';
 spDepoisMais(v,box)}

function sonoBtnDom(){const n=document.getElementById('notch');if(!n)return;let b=document.getElementById('sonoSair');
 if(!S.sono){if(b)b.remove();return}
 if(!b){b=document.createElement('button');b.id='sonoSair';b.type='button';b.className='chip';b.dataset.a='sono';b.setAttribute('aria-pressed','true');b.textContent='Sair do modo sono';
  b.style.cssText='position:absolute;right:1rem;bottom:1rem;z-index:70;min-height:2.75rem;box-shadow:0 0.3rem 1rem rgba(0,0,0,.35)';n.appendChild(b)}}

function cardioLista(){try{const l=JSON.parse(ls.get('treino_cardio')||'[]');return Array.isArray(l)?l:[]}catch(_){return []}}

function cardioSalvar(l){ls.set('treino_cardio',JSON.stringify(l.slice(0,500)))}

function cardioNum(id){const v=parseFloat(($('#'+id)||{}).value);return isFinite(v)?v:null}

function cardioHtml(){const l=cardioLista();const hoje=feriadoChave(new Date());const lim=S.cardioLim||5;
 const opts=CARDIO_ATIV.map(a=>'<option value="'+esc(a)+'">'+esc(a)+'</option>').join('');
 const form='<div class="tr-form"><label>Data<input id="crData" type="date" value="'+hoje+'"></label><label>Atividade<select id="crAtiv">'+opts+'</select></label><label>Tempo (min)<input id="crMin" type="number" inputmode="decimal" min="1" step="1" placeholder="Ex.: 45"></label><label>Distância (km)<input id="crKm" type="number" inputmode="decimal" min="0" step="0.01" placeholder="Ex.: 6.5"></label><label>Inclinação (%)<input id="crInc" type="number" inputmode="decimal" min="0" max="40" step="0.5" placeholder="Ex.: 5"></label><label>Calorias (kcal)<input id="crKcal" type="number" inputmode="numeric" min="0" step="1" placeholder="Ex.: 380"></label><label>Observação<input id="crObs" maxlength="120" autocomplete="off" placeholder="Opcional"></label></div><div class="tr-acoes"><button type="button" class="chip" data-a="cardioSalvar">Registrar cardio</button></div>';
 const ord=[...l].sort((a,b)=>a.data<b.data?-1:1);const ult=ord.slice(-15);
 const somaKm=l.reduce((t,x)=>t+(x.km||0),0),somaMin=l.reduce((t,x)=>t+(x.min||0),0),somaKcal=l.reduce((t,x)=>t+(x.kcal||0),0);
const MET_CARDIO={km:{k:'km',u:' km',d:2,t:'Distância'},min:{k:'min',u:' min',d:0,t:'Tempo'},kcal:{k:'kcal',u:' kcal',d:0,t:'Calorias'}};
const metK=MET_CARDIO[S.cardioMet]?S.cardioMet:'km';const met=MET_CARDIO[metK];
const mx=Math.max(1,...ult.map(x=>+x[met.k]||0));
const chips='<div class="tr-acoes" role="group" aria-label="O que mostrar no gráfico">'+Object.keys(MET_CARDIO).map(k=>'<button type="button" class="chip'+(k===metK?' on':'')+'" data-a="cardioMet" data-m="'+k+'" aria-pressed="'+(k===metK)+'">'+MET_CARDIO[k].t+'</button>').join('')+'</div>';
const temDado=ult.some(x=>x[met.k]!=null);
const barras=ult.length&&temDado?'<div class="tr-bars" role="list" tabindex="0" aria-label="'+met.t+' por sessão de cardio">'+ult.map(x=>{const v=x[met.k];return '<div role="listitem" class="tr-bar"><span class="tr-bv">'+(v!=null?(+v).toLocaleString('pt-BR',{maximumFractionDigits:met.d})+met.u:'-')+'</span><span class="tr-bb" style="height:'+Math.max(6,Math.round((+v||0)/mx*100))+'%"></span><span class="tr-bd">'+esc(x.data.slice(5))+'</span></div>'}).join('')+'</div>':(ult.length?'<p class="sub">Nenhuma sessão com '+met.t.toLowerCase()+' registrado. Escolha outro gráfico ou registre esse dado.</p>':'<p class="sub">Registre sessões para ver a evolução.</p>');
 const resumo='<div class="tr-resumo"><span><b>'+l.length+'</b> sessões</span><span><b>'+somaKm.toFixed(1)+'</b> km</span><span><b>'+Math.round(somaMin)+'</b> min</span><span><b>'+Math.round(somaKcal)+'</b> kcal</span></div>';
 const lista=l.length?'<ul class="tr-lista">'+[...l].sort((a,b)=>a.data<b.data?1:-1).slice(0,lim).map(x=>'<li><div><b>'+esc(x.ativ)+'</b><div class="sub" style="font-size:0.8rem">'+esc(x.data)+' · '+x.min+' min'+(x.km!=null?' · '+x.km+' km':'')+(x.inc!=null?' · '+x.inc+'% inclinação':'')+(x.kcal!=null?' · '+x.kcal+' kcal':'')+(x.obs?' · '+esc(x.obs):'')+'</div></div><button type="button" class="chip tr-mini" data-a="cardioDel" data-id="'+x.id+'" aria-label="Apagar sessão de '+esc(x.data)+'">×</button></li>').join('')+'</ul>'+(l.length>5?'<div class="tr-acoes" style="margin:0.5rem 0 0">'+(l.length>lim?'<button type="button" class="chip" data-a="cardioMais">Ver mais 5 (de '+l.length+')</button>':'')+(lim>5?'<button type="button" class="chip" data-a="cardioMenos">Mostrar menos</button>':'')+'</div>':''):'<p class="sub">Nenhuma sessão de cardio ainda. Preencha o formulário acima e toque em Registrar cardio.</p>';
 return trCartao('Registro de cardio',form)+trCartao('Evolução de cardio',resumo+chips+'<p class="sub" style="margin:0.5rem 0 0.25rem">'+met.t+' das últimas '+ult.length+' sessões</p>'+barras)+trCartao('Sessões de cardio',lista)}

function cardioImportar(){if(ls.get('treino_cardio_imp1')==='1')return;
 const l=cardioLista(),ids=new Set(l.map(x=>String(x.id)));
 CARDIO_IMP.forEach((r,i)=>{const id='imp-'+i;if(ids.has(id))return;l.push({id,data:r[0],ativ:r[4],min:r[1],km:null,inc:null,kcal:r[2],obs:r[3]})});
 cardioSalvar(l);ls.set('treino_cardio_imp1','1')}

function guiaExs(g){return TR_MUSC[g.dia]||[]}

function guiaSetsDe(ex){return (trMetas()[ex]||{}).s||3}

function guiaFeitasDe(g,ex){return (g.prog&&g.prog[ex])||0}

function guiaConcluido(g,ex){return guiaFeitasDe(g,ex)>=guiaSetsDe(ex)}

function guiaHtml(){const g=S.guiado;const dias=Object.keys(TR_MUSC);
 if(!g||!g.ativo){return trCartao('Treino guiado','<p class="sub" style="margin:0 0 0.5rem">Mostra um exercício de cada vez. Arraste o cartão para os lados para ver outros exercícios.</p><div class="tr-acoes" style="margin:0">'+dias.map(d=>'<button type="button" class="chip" data-a="guiaIniciar" data-dia="'+esc(d)+'">'+esc(d.replace(/ \(.*\)/,''))+'</button>').join('')+'</div>')}
 const lista=guiaExs(g);
 if(!lista.length||lista.every(e=>guiaConcluido(g,e))){return trCartao('Treino guiado','<p class="sub">Treino concluído. As séries estão em Treino de hoje; toque em Salvar treino para guardar.</p><div class="tr-acoes" style="margin:0"><button type="button" class="chip" data-a="guiaSair">Fechar</button></div>')}
 const ex=lista[g.i];const m=trMetas()[ex]||{};const sets=guiaSetsDe(ex),feitas=guiaFeitasDe(g,ex),topo=trTopoReps(m.r);const sug=trSugestaoCarga(ex);
 const kg=m.kg!=null?m.kg:(sug?sug.kg:0);
 const sugTxt=sug?(sug.sugerido?'Referência baseada no histórico: na última sessão você atingiu a meta de repetições em todas as séries, então subir para '+sug.sugerido+' kg pode ser um próximo passo. Considere sua execução, seu esforço e seu plano. Manter ou reduzir a carga também é um resultado válido.':'Referência: manter '+sug.kg+' kg. Na última sessão a meta de repetições ainda não foi atingida em todas as séries.'):'Sem histórico deste exercício ainda.';
 const lista_nav=lista.map((e,k)=>'<button type="button" class="chip tr-mini" data-a="guiaIr" data-i="'+k+'"'+(k===g.i?' aria-current="step"':'')+' aria-label="Exercício '+(k+1)+': '+esc(e)+(guiaConcluido(g,e)?' (concluído)':'')+'"'+(k===g.i?' style="background:var(--blue);color:#fff;border-color:var(--blue)"':'')+'>'+(k+1)+(guiaConcluido(g,e)?' ✓':'')+'</button>').join('');
 return trCartao('Treino guiado · '+esc(g.dia.replace(/ \(.*\)/,'')),
  '<div id="guiaCard" style="touch-action:pan-y;user-select:none">'+
  '<p class="sub" style="margin:0 0 0.5rem;font-size:0.8125rem">Cada "Série feita" vai para o Treino de hoje. "Salvar treino" cria uma entrada no histórico com as séries novas e mantém o guia no ponto em que você está.</p><p class="sub" style="margin:0 0 0.25rem">Exercício '+(g.i+1)+' de '+lista.length+(guiaConcluido(g,ex)?' · concluído':'')+'</p>'+
  '<h3 class="tr-h" style="margin:0 0 0.25rem">'+esc(ex)+'</h3>'+
  '<p class="sub" style="margin:0 0 0.5rem">Meta: '+sets+' séries · '+esc(m.r||'6 a 12')+' repetições'+(m.kg?' · '+m.kg+' kg':'')+'</p>'+
  '<p class="sub" style="margin:0 0 0.5rem">'+esc(sugTxt)+'</p>'+wgerBloco(ex)+
  '<div class="tr-form"><label>Repetições feitas<input id="guiaReps" type="number" inputmode="numeric" min="0" value="'+topo+'"></label><label>Carga (kg)<input id="guiaKg" type="number" inputmode="decimal" min="0" step="0.5" value="'+kg+'"></label></div>'+
  '<p class="sub" style="margin:0.5rem 0">Série '+Math.min(feitas+1,sets)+' de '+sets+(feitas?' · '+feitas+' já registrada'+(feitas>1?'s':''):'')+'</p>'+
  '<div class="tr-acoes" style="margin:0"><button type="button" class="chip" data-a="guiaFeita"'+(guiaConcluido(g,ex)?' disabled':'')+'>Série feita</button><button type="button" class="chip" data-a="guiaPular">Pular série</button><button type="button" class="chip" data-a="guiaSair">Sair do modo guiado</button></div>'+
  '<div class="tr-acoes" style="margin:0.75rem 0 0;justify-content:space-between"><button type="button" class="chip" data-a="guiaVai" data-d="-1"'+(g.i===0?' disabled':'')+' aria-label="Exercício anterior">‹ Anterior</button><button type="button" class="chip" data-a="guiaVai" data-d="1"'+(g.i>=lista.length-1?' disabled':'')+' aria-label="Próximo exercício">Próximo ›</button></div>'+
  '<p class="sub" style="margin:0.5rem 0 0.25rem;font-size:0.8rem">Arraste o cartão para os lados para trocar de exercício. Seu progresso fica guardado em cada um.</p>'+
  '<div class="tr-acoes" style="margin:0;flex-wrap:wrap">'+lista_nav+'</div></div>')}

function leitGet(){try{const o=JSON.parse(ls.get('leit')||'{}');return o&&typeof o==='object'?o:{}}catch(_){return {}}}

function leitAplicar(){const o=leitGet(),r=document.documentElement;r.toggleAttribute('data-leit-fonte',!!o.fonte);r.toggleAttribute('data-leit-espaco',!!o.espaco);r.toggleAttribute('data-leit-contraste',!!o.contraste)}

function leitAjusteDom(){const v=$('#view');if(!v||v.querySelector('#leitdet'))return;const o=leitGet();v.insertAdjacentHTML('beforeend','<details class="dt" id="leitdet" style="margin-top:0.75rem"><summary>Leitura confortável</summary><div class="tr-form"><label><input type="checkbox" id="lfFonte"'+(o.fonte?' checked':'')+'> Fonte maior</label><label><input type="checkbox" id="lfEspaco"'+(o.espaco?' checked':'')+'> Espaçamento maior</label><label><input type="checkbox" id="lfContraste"'+(o.contraste?' checked':'')+'> Alto contraste</label></div><p class="sub" style="margin:0.25rem 0 0">Salvo neste aparelho.</p></details>')}

function bkAutoCfg(){try{const o=JSON.parse(ls.get('bk_auto')||'{}');return o&&typeof o==='object'?o:{}}catch(_){return {}}}

function bkAutoSalvarCfg(o){ls.set('bk_auto',JSON.stringify(o))}

function bkRotacionar(nomes,manter){return [...nomes].sort().reverse().slice(manter)}

async function bkAutoEnviar(){const cfg=bkAutoCfg();const senha=ls.get('bk_auto_senha');if(!senha||!msOn())return false;if(!await msEnsure())return false;
 const txt=await bkCifrarTxt(bkSnapshot(),senha);const nome='notch-'+feriadoChave(new Date())+'.bk';
 const w=await gj('/me/drive/special/approot:/backups/'+nome+':/content',{method:'PUT',body:txt,headers:{'Content-Type':'application/json'}});
 if(!w.ok)return false;
 const lst=await gj('/me/drive/special/approot:/backups:/children?$select=name');
 const nomes=((lst.ok&&lst.j&&lst.j.value)||[]).map(x=>x.name).filter(n=>/^notch-\d{4}-\d{2}-\d{2}\.bk$/.test(n));
 for(const n of bkRotacionar(nomes,4)){await gj('/me/drive/special/approot:/backups/'+n,{method:'DELETE'})}
 bkAutoSalvarCfg(Object.assign(cfg,{ultima:Date.now()}));return true}

async function bkAutoVerificar(){const cfg=bkAutoCfg();if(!cfg.on)return;if(cfg.ultima&&Date.now()-cfg.ultima<7*86400000)return;try{if(await bkAutoEnviar())say('Cópia semanal enviada ao OneDrive')}catch(e){logErr('bkAuto: '+(e&&e.message))}}

function autoAjusteDom(){const v=$('#view');if(!v||v.querySelector('#autodet'))return;const c=bkAutoCfg();v.insertAdjacentHTML('beforeend','<details class="dt" id="autodet" style="margin-top:0.75rem"><summary>Backup automático semanal (OneDrive)</summary><div class="tr-form"><label><input type="checkbox" id="auOn"'+(c.on?' checked':'')+'> Ativar cópia criptografada semanal</label><label>Senha do backup<input id="auSenha" type="password" autocomplete="new-password" placeholder="Guarde esta senha"></label></div><div class="tr-acoes"><button type="button" class="chip" data-a="autoSalvar">Salvar</button><button type="button" class="chip" data-a="autoAgora">Enviar agora</button></div><p class="sub">'+(c.ultima?'Última cópia: '+hm(c.ultima):'Nenhuma cópia automática ainda.')+' Mantém as últimas 4 cópias na pasta do app no OneDrive. No site, a senha fica no navegador; no app, fica no cofre seguro.</p></details>')}

function livNorm(t){return String(t||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()}

function livDuplicado(L,c){const isb=String(c.isbn||'').replace(/[-\s]/g,'');return L.find(x=>x.id===c.id||(isb&&x.isbn&&String(x.isbn).replace(/[-\s]/g,'')===isb)||(livNorm(x.t)&&livNorm(x.t)===livNorm(c.t)&&livNorm(x.a)===livNorm(c.a)))||null}

function livMetaCfg(){try{const o=JSON.parse(ls.get('liv_meta')||'{}');return o&&typeof o==='object'?o:{}}catch(_){return {}}}

function livMetaHtml(){const L=livrosMeta(),c=livMetaCfg(),ano=new Date().getFullYear();
 if(!c.total||c.ano!==ano)return '<section class="tp-card" aria-label="Meta de leitura" style="margin:0 0 8px"><div class="tp-k">Meta de leitura de '+ano+'</div><div class="tr-acoes" style="margin:0.25rem 0 0"><label class="sr" for="livMetaN">Livros para ler em '+ano+'</label><input id="livMetaN" type="number" min="1" max="200" inputmode="numeric" placeholder="Ex.: 12" style="width:6rem"><button type="button" class="chip" data-a="livMetaSalvar">Definir meta</button></div></section>';
 const feitos=L.filter(x=>x.pct>=100&&x.fim&&new Date(x.fim).getFullYear()===ano).length;
 const falta=Math.max(0,c.total-feitos);const mesesRest=Math.max(1,12-new Date().getMonth());const ritmo=falta?Math.ceil(falta/mesesRest*10)/10:0;
 return '<section class="tp-card" aria-label="Meta de leitura" style="margin:0 0 8px"><div class="tp-k">Meta de leitura de '+ano+'</div><p style="margin:0.25rem 0 0"><b>'+feitos+' de '+c.total+'</b> livros concluídos · '+(falta?'faltam '+falta+' · ritmo de '+ritmo+' por mês':'meta cumprida!')+'</p><div class="tr-acoes" style="margin:0.25rem 0 0"><button type="button" class="chip" data-a="livMetaSalvar" data-zerar="1">Alterar meta</button></div></section>'}

function livSessoes(){try{const a=JSON.parse(ls.get('liv_sessoes')||'[]');return Array.isArray(a)?a:[]}catch(_){return []}}

function livSessoesSave(a){ls.set('liv_sessoes',JSON.stringify(a.slice(-2000)))}

function livLembreteHtml(){const L=livrosMeta();if(!L.length)return '';const S2=livSessoes();
 if(!S2.length)return '<p class="sub" style="margin:0 0 8px">Toque em "Iniciar sessão de leitura" para registrar sessões e acompanhar o ritmo.</p>';
 const ult=S2.map(x=>x.data).sort().pop();const dias=Math.floor((Date.now()-new Date(ult+'T00:00').getTime())/864e5);
 return dias>=3?'<p class="sub" role="status" style="margin:0 0 8px;font-weight:600">Você não lê há '+dias+' dias.</p>':''}

function livSyncTexto(){if(!msOn())return 'Microsoft não conectada: conecte em Ajustes para sincronizar entre aparelhos.';if(S.livSyncAt)return 'Última sincronização: '+hm(S.livSyncAt)+'.';return 'Ainda não sincronizado nesta sessão.'}

function livMediaPag(S2){const c=S2.filter(s=>s.pag>0);return c.length?c.reduce((t,s)=>t+s.pag,0)/c.length:0}

function livEstimaTxt(x,S2){if(x.pct>=100)return '';if(!x.pg)return 'Número de páginas não informado: sem estimativa.';const media=livMediaPag(S2);if(!media)return 'Continue lendo e registre sessões com a página para calcular uma estimativa.';const falta=x.pg*(1-(x.pct||0)/100);return 'Estimativa: cerca de '+Math.ceil(falta/media)+' dia(s), pelo seu ritmo registrado (uma sessão por dia). Faltam ~'+Math.round(falta)+' págs.'}

function livDest(){try{const a=JSON.parse(ls.get('liv_destaques')||'[]');return Array.isArray(a)?a:[]}catch(_){return []}}

function livDestSave(a){ls.set('liv_destaques',JSON.stringify(a.slice(-1000)))}

function livEstantesBarra(L){const todas=[...new Set(L.flatMap(x=>x.estantes||[]))];if(!todas.length)return '';const f=S.livEstFiltro||'';
 return '<div class="tr-acoes" aria-label="Estantes" style="margin:0 0 0.5rem;flex-wrap:wrap"><button type="button" class="chip" data-a="livEstFiltro" data-e="" aria-pressed="'+(!f)+'">Todas</button>'+todas.map(e=>'<button type="button" class="chip" data-a="livEstFiltro" data-e="'+esc(e)+'" aria-pressed="'+(f===e)+'">'+esc(e)+'</button>').join('')+'</div>'}

function livItemHtml(x,S2){const lendo=S.leitura&&S.leitura.lid===x.id;const k=esc(x.id.slice(0,8));
 const cap=x.capa?'<img src="'+x.capa+'" alt="" width="48" height="66" style="border-radius:0.375rem;object-fit:cover;flex:none">':'<span aria-hidden="true" style="width:3rem;height:4.125rem;border-radius:0.375rem;background:var(--row);flex:none"></span>';
 const ctrl=lendo?'<div class="tr-acoes" style="margin:0.25rem 0 0"><span class="sub">Lendo desde '+hm(S.leitura.ini)+'</span><label class="sr" for="livPag'+k+'">Página em que parou</label><input id="livPag'+k+'" type="number" min="0" inputmode="numeric" placeholder="página" style="width:5.5rem"><button type="button" class="chip" data-a="livParar" data-id="'+esc(x.id)+'">Salvar sessão</button><button type="button" class="chip" data-a="livCancelar">Cancelar</button></div>':'<div class="tr-acoes" style="margin:0.25rem 0 0"><button type="button" class="chip" data-a="livIniciar" data-id="'+esc(x.id)+'">Iniciar sessão de leitura</button><span class="sub" style="font-size:0.75rem">Também serve para registrar leituras feitas fora do painel.</span></div>';
 const campos='<div class="tr-form" style="margin:0.25rem 0 0"><label>Série<input type="text" maxlength="60" value="'+esc(x.serie||'')+'" data-a="livSerie" data-id="'+esc(x.id)+'"></label><label>Ordem<input type="number" min="1" value="'+(x.ordem||'')+'" data-a="livOrdem" data-id="'+esc(x.id)+'" style="width:5rem"></label><label>Estantes (vírgula)<input type="text" maxlength="120" value="'+esc((x.estantes||[]).join(', '))+'" data-a="livEst" data-id="'+esc(x.id)+'"></label></div>';
 return '<li class="svd" style="display:flex;gap:0.625rem;align-items:flex-start;padding:0.625rem 0;flex-wrap:wrap">'+cap+'<span class="grow" style="min-width:0;flex:1 1 12rem"><b style="display:block;overflow-wrap:anywhere">'+esc(x.t)+'</b><span class="sub">'+esc(x.a)+' · '+(x.pct||0)+'% lido'+(x.pg?' · '+x.pg+' págs':' (estimativa)')+'</span><span class="sub" style="display:block;font-size:0.8125rem">'+esc(livEstimaTxt(x,S2))+'</span><span class="sub" id="livst'+k+'" style="display:block;font-size:0.75rem"></span>'+ctrl+campos+'</span><div style="display:flex;flex-direction:column;gap:0.375rem"><button type="button" class="chip" data-a="livAbrir" data-id="'+esc(x.id)+'">Abrir livro</button><button type="button" class="chip" data-a="livMd" data-id="'+esc(x.id)+'">Exportar (.md)</button><button type="button" class="chip" data-a="livConcluir" data-id="'+esc(x.id)+'">Marcar como concluído</button><button type="button" class="chip" data-a="livRemover" data-id="'+esc(x.id)+'" aria-label="Remover '+esc(x.t)+'">Remover</button></div></li>'}

function livListaHtml(L){if(!L.length)return '<p class="sub">Sua biblioteca está vazia. Adicione um arquivo EPUB ou PDF para ler no painel. Você também pode pesquisar um livro para registrar seus dados.</p>';
 const S2=livSessoes();const f=S.livEstFiltro||'';
 const ord=[...L].sort((a,b)=>String(a.serie||'').localeCompare(String(b.serie||''))||((a.ordem||0)-(b.ordem||0))||String(a.t).localeCompare(String(b.t)));
 const vis=ord.filter(x=>!f||(x.estantes||[]).includes(f));
 let saida='',serieAtual='';
 vis.forEach(x=>{const sr=x.serie||'';if(sr!==serieAtual){serieAtual=sr;if(sr){const g=vis.filter(y=>(y.serie||'')===sr);saida+='<li class="sub" role="presentation" style="list-style:none;margin-top:0.5rem"><b>Série: '+esc(sr)+'</b> · '+g.filter(y=>y.pct>=100).length+' de '+g.length+' concluídos</li>'}}
  saida+=livItemHtml(x,S2)});
 return livEstantesBarra(L)+(saida?'<ul class="svlist">'+saida+'</ul>':'<p class="sub">Nenhum livro nesta estante.</p>')}

function livDestHtml(){const L=livrosMeta();const D=livDest();const tags=[...new Set(D.map(d=>d.tag).filter(Boolean))];const f=S.livTagFiltro||'';const q=livNorm(S.livBuscaDest||'');
 const lista=D.map((d,i)=>[d,i]).filter(([d])=>(!f||d.tag===f)&&(!q||livNorm(d.texto+' '+(d.tag||'')).includes(q)));
 const opts='<option value="">Escolha o livro</option>'+L.map(x=>'<option value="'+esc(x.id)+'">'+esc(x.t)+'</option>').join('');
 return '<section class="tp-card" aria-label="Destaques e citações" style="margin:0.75rem 0 8px"><div class="tp-k">Destaques e citações</div>'+
  '<div class="tr-form" style="margin:0.5rem 0"><label>Trecho<textarea id="destTexto" rows="2" maxlength="600"></textarea></label><label>Livro<select id="destLivro">'+opts+'</select></label><label>Página<input id="destPag" type="number" min="0" style="width:6rem"></label><label>Cor<select id="destCor">'+Object.keys(LIV_CORES).map(c=>'<option value="'+c+'">'+c+'</option>').join('')+'</select></label><label>Tag<input id="destTag" type="text" maxlength="30" placeholder="conceito, citar, dúvida"></label></div>'+
  '<div class="tr-acoes" style="margin:0 0 0.5rem"><button type="button" class="chip" data-a="livDestSalvar">Salvar destaque</button></div>'+
  '<div class="tr-form" style="margin:0 0 0.5rem"><label>Buscar nos destaques<input type="search" value="'+esc(S.livBuscaDest||'')+'" data-a="livBuscaDest"></label><label>Filtrar por tag<select data-a="livTagFiltro"><option value="">Todas</option>'+tags.map(t=>'<option value="'+esc(t)+'"'+(t===f?' selected':'')+'>'+esc(t)+'</option>').join('')+'</select></label></div>'+
  (lista.length?'<ul class="svlist">'+lista.map(([d,i])=>{const li=L.find(x=>x.id===d.lid);return '<li style="border-left:4px solid '+(LIV_CORES[d.cor]||'#999')+';padding:0.4rem 0 0.4rem 0.6rem;margin:0.25rem 0;list-style:none"><blockquote style="margin:0;overflow-wrap:anywhere">'+esc(d.texto)+'</blockquote><p class="sub" style="margin:0.25rem 0">'+esc(li?li.t:'Livro removido')+(d.pag?' · pág. '+d.pag:'')+(d.tag?' · #'+esc(d.tag):'')+'</p><div class="tr-acoes" style="margin:0"><button type="button" class="chip" data-a="livDestTarefa" data-i="'+i+'">Virar tarefa</button><button type="button" class="chip" data-a="livDestDel" data-i="'+i+'">Remover</button></div></li>'}).join('')+'</ul>':'<p class="sub">Nenhum destaque'+(f||q?' para este filtro':' ainda')+'.</p>')+'</section>'}

function livMd(id){const x=livrosMeta().find(y=>y.id===id);if(!x)return;const D=livDest().filter(d=>d.lid===id);
 let md='# '+x.t+'\n\n'+(x.a?'*'+x.a+'*\n\n':'')+(D.length?'':'_Sem destaques._\n');
 D.forEach(d=>{md+='> '+String(d.texto).replace(/\n/g,' ')+'\n\n— '+(d.pag?'p. '+d.pag+' · ':'')+(d.tag?'#'+d.tag+' · ':'')+'cor: '+d.cor+'\n\n'});
 const blob=new Blob([md],{type:'text/markdown'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=(livNorm(x.t).replace(/ /g,'-')||'livro').slice(0,60)+'.md';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1000);say('Arquivo Markdown gerado')}

function musFundo(){return 'background:var(--app-bg,#f5f5f7)'}

function musCarregarPl(){if(!S.tok||S.musPlAt)return;S.musPlAt=Date.now();spApi('/me/playlists?limit=50').then(r=>{if(r&&Array.isArray(r.items)){S.musPl=r.items.filter(Boolean);if(S.tab==='music')view()}else{S.musPl=[];if(S.tab==='music')view()}})}

async function musCarregarRec(){if(!S.tok||S.musRecAt)return;S.musRecAt=Date.now();const r=await spApi('/me/player/recently-played?limit=50');
 if(!r||!Array.isArray(r.items)){S.musRec=[];if(S.tab==='music')view();return}
 const ids=[];r.items.forEach(it=>{const c=it&&it.context;if(c&&c.type==='playlist'){const id=String(c.uri||'').split(':').pop();if(id&&!ids.some(x=>x.id===id))ids.push({id,uri:c.uri})}});
 const out=[];for(const x of ids.slice(0,8)){const p=await spApi('/playlists/'+x.id+'?fields=id,name,uri,images');if(p&&p.name)out.push({id:x.id,name:p.name,uri:x.uri,img:(p.images&&p.images[0]&&p.images[0].url)||''})}
 S.musRec=out;if(S.tab==='music')view()}

async function musCarregarFaixas(id,kind){S.musFaixas=S.musFaixas||{};if(S.musFaixas[id])return;const path=kind==='album'?'/albums/'+id+'/tracks?limit=50':'/playlists/'+id+'/tracks?limit=100';const r=await spApi(path);
 S.musFaixas[id]=(r&&Array.isArray(r.items))?r.items.map(x=>x&&(x.track||x)).filter(t=>t&&t.uri):[]}

function musCapaUrl(o){return (o&&o.album&&o.album.images&&o.album.images[0]&&o.album.images[0].url)||(o&&o.images&&o.images[0]&&o.images[0].url)||''}

function spPer(){return S.spTopPer||'short_term'}

function spRotuloPer(){return {short_term:'últimas 4 semanas',medium_term:'últimos 6 meses',long_term:'todo o período'}[spPer()]||'últimas 4 semanas'}

function spSeletorPer(){const op=[['short_term','4 semanas'],['medium_term','6 meses'],['long_term','Todo o período']];return '<div class="sp-per" role="group" aria-label="Período dos mais ouvidos" style="display:flex;gap:6px;flex-wrap:wrap;margin:0 0 8px">'+op.map(([k,l])=>'<button type="button" class="chip" data-a="spTopPer" data-p="'+k+'" aria-pressed="'+(spPer()===k)+'">'+l+'</button>').join('')+'</div>'}

function spIdDoUri(u){return String(u||'').split(':').pop()}

function musExtraBtns(){const on=!!(S.m&&S.m.liked);return musIcoBtn('musCurtirAtalho',on?'Descurtir':'Curtir',musIcone('<path d="M12 21s-7-4.6-9-9a5 5 0 0 1 9-3 5 5 0 0 1 9 3c-2 4.4-9 9-9 9z"'+(on?' fill="currentColor"':'')+'/>'))+musIcoBtn('musCompAtalho','Compartilhar',musIcone('<path d="M4 12v7h16v-7M12 3v12M8 7l4-4 4 4"/>'))+musIcoBtn('musRadioAtalho','Ir para rádio',musIcone('<circle cx="12" cy="12" r="2"/><path d="M4.9 19.1a10 10 0 0 1 0-14.2M19.1 4.9a10 10 0 0 1 0 14.2M7.8 16.2a6 6 0 0 1 0-8.4M16.2 7.8a6 6 0 0 1 0 8.4"/>'))}

async function musCurtirAtual(){const uri=S.m&&S.m.uri;if(!uri){say('Nenhuma faixa tocando');return}const on=!!S.m.liked;const r=await spApi('/me/library?uris='+encodeURIComponent(uri),{method:on?'DELETE':'PUT'});if(r===null&&S.err&&S.err!==0){say(S.err===403?'Reconecte o Spotify em Ajustes':'Não foi possível atualizar as curtidas');return}S.m.liked=!on;say(on?'Removida das curtidas':'Adicionada às curtidas');spPaint()}

async function musCompartilharAtual(){const uri=S.m&&S.m.uri;if(!uri){say('Nenhuma faixa tocando');return}const p=String(uri).split(':');const url='https://open.spotify.com/'+(p[1]||'track')+'/'+(p[2]||'');if(navigator.share){try{await navigator.share({title:'Spotify',url});return}catch(e){if(e&&e.name==='AbortError')return}}try{await navigator.clipboard.writeText(url);say('Link copiado')}catch(_){say(url)}}

async function musPlNova(){const nome=String(prompt('Nome da nova playlist:')||'').trim();if(!nome)return;const r=await spApi('/me/playlists',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:nome.slice(0,100),public:false})});if(!(r&&r.id)){say(S.err===403?'Reconecte o Spotify em Ajustes para criar playlists':'Não foi possível criar a playlist');return}say('Playlist criada: '+nome);S.musPl=null;S.musPlAt=0;musCarregarPl();if(S.tab==='music')view()}

async function musPodSeguir(id,seguir){if(!id)return;const r=await spApi('/me/shows?ids='+encodeURIComponent(id),{method:seguir?'PUT':'DELETE'});if(r===null&&S.err&&S.err!==0){say('Não foi possível atualizar o podcast');return}say(seguir?'Seguindo o podcast':'Podcast removido da lista');S.musPodRes=null;S.musLibAt=S.musLibAt||{};S.musLibAt.podcasts=0;if(S.tab==='music')view()}

async function musPodBusca(){const q=String(prompt('Nome do podcast para seguir:')||'').trim();if(!q)return;const r=await spApi('/search?type=show&limit=10&q='+encodeURIComponent(q));const itens=(r&&r.shows&&Array.isArray(r.shows.items))?r.shows.items.filter(Boolean):[];if(!itens.length){say('Nenhum podcast encontrado');return}S.musPodRes=itens.map(s=>({id:s.id,n:s.name,img:(s.images&&s.images[0]&&s.images[0].url)||'',sub:s.publisher||'',uri:s.uri,kind:'showRes',_lib:true}));S.musLibAt=S.musLibAt||{};S.musLibAt.podcasts=0;if(S.tab==='music')view()}

async function musAcaoExtra(a,t){if(a==='musCurtirAtalho')return musCurtirAtual();if(a==='musCompAtalho')return musCompartilharAtual();if(a==='musPlNova')return musPlNova();if(a==='musPodBusca')return musPodBusca();if(a==='musPodSeguir')return musPodSeguir(t.dataset.id,true);if(a==='musPodDeixar')return musPodSeguir(t.dataset.id,false);if(a==='spTopPer'){S.spTopPer=t.dataset.p;return spTopLoad()}}

async function musLoaderExtra(sec){
 if(sec==='novos'){const r=await spApi('/browse/new-releases?limit=30');return (r&&r.albums&&Array.isArray(r.albums.items))?r.albums.items.filter(Boolean).map(a=>({id:a.id,n:a.name,img:(a.images&&a.images[0]&&a.images[0].url)||'',sub:(a.artists||[]).map(q=>q.name).join(', '),uri:a.uri,kind:'album',_lib:true})):null}
 if(sec==='podcasts'){const r=await spApi('/me/shows?limit=50');const salvos=(r&&Array.isArray(r.items))?r.items.map(x=>x&&x.show).filter(Boolean).map(s=>({id:s.id,n:s.name,img:(s.images&&s.images[0]&&s.images[0].url)||'',sub:s.publisher||'',uri:s.uri,kind:'show',_lib:true})):[];return [{id:'busca',kind:'podBusca',n:'Buscar podcast',sub:'Encontrar e seguir',_lib:true}].concat(S.musPodRes||[],salvos)}
 if(sec==='estatisticas'){const r=await spApi('/me/player/recently-played?limit=50');const faixas=(r&&Array.isArray(r.items))?r.items.map(x=>x&&x.track).filter(Boolean):[];if(!faixas.length)return [{id:'vazio',kind:'stat',n:'Sem dados',sub:'Ouça faixas no Spotify para ver as estatísticas.',_lib:true}];const arts={};let ms=0;faixas.forEach(t=>{ms+=(+t.duration_ms)||0;const a=(t.artists&&t.artists[0]&&t.artists[0].name)||'Desconhecido';arts[a]=(arts[a]||0)+1});const tops=Object.entries(arts).sort((x,y)=>y[1]-x[1]);const h=Math.floor(ms/3600000),mi=Math.round((ms%3600000)/60000);const out=[{id:'e1',kind:'stat',n:faixas.length+' faixas',sub:'nas últimas reproduções',_lib:true},{id:'e2',kind:'stat',n:h+' h '+mi+' min',sub:'tempo estimado',_lib:true},{id:'e3',kind:'stat',n:tops.length+' artistas',sub:'diferentes',_lib:true}];tops.slice(0,5).forEach(([nm,c],i)=>out.push({id:'ea'+i,kind:'stat',n:(i+1)+'. '+nm,sub:c+(c===1?' faixa':' faixas'),_lib:true}));return out}
 return null}

function musLibExtraHtml(x){
 if(!x||!x._lib)return null;
 const img=x.img?' style="background-image:url(\''+esc(x.img)+'\')"':'';
 const capa='<span class="mus-capa"'+img+'></span>';
 if(x.kind==='nova')return '<button type="button" class="mus-card mus-card-acao" data-a="musPlNova"><span class="mus-capa mus-capa-acao" aria-hidden="true">+</span><b>'+esc(x.n)+'</b><span class="sub">'+esc(x.sub||'')+'</span></button>';
 if(x.kind==='podBusca')return '<button type="button" class="mus-card" data-a="musPodBusca">'+capa+'<b>'+esc(x.n)+'</b><span class="sub">'+esc(x.sub||'')+'</span></button>';
 if(x.kind==='show'||x.kind==='showRes'){const id=esc(x.id);const acao=x.kind==='show'?'<button type="button" class="chip" data-a="musPodDeixar" data-id="'+id+'">Deixar de seguir</button>':'<button type="button" class="chip" data-a="musPodSeguir" data-id="'+id+'">Seguir</button>';return '<div class="mus-card" role="group" aria-label="'+esc(x.n)+'">'+capa+'<b>'+esc(x.n)+'</b><span class="sub">'+esc(x.sub||'')+'</span><span style="display:flex;gap:6px;flex-wrap:wrap;margin-top:4px"><a class="chip" href="https://open.spotify.com/show/'+encodeURIComponent(x.id)+'" target="_blank" rel="noopener" aria-label="Abrir '+esc(x.n)+' no Spotify">Abrir no Spotify</a>'+acao+'</span></div>'}
 if(x.kind==='stat')return '<div class="mus-card" role="status">'+capa+'<b>'+esc(x.n)+'</b><span class="sub">'+esc(x.sub||'')+'</span></div>';
 return null}

async function spEstCarregar(){
 if(!S.tok||S.spEstBusy)return;
 if(S.spEst&&Date.now()-S.spEst.at<300000)return;
 S.spEstBusy=true;
 const erros=[];
 const passo=async(nome,path)=>{S.err=0;const r=await spApi(path);if(S.err&&S.err!==0){erros.push(nome+': erro '+S.err);return null}return r};
 const rp=await passo('ouvidas recentemente','/me/player/recently-played?limit=50');
 const rec=[];((rp&&rp.items)||[]).forEach(it=>{const a=it&&it.track&&it.track.artists&&it.track.artists[0];if(a&&a.id&&!rec.some(x=>x.id===a.id)&&rec.length<8)rec.push(a)});
 const tp=await passo('artistas mais ouvidos','/me/top/artists?time_range=short_term&limit=8');
 const top=((tp&&tp.items)||[]).filter(a=>a&&a.id).slice(0,8);
 const estacao=a=>({name:a.name,sub:'Estação de artista',ctx:'spotify:artist:'+a.id,img:(a.images&&a.images[0]&&a.images[0].url)||''});
 const paradas=SP_PARADAS.map(([nome,id,sub])=>({name:nome,sub:sub,ctx:'spotify:playlist:'+id,img:''}));
 S.spEst={at:Date.now(),erros:erros,grupos:[
   {t:'Com base no que você ouviu recentemente',itens:rec.map(estacao)},
   {t:'Estações recomendadas',itens:top.map(estacao)},
   {t:'Estações de rádio popular',itens:paradas.slice(0,1)},
   {t:'Paradas: Top 50 Brasil e Global',itens:paradas.slice(1)}
 ]};
 S.spEstBusy=false;
}

function spEstHtml(){
 const e=S.spEst;if(!e)return '';
 const linha=g=>'<div class="sp-est-grupo"><h3 class="sp-est-tit">'+esc(g.t)+'</h3>'+(g.itens.length?'<div class="sp-est-linha">'+g.itens.map(c=>'<div class="sp-est-card"><span class="sp-est-capa"'+(c.img?' style="background-image:url(\''+esc(c.img)+'\')"':'')+'></span><b>'+esc(c.name)+'</b><span class="sub">'+esc(c.sub)+'</span><button type="button" class="chip" data-a="spEstTocar" data-ctx="'+esc(c.ctx)+'">Tocar</button></div>').join('')+'</div>':'<p class="sub">Sem resultados.</p>')+'</div>';
 return '<h2 class="sp-est-h">Estações e paradas</h2>'+e.grupos.map(linha).join('')+(e.erros.length?'<p class="sub">Detalhes: '+esc(e.erros.join('; '))+'</p>':'');
}

function musMenuHtml(){const sec=S.musSec||'playlists';const q=livNorm(S.musBusca||'');
const icoM=(d)=>'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'+d+'</svg>';
 const ICM={novos:icoM('<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M12 8v8M8 12h8\"/>'),podcasts:icoM('<circle cx=\"12\" cy=\"12\" r=\"3\"/><path d=\"M7 12a5 5 0 0 1 10 0M4 12a8 8 0 0 1 16 0\"/>'),estatisticas:icoM('<path d=\"M4 20V10M10 20V4M16 20v-7M22 20H2\"/>'),adicionadas:icoM('<circle cx="12" cy="12" r="9"/><path d="M12 8v4l2 2"/>'),albuns:icoM('<rect x="4" y="4" width="16" height="16" rx="2"/><circle cx="12" cy="12" r="3"/>'),musicas:icoM('<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>'),artistas:icoM('<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>'),playlists:icoM('<path d="M4 6h12M4 12h12M4 18h8"/><path d="M18 15v6M15 18h6"/>'),recentes:icoM('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),fila:icoM('<path d="M4 6h16M4 12h10M4 18h7"/><path d="M17 14l4 3-4 3z"/>')};
 const nav=[['adicionadas','Adicionadas'],['albuns','Álbuns'],['musicas','Músicas'],['artistas','Artistas'],['playlists','Playlists'],['podcasts','Podcasts'],['novos','Novidades'],['recentes','Tocadas recentemente'],['estatisticas','Estatísticas'],['fila','Fila']].map(([k,l])=>'<button type="button" class="mus-nav'+(sec===k||(sec==="faixas"&&k==="playlists")?' on':'')+'" data-a="musSec" data-s="'+k+'"'+(sec===k?' aria-current="true"':'')+'><span class="mus-nav-ic">'+ICM[k]+'</span><span class="mus-nav-tx">'+l+'</span></button>').join('');
 let corpo='';
 if(sec==='faixas'){const lista=(S.musFaixas||{})[S.musPlId];
   if(!lista){if(S.tok)musCarregarFaixas(S.musPlId,S.musPlKind||'playlist').then(()=>{if(S.tab==='music')view()});corpo='<p class="sub">Carregando faixas…</p>'}
   else corpo=musAlbumCab()+'<button type="button" class="chip" data-a="musVoltar">‹ Voltar às playlists</button><ul class="mus-lista">'+(lista.length?lista.map((t,k)=>'<li><button type="button" class="mus-faixa" data-a="musTocarFaixa" data-k="'+k+'" data-uri="'+esc(S.musPlCtx||'')+'"><b>'+esc(t.name)+'</b><span class="sub">'+esc((t.artists||[]).map(a=>a.name).join(', '))+'</span></button></li>').join(''):'<li class="sub">Esta playlist não tem faixas disponíveis.</li>')+'</ul>'}
 else{let itens=[],vazio='';
   if(sec==='playlists'){musCarregarPl();itens=[{id:'nova',kind:'nova',_lib:true,n:'Nova playlist',img:'',sub:'Criar uma playlist',uri:''},{id:'curtidas',n:'Músicas curtidas',img:'',sub:'Suas faixas curtidas',uri:''}].concat((S.musPl||[]).map(p=>({id:p.id,n:p.name,img:(p.images&&p.images[0]&&p.images[0].url)||'',sub:((p.tracks&&p.tracks.total)?(p.tracks.total+' faixas'):''),uri:p.uri})));vazio=!S.tok?'Conecte o Spotify para ver suas playlists.':(S.musPl?'Você ainda não tem playlists.':'Carregando playlists…')}
   else if(sec==='recentes'){musCarregarRec();itens=(S.musRec||[]).map(p=>({id:p.id,n:p.name,img:p.img||'',sub:'Tocada recentemente',uri:p.uri}));vazio=!S.tok?'Conecte o Spotify para ver o histórico.':(S.musRec?'Nenhuma playlist tocada recentemente.':'Carregando…')}
   else if(['albuns','adicionadas','artistas','musicas','novos','podcasts','estatisticas'].includes(sec)){musLibCarregar(sec);const lib=(S.musLib||{})[sec];const erro=(S.musLibErr||{})[sec];itens=(lib||[]).map(x=>Object.assign({},x,{_lib:true}));vazio=!S.tok?'Conecte o Spotify para ver sua biblioteca.':(lib===undefined?'Carregando…':(erro?'Não foi possível carregar agora. Tente novamente.':'Nada salvo nesta seção.'))}
   else {itens=(S.queue||[]).map((t,k)=>({id:String(k),n:t.name,img:musCapaUrl(t),sub:(t.artists||[]).map(a=>a.name).join(', '),uri:t.uri,faixa:true}));vazio=!S.tok?'Conecte o Spotify para ver a fila.':'A fila está vazia.'}
   const vis=itens.filter(x=>!q||livNorm(x.n).includes(q)).sort(musCmp(S.musOrd||'padrao'));
   corpo='<p class="sub" style="margin:0 0 0.4rem">'+vis.length+' '+({fila:'faixa(s) na fila',albuns:'álbum(ns)',adicionadas:'álbum(ns)',musicas:'faixa(s)',artistas:'artista(s)'}[sec]||'playlist(s)')+'</p><div class="mus-top">'+musOrdemHtml()+'<label class="sr" for="musBuscaQ">Filtrar esta lista</label><input id="musBuscaQ" type="search" value="'+esc(S.musBusca||'')+'" placeholder="Filtrar esta lista" data-a="musBusca"></div><div class="mus-grid">'+(vis.length?vis.map(x=>x._lib?musLibItemHtml(x):'<button type="button" class="mus-card" data-a="'+(x.faixa?'musFaixaFila':'musAbrirPl')+'" data-id="'+esc(x.id)+'" data-uri="'+esc(x.uri||'')+'"><span class="mus-capa"'+(x.img?' style="background-image:url(\''+esc(x.img)+'\')"':'')+' aria-hidden="true"></span><b>'+esc(x.n)+'</b><span class="sub">'+esc(x.sub)+'</span></button>').join(''):'<p class="sub">'+esc(vazio)+'</p>')+'</div>'}
 const titulo={adicionadas:'Recentemente adicionadas',albuns:'Álbuns',musicas:'Músicas',artistas:'Artistas',playlists:'Minhas playlists',recentes:'Ouvidas recentemente',fila:'Fila de reprodução',faixas:'Faixas'}[sec]||'';
 return '<div class="mus-menu"><aside class="mus-glass mus-side" aria-label="Biblioteca"><h2 class="mus-h">Biblioteca</h2><nav class="mus-navs">'+nav+'</nav></aside><section class="mus-glass mus-main" aria-label="'+esc(titulo)+'"><h3 class="mus-h">'+esc(titulo)+'</h3>'+corpo+'</section></div>'}

function musIcone(path){return '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'+path+'</svg>'}

function musIcoBtn(a,rotulo,icone){return '<button type="button" class="chip mus-ico" data-a="'+a+'" aria-label="'+rotulo+'" title="'+rotulo+'">'+icone+'</button>'}

function musPontosIcone(){return musIcone('<circle cx="5" cy="12" r="1.6" fill="currentColor"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/><circle cx="19" cy="12" r="1.6" fill="currentColor"/>')}

function musBarraHtml(tr,m){const pct=(tr.d?m.pos/tr.d*100:0).toFixed(1);return '<div class="mus-bar" role="region" aria-label="Reprodução"><button type="button" class="mus-barra-capa" data-a="musPlayer" aria-label="Abrir tela de reprodução">'+(tr.img?'<span style="background-image:url(\''+esc(tr.img)+'\')" aria-hidden="true"></span>':'')+'</button><div class="mus-barra-txt"><b>'+esc(tr.t||'Nada tocando')+'</b><span class="sub">'+esc(tr.a||'')+'</span><button type="button" class="mus-ponto" data-a="musMaisAtalho" aria-label="Mais opções" title="Mais opções">'+musPontosIcone()+'</button></div><div class="mus-barra-ctl"><button class="ib" data-a="prev" aria-label="Faixa anterior">'+ic('prev')+'</button><button class="ib big" data-a="play" aria-label="'+(m.play?'Pausar':'Tocar')+'">'+ic(m.play?'pause':'play')+'</button><button class="ib" data-a="next" aria-label="Próxima faixa">'+ic('next')+'</button></div>'+musExtraBtns()+musIcoBtn('musLetraAtalho','Letra',musIcone('<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.2A8 8 0 1 1 21 12z"/>'))+musIcoBtn('musFilaAtalho','Fila',musIcone('<path d="M4 6h12M4 12h12M4 18h8"/><path d="M17 15v6M14 18h6"/>'))+'<button type="button" class="mus-vol" data-a="musMaisAtalho" aria-label="Volume e mais opções" title="Volume e mais opções"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M11 5L6 9H2v6h4l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/></svg></button><span class="mus-tempo" aria-live="off"><span id="mpos">' + fmt(m.pos||0) + '</span> / <span id="mdur">' + fmt(tr.d||0) + '</span></span><div class="mus-barra-prog" id="mbarprog" title="Toque para ir a outra posição da faixa"><span style="width:'+pct+'%"></span></div></div>'}

function musDots(t){return ''}

function musicoHtml(){const m=S.m,tr=m.list[m.i]||{t:'',a:'',al:'',d:0,img:''};
 const tela=S.musTela||'menu';const corpo=tela==='player'?musPlayerHtml():tela==='artista'?musArtistaHtml():musMenuHtml();
 return '<section class="npc mus-root" aria-label="Música" style="'+musFundo()+'"><div class="mus-fundo-ctl"><label class="chip mus-fundo-btn">Imagem de fundo<input id="musBgFile" type="file" accept="image/*" class="sr"></label>'+(S.musBgImg||ls.get('mus_bg')?'<button type="button" class="chip" data-a="musBgRemover">Usar fundo automático</button>':'')+'</div>'+(S.tok?'':'<div class="sp-box" role="note" style="margin:0 0 0.6rem"><b>Modo de demonstração</b><p class="sub" style="margin:0.25rem 0">Conecte o Spotify para ouvir e controlar suas músicas.</p></div>')+corpo+spDev()+spBox()+musBarraHtml(tr,m)+musDots(tela)+'</section>'}

async function musLibCarregar(sec){S.musLib=S.musLib||{};S.musLibAt=S.musLibAt||{};if(!S.tok||S.musLibAt[sec])return;S.musLibAt[sec]=Date.now();
 let r=null,lista=[];
 if(sec==='albuns'){r=await spApi('/me/albums?limit=50');lista=(r&&Array.isArray(r.items))?r.items.map(x=>x&&x.album).filter(Boolean).map(a=>({id:a.id,n:a.name,img:(a.images&&a.images[0]&&a.images[0].url)||'',sub:(a.artists||[]).map(q=>q.name).join(', '),uri:a.uri,kind:'album'})):null}
 else if(sec==='adicionadas'){r=await spApi('/me/albums?limit=20');lista=(r&&Array.isArray(r.items))?r.items.map(x=>x&&x.album).filter(Boolean).map(a=>({id:a.id,n:a.name,img:(a.images&&a.images[0]&&a.images[0].url)||'',sub:(a.artists||[]).map(q=>q.name).join(', '),uri:a.uri,kind:'album'})):null}
 else if(sec==='novos'||sec==='podcasts'||sec==='estatisticas'){lista=await musLoaderExtra(sec)}  else if(sec==='artistas'){r=await spApi('/me/following?type=artist&limit=50');lista=(r&&r.artists&&Array.isArray(r.artists.items))?r.artists.items.filter(Boolean).map(a=>({id:a.id,n:a.name,img:(a.images&&a.images[0]&&a.images[0].url)||'',sub:'Artista',uri:a.uri,kind:'artist'})):null}
 else if(sec==='musicas'){let todos=[],url='/me/tracks?limit=50',pag=0;do{r=await spApi(url);if(!r||!Array.isArray(r.items))break;todos=todos.concat(r.items);url=r.next?r.next.replace('https://api.spotify.com/v1',''):null;pag++}while(url&&pag<100);lista=todos.length?todos.map(x=>x&&x.track).filter(t=>t&&t.uri).map(t=>({id:t.id||t.uri,n:t.name,img:musCapaUrl(t),sub:(t.artists||[]).map(q=>q.name).join(', '),uri:t.uri,kind:'track'})):null}
 S.musLib[sec]=lista||[];S.musLibErr=S.musLibErr||{};S.musLibErr[sec]=!lista;if(S.tab==='music')view()}

function musLibItemHtml(x){const ex=musLibExtraHtml(x);if(ex!==null)return ex;if(x.kind==='track')return '<button type="button" class="mus-card" data-a="musFaixaFila" data-uri="'+esc(x.uri)+'"><span class="mus-capa"'+(x.img?' style="background-image:url(\''+esc(x.img)+'\')"':'')+' aria-hidden="true"></span><b>'+esc(x.n)+'</b><span class="sub">'+esc(x.sub)+'</span></button>';
 if(x.kind==='artist')return '<button type="button" class="mus-card" data-a="musArtista" data-id="'+esc(x.id)+'"><span class="mus-capa mus-capa-redonda"'+(x.img?' style="background-image:url(\''+esc(x.img)+'\')"':'')+' aria-hidden="true"></span><b>'+esc(x.n)+'</b><span class="sub">'+esc(x.sub)+'</span></button>';
 return '<button type="button" class="mus-card" data-a="musAbrirItem" data-id="'+esc(x.id)+'" data-uri="'+esc(x.uri)+'" data-kind="album"><span class="mus-capa"'+(x.img?' style="background-image:url(\''+esc(x.img)+'\')"':'')+' aria-hidden="true"></span><b>'+esc(x.n)+'</b><span class="sub">'+esc(x.sub)+'</span></button>'}

function metasLista(){try{const a=JSON.parse(ls.get('metas_2027')||'[]');return Array.isArray(a)?a:[]}catch(_){return []}}

function metasSalvar(a){ls.set('metas_2027',JSON.stringify(a.slice(0,300)))}

function datasLista(){try{const a=JSON.parse(ls.get('datas_esp')||'[]');return Array.isArray(a)?a:[]}catch(_){return []}}

function datasSalvar(a){ls.set('datas_esp',JSON.stringify(a.slice(0,200)))}

function hojeKey(){const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}

function diaDif(aKey,bKey){const [ya,ma,da]=aKey.split('-').map(Number),[yb,mb,db]=bKey.split('-').map(Number);return Math.round((Date.UTC(yb,mb-1,db)-Date.UTC(ya,ma-1,da))/864e5)}

function dataProxima(e){const hoje=hojeKey();if(!e.anual)return e.d;const [,m,d]=e.d.split('-');const ano=hoje.slice(0,4);let c=ano+'-'+m+'-'+d;if(diaDif(hoje,c)<0)c=(+ano+1)+'-'+m+'-'+d;return c}

function dataBr(k){const [y,m,d]=k.split('-');return d+'/'+m+'/'+y}

function contagemTxt(dias){if(dias>0)return 'Faltam '+dias+(dias===1?' dia':' dias');if(dias===0)return 'É hoje!';return 'Passou há '+(-dias)+(dias===-1?' dia':' dias')}

function datasLembrarTick(){const hoje=hojeKey();const L=datasLista();let mudou=false;
 L.forEach(e=>{if(dataProxima(e)!==hoje||e.ult===hoje)return;e.ult=hoje;mudou=true;const tipo=(DT_TIPOS.find(t=>t[0]===e.tipo)||['',''])[1];
  notifyBg('Hoje: '+e.t,tipo+(e.anual?' (repete todo ano)':''));if(S.tab!=='metas')say('Hoje: '+e.t)});
 if(mudou)datasSalvar(L)}

function metaCardHtml(x){const area=(META_AREAS.find(a=>a[0]===x.area)||['','Outras'])[1];
 return '<li class="meta-card'+(x.done?' feita':'')+'"><div class="meta-top"><b>'+esc(x.t)+'</b><span class="sub">'+esc(area)+(x.alvo?' · meta: '+esc(x.alvo):'')+'</span></div>'+
  '<div class="meta-ctl"><label class="sr" for="mp'+esc(x.id)+'">Progresso de '+esc(x.t)+'</label><input id="mp'+esc(x.id)+'" type="range" min="0" max="100" step="5" value="'+(x.prog||0)+'" data-a="metaProg" data-id="'+esc(x.id)+'" aria-valuetext="'+(x.prog||0)+'%"><span class="sub">'+(x.prog||0)+'%</span></div>'+
  (x.nota?'<p class="sub meta-nota">'+esc(x.nota)+'</p>':'')+
  '<div class="tr-acoes"><button type="button" class="chip" data-a="metaDone" data-id="'+esc(x.id)+'" aria-pressed="'+!!x.done+'">'+(x.done?'✓ Concluída':'Marcar como concluída')+'</button><button type="button" class="chip" data-a="metaDel" data-id="'+esc(x.id)+'" aria-label="Remover meta '+esc(x.t)+'">Remover</button></div></li>'}

function metasView(){const sec=S.metaSec||'metas';const area=S.metaArea||'todas';
 const nav=[['metas','Metas por área'],['datas','Datas especiais']].map(([k,l])=>'<button type="button" class="mus-nav'+(sec===k?' on':'')+'" data-a="metaSec" data-s="'+k+'"'+(sec===k?' aria-current="true"':'')+'><span class="mus-nav-tx">'+l+'</span></button>').join('');
 let corpo='';
 if(sec==='metas'){const L=metasLista();const vis=L.filter(x=>area==='todas'||x.area===area);const feitas=L.filter(x=>x.done).length;const media=L.length?Math.round(L.reduce((t,x)=>t+(x.prog||0),0)/L.length):0;
  const chips='<div class="rad-chips" role="group" aria-label="Filtrar por área">'+[['todas','Todas']].concat(META_AREAS).map(([k,l])=>'<button type="button" class="chip'+(area===k?' on':'')+'" data-a="metaArea" data-g="'+k+'" aria-pressed="'+(area===k)+'">'+esc(l)+'</button>').join('')+'</div>';
  const form='<div class="meta-form"><label>Meta<input id="metaT" type="text" maxlength="80" placeholder="Ex.: Ler 12 livros"></label><label>Área<select id="metaA">'+META_AREAS.map(([k,l])=>'<option value="'+k+'">'+esc(l)+'</option>').join('')+'</select></label><label>Alvo (opcional)<input id="metaAlvo" type="text" maxlength="40" placeholder="Ex.: 12 livros"></label><button type="button" class="chip" data-a="metaAdd">Adicionar meta</button></div>';
  corpo='<h3 class="mus-h">Metas 2027</h3><p class="sub">'+L.length+' metas · '+feitas+' concluídas · progresso médio '+media+'%</p>'+form+chips+(vis.length?'<ul class="meta-lista">'+vis.map(metaCardHtml).join('')+'</ul>':'<p class="sub">'+(L.length?'Nenhuma meta nesta área.':'Nenhuma meta ainda. Adicione a primeira acima.')+'</p>')}
 else{const L=datasLista().map(e=>Object.assign({},e,{prox:dataProxima(e)})).sort((a,b)=>a.prox<b.prox?-1:a.prox>b.prox?1:0);
  const form='<div class="meta-form"><label>Nome<input id="dtNome" type="text" maxlength="60" placeholder="Ex.: Aniversário da Ana"></label><label>Data<input id="dtData" type="date"></label><label>Tipo<select id="dtTipo">'+DT_TIPOS.map(([k,l])=>'<option value="'+k+'">'+esc(l)+'</option>').join('')+'</select></label><label class="meta-chk"><input id="dtAnual" type="checkbox"> Repete todo ano</label><button type="button" class="chip" data-a="dtAdd">Adicionar data</button></div>';
  corpo='<h3 class="mus-h">Datas especiais</h3><p class="sub">Você recebe um aviso no dia de cada data, enquanto o painel estiver aberto.</p>'+form+(L.length?'<ul class="meta-lista">'+L.map(e=>{const dias=diaDif(hojeKey(),e.prox);const tipo=(DT_TIPOS.find(t=>t[0]===e.tipo)||['',''])[1];
    return '<li class="meta-card dt-card'+(dias===0?' hoje':'')+'"><div class="meta-top"><b>'+esc(e.t)+'</b><span class="sub">'+esc(tipo)+' · '+dataBr(e.prox)+(e.anual?' · todo ano':'')+'</span></div><p class="dt-cont"><b>'+esc(contagemTxt(dias))+'</b></p><div class="tr-acoes"><button type="button" class="chip" data-a="dtDel" data-id="'+esc(e.id)+'" aria-label="Remover data '+esc(e.t)+'">Remover</button></div></li>'}).join('')+'</ul>':'<p class="sub">Nenhuma data cadastrada ainda.</p>')}
 return '<section class="mus-root metas-root npc" aria-label="Metas 2027" style="background:linear-gradient(160deg,#1f2a3a 0%,#0b0b0d 100%)"><div class="mus-menu"><aside class="mus-glass mus-side" aria-label="Seções de metas"><h2 class="mus-h">Metas 2027</h2><nav class="mus-navs">'+nav+'</nav></aside><section class="mus-glass mus-main" aria-label="'+(sec==='metas'?'Metas por área':'Datas especiais')+'">'+corpo+'</section></div></section>'}

function focoMMSS(s){const v=Math.max(0,Math.round(s||0));return String(Math.floor(v/60)).padStart(2,'0')+':'+String(v%60).padStart(2,'0')}

function focoHtml(){const p=S.p;const t=S.tasks.find(x=>String(x.id)===String(p.task));const modo=p.mode==='focus'?'Foco':'Pausa';
 return '<section class="mus-root foco-root npc" aria-label="Modo foco" style="background:linear-gradient(160deg,#1d2433 0%,#07080b 100%)"><div class="foco-wrap">'+
  '<p class="sub">Modo foco · '+modo+' · '+(p.done||0)+' ciclo(s) hoje</p>'+
  '<h2 class="foco-tarefa">'+esc(t?t.t:'Nenhuma tarefa escolhida')+'</h2>'+
  (t?'':'<p class="sub">Escolha uma tarefa na aba Pomodoro para acompanhar aqui.</p>')+
  '<p class="foco-tempo" id="focoTempo" aria-live="off">'+focoMMSS(p.left)+'</p>'+
  '<div class="tr-acoes foco-acoes"><button type="button" class="chip big" data-a="pgo" aria-pressed="'+!!p.run+'">'+(p.run?'Pausar':'Iniciar')+'</button><button type="button" class="chip" data-a="prs">Reiniciar</button></div>'+
  '<div class="tr-acoes foco-acoes"><button type="button" class="chip" data-a="focoSair">Sair do modo foco (Esc)</button></div></div></section>'}

function focoIsola(){const v=$('#view');const f=v&&v.querySelector('.foco-root');if(!v||!f)return;[...v.children].forEach(c=>{if(c!==f)c.remove()})}

function focoEsconder(on){[...document.querySelectorAll('#notch button')].forEach(b=>{if(b.closest('#view')||b.id==='focoBtn')return;if(on){b.dataset.focoOculto='1';b.style.display='none'}else if(b.dataset.focoOculto){delete b.dataset.focoOculto;b.style.display=''}})}

function focoLigar(){S.foco=true;const n=document.getElementById('notch');if(n)n.classList.add('modo-foco');focoEsconder(true);view();const h=document.querySelector('#view h2');if(h)h.focus&&h.focus()}

function focoSair(){S.foco=false;const n=document.getElementById('notch');if(n)n.classList.remove('modo-foco');focoEsconder(false);view();const b=document.getElementById('focoBtn');if(b)b.focus()}

function grupoFerr(){return S.tab==='grupo'&&(S.grupoSec||'ferr')==='ferr'}
