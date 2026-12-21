// Funções de nível superior movidas de notch.js (seções: Rádio: buscar mais rádios no diretório Radio Browser; Relógio (horário de São Paulo), data e previsão do tempo; Livros (EPUB, versão 1); Anotações: exportar e importar (JSON); EPUB com posição exata (CFI) via epub.js).
// Só declaram funções; nada executa aqui. Carregado antes de notch.js.
function savedBox(){const R=RADIO.s,L=R.list,open=R.savedOpen?' open':'';
 const itemL=(x,i)=>{const cur=i===R.cur;return '<li class="svd'+(cur?' cur':'')+'"><button type="button" class="svdbtn" data-a="rpick" data-i="'+i+'" aria-current="'+cur+'"><span class="grow">'+esc(x.n||('Emissora '+(i+1)))+(x.u&&isFav(x.u)?' <span class="fav" aria-label="favorita">★</span>':'')+'</span></button></li>'};const comL=L.map((x,i)=>[x,i]).filter(([x])=>x.u),semL=L.map((x,i)=>[x,i]).filter(([x])=>!x.u);const items=comL.map(([x,i])=>itemL(x,i)).join('')+(semL.length?'<li class="sub" role="presentation" style="margin-top:0.5rem">Precisa de configuração</li>'+semL.map(([x,i])=>itemL(x,i)).join(''):'');
 return '<details class="dt rsv" id="rsvdet"'+open+'><summary>Rádios salvas ('+L.length+')</summary>'+(L.length?'<p class="sub" style="margin:0 0 0.4rem">Toque em uma rádio para começar a ouvi-la.</p><ul class="svlist">'+items+'</ul>':'<p class="sub">Nenhuma rádio salva ainda. Use Buscar mais rádios para adicionar.</p>')+'</details>'}

function tpUv(v){return v<3?'Baixo':v<6?'Moderado':v<8?'Alto':v<11?'Muito alto':'Extremo'}

function tpHM(t){return t?String(t).slice(11,16):'--:--'}

function tempoViewBase(){const w=WX.data;
 if(!w)return '<div class="tp"><h2>Tempo</h2><p class="sub">'+(WX.busy?'Carregando o tempo…':'Tempo indisponível agora. Confira a conexão com a internet.')+'</p></div>';
 const c=w.current,d=w.daily,h=w.hourly,cur=wmo(c.weather_code),N=10;
 const idx=h&&h.time?Math.max(0,h.time.indexOf(String(c.time).slice(0,13)+':00')):0;
 const hours=h&&h.time?[...Array(24).keys()].map(k=>idx+k).filter(k=>k<h.time.length).map(k=>'<div><span>'+(k===idx?'Agora':String(h.time[k]).slice(11,13)+'h')+'</span>'+wIcon(wmo(h.weather_code[k]).i)+'<span>'+Math.round(h.temperature_2m[k])+'°</span>'+(h.precipitation_probability&&h.precipitation_probability[k]>=20?'<span style="color:#64d2ff;font-size:0.75rem">'+h.precipitation_probability[k]+'%</span>':'')+'</div>').join(''):'';
 const L=[...Array(N).keys()].filter(k=>d.time[k]),gmin=Math.min(...L.map(k=>d.temperature_2m_min[k])),gmax=Math.max(...L.map(k=>d.temperature_2m_max[k])),span=(gmax-gmin)||1;
 const days=L.map(k=>{const mn=d.temperature_2m_min[k],mx=d.temperature_2m_max[k],x=wmo(d.weather_code[k]),pp=d.precipitation_probability_max?d.precipitation_probability_max[k]:0;
  const lbl=k===0?'Hoje':cap(fWd.format(new Date(d.time[k]+'T12:00:00-03:00'))).replace(/\.?$/,'.');
  return '<div><span>'+lbl+'<span class="sr">, '+x.t+'</span></span>'+wIcon(x.i)+'<span class="mn">'+Math.round(mn)+'°</span><span class="tp-bar"><i style="left:'+((mn-gmin)/span*100).toFixed(1)+'%;width:'+Math.max(4,(mx-mn)/span*100).toFixed(1)+'%"></i></span><span class="mx">'+Math.round(mx)+'°'+(pp>=20?'<span class="pp">'+pp+'%</span>':'')+'</span></div>'}).join('');
 const card=(k,v,sub)=>'<div class="tp-card"><div class="tp-k">'+k+'</div><div class="tp-v">'+v+'</div>'+(sub?'<div class="tp-s">'+sub+'</div>':'')+'</div>';
 const uv=d.uv_index_max?d.uv_index_max[0]:null,pp0=d.precipitation_probability_max?d.precipitation_probability_max[0]:null;
 return '<div class="tp" aria-label="Tempo em '+esc(WX.loc.n)+'">'+
  '<div class="tp-head"><div class="tp-city">'+esc(WX.loc.n.split(',')[0])+'</div><div class="tp-temp" aria-label="'+Math.round(c.temperature_2m)+' graus">'+Math.round(c.temperature_2m)+'°</div><div class="tp-cond">'+cur.t+'</div><div class="tp-hl">Máx '+Math.round(d.temperature_2m_max[0])+'° Mín '+Math.round(d.temperature_2m_min[0])+'°</div></div>'+
  (hours?'<section class="tp-card" aria-label="Previsão por hora"><h3>Previsão por hora</h3><div class="tp-hours">'+hours+'</div></section>':'')+
  '<section class="tp-card" aria-label="Previsão de 10 dias"><h3>Previsão de 10 dias</h3><div class="tp-days">'+days+'</div></section>'+
  '<div class="tp-grid">'+
   card('Sensação térmica',Math.round(c.apparent_temperature)+'°',Math.round(c.apparent_temperature)>Math.round(c.temperature_2m)?'Mais quente que a temperatura':'Mais fria que a temperatura')+
   card('Umidade',Math.round(c.relative_humidity_2m)+'%','')+
   card('Vento',Math.round(c.wind_speed_10m)+' km/h '+bussola(c.wind_direction_10m),'')+(c.visibility!=null?card('Visibilidade',(c.visibility/1000).toFixed(1).replace('.',',')+' km',''):'')+(c.surface_pressure!=null?card('Pressão',Math.round(c.surface_pressure)+' hPa',''):'')+(c.dew_point_2m!=null?card('Ponto de orvalho',Math.round(c.dew_point_2m)+'°',''):'')+
   (uv!=null?card('Índice UV',Math.round(uv),tpUv(uv)):'')+
   (pp0!=null?card('Chance de chuva',pp0+'%','Hoje'):'')+
   card('Nascer do sol',tpHM(d.sunrise&&d.sunrise[0]),'Pôr do sol '+tpHM(d.sunset&&d.sunset[0]))+
  '</div><p class="tp-src">Dados: Open-Meteo</p></div>'}

function tpPages(){let x=[];try{x=JSON.parse(ls.get('wx_extra')||'[]')||[]}catch(_){}return [WX.loc].concat(Array.isArray(x)?x.slice(0,5):[])}

function tpUrl(loc){return 'https://api.open-meteo.com/v1/forecast?'+new URLSearchParams({latitude:loc.lat,longitude:loc.lon,current:'temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,wind_direction_10m,weather_code,surface_pressure,dew_point_2m,visibility',hourly:'temperature_2m,relative_humidity_2m,weather_code,precipitation_probability,wind_speed_10m,wind_gusts_10m',daily:'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,uv_index_max,sunrise,sunset',timezone:'auto',forecast_days:'10'})}

async function tpFetch(loc){WX.pages=WX.pages||{};const k=loc.lat+','+loc.lon,c=WX.pages[k];if(c&&Date.now()-c.at<30*60000)return c.d;const r=await fetch(tpUrl(loc));if(!r.ok)throw 0;const j=await r.json();if(!j.current||!j.daily)throw 0;WX.pages[k]={d:j,at:Date.now()};return j}

function tpRender(loc,data){const sd=WX.data,sl=WX.loc;WX.data=data;WX.loc=loc;try{return tempoViewBase()}finally{WX.data=sd;WX.loc=sl}}

function tpHead(P,i){return '<p class="sub" id="wmsg" role="status" style="margin:0 0 6px"></p>'+
 (P.length<6?'':'')+
 (i>0?'<button type="button" class="chip" data-a="tpdel" style="margin:0 0 8px">Remover esta cidade</button>':'')}

function tpDots(P,i){return '<div class="tpdots" role="tablist" aria-label="Cidades salvas">'+P.map((p,k)=>'<button type="button" role="tab" class="tpdot'+(k===i?' on':'')+'" data-a="tpdot" data-i="'+k+'" aria-selected="'+(k===i)+'" aria-label="'+esc(p.n)+'"></button>').join('')+'</div><p class="sub" style="text-align:center;margin:0.25rem 0 0">'+esc(P[i].n)+' · '+(i+1)+' de '+P.length+'</p>'}

function tempoView(){const P=tpPages();WX.pg=Math.min(Math.max(0,WX.pg||0),P.length-1);const i=WX.pg,loc=P[i];
 let body;
 if(i===0)body=tpRender(loc,WX.data);
 else{const c=WX.pages&&WX.pages[loc.lat+','+loc.lon];
  if(c)body=tpRender(loc,c.d);
  else{tpFetch(loc).then(()=>{if(S.tab==='tempo')view()}).catch(()=>{if(S.tab==='tempo')view()});body='<div class="tp"><p class="sub">Carregando '+esc(loc.n)+'…</p></div>'}}
 return body+tpHourHtml(i===0?WX.data:((WX.pages&&WX.pages[loc.lat+','+loc.lon])||{}).d)+tpExtras(loc,i===0?WX.data:((WX.pages&&WX.pages[loc.lat+','+loc.lon])||{}).d)+tpDots(P,i)+tpHead(P,i)}

function tpRain(data){const h=data&&data.hourly;if(!h||!h.time||!h.precipitation_probability)return '';
 const i=Math.max(0,h.time.indexOf(String(data.current.time).slice(0,13)+':00')),jan=h.precipitation_probability.slice(i,i+6),tm=h.time.slice(i,i+6);
 const k=jan.findIndex(p=>p>=50);if(k<0)return '<div class="tp-card" style="margin:0 0 10px"><div class="tp-k">Chuva nas próximas 6 horas</div><div class="tp-s" style="font-size:0.9375rem;color:var(--ink)">Sem chuva prevista</div></div>';
 let e=k;while(e+1<jan.length&&jan[e+1]>=50)e++;
 return '<div class="tp-card" style="margin:0 0 10px"><div class="tp-k">Chuva nas próximas 6 horas</div><div class="tp-s" style="font-size:0.9375rem;color:var(--ink)">Começa às '+tm[k].slice(11,16)+(e>k?' e vai até às '+tm[e].slice(11,16):' (pode ser rápida)')+' · '+jan[k]+'% de chance</div></div>'}

function tpAir(loc){WX.air=WX.air||{};const k=loc.lat+','+loc.lon,c=WX.air[k];if(c&&Date.now()-c.at<30*60000)return c.d;if(!WX.airBusy||!WX.airBusy[k]){WX.airBusy=WX.airBusy||{};WX.airBusy[k]=1;
  fetch('https://air-quality-api.open-meteo.com/v1/air-quality?'+new URLSearchParams({latitude:loc.lat,longitude:loc.lon,current:'us_aqi,pm2_5,pm10',timezone:'auto'})).then(r=>r.ok?r.json():null).then(j=>{if(j&&j.current){WX.air[k]={d:j.current,at:Date.now()}}}).catch(()=>{}).finally(()=>{delete WX.airBusy[k];if(S.tab==='tempo')view()})}
 return null}

function tpExtras(loc,data){if(!data)return '';const a=tpAir(loc);let air='';
 if(a&&a.us_aqi!=null){const cat=AQI.find(x=>a.us_aqi<=x[0])[1];air='<div class="tp-card" style="margin:0 0 10px"><div class="tp-k">Qualidade do ar</div><div class="tp-v" style="font-size:1.875rem">'+Math.round(a.us_aqi)+'</div><div class="tp-s" style="font-size:0.9375rem;color:var(--ink)">'+cat+' · PM2,5: '+(a.pm2_5!=null?a.pm2_5:'—')+' µg/m³</div></div>'}
 const resumo=bestTimeHtml(data)+luzHtml(data)+tpRain(data)+chanceHtml(data)+air+ontemHtml(loc,data);return resumo?'<div class="tp-resumo-grid">'+resumo+'</div>':''}

function ontemHtml(loc,data){if(!data||!data.current)return '';const key=loc.lat+','+loc.lon+','+dayKey(new Date());
 let c=null;try{c=JSON.parse(ls.get('ontem')||'null')}catch(_){}
 if(!c||c.key!==key){if(!WX.ontemBusy){WX.ontemBusy=true;const y=new Date();y.setDate(y.getDate()-1);const yk=dayKey(y);
  fetch('https://archive-api.open-meteo.com/v1/archive?'+new URLSearchParams({latitude:loc.lat,longitude:loc.lon,hourly:'temperature_2m',start_date:yk,end_date:yk,timezone:'auto'})).then(r=>r.ok?r.json():null).then(j=>{if(j&&j.hourly){const h=new Date().getHours();const t=j.hourly.temperature_2m[h];if(t!=null){ls.set('ontem',JSON.stringify({key,t}));if(S.tab==='tempo')view()}}}).catch(()=>{}).finally(()=>{WX.ontemBusy=false})}
  return ''}
 const hoje=Math.round(data.current.temperature_2m),ont=Math.round(c.t),dif=hoje-ont;
 const txt=dif===0?'Mesma temperatura de ontem nesta hora ('+ont+'°).':Math.abs(dif)+'° '+(dif>0?'mais quente':'mais fria')+' que ontem nesta hora (ontem '+ont+'°).';
 return '<section class="tp-card" aria-label="Comparação com ontem" style="margin:0 0 10px"><div class="tp-k">Comparado com ontem</div><div class="tp-s" style="font-size:0.9375rem;color:var(--ink)">'+txt+'</div></section>'}

function luzHtml(data){const d=data&&data.daily;if(!d||!d.sunrise||!d.sunset)return '';
 const dur=i=>{if(!d.sunrise[i]||!d.sunset[i])return null;const a=new Date(d.sunrise[i]),b=new Date(d.sunset[i]);return (b-a)/36e5};
 const fmt=h=>h==null||isNaN(h)?'—':Math.floor(h)+' h '+String(Math.round((h%1)*60)).padStart(2,'0')+' min';
 return '<section class="tp-card" aria-label="Horário de luz do dia" style="margin:0 0 10px"><div class="tp-k">Luz do dia</div><div class="tp-s" style="font-size:0.9375rem;color:var(--ink);margin-top:0.375rem">Hoje: '+fmt(dur(0))+' ('+(d.sunrise[0]||'').slice(11,16)+' às '+(d.sunset[0]||'').slice(11,16)+')</div>'+(d.sunrise[1]?'<div class="tp-s" style="font-size:0.9375rem;color:var(--ink)">Amanhã: '+fmt(dur(1))+'</div>':'')+'</section>'}

function bussola(g){if(g==null||isNaN(g))return '';const n=['N','NE','L','SE','S','SO','O','NO'];return n[Math.round(g/45)%8]}

function chanceHtml(data){const h=data&&data.hourly;if(!h||!h.time||!h.precipitation_probability)return '';
 const i=Math.max(0,h.time.indexOf(String(data.current.time).slice(0,13)+':00'));const p=h.precipitation_probability.slice(i,i+24),tm=h.time.slice(i,i+24);if(!p.length)return '';
 return '<section class="tp-card" aria-label="Chance de chuva por hora" style="margin:0 0 10px"><div class="tp-k">Chance de chuva nas próximas 24 horas</div><div style="display:flex;align-items:flex-end;gap:0.1875rem;height:4.375rem;margin-top:0.5rem" role="img" aria-label="Chance de chuva por hora: '+p.map((v,k)=>tm[k].slice(11,13)+'h '+v+'%').join(', ')+'">'+p.map(v=>'<i style="flex:1;display:block;min-height:0.125rem;height:'+Math.max(2,v)+'%;background:#64d2ff;border-radius:0.1875rem 3px 1px 1px"></i>').join('')+'</div><div class="sub" style="display:flex;justify-content:space-between;font-size:0.75rem;margin-top:0.25rem"><span>'+(tm[0]||'').slice(11,13)+'h</span><span>'+(tm[23]||'').slice(11,13)+'h</span></div></section>'}

function tpCurLoc(){const P=tpPages();return P[Math.min(WX.pg||0,P.length-1)]}

function tpGridPts(loc){const pts=[];for(const dy of [-0.3,0,0.3])for(const dx of [-0.3,0,0.3])pts.push({lat:+(loc.lat+dy).toFixed(3),lon:+(loc.lon+dx).toFixed(3),dy,dx});return pts}

async function tpGridLoad(loc){WX.grid=WX.grid||{};const k=loc.lat+','+loc.lon,c=WX.grid[k];if(c&&Date.now()-c.at<30*60000)return c.d;
 const pts=tpGridPts(loc);const r=await fetch('https://api.open-meteo.com/v1/forecast?'+new URLSearchParams({latitude:pts.map(p=>p.lat).join(','),longitude:pts.map(p=>p.lon).join(','),current:'temperature_2m,precipitation',timezone:'auto'}));
 if(!r.ok)throw 0;const j=await r.json();const arr=Array.isArray(j)?j:[j];
 const d=pts.map((p,i)=>({lat:p.lat,lon:p.lon,dy:p.dy,dx:p.dx,t:arr[i]&&arr[i].current?arr[i].current.temperature_2m:null,p:arr[i]&&arr[i].current?arr[i].current.precipitation:null}));WX.grid[k]={d,at:Date.now()};return d}

function tpDir(p){const v=p.dy>0?'Norte':p.dy<0?'Sul':'';const h=p.dx>0?'Leste':p.dx<0?'Oeste':'';return (v&&h)?v+'-'+h:(v||h||'Centro')}

function tpListDraw(d){const l=$('#tpmapl');if(!l)return;l.innerHTML=d.map(p=>'<li class="svd" style="display:flex;justify-content:space-between;padding:0.375rem 4px;font-size:0.875rem"><span>'+tpDir(p)+'</span><b>'+(p.t==null?'—':Math.round(p.t)+'°C')+(p.p>0?' · chuva '+p.p+' mm':'')+'</b></li>').join('')}

function lfLoad(){if(window.L)return Promise.resolve();if(lfReady)return lfReady;lfReady=new Promise((res,rej)=>{const cs=document.createElement('link');cs.rel='stylesheet';cs.href='https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css';document.head.appendChild(cs);
 const sc=document.createElement('script');sc.src='https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js';sc.onload=res;sc.onerror=()=>{lfReady=null;rej(new Error('leaflet'))};document.head.appendChild(sc)});return lfReady}

function tpMapDraw(loc,d){const el=$('#tpmap');if(!el||!window.L)return;
 if(tpMapObj&&tpMapObj.getContainer()===el)return;
 if(tpMapObj){tpMapObj.remove();tpMapObj=null}
 tpMapObj=window.L.map(el,{zoomControl:false}).setView([loc.lat,loc.lon],10);
 window.L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:18,attribution:'&copy; OpenStreetMap'}).addTo(tpMapObj);
 d.forEach(p=>{if(p.t==null)return;const col=p.t<15?'#64d2ff':p.t<25?'#30d158':p.t<30?'#ff9f0a':'#ff453a';
  window.L.marker([p.lat,p.lon],{icon:window.L.divIcon({className:'',html:'<span class="tpmt" style="background:'+col+'">'+Math.round(p.t)+'°</span>',iconSize:null}),keyboard:false,title:tpDir(p)}).addTo(tpMapObj)})}

async function radarDraw(){const el=$('#tpmap');if(!el||!window.L||!tpMapObj||tpMapObj.getContainer()!==el)return;
 try{if(!radarHost){const r=await fetch('https://api.rainviewer.com/public/weather-video.json');const j=await r.json();const past=j.radar&&j.radar.past;if(!past||!past.length)return;radarHost={host:j.host,path:past[past.length-1].path}}
  if(radarLayer)radarLayer.remove();radarLayer=window.L.tileLayer(radarHost.host+radarHost.path+'/256/{z}/{x}/{y}/2/1_1.png',{opacity:.6,attribution:'Radar: RainViewer'}).addTo(tpMapObj)}
 catch(_){}}

function tpMapInit(){const el=$('#tpmap');if(!el)return;const loc=tpCurLoc();if(!loc)return;
 tpGridLoad(loc).then(d=>{tpListDraw(d);return lfLoad().then(()=>tpMapDraw(loc,d)).catch(()=>{})}).catch(()=>{const l=$('#tpmapl');if(l)l.innerHTML='<li class="sub">Não foi possível carregar a região agora.</li>'})}

function tpHourHtml(data){const sel=ls.get('tp_hour')||'';const hora=sel.slice(2)||'18:00',dia=sel.slice(0,1)||'0';
 const form='<form id="tphrform" class="tpalert" style="margin:0 0 10px"><div class="tp-k" style="margin-bottom:0.375rem">Previsão para um horário</div><div class="add" style="margin:0"><label class="sr" for="tphday">Dia</label><select id="tphday"><option value="0"'+(dia==='0'?' selected':'')+'>Hoje</option><option value="1"'+(dia==='1'?' selected':'')+'>Amanhã</option></select><label class="sr" for="tphtime">Horário</label><input type="time" id="tphtime" value="'+hora+'"><button>Ver</button></div></form>';
 if(!data||!data.hourly||!data.hourly.time)return form;
 const d0=new Date();d0.setDate(d0.getDate()+(+dia));const key=dayKey(d0)+'T'+hora.slice(0,2)+':00';const h=data.hourly,i=h.time.indexOf(key);
 if(i<0)return form+'<div class="tp-card" style="margin:0 0 10px"><div class="tp-s" style="font-size:0.9375rem;color:var(--ink)">Sem previsão para esse horário</div></div>';
 return form+'<div class="tp-card" style="margin:0 0 10px"><div class="tp-k">'+(dia==='1'?'Amanhã':'Hoje')+' às '+hora+'</div><div class="tp-v" style="font-size:1.875rem">'+Math.round(h.temperature_2m[i])+'°</div><div class="tp-s" style="font-size:0.9375rem;color:var(--ink)">'+wmo(h.weather_code[i]).t+' · '+(h.precipitation_probability?h.precipitation_probability[i]:0)+'% de chuva</div></div>'}

function tpGo(dir){const n=tpPages().length;WX.pg=Math.min(n-1,Math.max(0,(WX.pg||0)+dir));view()}

function logErr(m){try{let l=JSON.parse(ls.get('err_log')||'[]');if(!Array.isArray(l))l=[];l.push({t:new Date().toISOString(),tab:S.tab,m:String(m).slice(0,200)});ls.set('err_log',JSON.stringify(l.slice(-20)))}catch(_){}}

function temaAtual(){if(ls.get('tema')===null&&ls.get('tema_definido')!=='1')return Object.assign({},TEMAS.azul);try{const t=JSON.parse(ls.get('tema')||'null');if(t&&typeof t==='object')return t}catch(_){}return {bg:ls.get('tema_bg')||'',acc:ls.get('tema_acc')||'',ink:'',row:''}}

function paginaClara(){const d=document.documentElement.dataset.theme;if(d==='light')return true;if(d==='dark')return false;return !!(window.matchMedia&&matchMedia('(prefers-color-scheme: light)').matches)}



function applyColors(){const r=document.documentElement.style,t=temaAtual();
 const set=(k,v)=>v?r.setProperty(k,v):r.removeProperty(k);
 const personalizado=ls.get('tema')!==null;
 /* paleta padrão (escura) não pode deixar o texto claro numa página clara */
 const inkSeguro=(!personalizado&&paginaClara())?null:t.ink;
 set('--bgc',t.bg);set('--ink',inkSeguro);set('--row',t.row);set('--acc',t.acc)}

function saveTema(){ls.set('tema',JSON.stringify({bg:$('#thBg').value,ink:$('#thInk').value,row:$('#thRow').value,acc:$('#thAcc').value}));ls.del('tema_bg');ls.del('tema_acc')}

function swMs(){return sw.acc+(sw.run?Date.now()-sw.t0:0)}

function swFmt(ms){const t=Math.floor(ms/10),c=t%100,sec=Math.floor(t/100)%60,min=Math.floor(t/6000)%60,h=Math.floor(t/360000);return (h?h+':':'')+String(min).padStart(2,'0')+':'+String(sec).padStart(2,'0')+'.'+String(c).padStart(2,'0')}

function swTick(){clearInterval(swTimer);if(!sw.run)return;swTimer=setInterval(()=>{const el=$('#swv');if(el)el.textContent=swFmt(swMs());else clearInterval(swTimer)},100)}

function diaKey(ms){return dayKey(new Date(ms))}

function resumoHtml(){const hoje=dayKey(new Date());let h={};try{h=JSON.parse(ls.get('pomo_hist')||'{}')||{}}catch(_){}
 const ciclosHoje=h[hoje]||0;let ciclos7=0;for(let i=0;i<7;i++)ciclos7+=h[dayKey(new Date(Date.now()-i*864e5))]||0;
 const ini7=Date.now()-6*864e5;
 const feitasHoje=(S.tasks||[]).filter(t=>t.d&&t.mod&&diaKey(t.mod)===hoje).length;
 const feitas7=(S.tasks||[]).filter(t=>t.d&&t.mod&&t.mod>=ini7).length;
 const pendentes=(S.tasks||[]).filter(t=>!t.d).length;
 const cumpridos=(S.ev||[]).filter(r=>r[6]&&diaKey(r[6])===hoje&&r[8]&&r[8]<Date.now()).length;
 const linha=(k,v)=>'<div style="display:flex;justify-content:space-between;padding:0.375rem 0;border-top:1px solid rgba(255,255,255,.08)"><span>'+k+'</span><b>'+v+'</b></div>';
 return '<section class="tp-card" aria-label="Balanço do dia"><h3 class="tkh" style="margin:0 0 6px">Balanço de hoje</h3>'+linha('Ciclos de foco',ciclosHoje)+linha('Tarefas concluídas',feitasHoje)+linha('Compromissos já cumpridos',cumpridos)+'</section>'+
 '<section class="tp-card" aria-label="Revisão da semana" style="margin-top:0.75rem"><h3 class="tkh" style="margin:0 0 6px">Revisão da semana</h3>'+linha('Ciclos de foco (7 dias)',ciclos7)+linha('Tarefas concluídas (7 dias)',feitas7)+linha('Tarefas pendentes agora',pendentes)+'<p class="sub" style="margin:0.5rem 0 0">Tarefas concluídas são contadas pela data da última alteração.</p></section>'}

function fxCache(){try{return JSON.parse(ls.get('fx')||'null')}catch(_){return null}}

async function fxLoad(){const c=fxCache();if(c&&Date.now()-c.at<6*36e5)return;
 try{const r=await fetch('https://open.er-api.com/v6/latest/USD');if(!r.ok)return;const j=await r.json();if(j&&j.rates){ls.set('fx',JSON.stringify({at:Date.now(),rates:j.rates}));if(grupoFerr())view()}}catch(_){}}

function fxHtml(){const c=fxCache();if(!c)fxLoad();
 const opt=(sel)=>FX_MOEDAS.map(m=>'<option value="'+m+'"'+(m===sel?' selected':'')+'>'+m+'</option>').join('');
 return '<section class="tp-card" aria-label="Conversor de moeda" style="margin-top:0.75rem"><h3 class="tkh" style="margin:0 0 6px">Moedas</h3>'+
  '<div class="add" style="margin:0"><label class="sr" for="fxq">Valor</label><input id="fxq" inputmode="decimal" value="100" autocomplete="off"><label class="sr" for="fxde">De</label><select id="fxde">'+opt('USD')+'</select><label class="sr" for="fxpa">Para</label><select id="fxpa">'+opt('BRL')+'</select></div>'+
  '<p id="fxres" role="status" style="font-size:1.25rem;font-weight:600;margin:0.625rem 0 0">'+(c?'':'Carregando cotações…')+'</p>'+
  '<p class="sub" style="margin:0.375rem 0 0">Cotações: open.er-api.com. Atualizadas a cada 6 horas e podem ter atraso.</p></section>'}

function fxRun(){const c=fxCache(),r=$('#fxres'),q=parseFloat(String($('#fxq').value).replace(',','.')),de=$('#fxde').value,pa=$('#fxpa').value;if(!r)return;
 if(!c||!c.rates){r.textContent='Cotações indisponíveis agora';return}if(isNaN(q)){r.textContent='Digite um número';return}
 const v=q/c.rates[de]*c.rates[pa];r.textContent=q.toLocaleString('pt-BR')+' '+de+' = '+v.toLocaleString('pt-BR',{maximumFractionDigits:2})+' '+pa}

function listenTick(){try{const hoje=dayKey(new Date());let L=JSON.parse(ls.get('listen')||'{}')||{};L[hoje]=L[hoje]||{r:{},s:{}};
 if(rdPlaying()&&RADIO.s.list[RADIO.s.cur]){const n=rdName(RADIO.s.cur);L[hoje].r[n]=(L[hoje].r[n]||0)+15}
 const tr=S.m&&S.m.play&&S.m.list&&S.m.list[S.m.i];if(tr&&tr.t){const k=tr.t+(tr.a?' · '+tr.a:'');L[hoje].s[k]=(L[hoje].s[k]||0)+15}
 const ks=Object.keys(L).sort();if(ks.length>400)ks.slice(0,ks.length-400).forEach(k=>delete L[k]);ls.set('listen',JSON.stringify(L))}catch(_){}}

function retroPeriodo(dias){const L=(()=>{try{return JSON.parse(ls.get('listen')||'{}')||{}}catch(_){return {}}})();const r={},s={};let tr=0,ts=0;
 for(let i=0;i<dias;i++){const k=dayKey(new Date(Date.now()-i*864e5));const d=L[k];if(!d)continue;
  Object.entries(d.r||{}).forEach(([n,v])=>{r[n]=(r[n]||0)+v;tr+=v});Object.entries(d.s||{}).forEach(([n,v])=>{s[n]=(s[n]||0)+v;ts+=v})}
 const top=o=>Object.entries(o).sort((a,b)=>b[1]-a[1]).slice(0,3);
 const fmt=sec=>{const h=Math.floor(sec/3600),m=Math.round((sec%3600)/60);return h?h+' h '+m+' min':m+' min'};
 return {tr,ts,top:top(r),tops:top(s),fmt}}

function retroHtml(){const per=[['Hoje',1],['Esta semana',7],['Este mês',30],['Este ano',365]];
 return '<section class="tp-card" aria-label="Retrospectiva de escuta" style="margin-bottom:0.75rem"><h3 class="tkh" style="margin:0 0 6px">Retrospectiva</h3>'+
  per.map(([l,d])=>{const p=retroPeriodo(d);const lista=(arr)=>arr.length?arr.map(([n,v])=>esc(n)+' ('+p.fmt(v)+')').join(', '):'—';
   return '<div style="padding:0.5rem 0;border-top:1px solid rgba(255,255,255,.08)"><div style="display:flex;justify-content:space-between"><b>'+l+'</b><span>Rádio '+p.fmt(p.tr)+' · Música '+p.fmt(p.ts)+'</span></div><div class="sub" style="font-size:0.8125rem;margin-top:0.25rem">Mais ouvidas: rádio: '+lista(p.top)+' · música: '+lista(p.tops)+'</div></div>'}).join('')+
  '</section>'}

function ouvidoSec(dias){const L=(()=>{try{return JSON.parse(ls.get('listen')||'{}')||{}}catch(_){return {}}})();let t=0;for(let i=0;i<dias;i++){const d=L[dayKey(new Date(Date.now()-i*864e5))];if(d){Object.values(d.r||{}).forEach(v=>t+=v);Object.values(d.s||{}).forEach(v=>t+=v)}}return t}

function metaHtml(){const meta=parseFloat(ls.get('meta_escuta'))||0;const sem=ouvidoSec(7)/3600;const pc=meta?Math.min(100,Math.round(sem/meta*100)):0;
 return '<section class="tp-card" aria-label="Meta de escuta" style="margin-top:0.75rem"><div class="tp-k">Meta de escuta semanal</div>'+
  (meta?'<div style="margin-top:0.375rem;font-size:0.9375rem;color:var(--ink)">'+sem.toFixed(1).replace('.',',')+' de '+String(meta).replace('.',',')+' horas</div><div role="progressbar" aria-label="Progresso da meta de escuta" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+pc+'" style="height:0.5rem;border-radius:0.25rem;background:rgba(255,255,255,.14);margin:0.5rem 0;overflow:hidden"><i style="display:block;height:100%;width:'+pc+'%;background:var(--acc,#30d158)"></i></div>':'<p class="sub" style="margin:0.375rem 0 0">Defina quantas horas de música ou rádio você quer ouvir por semana.</p>')+
  '<form id="metaform" class="add" style="margin:0.5rem 0 0"><label class="sr" for="metah">Horas por semana</label><input id="metah" inputmode="decimal" placeholder="Horas por semana (ex.: 10)" maxlength="5" autocomplete="off"><button>Salvar meta</button></form></section>'}

function anoStats(){const L=(()=>{try{return JSON.parse(ls.get('listen')||'{}')||{}}catch(_){return {}}})();const ano=String(new Date().getFullYear());let sec=0;Object.entries(L).forEach(([k,d])=>{if(k.slice(0,4)!==ano)return;Object.values(d.r||{}).forEach(v=>sec+=v);Object.values(d.s||{}).forEach(v=>sec+=v)});
 let h={};try{h=JSON.parse(ls.get('pomo_hist')||'{}')||{}}catch(_){}let ciclos=0;Object.entries(h).forEach(([k,v])=>{if(k.slice(0,4)===ano)ciclos+=v||0});
 const tarefas=(S.tasks||[]).filter(t=>t.d&&t.mod&&String(new Date(t.mod).getFullYear())===ano).length;return {horas:Math.round(sec/360)/10,ciclos,tarefas,ano}}

function anoHtml(){const a=anoStats();const txt='Meu ano de '+a.ano+': '+String(a.horas).replace('.',',')+' horas de escuta, '+a.ciclos+' ciclos de foco e '+a.tarefas+' tarefas concluídas.';
 return '<section class="tp-card" aria-label="Retrospectiva do ano" style="margin-top:0.75rem"><div class="tp-k">Retrospectiva de '+a.ano+'</div><div style="margin-top:0.375rem;font-size:0.9375rem;color:var(--ink)">'+txt+'</div><button type="button" class="chip" data-a="retroShare" style="margin-top:0.5rem">Compartilhar resumo</button></section>'}

function shareRetro(){const a=anoStats();const txt='Meu ano de '+a.ano+': '+String(a.horas).replace('.',',')+' horas de escuta, '+a.ciclos+' ciclos de foco e '+a.tarefas+' tarefas concluídas.';
 if(navigator.share){navigator.share({title:'Retrospectiva '+a.ano,text:txt}).catch(()=>{})}else{navigator.clipboard&&navigator.clipboard.writeText(txt).then(()=>say('Resumo copiado')).catch(()=>say(txt))}}

function linksList(){try{const l=JSON.parse(ls.get('links')||'[]');return Array.isArray(l)?l:[]}catch(_){return []}}

function linksView(){const L=linksList();
 return '<h2>Links</h2><p class="sub" style="margin:0 0 10px">Links fixados. Abrem em uma nova aba.</p>'+
 (L.length?'<ul class="svlist">'+L.map(x=>'<li class="svd" style="display:flex;align-items:center;gap:0.5rem"><a class="grow" href="'+esc(x.u)+'" target="_blank" rel="noopener noreferrer" style="color:inherit;text-decoration:underline">'+esc(x.n)+'</a><button type="button" class="chip" data-a="linkdel" data-id="'+esc(x.id)+'" aria-label="Remover link: '+esc(x.n)+'">Remover</button></li>').join('')+'</ul>':'<p class="sub">Nenhum link fixado ainda.</p>')+
 '<form id="linkform" class="add" style="margin-top:0.75rem"><label class="sr" for="linkn">Nome do link</label><input id="linkn" placeholder="Nome (ex.: Portal do trabalho)" maxlength="60" autocomplete="off"><label class="sr" for="linku">Endereço (https)</label><input id="linku" placeholder="https://…" maxlength="300" autocomplete="off" inputmode="url"><button>Fixar link</button></form><p class="err" id="linkerr" role="alert"></p>'}

function linkAdd(){const n=$('#linkn').value.trim().slice(0,60),u=$('#linku').value.trim(),err=$('#linkerr');
 if(!n){err.textContent='Informe um nome.';return}
 if(!/^https:\/\/\S+$/i.test(u)){err.textContent='O endereço precisa começar com https://';return}
 const L=linksList();L.push({id:'k'+Date.now().toString(36),n,u});ls.set('links',JSON.stringify(L.slice(0,200)));view();say('Link fixado: '+n)}

function linkDel(id){ls.set('links',JSON.stringify(linksList().filter(x=>x.id!==id)));view();say('Link removido')}

function resumoTexto(){const hoje=new Date(),k=dayKey(hoje);let h={};try{h=JSON.parse(ls.get('pomo_hist')||'{}')||{}}catch(_){}
 const feitas=(S.tasks||[]).filter(t=>t.d&&t.mod&&dayKey(new Date(t.mod))===k).length,ciclos=h[k]||0,ev=(S.ev||[]).filter(r=>r[8]&&r[8]<Date.now()&&dayKey(new Date(r[6]))===k).length;
 let t='Resumo do dia. '+feitas+' tarefa'+(feitas===1?'':'s')+' concluída'+(feitas===1?'':'s')+', '+ciclos+' ciclo'+(ciclos===1?'':'s')+' de foco e '+ev+' compromisso'+(ev===1?'':'s')+' cumprido'+(ev===1?'':'s')+'.';
 if(WX.data&&WX.data.current)t+=' Agora '+Math.round(WX.data.current.temperature_2m)+' graus, '+wmo(WX.data.current.weather_code).t.toLowerCase()+'.';return t}

function lerResumo(){if(!('speechSynthesis' in window)){say('Leitura em voz alta não disponível neste navegador');return}
 const u=new SpeechSynthesisUtterance(resumoTexto());u.lang='pt-BR';speechSynthesis.cancel();speechSynthesis.speak(u)}

function resumoVozHtml(){return '<section class="tp-card" aria-label="Ouvir o resumo" style="margin-bottom:0.75rem"><div class="tp-k">Resumo em voz alta</div><div class="sub" style="margin-top:0.375rem">Lê o resumo do dia e o tempo atual com a voz do aparelho.</div><button type="button" class="chip" data-a="lerResumo" style="margin-top:0.5rem">Ouvir resumo</button></section>'}

function senhaHtml(){return '<section class="tp-card" aria-label="Gerador de senha" style="margin-top:0.75rem"><div class="tp-k">Gerador de senha</div>'+
 '<form id="pwform" class="add" style="margin:0.5rem 0 0"><label for="pwlen" class="sub">Tamanho</label><input id="pwlen" type="number" min="8" max="64" value="16" style="width:5rem"><label class="sr" for="pwgo">Gerar</label><button id="pwgo">Gerar senha</button></form>'+
 '<div style="display:flex;flex-wrap:wrap;gap:0.75rem;margin:0.5rem 0;font-size:0.875rem"><label><input type="checkbox" id="pwmai" checked> Maiúsculas</label><label><input type="checkbox" id="pwmin" checked> Minúsculas</label><label><input type="checkbox" id="pwnum" checked> Números</label><label><input type="checkbox" id="pwsim" checked> Símbolos</label></div>'+
 '<div style="display:flex;gap:0.5rem;align-items:center"><code id="pwout" style="flex:1;word-break:break-all;background:var(--row);padding:0.625rem;border-radius:0.625rem;font-size:1rem;min-height:1.375rem" aria-live="polite"></code><button type="button" class="chip" data-a="pwcopy">Copiar</button></div>'+
 '<p class="sub" style="margin:0.375rem 0 0">Gerada no seu aparelho com aleatoriedade criptográfica. Não é guardada.</p></section>'}

function senhaGerar(){const len=Math.min(64,Math.max(8,parseInt($('#pwlen').value,10)||16));
 const grupos=[];if($('#pwmai').checked)grupos.push('ABCDEFGHIJKLMNOPQRSTUVWXYZ');if($('#pwmin').checked)grupos.push('abcdefghijklmnopqrstuvwxyz');if($('#pwnum').checked)grupos.push('0123456789');if($('#pwsim').checked)grupos.push('!@#$%&*+-=?');
 if(!grupos.length){say('Escolha pelo menos um tipo de caractere');return}
 const all=grupos.join('');const r=new Uint32Array(1);const pick=(set)=>{let x;do{crypto.getRandomValues(r);x=r[0]}while(x>=Math.floor(4294967296/set.length)*set.length);return set[x%set.length]};
 let p=grupos.map(g=>pick(g));while(p.length<len)p.push(pick(all));
 for(let i=p.length-1;i>0;i--){crypto.getRandomValues(r);const j=r[0]%(i+1);[p[i],p[j]]=[p[j],p[i]]}
 $('#pwout').textContent=p.join('')}

function diasProdHtml(){const nomes=['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'];const c=[0,0,0,0,0,0,0];
 let h={};try{h=JSON.parse(ls.get('pomo_hist')||'{}')||{}}catch(_){}
 Object.entries(h).forEach(([k,v])=>{const d=new Date(k+'T12:00:00');if(!isNaN(d))c[d.getDay()]+=v||0});
 (S.tasks||[]).filter(t=>t.d&&t.mod).forEach(t=>{c[new Date(t.mod).getDay()]+=1});
 const top=c.map((v,i)=>[v,i]).sort((a,b)=>b[0]-a[0]).slice(0,3).filter(x=>x[0]>0);
 const hoje=new Date();const feitas=(S.tasks||[]).filter(t=>t.d&&t.mod&&dayKey(new Date(t.mod))===dayKey(hoje)).length;
 let ciclos=h[dayKey(hoje)]||0;const ev=(S.ev||[]).filter(r=>r[8]&&r[8]<Date.now()&&dayKey(new Date(r[6]))===dayKey(hoje)).length;
 const frase='Hoje: '+feitas+' tarefa(s) concluída(s), '+ciclos+' ciclo(s) de foco e '+ev+' compromisso(s) cumprido(s).';
 return '<section class="tp-card" aria-label="Resumo do dia em uma frase" style="margin-top:0.75rem"><div class="tp-k">Resumo do dia</div><div style="margin-top:0.375rem;font-size:0.9375rem;color:var(--ink)">'+frase+'</div></section>'+
  '<section class="tp-card" aria-label="Dias mais produtivos" style="margin-top:0.75rem"><div class="tp-k">Dias mais produtivos</div><div style="margin-top:0.375rem;font-size:0.9375rem;color:var(--ink)">'+(top.length?top.map(([v,i])=>nomes[i]+' ('+v+')').join(' · '):'Ainda sem dados suficientes')+'</div><p class="sub" style="margin:0.375rem 0 0">Conta ciclos de foco e tarefas concluídas por dia da semana.</p></section>'}

function utilView(){
  const opts=(arr)=>arr.map(u=>'<option value="'+u+'">'+u+'</option>').join('');
 return '<h2>Utilidades</h2>'+resumoVozHtml()+retroHtml()+metaHtml()+anoHtml()+resumoHtml()+diasProdHtml()+fxHtml()+senhaHtml()+
 '<section class="tp-card" style="margin-top:0.75rem"><h3 class="tkh" style="margin:0 0 6px">Cronômetro</h3><div id="swv" style="font:700 44px/1 system-ui;font-variant-numeric:tabular-nums;text-align:center;margin:0.5rem 0">'+swFmt(swMs())+'</div><div style="display:flex;gap:0.5rem;justify-content:center"><button type="button" class="chip" data-a="swgo">'+(sw.run?'Pausar':'Iniciar')+'</button><button type="button" class="chip" data-a="swreset">Zerar</button></div></section>'+
 '<section class="tp-card" style="margin-top:0.75rem"><h3 class="tkh" style="margin:0 0 6px">Conversor</h3>'+
 '<div class="add" style="margin:0"><label class="sr" for="cvq">Valor</label><input id="cvq" inputmode="decimal" placeholder="Valor" value="1" autocomplete="off"><label class="sr" for="cvk">Tipo</label><select id="cvk"><option value="len">Comprimento</option><option value="peso">Peso</option><option value="temp">Temperatura</option></select></div>'+
 '<div class="add" style="margin:0.5rem 0 0"><label class="sr" for="cvde">De</label><select id="cvde">'+opts(CONV.len.u)+'</select><label class="sr" for="cvpara">Para</label><select id="cvpara">'+opts(CONV.len.u.slice(1))+'</select></div>'+
 '<p id="cvres" role="status" style="font-size:1.25rem;font-weight:600;margin:0.625rem 0 0">'+'</p></section>'}

function cvRun(){const k=$('#cvk').value,q=parseFloat(String($('#cvq').value).replace(',','.')),de=$('#cvde').value,pa=$('#cvpara').value,r=$('#cvres');
 if(isNaN(q)){r.textContent='Digite um número';return}
 if(k==='temp'){const v=de==='°C'?(pa==='°F'?q*9/5+32:q):(pa==='°C'?(q-32)*5/9:q);r.textContent=q+' '+de+' = '+(Math.round(v*100)/100)+' '+pa;return}
 const f=CONV[k].f,v=q*f[de]/f[pa];r.textContent=q+' '+de+' = '+(Math.round(v*10000)/10000)+' '+pa}

function cvSetUnits(){const k=$('#cvk').value,u=CONV[k].u,de=$('#cvde'),pa=$('#cvpara');const opt=a=>a.map(x=>'<option value="'+x+'">'+x+'</option>').join('');de.innerHTML=opt(u);pa.innerHTML=opt(u);pa.selectedIndex=k==='temp'?1:Math.min(1,u.length-1)}

function notesList(){let l=[];try{l=JSON.parse(ls.get('notas_list')||'null')}catch(_){}
 if(!Array.isArray(l)||!l.length){const t=ls.get('notas')||'';l=[{id:'n1',n:'Nota 1',t,at:+(ls.get('notas_at')||Date.now())}];ls.set('notas_list',JSON.stringify(l));ls.set('notas_cur','n1')}
 return l}

function notesSave(l){ls.set('notas_list',JSON.stringify(l));onAgendar();const c=notaCurItem(l);ls.set('notas',c?c.t:'');ls.set('notas_at',String(Date.now()))}

function notaCurItem(l){l=l||notesList();const id=ls.get('notas_cur');return l.find(x=>x.id===id)||l[0]}

function notaSel(id){ls.set('notas_cur',id)}

function notaPrevLinhas(t){return String(t||'').replace(/<li[^>]*>/gi,'• ').replace(/<\/li>/gi,'\n').replace(/<br\s*\/?>/gi,'\n').replace(/<\/(p|div|h[1-6]|ul|ol)>/gi,'\n').replace(/<[^>]+>/g,'').replace(/[ \t]+/g,' ').replace(/\n\s*\n+/g,'\n').trim().slice(0,220)}

function notaFiltrada(L){const sec=S.notaSec||'todas';return L.filter(n=>sec==='todas'?true:sec==='fav'?!!n.fav:sec.startsWith('pasta:')?(n.pasta||'')===sec.slice(6):sec.startsWith('tag:')?noteTags(n).includes(sec.slice(4)):true)}

function notaSecoes(L){const pastas=[...new Set(L.map(n=>(n.pasta||'').trim()).filter(Boolean))];const tags=[...new Set(L.flatMap(n=>noteTags(n)))];const f=S.notaSec||'todas';
 const ic=(d)=>'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'+d+'</svg>';
 const IC={todas:ic('<path d="M4 4h16v16H4z"/><path d="M8 9h8M8 13h8M8 17h5"/>'),fav:ic('<path d="M12 3l2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2-4.5-4.4 6.2-.9z"/>'),pasta:ic('<path d="M3 7h6l2 2h10v10H3z"/>'),tag:ic('<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="7.5" r="1.2"/>'),lixeira:ic('<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>')};
 const btn=(k,t,i)=>'<button type="button" class="mus-nav'+(f===k?' on':'')+'" data-a="nsec" data-s="'+esc(k)+'"'+(f===k?' aria-current="true"':'')+'><span class="mus-nav-ic">'+(i||'')+'</span><span class="mus-nav-tx">'+esc(t)+'</span></button>';
 const grupo=(titulo,chave,itens,vazio)=>{const aberto=f.startsWith(chave+':');return '<details class="notas-grupo"'+(aberto?' open':'')+'><summary class="mus-nav notas-sum"><span class="mus-nav-ic">'+(chave==='pasta'?IC.pasta:IC.tag)+'</span><span class="mus-nav-tx">'+titulo+'</span></summary><div class="notas-sub">'+(itens||'<p class="sub">'+vazio+'</p>')+'</div></details>'};
 return btn('todas','Todas as notas',IC.todas)+btn('fav','Favoritas',IC.fav)+grupo('Pastas','pasta',pastas.map(p=>btn('pasta:'+p,p,IC.pasta)).join(''),'Nenhuma pasta ainda.')+grupo('Tags','tag',tags.map(t=>btn('tag:'+t,'#'+t,IC.tag)).join(''),'Nenhuma tag ainda.')+btn('lixeira','Lixeira',IC.lixeira)}

function notaCardHtml(n,i){const cor=['#fff3a3','#bfe6ff','#c8f7c5','#ffd0d8','#e6dcff','#ffe0b3'][i%6];const alt=[7,10,8.5,12,9,11][i%6];
 return '<button type="button" class="nota-card" data-a="nsel" data-id="'+esc(n.id)+'" style="background:'+cor+';min-height:'+alt+'rem" aria-label="Abrir nota: '+esc(n.n||'Sem título')+'"><b>'+esc(n.n||'Sem título')+'</b>'+(n.fav?'<span aria-label="favorita" style="float:right">★</span>':'')+'<span class="nota-prev">'+esc(notaPrevLinhas(n.t)||'Nota vazia')+'</span><span class="nota-dt">'+esc(new Date(n.at||Date.now()).toLocaleDateString('pt-BR'))+'</span></button>'}

function notaGradeHtml(L){const f=notaFiltrada(L);const sec=S.notaSec||'todas';
 if(sec==='lixeira')return '<h3 class="mus-h">Recém-apagada</h3>'+(S.undoNote?'<p class="sub">Você pode restaurar a última nota apagada.</p><div class="tr-acoes"><button type="button" class="chip" data-a="nundo">Desfazer exclusão</button></div>':'<p class="sub">Nenhuma nota apagada recentemente.</p>');
 return '<div class="rad-head"><h3 class="mus-h">Bloco de Notas</h3><button type="button" class="chip" data-a="nnew">+ Nova nota</button></div><div class="mus-top"><label class="sr" for="nsearch">Pesquisar notas</label><input id="nsearch" type="search" placeholder="Pesquisar notas" maxlength="60" autocomplete="off"></div><div id="nres" role="status"></div>'+(f.length?'<div class="nota-grid">'+f.map((n,i)=>notaCardHtml(n,i)).join('')+'</div>':'<p class="sub">'+(sec==='fav'?'Nenhuma nota favorita ainda.':'Nenhuma nota nesta seção. Toque em "+ Nova nota".')+'</p>')}

function notaEditorHtml(c){const tb=(acao,lab,txt)=>'<button type="button" class="chip" data-a="nfmt" data-c="'+acao+'" aria-label="'+lab+'" title="'+lab+'" style="min-width:2.5rem;min-height:2.5rem;padding:0 10px">'+txt+'</button>';
 const barra='<div role="toolbar" aria-label="Formatação do texto" style="display:flex;gap:0.375rem;flex-wrap:wrap;align-items:center;margin-bottom:0.5rem">'+tb('bold','Negrito','<b>N</b>')+tb('italic','Itálico','<i>I</i>')+tb('underline','Sublinhado','<u>S</u>')+tb('h2','Título','T')+tb('ul','Lista com marcadores','•')+tb('ol','Lista numerada','1.')+tb('justifyLeft','Alinhar à esquerda','⇤')+tb('justifyCenter','Centralizar','≡')+tb('justifyRight','Alinhar à direita','⇥')+tb('removeFormat','Limpar formatação','Tx')+'<label class="sr" for="nTam">Tamanho da fonte</label><select id="nTam" data-a="nTam" style="min-height:2.5rem;border-radius:0.625rem;padding:0 8px;background:rgba(0,0,0,.35);color:#fff;border:0">'+[14,17,20,24,30].map(p=>'<option value="'+p+'"'+(p===17?' selected':'')+'>'+p+' px</option>').join('')+'</select></div>';
 return '<div class="tr-acoes" style="margin:0 0 0.5rem"><button type="button" class="chip" data-a="notaVoltar">‹ Notas</button><button type="button" class="chip" data-a="nfav" aria-pressed="'+!!c.fav+'">'+(c.fav?'★ Favorita':'☆ Favoritar')+'</button></div>'+
  '<label class="sr" for="ntitle">Nome da nota</label><input id="ntitle" value="'+esc(c.n)+'" maxlength="60" style="width:100%;box-sizing:border-box;margin-bottom:0.5rem;border-radius:0.75rem;padding:0.625rem;background:rgba(0,0,0,.35);color:#fff;border:0;font:inherit">'+
  '<div class="tr-form" style="margin:0 0 0.5rem"><label>Vincular a<select id="nref" style="border-radius:0.75rem;padding:0.5rem;background:rgba(0,0,0,.35);color:#fff;border:0">'+notaRefOpts(c.ref||'')+'</select></label><label>Pasta<input id="npasta" maxlength="30" value="'+esc(c.pasta||'')+'" style="border-radius:0.75rem;padding:0.5rem;background:rgba(0,0,0,.35);color:#fff;border:0"></label></div>'+
  barra+'<div id="notas" contenteditable="true" role="textbox" aria-multiline="true" aria-label="Texto da nota, com formatação" style="min-height:14rem;width:100%;box-sizing:border-box;border-radius:0.875rem;padding:0.75rem;font:inherit;line-height:1.6;background:rgba(0,0,0,.35);color:#fff;overflow-wrap:anywhere">'+notaHtmlDe(c)+'</div>'+
  '<div style="margin-top:0.5rem">'+notaImgsHtml(c)+'</div><div style="display:flex;justify-content:space-between;align-items:center;margin-top:0.5rem;gap:0.5rem;flex-wrap:wrap"><span class="sub" id="nct">'+(c.t||'').length+' de 5000</span><span style="display:flex;gap:0.5rem;flex-wrap:wrap"><button type="button" class="chip" data-a="ndel">Apagar nota</button><button type="button" class="chip" data-a="nexp">Exportar (.txt)</button><button type="button" class="chip" data-a="nshare">Compartilhar</button><button type="button" class="chip" data-a="ditado" aria-label="Ditar uma ideia">Ditar ideia</button></span></div><p class="sub" id="dtmsg" role="status"></p>'}

function notaBarraAcoes(c){const ic=(d)=>'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'+d+'</svg>';
 const acao=(a,rot,icone,extra)=>'<button type="button" class="notas-acao" data-a="'+a+'"'+(extra||'')+' aria-label="'+rot+'">'+icone+'<span class="notas-lbl" aria-hidden="true">'+rot+'</span></button>';
 return acao('notaTexto','Texto',ic('<path d="M4 6V4h16v2M9 20h6M12 4v16"/>'))+acao('notaLista','Lista',ic('<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/>'))+acao('notaAnexar','Anexar imagem',ic('<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 17l-6-6-8 8"/>'))+acao('notaConfig','Configurações de nota',ic('<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>'))+acao('nshare','Compartilhar',ic('<path d="M12 3v12M8 7l4-4 4 4M5 13v7h14v-7"/>'))+acao('nfav','Favoritar',ic('<path d="M12 3l2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2-4.5-4.4 6.2-.9z"/>'),' aria-pressed="'+!!c.fav+'"')}

function notasView(){const L=notesList(),c=notaCurItem(L);const tela=S.notaTela||'grade';
 const corpo=tela==='editor'?notaEditorHtml(c):notaGradeHtml(L);
 const nav=notaSecoes(L);
 return '<section class="mus-root notas-root npc" aria-label="Notas" style="background:linear-gradient(160deg,#2b2b33 0%,#0b0b0d 100%)"><div class="mus-menu"><aside class="mus-glass mus-side" aria-label="Seções de notas"><h2 class="mus-h">Anotações</h2><nav class="mus-navs">'+nav+'</nav></aside><section class="mus-glass mus-main" aria-label="Conteúdo das notas">'+corpo+'</section></div><div class="mus-bar notas-bar" role="toolbar" aria-label="Ações da nota">'+notaBarraAcoes(c)+'</div></section>'}

function notaSearch(q){const out=$('#nres');if(!out)return;q=(q||'').trim().toLowerCase();if(!q){out.innerHTML='';return}
 const hits=notesList().filter(n=>(n.n+' '+n.t).toLowerCase().includes(q));
 out.innerHTML=hits.length?'<ul class="svlist">'+hits.map(n=>'<li class="svd"><button type="button" class="svdbtn" data-a="nsel" data-id="'+esc(n.id)+'"><span class="grow">'+esc(n.n)+'</span></button></li>').join('')+'</ul>':'<p class="sub">Nenhuma nota encontrada</p>'}

function notaExport(){const c=notaCurItem(notesList());const blob=new Blob([c.n+'\n\n'+c.t],{type:'text/plain;charset=utf-8'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=(c.n||'nota').replace(/[\\/:*?"<>|]+/g,'-')+'.txt';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1000);say('Nota exportada')}

function notaImgsHtml(c){const imgs=c.imgs||[];return '<div style="display:flex;gap:0.5rem;flex-wrap:wrap;align-items:center">'+imgs.map((src,i)=>'<figure style="margin:0;position:relative"><img src="'+src+'" alt="Foto '+(i+1)+' da nota" style="width:6rem;height:6rem;object-fit:cover;border-radius:0.625rem"><button type="button" class="chip" data-a="nimgdel" data-i="'+i+'" style="position:absolute;top:0.25rem;right:0.25rem;padding:0.125rem 8px">×</button></figure>').join('')+(imgs.length<3?'<label class="chip" style="cursor:pointer">Anexar imagem<input type="file" id="nimg" accept="image/*" style="display:none"></label>':'')+'</div>'}

function notaAddImg(file){const L=notesList(),c=notaCurItem(L);if(!file||!file.type.startsWith('image/')){say('Escolha um arquivo de imagem');return}
 const img=new Image(),url=URL.createObjectURL(file);img.onload=()=>{const m=Math.min(1,700/Math.max(img.width,img.height));const cv=document.createElement('canvas');cv.width=Math.round(img.width*m);cv.height=Math.round(img.height*m);cv.getContext('2d').drawImage(img,0,0,cv.width,cv.height);
  c.imgs=(c.imgs||[]).concat([cv.toDataURL('image/jpeg',0.72)]).slice(0,3);URL.revokeObjectURL(url);notesSave(L);view();say('Foto adicionada à nota')};img.onerror=()=>say('Não foi possível abrir a imagem');img.src=url}

function notaTitle(v){const L=notesList(),c=notaCurItem(L);c.n=(v||'Sem título').slice(0,60);notesSave(L);document.querySelectorAll('#view [data-a="nsel"][data-id="'+c.id+'"] b').forEach(b=>{b.textContent=c.n})}

function notaRefOpts(cur){const ts=(S.tasks||[]).filter(t=>!t.d).slice(0,50),es=(S.ev||[]).filter(r=>r[7]&&r[6]>=Date.now()-36e5).slice(0,30);
 return '<option value="">Sem vínculo</option>'+ts.map(t=>'<option value="task:'+esc(String(t.id))+'"'+(cur==='task:'+t.id?' selected':'')+'>Tarefa: '+esc(t.t)+'</option>').join('')+es.map(r=>'<option value="ev:'+esc(r[7])+'"'+(cur==='ev:'+r[7]?' selected':'')+'>Compromisso: '+esc(r[1])+'</option>').join('')}

function notaNewRef(ref){const L=notesList();const id='n'+Date.now().toString(36);L.push({id,n:'Nota',t:'',at:Date.now(),ref:ref||''});notesSave(L);notaSel(id);pick('notas');}

function notaNew(){const L=notesList();const id='n'+Date.now().toString(36);L.push({id,n:'Nova nota',t:'',at:Date.now()});notesSave(L);notaSel(id);S.notaTela='editor';view();const t=$('#ntitle');if(t){t.focus();t.select()}}

function notaDel(){let L=notesList();if(L.length<=1){const c=notaCurItem(L);c.t='';c.n='Nota 1';notesSave(L);view();say('Nota limpa');return}const c=notaCurItem(L);S.undoNote={n:c,i:L.indexOf(c)};L=L.filter(x=>x.id!==c.id);notesSave(L);notaSel(L[0].id);S.notaTela='grade';view();say('Nota apagada. Use Desfazer para restaurar')}

function ditar(){const R=window.SpeechRecognition||window.webkitSpeechRecognition,m=$('#dtmsg');if(!R){m.textContent='Captura por voz não disponível neste navegador.';return}
 const rec=new R();rec.lang='pt-BR';rec.interimResults=false;m.textContent='Ouvindo…';
 rec.onresult=e=>{const t=e.results[0][0].transcript;const L=notesList(),c=notaCurItem(L);c.t=((c.t?c.t+'\n':'')+t).slice(0,5000);c.at=Date.now();notesSave(L);view();$('#dtmsg').textContent='Ideia adicionada à nota'};
 rec.onerror=()=>{m.textContent='Não foi possível ouvir. Verifique a permissão do microfone.'};rec.start()}

function desfazerGeral(){const u=UNDO_STACK.pop();if(!u){say('Nada para desfazer');return false}
 UNDO_BUSY=true;try{ls0.set(u.k,u.v);if(u.k==='tasks'){try{S.tasks=JSON.parse(u.v)||[]}catch(_){}}}finally{UNDO_BUSY=false}
 view();say('Desfeito');return true}

function buscaView(){return '<h2>Buscar</h2><label class="sr" for="gq">Buscar em tudo</label><input id="gq" type="search" placeholder="Buscar em tarefas, notas, compromissos e links" maxlength="80" autocomplete="off" style="width:100%;box-sizing:border-box;border-radius:0.875rem;padding:0.75rem;background:var(--row);color:var(--ink);border:0;font:inherit;margin-bottom:0.625rem"><div id="gres" role="status"></div>'}

function buscaResultados(q){const out=$('#gres');if(!out)return;q=(q||'').trim().toLowerCase();if(q.length<2){out.innerHTML='<p class="sub">Digite pelo menos 2 letras.</p>';return}
 const has=x=>String(x||'').toLowerCase().includes(q);const itens=[];
 (S.tasks||[]).forEach(t=>{if(has(t.t)||has(t.tag))itens.push({tipo:'Tarefa',txt:t.t,go:'tasks'})});
 notesList().forEach(n=>{if(has(n.n)||has(n.t)||has(n.tags))itens.push({tipo:'Nota',txt:n.n,go:'notas',id:n.id})});
 (S.ev||[]).forEach(r=>{if(has(r[1]))itens.push({tipo:'Compromisso',txt:r[1],go:'cal'})});
 linksList().forEach(l=>{if(has(l.n)||has(l.u))itens.push({tipo:'Link',txt:l.n,go:'links'})});
 let inbox=[];try{inbox=JSON.parse(ls.get('inbox')||'[]')||[]}catch(_){}
 inbox.forEach(x=>{if(has(x.t))itens.push({tipo:'Ideia',txt:x.t,go:'tasks'})});
 out.innerHTML=itens.length?'<ul class="svlist">'+itens.slice(0,50).map((x,_i)=>'<li class="svd"><button type="button" class="svdbtn" data-a="gopen" data-go="'+x.go+'"'+(x.id?' data-id="'+esc(x.id)+'"':'')+'><span class="grow"><span class="sub">'+x.tipo+' · </span>'+esc(x.txt)+'</span></button></li>').join('')+'</ul>':'<p class="sub">Nada encontrado para "'+esc(q)+'".</p>'}

function undoUI(){let b=document.getElementById('undobtn');
 if(!UNDO_STACK.length){if(b)b.remove();return}
 if(!b){b=document.createElement('button');b.id='undobtn';b.type='button';b.textContent='Desfazer';b.setAttribute('aria-label','Desfazer última alteração');b.addEventListener('click',()=>desfazerGeral());document.body.appendChild(b)}}

function livrosMeta(){try{const l=JSON.parse(ls.get('livros')||'[]');return Array.isArray(l)?l:[]}catch(_){return []}}

function livrosSave(l){ls.set('livros',JSON.stringify(l.slice(0,300)))}

function idbAbrir(){if(LIV_IDB)return Promise.resolve(LIV_IDB);if(!window.indexedDB)return Promise.resolve(null);
 return new Promise(res=>{const r=indexedDB.open(LIV_DB,1);r.onupgradeneeded=()=>r.result.createObjectStore('arquivos');r.onsuccess=()=>{LIV_IDB=r.result;res(LIV_IDB)};r.onerror=()=>res(null)})}

async function idbPut(id,blob){const db=await idbAbrir();if(!db){LIV_MEM[id]=blob;return true}return new Promise(res=>{const t=db.transaction('arquivos','readwrite');t.objectStore('arquivos').put(blob,id);t.oncomplete=()=>res(true);t.onerror=()=>res(false)})}

async function idbGet(id){if(LIV_MEM[id])return LIV_MEM[id];const db=await idbAbrir();if(!db)return null;return new Promise(res=>{const q=db.transaction('arquivos').objectStore('arquivos').get(id);q.onsuccess=()=>res(q.result||null);q.onerror=()=>res(null)})}

async function idbDel(id){delete LIV_MEM[id];const db=await idbAbrir();if(!db)return;db.transaction('arquivos','readwrite').objectStore('arquivos').delete(id)}

async function sha256Hex(buf){if(globalThis.crypto&&crypto.subtle){const h=await crypto.subtle.digest('SHA-256',buf);return Array.from(new Uint8Array(h)).map(b=>b.toString(16).padStart(2,'0')).join('')}let h=2166136261;const u=new Uint8Array(buf);for(let i=0;i<u.length;i++){h^=u[i];h=Math.imul(h,16777619)>>>0}return 'f'+h.toString(16)+'-'+u.length}

function loadJSZip(){if(window.JSZip)return Promise.resolve(window.JSZip);return new Promise((res,rej)=>{const sc=document.createElement('script');sc.src='https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js';sc.onload=()=>res(window.JSZip);sc.onerror=()=>rej(new Error('jszip'));document.head.appendChild(sc)})}

function dirOf(p){const i=p.lastIndexOf('/');return i<0?'':p.slice(0,i+1)}

function normPath(p){const out=[];p.split('/').forEach(x=>{if(x==='..')out.pop();else if(x&&x!=='.')out.push(x)});return out.join('/')}

async function epubLer(zip){const cont=zip.file('META-INF/container.xml');if(!cont)throw new Error('Arquivo não parece um EPUB');
 const cx=new DOMParser().parseFromString(await cont.async('string'),'application/xml');const rf=cx.querySelector('rootfile');if(!rf)throw new Error('EPUB sem arquivo principal');
 const opfPath=rf.getAttribute('full-path');const opf=new DOMParser().parseFromString(await zip.file(opfPath).async('string'),'application/xml');const base=dirOf(opfPath);
 const titulo=(opf.getElementsByTagNameNS('*','title')[0]||{}).textContent||'Sem título';const autor=(opf.getElementsByTagNameNS('*','creator')[0]||{}).textContent||'';
 const man={};[...opf.getElementsByTagNameNS('*','item')].forEach(it=>{man[it.getAttribute('id')]={href:it.getAttribute('href'),tipo:it.getAttribute('media-type')||'',props:it.getAttribute('properties')||''}});
 const spine=[...opf.getElementsByTagNameNS('*','itemref')].map(r=>man[r.getAttribute('idref')]).filter(x=>x&&/html|xml/.test(x.tipo)).map(x=>normPath(base+x.href));
 let capaPath=null;const metaCover=[...opf.getElementsByTagNameNS('*','meta')].find(m=>m.getAttribute('name')==='cover');
 if(metaCover&&man[metaCover.getAttribute('content')])capaPath=normPath(base+man[metaCover.getAttribute('content')].href);
 else{const it=Object.values(man).find(x=>/cover-image/.test(x.props));if(it)capaPath=normPath(base+it.href)}
 const drm=!!zip.file('META-INF/encryption.xml');
 return {titulo:titulo.trim().slice(0,160),autor:autor.trim().slice(0,120),spine,capaPath,drm}}

function livroNuvemCaminho(id,mime){return '/me/drive/special/approot:/livros/'+id+(mime==='application/pdf'?'.pdf':'.epub')}

async function livroNuvemEnviar(id,blob){if(!msOn())return false;try{if(!await msEnsure())return false;const r=await fetch('https://graph.microsoft.com/v1.0'+livroNuvemCaminho(id,blob.type)+':/content',{method:'PUT',headers:{Authorization:'Bearer '+S.ms,'Content-Type':blob.type||'application/epub+zip'},body:blob});return r.ok}catch(_){return false}}

async function livroNuvemBaixar(id,tipo){if(!msOn())return null;try{if(!await msEnsure())return null;const ordem=tipo==='pdf'?['application/pdf','application/epub+zip']:['application/epub+zip','application/pdf'];let r=null;for(const mime of ordem){r=await fetch('https://graph.microsoft.com/v1.0'+livroNuvemCaminho(id,mime)+':/content',{headers:{Authorization:'Bearer '+S.ms}});if(r.ok)break}if(!r||!r.ok)return null;const b=await r.blob();await idbPut(id,b);return b}catch(_){return null}}

async function livroAdicionar(file){const err=$('#livErr');if(err)err.textContent='';
 if(!file||!/\.(epub|pdf)$/i.test(file.name)){if(err)err.textContent='Escolha um arquivo .epub ou .pdf';return}
 if(/\.pdf$/i.test(file.name)){await pdfAdicionar(file);return}
 try{const JS=await loadJSZip();const buf=await file.arrayBuffer();const id=await sha256Hex(buf);const zip=await JS.loadAsync(buf);const info=await epubLer(zip);
  if(info.drm){if(err)err.textContent='Este EPUB tem proteção (DRM) e não pode ser lido aqui.';return}
  let capa='';if(info.capaPath&&zip.file(info.capaPath)){try{const b=await zip.file(info.capaPath).async('base64');const m=info.capaPath.match(/\.(\w+)$/);capa='data:image/'+(m?m[1].replace('jpg','jpeg'):'jpeg')+';base64,'+b;if(capa.length>120000)capa=''}catch(e){logErr('sync: '+(e&&e.message))}}
  {const _L=livrosMeta();const _d=!_L.find(x=>x.id===id)&&livDuplicado(_L,{id,t:info.titulo,a:info.autor});if(_d&&_d.origem==='gbooks'&&!(await idbGet(_d.id))){const blobV=new Blob([buf],{type:'application/epub+zip'});await idbPut(_d.id,blobV);_d.n=file.name.slice(0,120);_d.cap=info.spine.length;if(!_d.capa&&capa)_d.capa=capa;_d.at=Date.now();livrosSave(_L);livroNuvemEnviarGrande(_d.id,blobV);view();say(LIV_MEM[_d.id]?'Arquivo vinculado, mas só fica salvo nesta página':'Arquivo vinculado ao livro: '+_d.t);return}if(_d){if(err)err.textContent='Já existe um livro com este título e autor: '+_d.t;return}}const blobL=new Blob([buf],{type:'application/epub+zip'});await idbPut(id,blobL);if(LIV_MEM[id]&&err)err.textContent='Armazenamento do navegador indisponível: o arquivo só fica salvo enquanto esta página estiver aberta.';livroNuvemEnviarGrande(id,blobL);
  const L=livrosMeta();const ex=L.find(x=>x.id===id);
  if(ex){ex.n=file.name.slice(0,120);if(!ex.capa&&capa)ex.capa=capa}
  else L.unshift({id,t:info.titulo,a:info.autor,n:file.name.slice(0,120),cap:info.spine.length,cur:0,fr:0,pct:0,at:Date.now(),capa});
  livrosSave(L);view();say(LIV_MEM[id]?'Livro adicionado, mas o arquivo só está salvo nesta página':'Livro adicionado: '+info.titulo)}
 catch(e){if(err)err.textContent='Não foi possível abrir este EPUB: '+(e&&e.message||'erro')}}

function livrosView(){const L=livrosMeta();
 return '<h2>Livros</h2>'+livLembreteHtml()+'<div class="tr-acoes" style="margin:0 0 4px"><button type="button" class="chip" data-a="livsync">Sincronizar livros</button><button type="button" class="chip" data-a="livbaixar">Baixar cópia dos livros</button></div><p class="sub" style="margin:0 0 6px">'+esc(livSyncTexto())+' Baixar cópia inclui os arquivos EPUB e PDF deste aparelho. Anotações e destaques são exportados à parte.</p>'+'<div class="tr-acoes" style="margin:0 0 6px"><label class="sr" for="gbQ">Buscar no Google Books</label><input id="gbQ" type="search" value="'+esc(S.gbQ||'')+'" placeholder="Título ou ISBN" style="flex:1;min-width:10rem"><button type="button" class="chip" data-a="gbBuscar">Buscar no Google Books</button></div><div id="gbRes" role="region" aria-label="Resultados do Google Books" style="margin:0 0 8px">'+gbResHtml()+'</div><div class="add" style="margin:0 0 10px"><label class="sr" for="livFile">Adicionar arquivo EPUB</label><input type="file" id="livFile" accept=".epub,.pdf,application/epub+zip,application/pdf"></div><p id="livErr" class="err" role="alert"></p>'+
  livListaHtml(L)+
  livStatsHtml()+livMetaHtml()+livDestHtml()+'<div id="livLeitor"></div>'}

function livAtivoDom(){const id=ls.get('livro_ativo');if(!id)return;document.querySelectorAll('#view [data-a="livAbrir"][data-id="'+id+'"]').forEach(b=>{const li=b.closest('li');if(!li||li.querySelector('.livbadge'))return;li.style.borderLeft='4px solid #bf5af2';li.style.paddingLeft='10px';const sp=document.createElement('span');sp.className='livbadge sub';sp.style.fontSize='12px';sp.textContent='Último lido';li.querySelector('.grow')&&li.querySelector('.grow').appendChild(sp)})}

function anotacoesDados(){return livrosMeta().map(x=>({id:x.id,t:x.t,a:x.a||'',marks:x.marks||[],dest:x.dest||[]}))}

function anotacoesExportarJson(){const obj={app:'notch-panel-anotacoes',v:1,em:new Date().toISOString(),livros:anotacoesDados()};const blob=new Blob([JSON.stringify(obj,null,1)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='anotacoes-livros.json';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1000);say('Anotações exportadas')}

function anotacoesImportar(txt){let obj;try{obj=JSON.parse(txt)}catch(_){say('Arquivo inválido');return}
 if(!obj||obj.app!=='notch-panel-anotacoes'||!Array.isArray(obj.livros)){say('Este arquivo não é de anotações do painel');return}
 const L=livrosMeta();let novos=0,atualizados=0;
 obj.livros.slice(0,300).forEach(k=>{if(!k||!k.t)return;let x=L.find(y=>y.id===k.id)||L.find(y=>y.t===k.t&&(y.a||'')===(k.a||''));
  if(!x){x={id:k.id||('i'+Date.now().toString(36)),t:String(k.t).slice(0,160),a:String(k.a||'').slice(0,120),n:'',cap:0,cur:0,fr:0,pct:0,at:Date.now()};L.push(x);novos++}else atualizados++;
  const mk=new Set((x.marks||[]).map(m=>m.l+'|'+m.c));(k.marks||[]).forEach(m=>{if(m&&m.l&&!mk.has(m.l+'|'+m.c)){x.marks=(x.marks||[]).concat([m]);mk.add(m.l+'|'+m.c)}});
  const dk=new Set((x.dest||[]).map(d=>d.t));(k.dest||[]).forEach(d=>{if(d&&d.t&&!dk.has(d.t)){x.dest=(x.dest||[]).concat([d]);dk.add(d.t)}})});
 livrosSave(L);view();say('Importado: '+atualizados+' livro(s) atualizado(s), '+novos+' novo(s)')}

function anotacoesHtml(){return '<section class="tp-card" aria-label="Anotações" style="margin-top:0.75rem"><div class="tp-k">Anotações</div><div class="redact" style="margin:0.5rem 0"><button type="button" class="chip" data-a="anotExp">Exportar anotações (.json)</button></div><label class="sub" for="anotImp" style="display:block;margin-bottom:0.375rem">Importar anotações de outro aparelho</label><input type="file" id="anotImp" accept=".json,application/json"></section>'}

async function livrosAfter(){const L=livrosMeta();for(const x of L){const el=$('#livst'+x.id.slice(0,8));if(!el)continue;const f=await idbGet(x.id);{const est=livEstimativa(x);el.textContent=(est?est+' · ':'')+(f?'':'Arquivo não está neste aparelho. Adicione-o para continuar.')}}
 const lv=$('#view');if(lv&&!$('#desdet')){lv.insertAdjacentHTML('beforeend',desejosHtml())}
 const fi=$('#livFile');if(fi)fi.onchange=()=>{if(fi.files&&fi.files[0])livroAdicionar(fi.files[0])};
 if(LIV_OPEN.id&&$('#livLeitor'))livroMostrar()}

async function livroAbrir(id){const x=livrosMeta().find(y=>y.id===id);let f=await idbGet(id);if(!f)f=await livroNuvemBaixar(id,x&&x.tipo);
 if(!f){say('Adicione o arquivo deste livro neste aparelho');return}
 if(x&&x.tipo==='pdf'){pdfAbrir(id,f,x);return}
 const JS=await loadJSZip();const zip=await JS.loadAsync(f);const info=await epubLer(zip);
 ls.set('livro_ativo',id);LIV_OPEN.id=id;LIV_OPEN.tipo='epub';LIV_OPEN.buf=f.slice?await f.arrayBuffer():null;LIV_OPEN.cfiSalvo=x&&x.cfi||null;LIV_OPEN.zip=zip;LIV_OPEN.spine=info.spine;LIV_OPEN.titulo=x?x.t:info.titulo;LIV_OPEN.cur=x&&x.cur<info.spine.length?x.cur:0;LIV_OPEN.fr=x?x.fr||0:0;LIV_OPEN.urls=[];
 view();livroMostrar()}

async function livroCapitulo(){const sp=LIV_OPEN.spine,zip=LIV_OPEN.zip,i=LIV_OPEN.cur;if(!sp||!sp[i])return '';
 const path=sp[i];const txt=await zip.file(path).async('string');const doc=new DOMParser().parseFromString(txt,'text/html');
 doc.querySelectorAll('script,style,link,iframe,object,embed').forEach(n=>n.remove());
 const esqSeguro=(v,img)=>{const s=String(v).replace(/[\u0000-\u0020\u007f]/g,'');if(!/^[a-z][a-z0-9+.-]*:/i.test(s))return true;if(/^(https?|mailto):/i.test(s))return true;return !!img&&/^data:image\/(png|jpe?g|gif|webp);/i.test(s)};
 doc.querySelectorAll('*').forEach(n=>[...n.attributes].forEach(a=>{const nm=a.name.toLowerCase();if(nm.startsWith('on')){n.removeAttribute(a.name);return}if((/^(href|xlink:href|action|formaction|poster)$/.test(nm)&&!esqSeguro(a.value,false))||(nm==='src'&&!esqSeguro(a.value,true)))n.removeAttribute(a.name)}));
 const dir=dirOf(path);for(const img of doc.querySelectorAll('img,image')){const src=img.getAttribute('src')||img.getAttribute('xlink:href')||img.getAttribute('href');if(!src||/^(https?:|data:)/i.test(src))continue;const f=zip.file(normPath(dir+src));if(!f)continue;const b=await f.async('blob');const u=URL.createObjectURL(b);LIV_OPEN.urls.push(u);img.setAttribute('src',u)}
 return doc.body?doc.body.innerHTML:''}

async function livroMostrar(){const box=$('#livLeitor');if(!box)return;if(LIV_OPEN.tipo==='pdf'){pdfMostrar();return}if(!LIV_OPEN.zip)return;
 const html=await livroCapitulo();const n=LIV_OPEN.spine.length;
 box.innerHTML='<section aria-label="Leitor de livros" style="margin-top:0.875rem"><div style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;flex-wrap:wrap"><b style="overflow-wrap:anywhere">'+esc(LIV_OPEN.titulo)+'</b><button type="button" class="chip" data-a="livFechar">Fechar</button></div>'+
  '<div style="display:flex;gap:0.5rem;align-items:center;margin:0.5rem 0;flex-wrap:wrap"><button type="button" class="chip" data-a="livAnt" '+(LIV_OPEN.cur<=0?'disabled':'')+'>‹ Anterior</button><span class="sub" id="livPos">Capítulo '+(LIV_OPEN.cur+1)+' de '+n+'</span><button type="button" class="chip" data-a="livPro" '+(LIV_OPEN.cur>=n-1?'disabled':'')+'>Próximo ›</button></div>'+
  '<div style="display:flex;gap:0.5rem;flex-wrap:wrap;margin:0.375rem 0"><button type="button" class="chip" data-a="livMarca">Marcar esta posição</button></div>'+livroMarcasHtml()+livroBuscaHtml()+'<div id="livTexto" tabindex="0" aria-label="Texto do capítulo" style="max-height:60vh;overflow-y:auto;line-height:1.7;font-size:1.0625rem;padding:0.75rem;border-radius:0.875rem;background:var(--row)">'+html+'</div></section>';
 if(await epubCfiMostrar(box)){livroProgresso();return}
 const t=$('#livTexto');if(t){t.scrollTop=(LIV_OPEN.fr||0)*t.scrollHeight;t.addEventListener('scroll',()=>{const max=t.scrollHeight-t.clientHeight;LIV_OPEN.fr=max>0?t.scrollTop/max:0;livroProgresso()},{passive:true})}
 livroProgresso()}

function livroMarcasHtml(){const x=livrosMeta().find(y=>y.id===LIV_OPEN.id);const m=(x&&x.marks)||[];if(!m.length)return '';
 return '<ul class="svlist" aria-label="Marcadores" style="margin:0.375rem 0">'+m.map((k,i)=>'<li class="svd" style="display:flex;gap:0.5rem;align-items:center"><button type="button" class="chip" data-a="livIrMarca" data-i="'+i+'">'+esc(k.l)+'</button><button type="button" class="chip" data-a="livDelMarca" data-i="'+i+'" aria-label="Remover marcador">×</button></li>').join('')+'</ul>'}

function livroBuscaHtml(){return '<form id="livbusca" class="add" style="margin:0.375rem 0"><label class="sr" for="livq">Buscar no livro</label><input id="livq" maxlength="60" placeholder="Buscar no livro" autocomplete="off"><button>Buscar</button></form><div id="livres" role="status"></div>'}

async function livroBuscar(q){const out=$('#livres');if(!out||!LIV_OPEN.zip)return;q=(q||'').trim();if(q.length<2){out.textContent='Digite pelo menos 2 letras';return}
 out.textContent='Buscando…';const ql=q.toLowerCase();const hits=[];
 for(let i=0;i<LIV_OPEN.spine.length&&hits.length<40;i++){const f=LIV_OPEN.zip.file(LIV_OPEN.spine[i]);if(!f)continue;const doc=new DOMParser().parseFromString(await f.async('string'),'text/html');const txt=(doc.body&&doc.body.textContent||'').replace(/\s+/g,' ');
  let p=txt.toLowerCase().indexOf(ql);let n=0;while(p>=0&&n<3&&hits.length<40){hits.push({c:i,trecho:txt.slice(Math.max(0,p-40),p+q.length+40)});n++;p=txt.toLowerCase().indexOf(ql,p+q.length)}}
 out.innerHTML=hits.length?'<ul class="svlist">'+hits.map((h,_k)=>'<li class="svd"><button type="button" class="svdbtn" data-a="livIrCap" data-c="'+h.c+'"><span class="grow"><span class="sub">Capítulo '+(h.c+1)+' · </span>…'+esc(h.trecho)+'…</span></button></li>').join('')+'</ul>':'<p class="sub">Nenhum resultado para "'+esc(q)+'".</p>'}

function livroProgresso(){if(!LIV_OPEN.id)return;const n=LIV_OPEN.spine.length||1;const pct=Math.round(((LIV_OPEN.cur+(LIV_OPEN.fr||0))/n)*100);
 const L=livrosMeta();const x=L.find(y=>y.id===LIV_OPEN.id);if(!x)return;x.cur=LIV_OPEN.cur;x.fr=Math.round((LIV_OPEN.fr||0)*1000)/1000;x.pct=Math.min(100,pct);if(x.pct>=100&&!x.fim)x.fim=Date.now();x.at=Date.now();livrosSave(L);livAgendarSync()}

function loadEpubJs(){if(window.ePub)return Promise.resolve(window.ePub);if(epubJsReady)return epubJsReady;epubJsReady=new Promise((res,rej)=>{const sc=document.createElement('script');sc.src='https://cdnjs.cloudflare.com/ajax/libs/epub.js/0.3.93/epub.min.js';sc.onload=()=>res(window.ePub);sc.onerror=()=>{epubJsReady=null;rej(new Error('epubjs'))};document.head.appendChild(sc)});return epubJsReady}

function livroSalvarPos(cfi,idx,pct){const L=livrosMeta();const x=L.find(y=>y.id===LIV_OPEN.id);if(!x)return;if(cfi)x.cfi=cfi;if(idx!=null)x.cur=idx;if(pct!=null)x.pct=Math.min(100,pct);x.at=Date.now();livrosSave(L);livAgendarSync()}
