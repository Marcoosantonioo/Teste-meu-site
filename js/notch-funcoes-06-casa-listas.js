// Funções de nível superior movidas de notch.js (seções: Casa: listas de compras, estoque doméstico e manutenção recorrente; Modo foco na tela: só a aba atual, sem barra lateral; Tela bloqueada e fones: anterior, próxima, tocar e pausar (Media Session); Clima e localização: feriados (BrasilAPI), OpenFoodFacts, Last.fm, IQAir, rádio e alerta de treino; Ligações: código de barras (Meu dia), filtros de rádio, Last.fm e qualidade do ar; Contas a pagar: lê boleto (código de barras ou linha digitável) e guarda vencimento e valor; Fila offline e mensagens de erro claras; Indicador de sincronização: sincronizado, pendente ou com erro (texto + ícone, não só cor); Indicador de sincronização: ✓ sincronizado · ⏳ pendente · ✕ erro · ⊘ sem internet; Desfazer: aviso com botão por 8 segundos (rádio e Meu dia); Modelos do Meu dia, antecedência das contas, histórico de pagamento, rádio (mais resultados, ordenar, mover); Backup: pré-visualização, exportação parcial. Kanban: filtro por etiqueta e gesto. Música: sugestões de busca; Segurança e acessibilidade: backup cifrado, chaves mascaradas, aviso de armazenamento, histórico de avisos, limite do Pomodoro; Foco: volta ao lugar certo depois de redesenhar a tela (WCAG 2.4.3); Extras: notas (links, etiquetas, modelos, desfazer) e tarefas (prazo, ordenação, histórico, caixa de entrada); Música: histórico de buscas, episódio, artista, audiolivros).
// Só declaram funções; nada executa aqui. Carregado antes de notch.js.
function casaView(){const L=casaLer('compras',[]),E=casaLer('estoque',[]),M=casaLer('manutencao',[]);
 const listas=L.map(l=>'<div class="casa-card"><div class="casa-top"><input data-k="ln" data-id="'+l.id+'" value="'+esc(l.n)+'" aria-label="Nome da lista" class="dia-tit"><div class="dia-acoes"><button type="button" class="chip tr-mini" data-a="cshare" data-id="'+l.id+'" aria-label="Compartilhar lista '+esc(l.n)+'">↗</button><button type="button" class="chip tr-mini" data-a="cdellista" data-id="'+l.id+'" aria-label="Apagar lista '+esc(l.n)+'">×</button></div></div><ul class="casa-lista">'+l.itens.map(it=>'<li><label class="opt row"><input type="checkbox" data-a="citem" data-id="'+l.id+'" data-it="'+it.id+'"'+(it.ok?' checked':'')+'><span'+(it.ok?' style="text-decoration:line-through;opacity:.6"':'')+'>'+esc(it.t)+'</span></label><button type="button" class="chip tr-mini" data-a="cdelitem" data-id="'+l.id+'" data-it="'+it.id+'" aria-label="Remover '+esc(it.t)+'">×</button></li>').join('')+'</ul><form class="tr-acoes" data-form="citem" data-id="'+l.id+'"><input name="it" placeholder="Novo item" aria-label="Novo item em '+esc(l.n)+'" class="dia-sub" style="flex:1"><button type="submit" class="chip">Adicionar</button></form></div>').join('');
 const estoque=E.map(e=>{const baixo=e.qtd<=e.min;return '<li class="casa-est'+(baixo?' baixo':'')+'"><span><b>'+esc(e.t)+'</b>'+(baixo?' <span class="casa-aviso">· acabando</span>':'')+'<br><span class="sub" style="font-size:0.8rem">mínimo '+e.min+'</span></span><span class="casa-q"><button type="button" class="chip tr-mini" data-a="eq" data-id="'+e.id+'" data-d="-1" aria-label="Diminuir '+esc(e.t)+'">−</button><b aria-live="polite">'+e.qtd+'</b><button type="button" class="chip tr-mini" data-a="eq" data-id="'+e.id+'" data-d="1" aria-label="Aumentar '+esc(e.t)+'">+</button><button type="button" class="chip tr-mini" data-a="edel" data-id="'+e.id+'" aria-label="Remover '+esc(e.t)+'">×</button></span></li>'}).join('');
 const manut=M.map(m=>{const d=casaDiasDesde(m.ult);const venc=d===null||d>=m.dias;const prox=d===null?'nunca feito':(m.dias-d>0?'faltam '+(m.dias-d)+' dia(s)':'vencida há '+(d-m.dias)+' dia(s)');return '<li class="casa-est'+(venc?' baixo':'')+'"><span><b>'+esc(m.t)+'</b><br><span class="sub" style="font-size:0.8rem">a cada '+m.dias+' dias · última vez: '+(m.ult||'—')+' · '+prox+'</span></span><span class="casa-q"><button type="button" class="chip" data-a="mfeito" data-id="'+m.id+'">Feito hoje</button><button type="button" class="chip tr-mini" data-a="mdel" data-id="'+m.id+'" aria-label="Remover '+esc(m.t)+'">×</button></span></li>'}).join('');
 return '<h1 class="ttl">Casa</h1><p class="sub tr-intro">Listas de compras, estoque e manutenção da casa. Tudo fica salvo no aparelho e entra no backup.</p>'+
  '<div class="tr-grid"><section class="tr-card"><h2 class="tr-h">Listas de compras</h2>'+(listas||'<p class="sub">Nenhuma lista ainda.</p>')+'<form data-form="clista" class="tr-acoes"><input name="ln" placeholder="Nome da nova lista" aria-label="Nome da nova lista" class="dia-sub" style="flex:1"><button type="submit" class="chip">Criar lista</button></form></section>'+
  '<section class="tr-card"><h2 class="tr-h">Estoque</h2>'+(estoque?'<ul class="casa-lista">'+estoque+'</ul>':'<p class="sub">Nenhum item de estoque.</p>')+'<form data-form="eitem" class="tr-form"><label>Item<input name="t" aria-label="Nome do item de estoque" placeholder="Ex.: Papel higiênico"></label><label>Quantidade<input name="q" type="number" min="0" value="1" aria-label="Quantidade atual"></label><label>Mínimo<input name="m" type="number" min="0" value="1" aria-label="Quantidade mínima"></label><button type="submit" class="chip">Adicionar</button></form></section>'+
  '<section class="tr-card"><h2 class="tr-h">Manutenção da casa</h2>'+(manut?'<ul class="casa-lista">'+manut+'</ul>':'<p class="sub">Nenhuma tarefa de manutenção.</p>')+'<form data-form="mitem" class="tr-form"><label>Tarefa<input name="t" aria-label="Nome da tarefa de manutenção" placeholder="Ex.: Trocar filtro"></label><label>A cada (dias)<input name="d" type="number" min="1" value="30" aria-label="Intervalo em dias"></label><label>Última vez<input name="u" type="date" value="'+feriadoChave(new Date())+'" aria-label="Data da última vez"></label><button type="submit" class="chip">Adicionar</button></form></section></div>'}

function focoAplicar(on){document.documentElement.classList.toggle('focusmode',!!on);ls.set('foco_tela',on?'1':'0');let b=document.getElementById('focoSair');
 if(on&&!b){b=document.createElement('button');b.id='focoSair';b.type='button';b.className='chip';b.dataset.a='focosair';b.textContent='Sair do modo foco';b.style.cssText='position:fixed;top:0.75rem;right:0.75rem;z-index:80';document.body.appendChild(b)}
 if(!on&&b)b.remove()}

function msFonteRadio(){return apresFonte()!=='spotify'||!S.tok}

function msTocando(){return msFonteRadio()?RADIO.radioTocando():!!(S.m&&S.m.play)}

function msMeta(){if(!('mediaSession' in navigator)||typeof MediaMetadata==='undefined')return;
 try{if(msFonteRadio()){const r=RADIO.s.list[RADIO.s.cur];navigator.mediaSession.metadata=new MediaMetadata({title:r?r.n:'Rádio',artist:'Rádio ao vivo',album:'Painel',artwork:r&&r.img?[{src:r.img,sizes:'512x512',type:'image/png'}]:[]})}
  else{const t=S.m&&S.m.list&&S.m.list[S.m.i];if(t)navigator.mediaSession.metadata=new MediaMetadata({title:t.t||'Música',artist:t.a||'Spotify',album:t.al||'',artwork:t.img?[{src:t.img,sizes:'640x640',type:'image/jpeg'}]:[]})}
  navigator.mediaSession.playbackState=msTocando()?'playing':'paused'}catch(_){}}

function msAcoes(){if(!('mediaSession' in navigator))return;const A=navigator.mediaSession;
 const set=(acao,fn)=>{try{A.setActionHandler(acao,fn)}catch(_){}};
 set('play',()=>{if(msFonteRadio()){if(!RADIO.radioTocando())RADIO.rdPlay(RADIO.s.cur)}else if(S.tok)spApi(spPlayPath(),{method:'PUT'})});
 set('pause',()=>{if(msFonteRadio()){if(RADIO.radioTocando())RADIO.rdStop()}else if(S.tok)spApi('/me/player/pause',{method:'PUT'})});
 set('nexttrack',()=>{if(msFonteRadio()){RADIO.rdStep(1);setTimeout(msMeta,300)}else if(S.tok)spApi('/me/player/next',{method:'POST'}).then(()=>setTimeout(msMeta,500))});
 set('previoustrack',()=>{if(msFonteRadio()){RADIO.rdStep(-1);setTimeout(msMeta,300)}else if(S.tok)spApi('/me/player/previous',{method:'POST'}).then(()=>setTimeout(msMeta,500))})}

async function feriadosApiCarregar(ano){let c={};try{c=JSON.parse(ls.get('feriados_api')||'{}')||{}}catch(e){logErr('sync: '+(e&&e.message))}if(c[ano])return c[ano];
 try{const r=await fetch('https://brasilapi.com.br/api/feriados/v1/'+ano);if(!r.ok)return null;const j=await r.json();c[ano]=(j||[]).map(x=>({date:x.date,name:x.name}));ls.set('feriados_api',JSON.stringify(c));return c[ano]}catch(_){return null}}

function feriadosDoAno(ano){try{const c=JSON.parse(ls.get('feriados_api')||'{}')||{};if(c[ano])return c[ano].map(x=>({d:new Date(x.date+'T00:00'),n:x.name}))}catch(_){}return feriadosSP(ano)}

async function offBuscar(codigo){const c=String(codigo||'').replace(/\D/g,'');if(c.length<8)return null;
 try{const r=await fetch('https://world.openfoodfacts.org/api/v2/product/'+c+'.json?fields=product_name,brands,nutriments');if(!r.ok)return null;const j=await r.json();if(!j||!j.product)return null;const n=j.product.nutriments||{};
  return {nome:[j.product.product_name,j.product.brands].filter(Boolean).join(' · ')||'Produto',kcal:Math.round(n['energy-kcal_100g']||0),p:Math.round((n.proteins_100g||0)*10)/10,c:Math.round((n.carbohydrates_100g||0)*10)/10,g:Math.round((n.fat_100g||0)*10)/10}}catch(_){return null}}

async function lfmChamar(metodo,extra){const k=ls.get('lfm_key')||'';if(!k)return null;const q=Object.assign({method:metodo,api_key:k,format:'json'},extra||{});
 try{const r=await fetch('https://ws.audioscrobbler.com/2.0/?'+new URLSearchParams(q));return r.ok?await r.json():null}catch(_){return null}}

function lfmDom(){const v=$('#view');if(!v||S.tab!=='music'||v.querySelector('#lfmBox'))return;if(!ls.get('lfm_key'))return;
 const box=document.createElement('details');box.id='lfmBox';box.className='dt';box.style.margin='0 0 0.75rem';box.innerHTML='<summary>Last.fm: histórico e parecidos</summary><div id="lfmCorpo" style="margin-top:0.5rem"><p class="sub">Abra para carregar.</p></div>';spDepoisPlayer(v,box)}

async function iqairAr(){const k=ls.get('iqair_key')||'';if(!k||!WX.loc)return null;try{const r=await fetch('https://api.airvisual.com/v2/nearest_city?'+new URLSearchParams({lat:WX.loc.lat,lon:WX.loc.lon,key:k}));if(!r.ok)return null;const j=await r.json();const p=j&&j.data&&j.data.current&&j.data.current.pollution;return p?{aqi:p.aqius,cidade:j.data.city}:null}catch(_){return null}}

async function arLivreAlerta(){const a=await iqairAr();if(a&&a.aqi>100)say('Qualidade do ar ruim em '+a.cidade+' (AQI '+a.aqi+'). Prefira treinar em ambiente fechado.')}

function offDom(){const v=$('#view');if(!v||S.tab!=='dia')return;v.querySelectorAll('.dia-card').forEach(card=>{if(!card.querySelector('textarea[data-k="ref"]')||card.querySelector('#offCod'))return;
 const b=document.createElement('div');b.className='dia-treino';b.innerHTML='<label>Código de barras do produto<span class="tr-acoes" style="margin:0"><input id="offCod" inputmode="numeric" placeholder="Ex.: 7891000100103" aria-label="Código de barras" style="flex:1;min-width:0"><button type="button" class="chip" data-a="offbusca">Buscar</button></span></label><p id="offRes" class="sub" role="status" style="margin:0"></p>';card.appendChild(b)})}

function contasLer(){try{const l=JSON.parse(ls.get('contas')||'[]');return Array.isArray(l)?l:[]}catch(_){return []}}

function contasSalvar(l){ls.set('contas',JSON.stringify(l.slice(-300)))}

function boletoLer(codigo){const d=String(codigo||'').replace(/\D/g,'');
 let cod44=null,valorCent=0,fator=0;
 if(d.length===44){cod44=d;fator=+d.slice(5,9);valorCent=+d.slice(9,19)}
 else if(d.length===47){fator=+d.slice(33,37);valorCent=+d.slice(37,47);cod44=d.slice(0,4)+d.slice(32,33)+d.slice(33)+d.slice(4,9)+d.slice(10,20)+d.slice(21,31)}
 else return null;
 let venc=null;if(fator>0){const base=new Date(1997,9,7);base.setDate(base.getDate()+fator);venc=feriadoChave(base)}
 return {valor:valorCent/100,venc,cod:cod44}}

function contasDias(venc){if(!venc)return null;const a=new Date(venc+'T00:00'),b=new Date(feriadoChave(new Date())+'T00:00');return Math.round((a-b)/864e5)}

function contasDom(){const v=$('#view');if(!v||S.tab!=='casa'||v.querySelector('#contasBox'))return;
 const L=contasLer().slice().sort((a,b)=>String(a.venc||'9').localeCompare(String(b.venc||'9')));
 const lista=L.map(c=>{const dd=contasDias(c.venc);const urg=!c.pago&&dd!==null&&dd<=2;return '<li class="casa-est'+(urg?' baixo':'')+'"><span><b>'+esc(c.nome||'Conta')+'</b> · R$ '+Number(c.valor||0).toFixed(2).replace('.',',')+'<br><span class="sub" style="font-size:0.8rem">'+(c.venc?'vence em '+c.venc:'sem vencimento')+(dd!==null?' ('+(dd<0?'vencida':'faltam '+dd+' dia(s)')+')':'')+(c.pago?' · paga'+(c.pagoEm?' em '+c.pagoEm.split('-').reverse().join('/'):''):'')+'</span></span><span class="casa-q"><button type="button" class="chip" data-a="contapaga" data-id="'+c.id+'">'+(c.pago?'Desfazer':'Marcar paga')+'</button><button type="button" class="chip tr-mini" data-a="contadel" data-id="'+c.id+'" aria-label="Remover '+esc(c.nome||'conta')+'">×</button></span></li>'}).join('');
 const box=document.createElement('section');box.id='contasBox';box.className='tr-card';box.style.margin='0.75rem 0';
 box.innerHTML='<h2 class="tr-h">Contas a pagar</h2><p class="sub" style="margin:0">Cole o código de barras (44 dígitos) ou a linha digitável (47 dígitos) do boleto.</p><form data-form="conta" class="tr-form"><label>Nome da conta<input name="nome" placeholder="Ex.: Energia" aria-label="Nome da conta"></label><label>Código do boleto<input name="cod" inputmode="numeric" placeholder="Somente números" aria-label="Código de barras ou linha digitável"></label><button type="submit" class="chip">Ler e salvar</button></form><p id="contasMsg" role="status" class="sub"></p>'+(lista?'<ul class="casa-lista">'+lista+'</ul>':'<p class="sub">Nenhuma conta salva.</p>');
 v.appendChild(box);if(S.contaErro){const c=box.querySelector('input[name="cod"]');const m=box.querySelector('#contasMsg');if(c){c.setAttribute('aria-invalid','true');c.setAttribute('aria-describedby','contasMsg')}if(m)m.textContent='Código inválido. Use 44 dígitos (código de barras) ou 47 (linha digitável).'}}

function contasAlertaDia(){try{const hoje=feriadoChave(new Date());contasLer().forEach(c=>{if(c.pago)return;const dd=contasDias(c.venc);if(dd===null||dd>contasAntecedencia())return;const k='conta_av_'+c.id+'_'+hoje;if(!ls.get(k)){ls.set(k,'1');say('Conta '+c.nome+(dd<0?' vencida':dd===0?' vence hoje':' vence em '+dd+' dia(s)'));notifyBg('Conta a pagar',c.nome+' · R$ '+Number(c.valor||0).toFixed(2))}})}catch(_){}}

function erroRede(r){if(!r)return 'Falha desconhecida.';const _m=erroRedeTexto(r);syncErroSet(_m);return _m}

function erroRedeTexto(r){const s=r.status;
 if(s===0)return 'Sem internet. A alteração ficou pendente e será enviada depois.';
 if(s===401)return 'Sessão expirou. Conecte a Microsoft de novo em Ajustes.';
 if(s===403)return 'Sem permissão. Autorize a conta em Ajustes.';
 if(s===404)return 'Item não encontrado no servidor.';
 if(s===429)return 'Muitas tentativas. Aguarde um minuto e tente de novo.';
 if(s>=500)return 'O serviço está indisponível agora ('+s+'). Tente mais tarde.';
 return 'Falha ao sincronizar (código '+s+').'}

function erroCatch(e,contexto){const m=(e&&(e.name==='TypeError'||/fetch|network|Failed/i.test(String(e.message||''))))?'Sem internet: '+contexto+' não foi sincronizado. Tente quando a conexão voltar.':'Não foi possível sincronizar '+contexto+' ('+(e&&e.message?e.message:'erro')+').';syncErroSet(m);return m}

function filaLer(){try{const f=JSON.parse(ls.get('fila_sync')||'[]');return Array.isArray(f)?f:[]}catch(_){return []}}

function filaGravar(f){ls.set('fila_sync',JSON.stringify(f.slice(-200)))}

async function filaFlush(){if(!msOn())return;const f=filaLER_safe();if(!f.length)return;if(!await msEnsure())return;
 const resto=[];let enviados=0;
 for(const it of f){try{const r=await fetch('https://graph.microsoft.com/v1.0'+it.path,{method:it.method,body:it.body,headers:Object.assign({Authorization:'Bearer '+S.ms},it.body?{'Content-Type':'application/json'}:{})});
   if(r.ok){enviados++;continue}if(r.status>=400&&r.status<500&&r.status!==429&&r.status!==401)continue;resto.push(it)}
  catch(_){resto.push(it)}}
 filaGravar(resto);syncAtualizar();if(enviados){syncOk(enviados+' alteração(ões) pendente(s) enviada(s)');if(S.tab==='dia'||S.tab==='kanban'||S.tab==='radio'||S.tab==='livros')view()}}

function filaLER_safe(){return filaLer()}

function syncMarcarOk(){S.syncAt=Date.now();S.syncErr=null;syncAtualizar()}

function syncMarcarErro(msg){S.syncErr={msg:String(msg||'Falha ao sincronizar'),at:Date.now()};syncAtualizar()}

function syncErroSet(msg){S.syncErr={msg:String(msg||'Falha'),at:Date.now()};syncAtualizar()}

function syncErr(msg){syncErroSet(msg);say(msg)}

function syncOk(msg){S.syncErr=null;S.syncAt=Date.now();say(msg);syncAtualizar()}

function syncEstado(){if(!navigator.onLine)return {tipo:'off',txt:'Sem internet. As alterações ficam pendentes.'};
 const p=filaLer().length;if(p>0)return {tipo:'pend',txt:p+' alteração(ões) aguardando envio.'};
 if(S.syncErr&&Date.now()-S.syncErr.at<600000)return {tipo:'erro',txt:S.syncErr.msg};
 if(!msOn()&&!S.tok)return {tipo:'none',txt:'Nenhuma conta conectada.'};
 return {tipo:'ok',txt:'Dados sincronizados'+(S.syncAt?' às '+new Date(S.syncAt).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'}):'')+'.'}}

function syncAtualizar(){const b=document.getElementById('syncIco');if(!b)return;const e=syncEstado();
 if(e.tipo==='none'){b.hidden=true;return}b.hidden=false;const ic=SYNC_ICO[e.tipo];
 b.textContent=ic[0];b.style.color=ic[1];b.setAttribute('aria-label',ic[2]+'. '+e.txt);b.title=ic[2]+'. '+e.txt;b.dataset.tipo=e.tipo;
 const d=document.getElementById('syncDet');if(d&&!d.hidden)d.textContent=e.txt}

function syncDom(){if(document.getElementById('syncIco'))return;const hdr=document.querySelector('.hdr');if(!hdr)return;
 const b=document.createElement('button');b.type='button';b.id='syncIco';b.className='syncIco';b.setAttribute('aria-label','Sincronização');b.setAttribute('aria-describedby','syncDet');
 const d=document.createElement('span');d.id='syncDet';d.className='sr';d.setAttribute('role','status');d.setAttribute('aria-live','polite');
 b.addEventListener('click',()=>{const v=document.getElementById('syncPop');if(v){v.remove();return}const p=document.createElement('div');p.id='syncPop';p.className='syncPop';p.setAttribute('role','status');p.textContent=syncEstado().txt;hdr.appendChild(p);setTimeout(()=>{const x=document.getElementById('syncPop');if(x)x.remove()},6000)});
 hdr.appendChild(b);hdr.appendChild(d);syncAtualizar()}

function avisoDesfazer(msg,fn){clearTimeout(undoT);document.getElementById('desfazerBox')?.remove();
 const box=document.createElement('div');box.id='desfazerBox';box.className='desfazer-box';box.setAttribute('role','status');
 box.innerHTML='<span></span><button type="button" class="chip" id="desfazerBtn">Desfazer</button>';
 box.querySelector('span').textContent=msg;document.body.appendChild(box);
 box.querySelector('#desfazerBtn').addEventListener('click',()=>{clearTimeout(undoT);box.remove();fn();say('Desfeito')});
 undoT=setTimeout(()=>box.remove(),8000)}

function diaModelosDom(){const v=$('#view');if(!v||S.tab!=='dia'||v.querySelector('#diaModelos'))return;const ref=v.querySelector('.tr-acoes');if(!ref)return;
 const g=document.createElement('div');g.id='diaModelos';g.className='tr-acoes';g.setAttribute('role','group');g.setAttribute('aria-label','Modelos de dia');
 g.innerHTML='<span class="sub" style="align-self:center">Modelos:</span><button type="button" class="chip" data-a="diamodelo" data-m="treino">Dia de treino</button><button type="button" class="chip" data-a="diamodelo" data-m="descanso">Dia de descanso</button>';
 ref.insertAdjacentElement('beforebegin',g)}

function contasAntecedencia(){const n=parseInt(ls.get('contas_av')||'2',10);return isNaN(n)?2:Math.max(0,Math.min(14,n))}

function contasErroAplicar(){if(!S.contaErro)return;const c=document.querySelector('form[data-form="conta"] input[name="cod"]');const m=document.getElementById('contasMsg');if(c){c.setAttribute('aria-invalid','true');c.setAttribute('aria-describedby','contasMsg')}if(m&&!m.textContent)m.textContent='Código inválido. Use 44 dígitos (código de barras) ou 47 (linha digitável).'}

function contasAvDom(){const box=$('#contasBox');if(!box||box.querySelector('#contasAv'))return;
 const p=document.createElement('label');p.className='sub';p.style.cssText='display:flex;gap:0.5rem;align-items:center;margin:0.4rem 0';
 p.innerHTML='Avisar com antecedência de <select id="contasAv" aria-label="Antecedência do aviso de contas" style="padding:0.4rem;border-radius:0.6rem;font:inherit">'+[0,1,2,3,5,7,14].map(n=>'<option value="'+n+'"'+(contasAntecedencia()===n?' selected':'')+'>'+(n===0?'o dia do vencimento':n+' dia(s)')+'</option>').join('')+'</select>';
 box.insertAdjacentElement('beforeend',p)}

async function bkExportParcial(g){const G=BK_GRUPOS[g];if(!G){say('Escolha uma parte para exportar');return}const data={};G.k.forEach(k=>{const v=bkLe(k);if(v!==null)data[k]=v});
 if(!Object.keys(data).length){say('Não há dados em '+G.n);return}
 const txt=JSON.stringify({app:'notch-panel',v:1,parte:g,em:new Date().toISOString(),sum:'sha256:'+await shaHex(JSON.stringify(data)),data},null,1);
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([txt],{type:'application/json'}));a.download='notch-'+g+'-'+feriadoChave(new Date())+'.json';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},4000);say('Exportado: '+G.n)}

function bkParcialDom(){const v=$('#view');if(!v||S.tab!=='set'||v.querySelector('#bkParcial'))return;
 const box=document.createElement('details');box.id='bkParcial';box.className='dt';box.style.marginTop='0.75rem';
 box.innerHTML='<summary>Exportar só uma parte</summary><label class="sub" style="display:flex;gap:0.5rem;align-items:center;margin:0.5rem 0">Parte <select id="bkParteSel" aria-label="Parte do painel para exportar" style="padding:0.4rem;border-radius:0.6rem;font:inherit">'+Object.keys(BK_GRUPOS).map(g=>'<option value="'+g+'">'+BK_GRUPOS[g].n+'</option>').join('')+'</select></label><button type="button" class="chip" data-a="bkparcial">Exportar esta parte</button>';
 v.appendChild(box)}

function kbFiltroDom(){const v=$('#view');if(!v||S.tab!=='kanban'||v.querySelector('#kbEtiq'))return;const cards=kbLoad().cards||[];const tags=[...new Set(cards.flatMap(c=>Array.isArray(c.labels)?c.labels:(c.labels?String(c.labels).split(/[,;]\s*/):[])).map(t=>String(t).trim()).filter(Boolean))].sort();
 if(!tags.length)return;const h=v.querySelector('h1,h2');const p=document.createElement('label');p.className='sub';p.style.cssText='display:flex;gap:0.5rem;align-items:center;margin:0.4rem 0';
 p.innerHTML='Etiqueta <select id="kbEtiq" aria-label="Filtrar cartões por etiqueta" style="padding:0.4rem;border-radius:0.6rem;font:inherit"><option value="">Todas</option>'+tags.map(t=>'<option value="'+esc(t)+'">'+esc(t)+'</option>').join('')+'</select>';
 if(h)h.insertAdjacentElement('afterend',p);else v.prepend(p)}

function kbMoverDir(id,dir){const c=kbCartao(id);if(!c)return false;const cols=KB_COLS.map(([k])=>k);const i=cols.indexOf(c.col);const j=Math.min(cols.length-1,Math.max(0,i+dir));if(j===i)return false;c.col=cols[j];kbCommit(c);S.kbFocar=c.id;view();say('Cartão movido para '+kbColunas().find(x=>x[0]===cols[j])[1]);return true}

function spSugsDatalist(){const q=document.getElementById('spBuscaQ');if(!q)return;let dl=document.getElementById('spSugs');if(!dl){dl=document.createElement('datalist');dl.id='spSugs';document.body.appendChild(dl)}
 q.setAttribute('list','spSugs');dl.innerHTML=spHist().map(x=>'<option value="'+esc(x.q)+'"></option>').join('')}

function bkB64(buf){const u=new Uint8Array(buf);let s='';for(let i=0;i<u.length;i++)s+=String.fromCharCode(u[i]);return btoa(s)}

function bkUnB64(t){const s=atob(t);const u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u}

async function bkChave(senha,salt){const base=await crypto.subtle.importKey('raw',te().encode(senha),'PBKDF2',false,['deriveKey']);return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:200000,hash:'SHA-256'},base,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}

async function bkCifrarTxt(txt,senha){const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));const k=await bkChave(senha,salt);const ct=await crypto.subtle.encrypt({name:'AES-GCM',iv},k,te().encode(txt));return JSON.stringify({app:'notch-panel',v:2,enc:true,em:new Date().toISOString(),salt:bkB64(salt),iv:bkB64(iv),ct:bkB64(ct)})}

async function bkDecifrarTxt(j,senha){const k=await bkChave(senha,bkUnB64(j.salt));const pt=await crypto.subtle.decrypt({name:'AES-GCM',iv:bkUnB64(j.iv)},k,bkUnB64(j.ct));return td().decode(pt)}

async function bkExportCifrado(){if(!window.crypto||!crypto.subtle){say('Este navegador não suporta backup com senha');return}
 const s1=prompt('Crie uma senha para o backup (guarde-a: sem ela o arquivo não abre)');if(!s1)return;if(s1.length<8){say('Use pelo menos 8 caracteres');return}
 const s2=prompt('Repita a senha');if(s1!==s2){say('As senhas não conferem');return}
 const cif=await bkCifrarTxt(bkSnapshot(),s1);const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([cif],{type:'application/json'}));a.download='notch-backup-cifrado-'+feriadoChave(new Date())+'.json';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},4000);say('Backup cifrado gerado')}

function bkCifradoDom(){const v=$('#view');if(!v||S.tab!=='set'||v.querySelector('#bkCifrado'))return;const box=document.createElement('details');box.id='bkCifrado';box.className='dt';box.style.marginTop='0.75rem';
 box.innerHTML='<summary>Backup com senha</summary><p class="sub" style="margin:0.4rem 0">Cifra o arquivo com AES-256. Sem a senha, o arquivo não pode ser lido, nem por você.</p><button type="button" class="chip" data-a="bkcifrado">Exportar backup cifrado</button>';v.appendChild(box)}

async function quotaVerificar(){try{if(!navigator.storage||!navigator.storage.estimate)return;const e=await navigator.storage.estimate();if(!e.quota)return;const p=e.usage/e.quota;if(p>=0.85&&!quotaAvisada){quotaAvisada=1;say('Armazenamento do navegador em '+Math.round(p*100)+'%. Exporte um backup e libere espaço')}}catch(e){logErr('sync: '+(e&&e.message))}}

function avisosLista(){if(!window.__avisos)window.__avisos=[];return window.__avisos}

function avisoRegistrar(x){try{if(!x)return;const L=avisosLista();L.unshift({t:new Date(),m:String(x)});L.length=Math.min(L.length,20)}catch(_){}}

function avisosPop(){const hdr=document.querySelector('.hdr');if(!hdr)return;const v=document.getElementById('avisosPop');if(v){v.remove();return}
 const p=document.createElement('div');p.id='avisosPop';p.className='syncPop';p.setAttribute('role','region');p.setAttribute('aria-label','Avisos recentes');
 const AV=avisosLista();p.innerHTML='<b>Avisos recentes</b>'+(AV.length?'<ol style="margin:0.4rem 0 0;padding-left:1.1rem;max-height:14rem;overflow:auto">'+AV.map(a=>'<li>'+a.t.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})+' · '+esc(a.m)+'</li>').join('')+'</ol>':'<p class="sub">Nenhum aviso ainda.</p>');
 hdr.appendChild(p)}

function avisosBotaoDom(){const hdr=document.querySelector('.hdr');if(!hdr||document.querySelector('[data-a="avisos"]'))return;const b=document.createElement('button');b.type='button';b.className='syncIco';b.dataset.a='avisos';b.textContent='🔔';b.setAttribute('aria-label','Avisos recentes');b.style.color='#fff';hdr.appendChild(b)}

function focoMarcar(){const a=document.activeElement;if(!a||a===document.body)return null;const v=document.getElementById('view');if(!v||!v.contains(a)&&!a.closest('.hdr'))return null;
 const pos={sel:null};if(a.id)pos.id=a.id;if(a.dataset&&a.dataset.a)pos.a=a.dataset.a;if(a.dataset&&a.dataset.i!==undefined)pos.i=a.dataset.i;if(a.dataset&&a.dataset.id)pos.idd=a.dataset.id;if(a.dataset&&a.dataset.m)pos.m=a.dataset.m;if(a.dataset&&a.dataset.v)pos.v=a.dataset.v;if(a.dataset&&a.dataset.k)pos.k=a.dataset.k;pos.tag=a.tagName;return pos}

function focoRestaurar(pos){if(!pos)return;let el=null;
 if(pos.id)el=document.getElementById(pos.id);
 if(!el&&pos.a){const sel='[data-a="'+pos.a+'"]'+(pos.i!==undefined?'[data-i="'+pos.i+'"]':'')+(pos.idd?'[data-id="'+pos.idd+'"]':'')+(pos.m?'[data-m="'+pos.m+'"]':'')+(pos.v?'[data-v="'+pos.v+'"]':'')+(pos.k?'[data-k="'+pos.k+'"]':'');try{el=document.querySelector('#view '+sel)||document.querySelector(sel)}catch(_){el=null}}
 if(el&&typeof el.focus==='function')el.focus({preventScroll:true})}

function bestTimeHtml(data){if(!data||!data.hourly||!data.hourly.time)return '';const h=data.hourly;const i=Math.max(0,h.time.indexOf(String(data.current.time).slice(0,13)+':00'));
 let best=null;for(let k=i;k+2<=Math.min(h.time.length,i+12);k++){let sc=0;let ok=true;for(let j=k;j<k+2;j++){const t=h.temperature_2m[j],p=h.precipitation_probability[j],wv=h.wind_speed_10m?h.wind_speed_10m[j]:0;if(p>=30)ok=false;sc+=Math.abs(t-22)+wv/10+p/10}
  if(ok&&(!best||sc<best.sc))best={k,sc}}
 if(!best)return '<div class="tp-card" style="margin:0 0 10px"><div class="tp-k">Melhor horário para sair</div><div class="tp-s" style="font-size:0.9375rem;color:var(--ink)">Nenhuma janela sem chuva nas próximas 12 horas</div></div>';
 return '<div class="tp-card" style="margin:0 0 10px"><div class="tp-k">Melhor horário para sair</div><div class="tp-s" style="font-size:0.9375rem;color:var(--ink)">Das '+h.time[best.k].slice(11,16)+' às '+h.time[best.k+2].slice(11,16)+', sem chuva prevista e com temperatura e vento agradáveis.</div></div>'}

function cityKey(ms){const o=(WX.data&&WX.data.utc_offset_seconds)||0;return new Date(ms+o*1000).toISOString().slice(0,13)+':00'}

function evForm(){if(!msOn())return '';const hoje=dayKey(new Date());return '<form id="evform" class="tpalert" aria-label="Criar evento" style="margin-top:0.75rem"><h3 class="tkh" style="margin:0 0 8px">Novo evento</h3><label class="sr" for="evt">Título do evento</label><input id="evt" placeholder="Título do evento" maxlength="100" autocomplete="off" style="width:100%;margin-bottom:0.5rem"><div class="add" style="margin:0"><label class="sr" for="evd">Data</label><input type="date" id="evd" value="'+hoje+'"><label class="sr" for="evs">Início</label><input type="time" id="evs" value="09:00"><label class="sr" for="eve">Fim</label><input type="time" id="eve" value="'+(()=>{const[h,m]=('09:00').split(':').map(Number),t=h*60+m+(parseInt(ls.get('dur_padrao'),10)||30);return String(Math.floor(t/60)%24).padStart(2,'0')+':'+String(t%60).padStart(2,'0')})()+'"><button>Criar</button></div><label style="display:flex;gap:0.5rem;align-items:center;flex-wrap:wrap;margin-top:0.5rem;font-size:0.875rem"><input type="checkbox" id="evprep"> Criar tarefa de preparação <select id="evpmin" aria-label="Quanto tempo antes"><option value="15">15 min antes</option><option value="30" selected>30 min antes</option><option value="60">1 h antes</option></select></label><label style="display:flex;gap:0.5rem;align-items:center;margin-top:0.5rem;font-size:0.875rem">Repetir <select id="evrec"><option value="none">Não repete</option><option value="week">Toda semana</option><option value="day">Todos os dias</option></select></label><p class="err" id="everr" role="alert"></p></form>'}

function recOf(d,k){if(k==='none')return {};const dias=['sunday','monday','tuesday','wednesday','thursday','friday','saturday'];const dow=dias[new Date(d+'T12:00:00').getDay()];
 const pat=k==='day'?{type:'daily',interval:1}:{type:'weekly',interval:1,daysOfWeek:[dow],firstDayOfWeek:'sunday'};
 return {recurrence:{pattern:pat,range:{type:'noEnd',startDate:d}}}}

function addMoveBtns(){if(S.tab!=='cal')return;document.querySelectorAll('#view [data-a="nnewev"]').forEach(b=>{const n=b.previousElementSibling;if(n&&n.dataset&&n.dataset.a==='evMove')return;const m=document.createElement('button');m.type='button';m.className='chip';m.dataset.a='evMove';m.dataset.ev=b.dataset.ev;m.style.marginTop='6px';m.textContent='Mudar horário';b.before(m,' ')})}

async function evMove(evId){const r=(S.ev||[]).find(x=>x[7]===evId);if(!r){say('Compromisso não encontrado');return}
 const ini=new Date(r[6]),dur=r[8]-r[6],pad=n=>String(n).padStart(2,'0');
 const novo=window.prompt('Novo horário de início (HH:MM) para "'+r[1]+'" no mesmo dia',pad(ini.getHours())+':'+pad(ini.getMinutes()));
 if(novo===null)return;if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(novo.trim())){say('Use o formato HH:MM');return}
 const [h,m]=novo.trim().split(':').map(Number);const st=new Date(ini);st.setHours(h,m,0,0);const en=new Date(st.getTime()+dur);
 const tz=Intl.DateTimeFormat().resolvedOptions().timeZone||'UTC';const f=x=>x.getFullYear()+'-'+pad(x.getMonth()+1)+'-'+pad(x.getDate())+'T'+pad(x.getHours())+':'+pad(x.getMinutes())+':00';
 const res=await gj('/me/events/'+encodeURIComponent(evId),{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({start:{dateTime:f(st),timeZone:tz},end:{dateTime:f(en),timeZone:tz}})});
 if(res.ok){say('Compromisso movido para '+novo.trim());S.evg=null;S.evk='';calGo()}
 else if(res.status===403)say('Sem permissão para editar eventos. Reconecte a Microsoft em Ajustes.');
 else say('Não foi possível mover o compromisso agora')}

function noteTags(n){return (n.tags||'').split(',').map(x=>x.trim()).filter(Boolean)}

function setNoteTag(v){const L=notesList(),c=notaCurItem(L);c.tags=v.split(',').map(x=>x.trim().toLowerCase().replace(/\s+/g,'-')).filter(Boolean).slice(0,5).join(',');notesSave(L);view()}

function sortTasks(k){const T=S.tasks;const pr={alta:0,media:1,baixa:2};
 const key=t=>k==='venc'?(t.due||'9999-99-99'):k==='etiq'?(t.tag||'zzz'):(pr[t.pri]??3);
 T.sort((a,b)=>{const x=key(a),y=key(b);return x<y?-1:x>y?1:0});save();view();say('Tarefas ordenadas')}

function extrasDom(){const v=$('#view');if(!v)return;v.querySelectorAll('.extra').forEach(n=>n.remove());
 const add=h=>{const alvo=(S.tab==='notas'&&v.querySelector('.notas-root .mus-main'))||v;alvo.insertAdjacentHTML('beforeend','<div class="extra">'+h+'</div>')};
 if(S.tab==='notas'){
  const L=notesList(),c=notaCurItem(L),tags=[...new Set(L.flatMap(noteTags))];
  v.querySelectorAll('[data-a="nsel"]').forEach(b=>{const n=L.find(x=>x.id===b.dataset.id);b.hidden=!!(S.ntag&&(!n||!noteTags(n).includes(S.ntag)))});
  add('<div style="margin-top:0.625rem"><label class="sr" for="ntags">Etiquetas da nota</label><input id="ntags" value="'+esc(c.tags||'')+'" placeholder="Etiquetas separadas por vírgula" maxlength="120" style="width:100%;box-sizing:border-box;border-radius:0.75rem;padding:0.625rem;background:var(--row);color:var(--ink);border:0"></div>'+
   (tags.length?'<div class="redact" role="group" aria-label="Filtrar notas por etiqueta" style="margin:0.5rem 0">'+tags.map(t=>'<button type="button" class="chip" data-a="ntagf" data-g="'+esc(t)+'" aria-pressed="'+(S.ntag===t)+'">#'+esc(t)+'</button>').join('')+'<button type="button" class="chip" data-a="ntagf" data-g="">Todas</button></div>':'')+
   '<div class="redact" role="group" aria-label="Modelos de nota" style="margin:0.5rem 0"><button type="button" class="chip" data-a="ntpl" data-k="ata">Modelo: ata de reunião</button><button type="button" class="chip" data-a="ntpl" data-k="diario">Modelo: diário</button><button type="button" class="chip" data-a="ntpl" data-k="lista">Modelo: lista de leitura</button></div>'+
   (S.undoNote?'<div class="row" style="justify-content:space-between"><span>Nota apagada.</span><button type="button" class="chip" data-a="nundo">Desfazer</button></div>':'')+
   (()=>{const urls=((c.t||'').match(/https?:\/\/[^\s]+/g)||[]);return urls.length?'<p class="sub" style="margin:0.5rem 0 4px">Links nesta nota</p><ul class="svlist">'+urls.map(u=>'<li class="svd"><a href="'+esc(u)+'" target="_blank" rel="noopener noreferrer" style="color:inherit;text-decoration:underline;word-break:break-all">'+esc(u)+'</a></li>').join('')+'</ul>':''})());}
 if(S.tab==='cal'){
  const hoje=new Date(),ref=cd(),ano=ref.getFullYear(),mes=ref.getMonth();const first=new Date(ano,mes,1),ndias=new Date(ano,mes+1,0).getDate();const off=(first.getDay()+6)%7;
  const cel=[];for(let i=0;i<off;i++)cel.push('<span></span>');
  for(let d=1;d<=ndias;d++){const x=new Date(ano,mes,d),k=dayKey(x),ne=(S.ev||[]).filter(r=>r[6]&&dayKey(new Date(r[6]))===k).length,nt=(S.tasks||[]).filter(t=>!t.d&&t.due===k).length;
   cel.push('<button type="button" class="chip" data-a="mday" data-k="'+k+'" aria-pressed="'+(k===dayKey(ref))+'" aria-label="'+x.toLocaleDateString('pt-BR',{day:'numeric',month:'long'})+(ne?', '+ne+' compromisso(s)':'')+(nt?', '+nt+' tarefa(s)':'')+'" style="padding:0.375rem 0;min-height:2.5rem;'+(k===dayKey(hoje)?'outline:0.125rem solid var(--acc,#fff);':'')+''+'">'+d+'<br><span style="font-size:0.625rem">'+(ne?'●'.repeat(Math.min(ne,3)):'')+(nt?'<span style="color:#ffd60a">'+'●'.repeat(Math.min(nt,3))+'</span>':'')+'</span></button>')}
  add('<section aria-label="Visão de mês" style="margin:0.625rem 0"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.5rem"><b>'+ref.toLocaleDateString('pt-BR',{month:'long',year:'numeric'})+'</b><span style="display:flex;gap:0.375rem"><button type="button" class="chip" data-a="mnav" data-d="-1" aria-label="Mês anterior">‹</button><button type="button" class="chip" data-a="mnav" data-d="1" aria-label="Próximo mês">›</button></span></div><div style="display:grid;grid-template-columns:repeat(7,1fr);gap:0.25rem;text-align:center;font-size:0.75rem"><span>S</span><span>T</span><span>Q</span><span>Q</span><span>S</span><span>S</span><span>D</span>'+cel.join('')+'</div><p class="sub" style="margin:0.375rem 0 0;font-size:0.75rem">Pontos brancos: compromissos. Amarelos: tarefas com vencimento. Mostra os eventos já carregados.</p></section>');
 }
 if(S.tab==='tasks'){
  add(matrizHtml()+semanaHtml()+projetosHtml());
 }
 if(S.tab==='tasks'){
  const ini=S.tasks.filter(t=>t.d).length;const hist=(S.tasks||[]).filter(t=>t.d).slice(0,15);
  let inbox=[];try{inbox=JSON.parse(ls.get('inbox')||'[]')||[]}catch(_){}
  add('<div class="redact" role="group" aria-label="Ordenar tarefas" style="margin:0.625rem 0"><span class="sub" style="align-self:center">Ordenar por:</span><button type="button" class="chip" data-a="tsort" data-k="venc">Vencimento</button><button type="button" class="chip" data-a="tsort" data-k="pri">Prioridade</button><button type="button" class="chip" data-a="tsort" data-k="etiq">Etiqueta</button></div>'+
   '<details class="dt" style="margin-top:0.5rem"><summary>Caixa de entrada ('+inbox.length+')</summary><form id="inboxform" class="add" style="margin:0.5rem 0"><label class="sr" for="inboxin">Ideia de tarefa</label><input id="inboxin" maxlength="120" placeholder="Anote uma ideia rápida" autocomplete="off"><button>Guardar</button></form>'+
   (inbox.length?'<ul class="svlist">'+inbox.map((x,i)=>'<li class="svd" style="display:flex;gap:0.5rem;align-items:center"><span class="grow">'+esc(x.t)+'</span><button type="button" class="chip" data-a="inboxtask" data-i="'+i+'">Virar tarefa</button><button type="button" class="chip" data-a="inboxdel" data-i="'+i+'">Descartar</button></li>').join('')+'</ul>':'<p class="sub">Nenhuma ideia guardada.</p>')+'</details>'+
   '<details class="dt" style="margin-top:0.5rem"><summary>Histórico de concluídas ('+ini+')</summary>'+(hist.length?'<ul class="svlist">'+hist.map(t=>'<li class="svd" style="display:flex;gap:0.5rem;align-items:center"><span class="grow">'+esc(t.t)+'</span><button type="button" class="chip" data-a="treopen" data-id="'+esc(String(t.id))+'">Reabrir</button></li>').join('')+'</ul>':'<p class="sub">Nenhuma tarefa concluída ainda.</p>')+'</details>');
 }}

async function evCreate(){const t=$('#evt').value.trim(),d=$('#evd').value,s0=$('#evs').value,e0=$('#eve').value,err=$('#everr');
 if(!t){err.textContent='Informe o título do evento.';$('#evt').focus();return}
 if(!d||!s0||!e0){err.textContent='Informe data, início e fim.';return}
 if(e0<=s0){err.textContent='O fim precisa ser depois do início.';$('#eve').focus();return}
 const tz=Intl.DateTimeFormat().resolvedOptions().timeZone||'UTC';
 if(!(await msEnsure())){err.textContent='Conecte a Microsoft em Ajustes para criar eventos.';return}
 const r=await gj('/me/events',{method:'POST',body:JSON.stringify(Object.assign({subject:t,start:{dateTime:d+'T'+s0+':00',timeZone:tz},end:{dateTime:d+'T'+e0+':00',timeZone:tz}},recOf(d,$('#evrec')?$('#evrec').value:'none')))});
 if(r.ok){if($('#evprep')&&$('#evprep').checked){const N=+$('#evpmin').value,[hh,mm]=s0.split(':').map(Number);let tot=Math.max(0,hh*60+mm-N);const dt=String(Math.floor(tot/60)).padStart(2,'0')+':'+String(tot%60).padStart(2,'0');S.tasks.unshift({id:'p'+Date.now(),t:'Preparar: '+t,w:'',c:0,d:false,due:d,dt,ev:(r.j&&r.j.id)||undefined});save();view()}say('Evento criado: '+t);S.evg=null;S.evk='';calGo()}
 else if(r.status===403){err.textContent='Sem permissão para criar eventos. Desconecte e conecte a Microsoft de novo em Ajustes e aceite o acesso ao calendário.'}
 else{err.textContent='Não foi possível criar o evento agora. Tente de novo.'}}

function icsDate(ms){return new Date(ms).toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'')}

function icsText(x){return String(x||'').replace(/\\/g,'\\\\').replace(/;/g,'\\;').replace(/,/g,'\\,').replace(/\n/g,'\\n')}

function icsExport(){const ev=(S.ev||[]).filter(r=>r[6]&&r[8]);if(!ev.length){say('Nenhum compromisso com horário para exportar');return}
 const L=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Painel de utilidades//PT','CALSCALE:GREGORIAN'];
 ev.forEach(r=>{L.push('BEGIN:VEVENT','UID:'+(r[7]||('e'+r[6]))+'@painel','DTSTAMP:'+icsDate(Date.now()),'DTSTART:'+icsDate(r[6]),'DTEND:'+icsDate(r[8]),'SUMMARY:'+icsText(String(r[1]).replace(/<[^>]+>/g,'')),'END:VEVENT')});
 L.push('END:VCALENDAR');const blob=new Blob([L.join('\\r\\n')],{type:'text/calendar'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='agenda.ics';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1000);say('Agenda exportada: '+ev.length+' compromissos')}

function linksHtml(){const now=Date.now();const evs=(S.ev||[]).filter(r=>r[7]&&r[6]>=now-36e5).slice(0,8);if(!evs.length)return '';
 const livres=(S.tasks||[]).filter(t=>!t.d&&!t.ev);
 return '<details class="dt" style="margin-top:0.75rem"><summary>Tarefas e notas por compromisso</summary>'+evs.map((r,k)=>{
  const T=(S.tasks||[]).filter(t=>t.ev===r[7]),N=notesList().filter(n=>n.ref==='ev:'+r[7]);
  return '<div class="tp-card" style="margin:0.5rem 0"><div class="tp-k">'+r[1]+'</div>'+
   (T.length?'<ul class="svlist">'+T.map(t=>'<li class="svd">'+esc(t.t)+(t.d?' ✓':'')+'</li>').join('')+'</ul>':'<p class="sub">Sem tarefas ligadas.</p>')+
   (livres.length?'<div class="add" style="margin:0.375rem 0 0"><label class="sr" for="lk'+k+'">Ligar tarefa a este compromisso</label><select id="lk'+k+'">'+livres.map(t=>'<option value="'+esc(String(t.id))+'">'+esc(t.t)+'</option>').join('')+'</select><button type="button" class="chip" data-a="lnk" data-ev="'+esc(r[7])+'" data-k="'+k+'">Ligar</button></div>':'')+
   (N.length?'<p class="sub" style="margin:0.375rem 0 0">Notas: '+N.map(n=>esc(n.n)).join(', ')+'</p>':'')+
   '<button type="button" class="chip" data-a="nnewev" data-ev="'+esc(r[7])+'" style="margin-top:0.375rem">+ Nota</button></div>'}).join('')+'</details>'}

function evDelHtml(){if(!msOn()||!(S.ev||[]).some(r=>r[7]))return '';const now=Date.now(),up=(S.ev||[]).filter(r=>r[7]&&r[6]>=now-36e5).slice(0,30);if(!up.length)return '';
 return '<details class="dt" style="margin-top:0.75rem"><summary>Remover evento</summary><label class="sr" for="evdelsel">Evento a remover</label><select id="evdelsel" style="width:100%;margin:0.5rem 0">'+up.map(r=>'<option value="'+r[7]+'">'+r[1]+' · '+new Date(r[6]).toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit'})+'</option>').join('')+'</select><button type="button" class="chip" data-a="evdel">Remover evento selecionado</button><p class="err" id="evdelerr" role="alert"></p></details>'}

async function evDelete(){const sel=$('#evdelsel');if(!sel||!sel.value)return;const id=sel.value,err=$('#evdelerr');
 if(!(await msEnsure())){err.textContent='Conecte a Microsoft em Ajustes para remover eventos.';return}
 const r=await gj('/me/events/'+encodeURIComponent(id),{method:'DELETE'});
 if(r.ok||r.status===404){say('Evento removido');S.evg=null;S.evk='';calGo()}
 else if(r.status===403){err.textContent='Sem permissão para remover eventos. Desconecte e conecte a Microsoft de novo em Ajustes.'}
 else{err.textContent='Não foi possível remover o evento agora. Tente de novo.'}}

function nextEvHtml(){const now=Date.now();const r=(S.ev||[]).filter(x=>x[6]&&x[6]>now).sort((a,b)=>a[6]-b[6])[0];if(!r)return '';
 const m=Math.max(0,Math.round((r[6]-now)/6e4)),falta=m>=60?Math.floor(m/60)+'h '+(m%60?m%60+'min':''):m+' min';
 return '<div class="tp-card" role="status" style="margin:0 0 10px"><div class="tp-k">Próximo compromisso</div><div class="tp-v" style="font-size:1.25rem">'+r[1]+'</div><div class="tp-s">em '+falta.trim()+' · '+r[3]+'</div></div>'}

function tplAll(){const c={};try{const x=JSON.parse(ls.get('tpl_custom')||'{}')||{};Object.entries(x).forEach(([k,v])=>{if(v&&Array.isArray(v.itens)&&v.itens.length)c[k]=v})}catch(_){}return Object.assign({},TASK_TPL,c)}

function tplSave(c){ls.set('tpl_custom',JSON.stringify(c))}

function tplEditorHtml(){return '<details class="dt" style="margin-top:0.625rem"><summary>Criar modelo</summary><form id="tplform" class="tpalert" style="margin-top:0.5rem"><label for="tplname" style="display:block;font-size:0.875rem;margin-bottom:0.375rem">Nome do modelo</label><input id="tplname" maxlength="40" autocomplete="off" style="width:100%;box-sizing:border-box;margin-bottom:0.5rem;border-radius:0.75rem;padding:0.625rem;background:var(--row);color:var(--ink);border:0"><label for="tplitens" style="display:block;font-size:0.875rem;margin-bottom:0.375rem">Tarefas (uma por linha)</label><textarea id="tplitens" rows="4" maxlength="800" style="width:100%;box-sizing:border-box;border-radius:0.75rem;padding:0.625rem;background:var(--row);color:var(--ink);border:0"></textarea><label style="display:flex;gap:0.5rem;align-items:center;margin-top:0.5rem">Repetir <select id="tplrep"><option value="none">Não repete</option><option value="d">Todos os dias</option><option value="w">Toda semana</option></select></label><button type="button" class="chip" data-a="tplsave" style="margin-top:0.5rem">Salvar modelo</button><p class="err" id="tplerr" role="alert"></p></form></details>'}

function tplSaveNew(){const n=$('#tplname').value.trim().slice(0,40),itens=$('#tplitens').value.split('\n').map(x=>x.trim()).filter(Boolean).slice(0,20),r=$('#tplrep').value,err=$('#tplerr');
 if(!n){err.textContent='Informe um nome';return}if(!itens.length){err.textContent='Escreva pelo menos uma tarefa';return}
 let c={};try{c=JSON.parse(ls.get('tpl_custom')||'{}')||{}}catch(_){}c['u'+Date.now().toString(36)]={n,r:r==='none'?'':r,itens};tplSave(c);view();say('Modelo salvo: '+n)}

function tplDelete(k){let c={};try{c=JSON.parse(ls.get('tpl_custom')||'{}')||{}}catch(_){}delete c[k];tplSave(c);view();say('Modelo apagado')}

function tplHtml(){return '<div class="redact" role="group" aria-label="Modelos de tarefa" style="margin:0 0 10px">'+Object.entries(tplAll()).map(([k,v])=>'<button type="button" class="chip" data-a="tmpl" data-k="'+k+'">+ '+v.n+'</button>').join('')+'</div>'+tplEditorHtml()+(Object.keys(tplAll()).some(k=>!TASK_TPL[k])?'<p class="sub" style="margin:0 0 8px">Modelos criados por você: toque no nome para adicionar; use Apagar para remover.</p>'+Object.entries(tplAll()).filter(([k])=>!TASK_TPL[k]).map(([k,v])=>'<button type="button" class="chip" data-a="tpldel" data-k="'+k+'" style="margin:0 6px 6px 0">Apagar '+esc(v.n)+'</button>').join(''):'')}

function tplAdd(k){const tp=tplAll()[k];if(!tp)return;const hoje=dayKey(new Date());const now=Date.now();
 tp.itens.forEach((t,i)=>{S.tasks.unshift({id:'m'+now.toString(36)+i,t,w:'',c:0,d:false,due:hoje,r:tp.r||'',mod:now})});
 save();view();say(tp.n+': '+tp.itens.length+' tarefas adicionadas')}

function overdueHtml(){const hoje=dayKey(new Date());const n=(S.tasks||[]).filter(t=>!t.d&&t.due&&t.due<hoje).length;return n?'<div class="note" role="status">'+n+' tarefa(s) atrasada(s).</div>':''}

async function spReplay(uri){await spApi(spPlayPath(),{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({uris:[uri]})})}

async function spHistLoad(){const box=$('#hsthist');if(!box)return;const r=await spApi('/me/player/recently-played?limit=20');const items=(r&&r.items)||[];const seen=new Set();const list=[];
 items.forEach(it=>{const t=it.track;if(!t||seen.has(t.uri))return;seen.add(t.uri);list.push(t)});
 box.innerHTML=list.length?'<ul class="svlist">'+list.slice(0,15).map(t=>'<li class="svd" style="display:flex;align-items:center;gap:0.5rem"><span class="grow">'+esc(t.name)+' <span class="sub">· '+esc((t.artists||[]).map(a=>a.name).join(', '))+'</span></span><button type="button" class="chip" data-a="tagain" data-u="'+esc(t.uri)+'">Tocar de novo</button></li>').join('')+'</ul>':'<p class="sub">Nenhuma faixa recente.</p>'}

function histHtml(){return '<details class="dt" style="margin-top:0.75rem" id="hstdet"><summary>Histórico de faixas</summary><div id="hsthist"><p class="sub">Carregando…</p></div></details>'}

function lyricsBox(){return '<details class="dt" style="margin-top:0.75rem" id="lyrdet"><summary>Letra</summary><div id="lyr" role="region" aria-label="Letra da música" style="white-space:pre-line;line-height:1.7;font-size:0.9375rem;max-height:22.5rem;overflow-y:auto;padding-top:0.5rem"><p class="sub">Abra para carregar a letra.</p></div><p class="sub" style="margin-top:0.5rem">Letra: LRCLIB (lrclib.net). Pode não haver letra para todas as faixas.</p></details>'}

async function lyricsLoad(){const box=$('#lyr');if(!box)return;const tr=S.m&&S.m.list[S.m.i];if(!tr||!tr.t){box.innerHTML='<p class="sub">Nenhuma faixa tocando.</p>';return}
 const key=tr.t+'|'+tr.a;if(LYR_CACHE.has(key)){box.textContent=LYR_CACHE.get(key)||'Letra não encontrada para esta faixa.';return}
 box.innerHTML='<p class="sub">Buscando letra…</p>';
 try{const p=new URLSearchParams({track_name:tr.t,artist_name:tr.a||'',album_name:tr.al||'',duration:String(Math.round(tr.d||0))});
  const r=await fetch('https://lrclib.net/api/get?'+p);let txt=null;
  if(r.ok){const j=await r.json();txt=(j&&(j.plainLyrics||'').trim())||null}
  LYR_CACHE.set(key,txt);const cur=S.m&&S.m.list[S.m.i];if(cur&&cur.t+'|'+cur.a===key){const b=$('#lyr');if(b)b.textContent=txt||'Letra não encontrada para esta faixa.'}}
 catch(_){box.innerHTML='<p class="sub">Não foi possível buscar a letra agora.</p>'}}

async function spPlAddCurrent(pid){const tr=S.m&&S.m.list[S.m.i];if(!tr||!tr.uri){say('Nenhuma faixa tocando');return}
 const r=await spApi('/playlists/'+encodeURIComponent(pid)+'/tracks',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({uris:[tr.uri]})});
 if(r!==null&&S.err===0){say('Faixa adicionada à playlist')}else if(S.err===403){say('Reconecte o Spotify em Ajustes para liberar as playlists')}else{say('Não foi possível adicionar a faixa')}}

async function spArtistOfCurrent(){const tr=S.m&&S.m.list[S.m.i];const id=tr&&tr.uri?tr.uri.split(':').pop():'';if(!id)return null;const t=await spApi('/tracks/'+id);return t&&t.artists&&t.artists[0]?t.artists[0]:null}

async function spFollowToggle(){const a=await spArtistOfCurrent();if(!a){say('Nenhum artista identificado');return}
 const c=await spApi('/me/following/contains?type=artist&ids='+a.id);const on=!!(c&&c[0]);
 const r=await spApi('/me/following?type=artist&ids='+a.id,{method:on?'DELETE':'PUT'});
 if(r===null&&S.err&&S.err!==0){say(S.err===403?'Reconecte o Spotify em Ajustes para seguir artistas':'Não foi possível atualizar agora');return}
 say(on?'Deixou de seguir '+a.name:'Seguindo '+a.name);S.followAt=0;view()}

async function spTopLoad(){const box=$('#spTopBox');if(!box)return;box.innerHTML='<p class="sub">Carregando…</p>';
 const [a,t]=await Promise.all([spApi('/me/top/artists?time_range='+spPer()+'&limit=10'),spApi('/me/top/tracks?time_range='+spPer()+'&limit=10')]);
 const li=(arr,f)=>(arr||[]).map((x,i)=>'<li class="svd">'+(i+1)+'. '+esc(f(x))+'</li>').join('');
 box.innerHTML=spSeletorPer()+(a&&a.items&&a.items.length?'<p class="sub" style="margin:0.375rem 0 2px">Artistas ('+spRotuloPer()+')</p><ol class="svlist">'+li(a.items,x=>x.name)+'</ol>':'')+
  (t&&t.items&&t.items.length?'<p class="sub" style="margin:0.5rem 0 2px">Faixas ('+spRotuloPer()+')</p><ol class="svlist">'+li(t.items,x=>x.name+' · '+((x.artists||[])[0]||{}).name)+'</ol>':'')||'<p class="sub">Sem dados ainda. Ouça músicas pelo Spotify para ver seu ranking.</p>'}

async function albInfo(){const tr=S.m&&S.m.list[S.m.i];if(!tr||!tr.uri)return null;if(albCache.uri===tr.uri&&albCache.info)return albCache.info;
 const id=tr.uri.split(':').pop();const t=await spApi('/tracks/'+id);if(!t||!t.album)return null;
 const c=await spApi('/me/albums/contains?ids='+t.album.id);const info={id:t.album.id,name:t.album.name,date:t.album.release_date||'',total:t.album.total_tracks,artist:((t.artists||[])[0]||{}).name||'',saved:!!(c&&c[0])};
 albCache={uri:tr.uri,info};return info}

async function epSave(){const tr=S.m&&S.m.list[S.m.i];if(!tr||!tr.uri)return;const id=tr.uri.split(':').pop();
 const c=await spApi('/me/episodes/contains?ids='+id);const on=!!(c&&c[0]);
 await spApi('/me/episodes?ids='+id,{method:on?'DELETE':'PUT'});
 if(S.err===0){say(on?'Episódio removido da biblioteca':'Episódio salvo na biblioteca');view()}else if(S.err===403)say('Reconecte o Spotify em Ajustes para salvar episódios');else say('Não foi possível atualizar o episódio')}

async function albToggle(){const i=await albInfo();if(!i){say('Álbum não identificado');return}
 await spApi('/me/albums?ids='+i.id,{method:i.saved?'DELETE':'PUT'});
 if(S.err===0){albCache={uri:'',info:null};say(i.saved?'Álbum removido da biblioteca':'Álbum salvo na biblioteca');view()}else if(S.err===403)say('Reconecte o Spotify em Ajustes para salvar álbuns');else say('Não foi possível atualizar o álbum')}

function savedBoxHtml(){return '<details class="dt" style="margin-top:0.75rem" id="saveddet"><summary>Faixas salvas</summary><div id="savedbox"><p class="sub">Abra para carregar.</p></div></details>'}

function topBoxHtml(){return '<details class="dt" style="margin-top:0.75rem" id="topdet"><summary>Mais ouvidos</summary><div id="spTopBox"><p class="sub">Abra para carregar.</p></div></details>'}

async function plMove(pid,i,dir){const to=dir<0?i-1:i+2;const body={range_start:i,insert_before:to,range_length:1};
 await spApi('/playlists/'+encodeURIComponent(pid)+'/tracks',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
 if(S.err===0){}else if(S.err===403)say('Reconecte o Spotify em Ajustes para editar playlists');else say('Não foi possível mover a faixa')}

function plCoverPick(pid){const inp=document.createElement('input');inp.type='file';inp.accept='image/jpeg,image/*';inp.onchange=()=>{const f=inp.files&&inp.files[0];if(f)plCoverSend(pid,f)};inp.click()}

async function plCoverSend(pid,file){if(!file.type.startsWith('image/')){say('Escolha uma imagem');return}
 const img=new Image(),url=URL.createObjectURL(file);
 img.onload=async()=>{URL.revokeObjectURL(url);const cv=document.createElement('canvas');cv.width=cv.height=300;const cx=cv.getContext('2d');const m=Math.min(img.width,img.height);cx.drawImage(img,(img.width-m)/2,(img.height-m)/2,m,m,0,0,300,300);
  let q=0.85,b64=cv.toDataURL('image/jpeg',q).split(',')[1];while(b64.length>256*1024*0.98&&q>0.3){q-=0.1;b64=cv.toDataURL('image/jpeg',q).split(',')[1]}
  if(b64.length>256*1024){say('Imagem muito grande mesmo reduzida');return}
  await spApi('/playlists/'+encodeURIComponent(pid)+'/images',{method:'PUT',headers:{'Content-Type':'image/jpeg'},body:b64});
  if(S.err===0){say('Capa da playlist atualizada')}else if(S.err===403)say('Reconecte o Spotify em Ajustes para alterar capas (permissão nova)');else say('Não foi possível trocar a capa')};
 img.onerror=()=>say('Não foi possível abrir a imagem');img.src=url}

async function plRename(pid,cur){const n=window.prompt('Novo nome da playlist',cur||'');if(n===null)return;const nm=n.trim();if(!nm){say('Informe um nome');return}
 await spApi('/playlists/'+encodeURIComponent(pid),{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:nm})});
 if(S.err===0){say('Playlist renomeada');S.plCacheAt=0;view()}else if(S.err===403)say('Só é possível renomear playlists suas, e é preciso reconectar o Spotify');else say('Não foi possível renomear')}

async function plDesc(pid){const n=window.prompt('Descrição da playlist (até 300 caracteres)','');if(n===null)return;
 await spApi('/playlists/'+encodeURIComponent(pid),{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({description:n.slice(0,300)})});
 if(S.err===0)say('Descrição atualizada');else if(S.err===403)say('Só é possível editar playlists suas, e é preciso reconectar o Spotify');else say('Não foi possível atualizar a descrição')}

async function plFollow(pid,on){await spApi('/playlists/'+encodeURIComponent(pid)+'/followers',{method:on?'PUT':'DELETE',headers:{'Content-Type':'application/json'},body:on?JSON.stringify({public:false}):undefined});
 if(S.err===0){say(on?'Playlist seguida':'Deixou de seguir a playlist')}else say('Não foi possível atualizar a playlist')}

async function plRemove(pid,uri){await spApi('/playlists/'+encodeURIComponent(pid)+'/tracks',{method:'DELETE',headers:{'Content-Type':'application/json'},body:JSON.stringify({tracks:[{uri}]})});
 if(S.err===0){say('Faixa removida da playlist')}else if(S.err===403)say('Reconecte o Spotify em Ajustes para editar playlists');else say('Não foi possível remover a faixa')}

async function savedLoad(){const box=$('#savedbox');if(!box)return;box.innerHTML='<p class="sub">Carregando…</p>';const r=await spApi('/me/tracks?limit=20');const items=(r&&r.items)||[];
 box.innerHTML=items.length?'<ol class="svlist">'+items.map(x=>x.track).filter(Boolean).map(t=>'<li class="svd">'+esc(t.name)+' <span class="sub">· '+esc((t.artists||[]).map(a=>a.name).join(', '))+'</span></li>').join('')+'</ol>':'<p class="sub">Nenhuma faixa salva ainda.</p>'}

function musicPlusDom(){const v=$('#view');const n=$('#notch');if(!v||!n)return;
 document.querySelectorAll('#filaatalho,#moremenu').forEach(x=>x.remove());
 if(S.tab!=='music')return;
 
 const ctrl=v.querySelector('.np .ctrl, .mus-player .ctrl');if(ctrl&&!ctrl.querySelector('[data-a="more"]')){const mb=document.createElement('button');mb.type='button';mb.className='ib';mb.dataset.a='more';mb.setAttribute('aria-label','Mais opções');mb.setAttribute('aria-haspopup','menu');mb.textContent='…';ctrl.appendChild(mb)}
}

function buscaHist(){try{const h=JSON.parse(ls.get('busca_hist')||'[]');return Array.isArray(h)?h:[]}catch(_){return []}}

function buscaHistPush(q){q=(q||'').trim().slice(0,80);if(q.length<2)return;const h=buscaHist().filter(x=>x!==q);h.unshift(q);ls.set('busca_hist',JSON.stringify(h.slice(0,10)))}

function musicMoreDom(){const v=$('#view');if(!v||S.tab!=='music'||!S.tok)return;v.querySelectorAll('#musmore').forEach(n=>n.remove());
 const h=buscaHist();const tr=S.m&&S.m.list[S.m.i];const isEp=tr&&tr.uri&&/:episode:/.test(tr.uri);
 const box=document.createElement('div');box.id='musmore';box.innerHTML=
  (h.length?'<section class="tp-card" aria-label="Buscas recentes" style="margin-top:0.75rem"><div class="tp-k">Buscas recentes</div><div class="redact" style="margin-top:0.375rem">'+h.map(q=>'<button type="button" class="chip" data-a="qrep" data-q="'+esc(q)+'">'+esc(q)+'</button>').join('')+'</div></section>':'')+
  (isEp?'<section class="tp-card" aria-label="Episódio atual" style="margin-top:0.75rem" id="epcard"><div class="tp-k">Episódio</div><p class="sub">Carregando…</p></section>':'')+
  '<section class="tp-card" aria-label="Artista atual" style="margin-top:0.75rem" id="artcard"><div class="tp-k">Artista atual</div><button type="button" class="chip" data-a="artLoad" style="margin-top:0.375rem">Ver artista</button><div id="artbody"></div></section>'+
  '';
 v.appendChild(box);if(isEp)episodeLoad(tr.uri)}

async function episodeLoad(uri){const box=$('#epcard');if(!box)return;const id=uri.split(':').pop();const e=await spApi('/episodes/'+id+'?market=BR');
 if(!e||!e.id){box.innerHTML='<div class="tp-k">Episódio</div><p class="sub">Não foi possível carregar o episódio.</p>';return}
 const rp=e.resume_point||{};const pos=rp.resume_position_ms?fmtHM(rp.resume_position_ms).replace(/^00:/,''):'00:00';const txt=String(e.description||'').replace(/<[^>]+>/g,'').slice(0,240);
 box.innerHTML='<div class="tp-k">Podcast</div><div style="font-weight:600;margin-top:0.25rem">'+esc(e.show&&e.show.name||'')+'</div><div class="sub" style="font-size:0.8125rem">'+esc(e.name)+'</div><div class="sub" style="font-size:0.8125rem;margin-top:0.25rem">Ponto de parada: '+pos+(rp.fully_played?' · concluído':'')+'</div>'+(txt?'<p class="sub" style="font-size:0.8125rem;margin:0.375rem 0 0">'+esc(txt)+'</p>':'')+'<button type="button" class="chip" data-a="showLoad" data-id="'+esc(e.show&&e.show.id||'')+'" style="margin-top:0.375rem">Ver podcast</button><div id="showbody"></div>'}

async function showLoad(id){const b=$('#showbody');if(!b||!id)return;b.innerHTML='<p class="sub">Carregando…</p>';const sh=await spApi('/shows/'+id+'?market=BR');const eps=await spApi('/shows/'+id+'/episodes?market=BR&limit=5');
 b.innerHTML=(sh&&sh.name?'<p class="sub" style="font-size:0.8125rem;margin:0.5rem 0 2px">'+esc(sh.name)+' · '+esc(sh.publisher||'')+'</p>':'')+((eps&&eps.items)||[]).length?'<ul class="svlist">'+eps.items.map(x=>'<li class="svd" style="font-size:0.8125rem">'+esc(x.name)+'</li>').join('')+'</ul>':'<p class="sub">Sem episódios disponíveis.</p>'}

async function artistLoad(){const b=$('#artbody');if(!b)return;b.innerHTML='<p class="sub">Carregando…</p>';const a=await spArtistOfCurrent();if(!a||!a.id){b.innerHTML='<p class="sub">Artista não identificado nesta faixa.</p>';return}
 const [ar,top,alb]=await Promise.all([spApi('/artists/'+a.id),spApi('/artists/'+a.id+'/top-tracks?market=BR'),spApi('/artists/'+a.id+'/albums?include_groups=album&market=BR&limit=6')]);
 const gen=((ar&&ar.genres)||[]).slice(0,3).join(', ');const seg=(ar&&ar.followers&&ar.followers.total)?ar.followers.total.toLocaleString('pt-BR')+' seguidores':'';
 b.innerHTML='<div style="font-weight:600;margin-top:0.375rem">'+esc(ar&&ar.name||a.name)+'</div><div class="sub" style="font-size:0.8125rem">'+esc([gen,seg].filter(Boolean).join(' · '))+'</div>'+
  ((top&&top.tracks&&top.tracks.length)?'<p class="sub" style="margin:0.5rem 0 2px;font-size:0.8125rem">Faixas populares</p><ol class="svlist">'+top.tracks.slice(0,5).map(t=>'<li class="svd" style="font-size:0.8125rem">'+esc(t.name)+'</li>').join('')+'</ol>':'')+
  ((alb&&alb.items&&alb.items.length)?'<p class="sub" style="margin:0.5rem 0 2px;font-size:0.8125rem">Álbuns</p><ul class="svlist">'+alb.items.map(x=>'<li class="svd" style="font-size:0.8125rem">'+esc(x.name)+' <span class="sub">'+esc((x.release_date||'').slice(0,4))+'</span></li>').join('')+'</ul>':'')}

async function audiolivrosLoad(){const b=$('#ablist');if(!b)return;b.innerHTML='<p class="sub">Carregando…</p>';const r=await spApi('/me/audiobooks?limit=20');const it=(r&&r.items)||[];
 b.innerHTML=it.length?'<ul class="svlist">'+it.map(x=>'<li class="svd" style="display:flex;gap:0.5rem;align-items:center"><span class="grow">'+esc(x.name)+' <span class="sub">· '+esc(x.authors&&x.authors[0]&&x.authors[0].name||'')+'</span></span><button type="button" class="chip" data-a="abRem" data-id="'+esc(x.id)+'">Remover</button></li>').join('')+'</ul>':'<p class="sub">Nenhum audiolivro salvo.</p>'}

function musicExtra(){const tr=S.m&&S.m.list[S.m.i];const sono=S.sono?'Sair do modo sono':'Modo sono';
 let h='<div class="spx" style="display:flex;gap:0.625rem;flex-wrap:wrap"><button type="button" class="chip" data-a="sono" aria-pressed="'+!!S.sono+'">'+sono+'</button><label class="sub" style="display:flex;gap:0.4rem;align-items:center">Pausar em <select id="spSleep" aria-label="Pausar música em">'+[[0,'Desativado'],[15,'15 min'],[30,'30 min'],[45,'45 min'],[60,'1 hora'],[90,'90 min']].map(([v,t])=>'<option value="'+v+'"'+((S.spSleepM||0)===v?' selected':'')+'>'+t+'</option>').join('')+'</select></label><span id="spSleepInfo" class="sub" role="status"></span>';
 if(tr&&tr.uri&&/:episode:/.test(tr.uri))h+='<button type="button" class="chip" data-a="epSave">Salvar episódio</button>';if(tr&&tr.uri&&!/:episode:/.test(tr.uri))h+='<button type="button" class="chip" data-a="albSave">Salvar álbum</button>';if(tr&&tr.uri)h+='<button type="button" class="chip" data-a="share">Compartilhar faixa</button><button type="button" class="chip" data-a="follow">Seguir artista</button>';
 return '<details class="dt" id="musMais"'+(S.musMaisOpen?' open':'')+' style="margin:0.5rem 0"><summary>Mais opções</summary>'+h+'</div><p class="sub" role="status" id="shmsg" style="margin:0.375rem 2px 0"></p></details>'}

async function shareTrack(){const tr=S.m.list[S.m.i],id=(tr.uri||'').split(':').pop();if(!id){say('Nada para compartilhar');return}
 const url='https://open.spotify.com/track/'+id;
 try{if(navigator.share){await navigator.share({title:tr.t,text:tr.t+' · '+tr.a,url});return}}catch(_){}
 try{await navigator.clipboard.writeText(url);say('Link da faixa copiado')}catch(_){const m=$('#shmsg');if(m)m.textContent='Link: '+url}}

function freeGaps(){const now=Date.now(),hoje=dayKey(new Date());const ev=(S.ev||[]).filter(r=>r[6]&&dayKey(new Date(r[6]))===hoje&&r[6]>=now-36e5).sort((a,b)=>a[6]-b[6]);
 const out=[];for(let i=0;i<ev.length-1;i++){const fim=ev[i][8];if(!fim)continue;const gap=Math.round((ev[i+1][6]-fim)/6e4);if(gap>=30)out.push({de:ev[i][1],ate:ev[i+1][1],min:gap})}
 return out}

function gapsHtml(){const g=freeGaps();if(!g.length)return '';return '<div class="tp-card" style="margin:0 0 10px"><div class="tp-k">Intervalos livres hoje</div>'+g.map(x=>'<div class="tp-s" style="font-size:0.875rem;color:var(--ink)">'+x.min+' min entre "'+x.de+'" e "'+x.ate+'"</div>').join('')+'</div>'}

function schedHtml(){const sc=(()=>{try{return JSON.parse(ls.get('rd_sched')||'null')}catch(_){return null}})();
 const opts=RADIO.s.list.map((x,i)=>x.u?'<option value="'+i+'"'+(sc&&sc.i===i?' selected':'')+'>'+esc(x.n||('Emissora '+(i+1)))+'</option>':'').join('');
 return '<details class="dt" style="margin-top:0.75rem"><summary>Programar horário</summary><div class="add" style="margin:0.5rem 0 0"><label class="sr" for="rschT">Horário</label><input type="time" id="rschT" value="'+(sc?sc.t:'07:00')+'"><label class="sr" for="rschI">Emissora</label><select id="rschI">'+opts+'</select><button type="button" class="chip" data-a="rschSet">Programar</button></div>'+
 (sc?'<p class="sub" style="margin:0.5rem 0 0">Programada para '+sc.t+' · '+esc(RADIO.s.list[sc.i]?RADIO.s.list[sc.i].n:'emissora')+' <button type="button" class="chip" data-a="rschDel" style="margin-left:0.375rem">Cancelar</button></p>':'')+'<p class="sub" style="margin:0.375rem 0 0">Funciona com o painel aberto. O navegador pode bloquear o som sem um toque antes.</p></details>'}

function tvSchedHtml(){let sc;try{sc=JSON.parse(ls.get('tv_sched')||'null')}catch(_){}
 const opts=(S.tv.list||[]).map((x,i)=>x.u?'<option value="'+i+'"'+(sc&&sc.i===i?' selected':'')+'>'+esc(x.n)+'</option>':'').join('');
 return '<details class="dt" style="margin-top:0.75rem"><summary>Programar horário</summary><div class="add" style="margin:0.5rem 0 0"><label class="sr" for="tvschT">Horário</label><input type="time" id="tvschT" value="'+(sc?sc.t:'19:00')+'"><label class="sr" for="tvschI">Canal</label><select id="tvschI">'+opts+'</select><button type="button" class="chip" data-a="tvschSet">Programar</button></div>'+
 (sc?'<p class="sub" style="margin:0.5rem 0 0">Programado para '+sc.t+' · '+esc(S.tv.list[sc.i]?S.tv.list[sc.i].n:'canal')+' <button type="button" class="chip" data-a="tvschDel" style="margin-left:0.375rem">Cancelar</button></p>':'')+'<p class="sub" style="margin:0.375rem 0 0">Abre o canal no horário marcado, com o painel aberto. Canais sem link não podem ser programados.</p></details>'}

function tvSchedCheck(){let sc;try{sc=JSON.parse(ls.get('tv_sched')||'null')}catch(_){return}if(!sc||!S.tv.list[sc.i]||!S.tv.list[sc.i].u)return;
 const now=new Date(),hm=String(now.getHours()).padStart(2,'0')+':'+String(now.getMinutes()).padStart(2,'0'),hoje=dayKey(now);
 if(hm===sc.t&&sc.last!==hoje){sc.last=hoje;ls.set('tv_sched',JSON.stringify(sc));S.tv.cur=sc.i;pick('tv');say('Programação: abrindo '+S.tv.list[sc.i].n)}}

function weekStart(d){const x=new Date(d);const w=(x.getDay()+6)%7;x.setDate(x.getDate()-w);x.setHours(0,0,0,0);return x}

function weekHtml(){const ini=weekStart(cd()),hoje=dayKey(new Date());const evs=S.ev||[],ts=S.tasks||[];
 const dias=[...Array(7).keys()].map(i=>{const x=new Date(ini);x.setDate(x.getDate()+i);return x});
 return '<section aria-label="Semana" style="margin:0 0 12px"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.5rem"><b>Semana de '+ini.toLocaleDateString('pt-BR',{day:'2-digit',month:'short'})+'</b><button type="button" class="chip" data-a="cweek" aria-pressed="true">Ver o dia</button></div>'+
  dias.map(x=>{const k=dayKey(x);const e=evs.filter(r=>r[6]&&dayKey(new Date(r[6]))===k).sort((a,b)=>a[6]-b[6]);const t=ts.filter(t=>t.due===k&&!t.d);
   const linhas=e.map(r=>'<li style="font-size:0.8125rem">'+new Date(r[6]).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})+' · '+r[1]+'</li>').concat(t.map(t=>'<li style="font-size:0.8125rem;opacity:.8">Tarefa: '+esc(t.t)+'</li>')).join('');
   return '<div style="display:flex;gap:0.625rem;padding:0.5rem 0;border-top:1px solid rgba(255,255,255,.08)"><div style="width:4.625rem;flex:none;'+(k===hoje?'font-weight:700;color:var(--acc,#fff)':'')+'">'+x.toLocaleDateString('pt-BR',{weekday:'short',day:'2-digit'})+'</div><ul style="margin:0;padding:0 0 0 14px;flex:1;min-width:0">'+(linhas||'<li class="sub" style="font-size:0.8125rem;list-style:none;margin-left:-14px">Livre</li>')+'</ul></div>'}).join('')+'</section>'}
