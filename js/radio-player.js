/* Reprodução do rádio: tocar, parar, falhas, temporizador de sono, faixas e reconexão. Declarações movidas de radio.js; carregadas antes dele (não executam nada na carga). */
function rdDetach(){if(RADIO.s.hls){try{RADIO.s.hls.destroy()}catch(e){radErro(e)}RADIO.s.hls=null}}

function rdStop(){const eraTocando=!!(RADIO.s.on||RADIO.s.i>=0);RADIO.s.tok++;rdDetach();try{RA.pause();RA.removeAttribute('src');RA.load()}catch(e){radErro(e)}RADIO.s.i=-1;RADIO.s.st='';RADIO.s.on=false;rdRender();if(eraTocando)say('Rádio pausada.')}

function radErro(e){try{const m='rádio: '+((e&&e.message)||e);const agora=Date.now();const R=RADIO.s;if(R._errMsg===m&&agora-(R._errT||0)<30000)return;R._errMsg=m;R._errT=agora;if(typeof logErr==='function')logErr(m)}catch(_){}}

function radMotivo(){try{if(typeof navigator!=='undefined'&&navigator.onLine===false)return 'Sem conexão com a internet.';const e=(typeof RA!=='undefined')&&RA&&RA.error;if(e){if(e.code===4)return 'O endereço não é um stream de áudio suportado.';if(e.code===2)return 'Falha de rede ao carregar o stream.';if(e.code===3)return 'O áudio recebido não pôde ser decodificado.'}}catch(e){radErro(e)}return 'A emissora não respondeu.'}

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

function radEstadosVazios(v){const p=[...v.querySelectorAll('p.sub')].find(e=>/Nenhuma estação favorita ainda/.test(e.textContent));
 if(p){const b=document.createElement('div');b.className='rad-vazio';b.innerHTML='<span class="rad-vazio-ic" aria-hidden="true">'+ic('heart')+'</span><b>Nenhuma favorita ainda</b><p class="sub">Toque e segure uma emissora para favoritar.</p><button type="button" class="chip" data-a="radIrTodas">Ver emissoras</button>';p.replaceWith(b)}}

function radFalhas(){try{const a=JSON.parse(ls.get('rd_falhas')||'[]');return Array.isArray(a)?a:[]}catch(_){return []}}

function radFalhaSet(u,on){if(!u)return;const a=radFalhas().filter(x=>x!==u);if(on)a.push(u);try{ls.set('rd_falhas',JSON.stringify(a.slice(-50)))}catch(e){radErro(e)}}

function radFaixaSet(t){const novo=t||null;if(!novo)RADIO.s.faixaTent=true;if((RADIO.s.faixa||null)===novo)return;RADIO.s.faixa=novo;if(novo){const h=radListaLS('rd_faixas');if(!h.length||h[0].t!==novo){const s=RADIO.s.list[RADIO.s.i]||{};h.unshift({t:novo,n:s.n||'',h:Date.now()});try{ls.set('rd_faixas',JSON.stringify(radFaixasValidas(h,Date.now())))}catch(e){radErro(e)}}}const sp=document.querySelector('#radFlutuante .rf-txt span');const no=radNoAr(RADIO.s.list[RADIO.s.i]);if(sp&&RADIO.s.on){if(no)sp.textContent='No ar: '+no;else if(novo)sp.textContent=novo}}

function radFaixaLer(){const s=RADIO.s.list[RADIO.s.i];if(!s||!s.u||!RADIO.s.on)return;const u=s.u.replace(/^http:/i,'https:');const ac=new AbortController();const to=setTimeout(()=>ac.abort(),8000);fetch(u,{headers:{'Icy-MetaData':'1'},signal:ac.signal,cache:'no-store'}).then(async res=>{const mi=+(res.headers.get('icy-metaint')||0);if(!mi||!res.body){radFaixaSet(null);return}const rd=res.body.getReader();let buf=new Uint8Array(0);while(buf.length<mi+4097){const x=await rd.read();if(x.done)break;const nb=new Uint8Array(buf.length+x.value.length);nb.set(buf);nb.set(x.value,buf.length);buf=nb}rd.cancel().catch(()=>{});const len=(buf[mi]||0)*16;if(!len){radFaixaSet(null);return}const txt=new TextDecoder('utf-8').decode(buf.slice(mi+1,mi+1+len));const m=/StreamTitle='([^']*)'/.exec(txt);const t=m&&m[1].trim()?m[1].trim():null;radFaixaSet(t)}).catch(()=>radFaixaSet(null)).finally(()=>clearTimeout(to))}

function radSonoFadeOut(){const v0=(RADIO.s.vol!=null?RADIO.s.vol:1);let p=0;const passos=20;const iv=setInterval(()=>{p++;try{RA.volume=Math.max(0,v0*(1-p/passos))}catch(e){radErro(e)}if(p>=passos){clearInterval(iv);const bt=document.querySelector('#radFlutuante [data-a="rplay"]');if(bt)bt.click();try{RA.volume=v0}catch(e){radErro(e)}}},1000)}

function radVolAbrir(){const pop=document.getElementById('rfVolPop');if(pop){pop.hidden=false;const sl=document.getElementById('rfVolR');if(sl)sl.focus()}}

function radColTocar(nome){const o=radColLer();const ids=(o[nome]||[]).map(u=>RADIO.s.list.findIndex(s=>s.u===u)).filter(k=>k>=0);if(!ids.length){radToast('Coleção vazia');return}RADIO.s.fila=ids.slice(1).map(k=>RADIO.s.list[k].u);rdPlay(ids[0]);radToast('"'+nome+'" em sequência. Use próxima para avançar.')}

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

function radRegistraTocada(x){if(!x||!x.u)return;try{ls.set('rd_ultima_url',x.u);ls.set('rd_hist',JSON.stringify([x.u,...radListaLS('rd_hist').filter(u=>u!==x.u)].slice(0,6)));radAgendaSync()}catch(e){radErro(e)}}

function rsTopBoxHtml(){return '<details class="dt" id="rstopBox"'+(S.rsTopOpen?' open':'')+' style="margin:0.5rem 0"><summary>Mais acessadas por país (diretório)</summary><div class="redact" role="group" aria-label="Escolher país" style="margin-top:0.4rem">'+RS_PAISES.map(([c,n])=>'<button type="button" class="chip" data-a="rstop" data-cc="'+c+'">'+n+'</button>').join('')+'</div></details>'}

function rdSchedCheck(){}

function radIniciarTimers(){
 agendar(()=>{try{radFaixaLer()}catch(e){radErro(e)}},45000);
 (function radPausaCruzada(){let spAntes=false,rdAntes=false;agendar(()=>{try{const sp=!!(S&&S.m&&S.m.play);const rd=!!RADIO.s.on;if(rd&&!rdAntes&&sp&&S.tok){const pr=spApi('/me/player/pause',{method:'PUT'});if(pr&&pr.catch)pr.catch(()=>{})}if(sp&&!spAntes&&rd){const bt=document.querySelector('#radFlutuante [data-a="rplay"]');if(bt)bt.click()}spAntes=sp;rdAntes=rd}catch(e){radErro(e)}},2000)})();
 agendar(()=>{try{radAutoVerif()}catch(e){radErro(e)}},30*60*1000);
 setTimeout(()=>{try{radAutoVerif()}catch(e){radErro(e)}},60000);
}

function radEstadoHtml(){if(typeof navigator!=='undefined'&&navigator.onLine===false)return '<span class="rad-estado">Sem conexão</span>';const st=RADIO.s;if(st.on&&st.st==='live')return '<span class="rad-live">Ao vivo</span>';if(st.st==='load'||st.st==='wait')return '<span class="rad-estado">Conectando…</span>';if(st.st==='err')return '<span class="rad-estado">Falha ao conectar</span>';if(st.on)return '<span class="rad-live">Ao vivo</span>';return ''}
