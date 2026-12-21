// Funções de nível superior movidas de notch.js (seções: EPUB com posição exata (CFI) via epub.js; PDF (pdf.js); Estatísticas de leitura: tempo e páginas; Modo apresentação: Relógio e Foco, com menu lateral; Relógio em matriz numérica (canvas); Bolas: uma bola por segundo, empilhadas; Bem-estar: hábitos, humor e estudo; Planejamento da semana (até 5 prioridades); Matriz de Eisenhower (urgente x importante); Projetos (início, fim e progresso); Copiados no navegador; Leitura: estimativa, destaques, exportação, lista de desejos; Tempo: alerta de chuva na saída e roupa sugerida; Título h1 de cada tela (nome claro da aba); Tempo: índice de conforto, previsão de chuva e calendário de 10 dias; Animações: fundo que muda com a hora e deslizar entre abas; Notas com formatação; Notas do painel → OneNote (uma via: painel envia, OneNote recebe); Kanban: cartões próprios + tarefas do painel, sincronizados com o Microsoft To Do).
// Só declaram funções; nada executa aqui. Carregado antes de notch.js.
async function epubCfiMostrar(box){const alvo=box.querySelector('#livTexto');if(!alvo||!LIV_OPEN.buf)return false;let ePub;try{ePub=await loadEpubJs()}catch(_){return false}
 try{if(LIV_OPEN.rend&&LIV_OPEN.rend.destroy)LIV_OPEN.rend.destroy();alvo.innerHTML='';alvo.style.overflow='hidden';
  const book=ePub(LIV_OPEN.buf);const rend=book.renderTo(alvo,{width:'100%',height:460,spread:'none'});LIV_OPEN.book=book;LIV_OPEN.rend=rend;LIV_OPEN.cfi=LIV_OPEN.cfiSalvo||null;
  rend.on('selected',(range,_contents)=>{try{const txt=(rend.getRange(range)||{toString:()=>''}).toString().trim();if(!txt)return;const nota=window.prompt('Anotação para o destaque (opcional):','')||'';const L=livrosMeta();const x=L.find(y=>y.id===LIV_OPEN.id);if(!x)return;x.dest=(x.dest||[]).concat([{cfi:range,t:txt.slice(0,400),n:nota.slice(0,300),c:LIV_OPEN.cur,at:Date.now()}]).slice(-200);livrosSave(L);try{rend.annotations.highlight(range,{},()=>{},'hl',{fill:'#ffe066','fill-opacity':'0.45'})}catch(_){}livReaderDom();say('Destaque salvo')}catch(_){}});
 rend.on('relocated',loc=>{if(LIV_OPEN.lastCfi&&loc&&loc.start&&loc.start.cfi!==LIV_OPEN.lastCfi)livStatAdd(0,1);if(loc&&loc.start)LIV_OPEN.lastCfi=loc.start.cfi;const idx=loc&&loc.start?loc.start.index:0;const n=(LIV_OPEN.spine&&LIV_OPEN.spine.length)||1;LIV_OPEN.cur=idx;livroSalvarPos(loc&&loc.start?loc.start.cfi:null,idx,Math.round(((idx+1)/n)*100));const p=$('#livPos');if(p)p.textContent='Capítulo '+(idx+1)+' de '+n});
  await rend.display(LIV_OPEN.cfiSalvo||undefined);const xd=livrosMeta().find(y=>y.id===LIV_OPEN.id);(xd&&xd.dest||[]).forEach(k=>{try{rend.annotations.highlight(k.cfi,{},()=>{},'hl',{fill:'#ffe066','fill-opacity':'0.45'})}catch(_){}});return true}
 catch(_){return false}}

function loadPdfJs(){if(window.pdfjsLib)return Promise.resolve(window.pdfjsLib);if(pdfJsReady)return pdfJsReady;pdfJsReady=new Promise((res,rej)=>{const sc=document.createElement('script');sc.src='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';sc.onload=()=>{try{window.pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js'}catch(_){}res(window.pdfjsLib)};sc.onerror=()=>{pdfJsReady=null;rej(new Error('pdfjs'))};document.head.appendChild(sc)});return pdfJsReady}

async function pdfAdicionar(file){const err=$('#livErr');try{const lib=await loadPdfJs();const buf=await file.arrayBuffer();const id=await sha256Hex(buf);const doc=await lib.getDocument({data:buf.slice(0)}).promise;
  const blob=new Blob([buf],{type:'application/pdf'});await idbPut(id,blob);livroNuvemEnviarGrande(id,blob);
  const L=livrosMeta();const ex=L.find(x=>x.id===id);const t=file.name.replace(/\.pdf$/i,'').slice(0,160);
  if(ex){ex.n=file.name.slice(0,120)}else L.unshift({id,t,a:'',n:file.name.slice(0,120),tipo:'pdf',cap:doc.numPages,cur:0,fr:0,pct:0,at:Date.now()});
  livrosSave(L);view();say('PDF adicionado: '+t)}
 catch(e){if(err)err.textContent='Não foi possível abrir este PDF: '+(e&&e.message||'erro')}}

async function pdfAbrir(id,f,x){const lib=await loadPdfJs();const buf=await f.arrayBuffer();const doc=await lib.getDocument({data:buf}).promise;
 ls.set('livro_ativo',id);LIV_OPEN.id=id;LIV_OPEN.tipo='pdf';LIV_OPEN.pdf=doc;LIV_OPEN.total=doc.numPages;LIV_OPEN.cur=Math.min(doc.numPages-1,x&&x.cur||0);LIV_OPEN.titulo=x?x.t:'PDF';LIV_OPEN.urls=[];LIV_OPEN.spine=[];view();pdfMostrar()}

async function pdfMostrar(){const box=$('#livLeitor');if(!box||!LIV_OPEN.pdf)return;const n=LIV_OPEN.total;const p=LIV_OPEN.cur+1;
 box.innerHTML='<section aria-label="Leitor de PDF" style="margin-top:0.875rem"><div style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;flex-wrap:wrap"><b style="overflow-wrap:anywhere">'+esc(LIV_OPEN.titulo)+'</b><button type="button" class="chip" data-a="livFechar">Fechar</button></div>'+
  '<div style="display:flex;gap:0.5rem;align-items:center;margin:0.5rem 0;flex-wrap:wrap"><button type="button" class="chip" data-a="pdfAnt" '+(p<=1?'disabled':'')+'>‹ Anterior</button><span class="sub" id="pdfPos">Página '+p+' de '+n+'</span><button type="button" class="chip" data-a="pdfPro" '+(p>=n?'disabled':'')+'>Próxima ›</button></div>'+
  '<div id="pdfBox" style="overflow:auto;max-height:60vh;background:#222;border-radius:0.75rem;padding:0.5rem;text-align:center"><canvas id="pdfCv" aria-label="Página '+p+' do PDF" role="img"></canvas></div>'+livroMarcasHtml()+livroBuscaHtml()+'</section>';
 try{const page=await LIV_OPEN.pdf.getPage(p);const base=page.getViewport({scale:1});const ancho=Math.min(680,(box.clientWidth||360)-24);const sc=ancho/base.width;const vp=page.getViewport({scale:sc});const cv=$('#pdfCv');if(cv){cv.width=vp.width;cv.height=vp.height;const ctx=cv.getContext&&cv.getContext('2d');if(ctx)await page.render({canvasContext:ctx,viewport:vp}).promise}}catch(_){}
 const x=livrosMeta().find(y=>y.id===LIV_OPEN.id);if(x){x.cur=LIV_OPEN.cur;x.pct=Math.round((p/n)*100);x.at=Date.now();livrosSave(livrosMeta().map(y=>y.id===x.id?x:y))}}

function livStats(){return jsonLS('livro_stats',{})}

function livStatAdd(sec,pag){const H=livStats(),k=hojeK();H[k]=H[k]||{s:0,p:0};H[k].s+=sec;H[k].p+=pag;const ks=Object.keys(H).sort();if(ks.length>400)ks.slice(0,ks.length-400).forEach(x=>delete H[x]);ls.set('livro_stats',JSON.stringify(H))}

function livStatsHtml(){const H=livStats();const dias=n=>{let s=0,p=0;for(let i=0;i<n;i++){const d=H[dayKey(new Date(Date.now()-i*864e5))];if(d){s+=d.s||0;p+=d.p||0}}return {s,p}};
 const hm=x=>{const h=Math.floor(x/3600),m=Math.floor((x%3600)/60);return h?h+' h '+m+' min':m+' min'};
 const linha=(l,n)=>{const v=dias(n);return '<div style="display:flex;justify-content:space-between;padding:0.375rem 0;border-top:1px solid rgba(255,255,255,.08)"><span>'+l+'</span><b>'+hm(v.s)+' · '+v.p+' pág.</b></div>'};
 return '<section class="tp-card" aria-label="Tempo e páginas lidas" style="margin-bottom:0.75rem"><div class="tp-k">Leitura</div>'+linha('Hoje',1)+linha('Últimos 7 dias',7)+linha('Últimos 30 dias',30)+'</section>'}

async function pdfIr(d){if(d>0)livStatAdd(0,1);const n=LIV_OPEN.total;LIV_OPEN.cur=Math.min(n-1,Math.max(0,LIV_OPEN.cur+d));pdfMostrar()}

async function pdfBuscar(q){const out=$('#livres');if(!out||!LIV_OPEN.pdf)return;q=(q||'').trim().toLowerCase();if(q.length<2){out.textContent='Digite pelo menos 2 letras';return}out.textContent='Buscando…';const hits=[];
 for(let i=1;i<=LIV_OPEN.total&&hits.length<40;i++){const pg=await LIV_OPEN.pdf.getPage(i);const tc=await pg.getTextContent();const txt=tc.items.map(it=>it.str).join(' ').replace(/\s+/g,' ');const k=txt.toLowerCase().indexOf(q);if(k>=0)hits.push({c:i-1,trecho:txt.slice(Math.max(0,k-40),k+q.length+40)})}
 out.innerHTML=hits.length?'<ul class="svlist">'+hits.map(h=>'<li class="svd"><button type="button" class="svdbtn" data-a="pdfIrPag" data-c="'+h.c+'"><span class="grow"><span class="sub">Página '+(h.c+1)+' · </span>…'+esc(h.trecho)+'…</span></button></li>').join('')+'</ul>':'<p class="sub">Nenhum resultado para "'+esc(q)+'".</p>'}

async function livroIr(d){if(d>0)livStatAdd(0,1);if(LIV_OPEN.tipo==='pdf'){pdfIr(d);return}if(LIV_OPEN.rend&&LIV_OPEN.book){d>0?LIV_OPEN.rend.next():LIV_OPEN.rend.prev();return}const n=LIV_OPEN.spine.length;LIV_OPEN.cur=Math.min(n-1,Math.max(0,LIV_OPEN.cur+d));LIV_OPEN.fr=0;livroProgresso();LIV_OPEN.urls.forEach(u=>URL.revokeObjectURL(u));LIV_OPEN.urls=[];livroMostrar()}

function livroFechar(){LIV_OPEN.urls&&LIV_OPEN.urls.forEach(u=>URL.revokeObjectURL(u));for(const k of Object.keys(LIV_OPEN))delete LIV_OPEN[k];view()}

async function livroRemover(id){livrosDelMarcar(id);const L=livrosMeta().filter(x=>x.id!==id);livrosSave(L);await idbDel(id);livroNuvemRemover(id);if(LIV_OPEN.id===id)livroFechar();else view();say('Livro removido')}

async function livroNuvemRemover(id){if(!msOn())return;try{if(!await msEnsure())return;await gj('/me/drive/special/approot:/livros/'+id+'.epub',{method:'DELETE'});const rr=await gj('/me/drive/special/approot:/livros_meta.json:/content');const rem=(rr.ok&&Array.isArray(rr.j))?rr.j.filter(x=>x.id!==id):null;if(rem)await gj('/me/drive/special/approot:/livros_meta.json:/content',{method:'PUT',body:JSON.stringify(rem),headers:{'Content-Type':'application/json'}})}catch(e){logErr('sync: '+(e&&e.message))}}

function apresPref(k,d){const v=ls.get(k);return v==null?d:v}

function apresModoAtual(){return apresPref('apres_modo','relogio')}

function apresFonte(){return apresPref('apres_fonte','radio')}

function apresRelogioTipo(){return apresPref('apres_relogio','digital')}

function apresRelogioHtml(){let tp=apresRelogioTipo();if(tp==='adaptativo')tp=(window.innerWidth>=900?'grande':'digital');if(tp==='radio'||tp==='orbita'||tp==='grande'||tp==='bolas'||tp==='assistir'){return apresModoExtra(tp)}if(tp==='matriz')return '<canvas id="apMatriz" role="img" aria-label="Relógio em matriz numérica. Hora atual, com minutos e segundos destacados" style="width:100%;height:min(62vh,540px);display:block"></canvas>';const agora=new Date();const hm=agora.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'});const ss=String(agora.getSeconds()).padStart(2,'0');
 if(apresRelogioTipo()==='analogico'){const h=agora.getHours()%12+agora.getMinutes()/60,m=agora.getMinutes()+agora.getSeconds()/60,sg=agora.getSeconds();
  const marcas=[...Array(12).keys()].map(i=>'<line x1="50" y1="6" x2="50" y2="12" stroke="currentColor" stroke-width="'+(i%3?1:2.4)+'" transform="rotate('+(i*30)+' 50 50)"/>').join('');
  return '<svg id="apRel" viewBox="0 0 100 100" role="img" aria-label="Relógio analógico" style="width:min(60vw,46vh);height:min(60vw,46vh);color:#111">'+'<circle cx="50" cy="50" r="46" fill="none" stroke="currentColor" stroke-width="1.5" opacity=".5"/>'+marcas+
   '<line data-h="1" x1="50" y1="50" x2="50" y2="26" stroke="currentColor" stroke-width="4" stroke-linecap="round" transform="rotate('+(h*30)+' 50 50)"/>'+
   '<line data-m="1" x1="50" y1="50" x2="50" y2="18" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" transform="rotate('+(m*6)+' 50 50)"/>'+
   '<line data-s="1" x1="50" y1="56" x2="50" y2="10" stroke="#ff453a" stroke-width="1" transform="rotate('+(sg*6)+' 50 50)"/><circle cx="50" cy="50" r="2.5" fill="currentColor"/></svg>'}
 return '<div id="apRel" style="font:400 clamp(72px,18vw,200px)/1 Anton,system-ui,-apple-system,sans-serif;font-variant-numeric:tabular-nums;color:#111;letter-spacing:-.02em" aria-live="off"><span id="apHm">'+hm+'</span><span style="font-size:.35em;opacity:.6;margin-left:.15em">'+ss+'</span></div>'}

function apresModoExtra(tp){const a=new Date();const hh=a.getHours(),mm=a.getMinutes(),ss=a.getSeconds();
 if(tp==='radio'){const ticks=[...Array(60).keys()].map(i=>{const big=i%5===0;const y=i*18;const red=i===ss;return '<div style="position:absolute;left:50%;top:'+y+'px;width:'+(big?80:44)+'px;height:'+(big?2.5:1.2)+'px;transform:translateX(-50%);background:'+(red?'#ff3b30':'rgba(0,0,0,'+(big?'.55':'.25')+')')+'"></div>'}).join('');
  const ampm=hh>=12?'PM':'AM';const h12=String(hh%12||12).padStart(2,'0');
  return '<div style="display:flex;align-items:center;justify-content:center;gap:0;width:100%;height:min(70vh,640px);color:#000;position:relative">'+
   '<div style="flex:1;text-align:right;font:400 clamp(64px,13vw,200px)/1 Anton,Anton,system-ui,sans-serif;font-variant-numeric:tabular-nums;padding-right:0.875rem">'+h12+':'+String(mm).padStart(2,'0')+'</div>'+
   '<div aria-hidden="true" style="position:relative;width:6.875rem;height:100%;overflow:hidden;flex:none"><div style="position:absolute;left:0;right:0;top:50%;height:1px"></div><div style="position:absolute;left:0;top:0;width:100%;height:67.5rem;transform:translateY(calc(50% - '+(ss*18+9)+'px))">'+ticks+'</div></div>'+
   '<div style="flex:1;text-align:left;font:400 clamp(64px,13vw,200px)/1 Anton,Anton,system-ui,sans-serif;font-variant-numeric:tabular-nums;padding-left:0.875rem">'+String(ss).padStart(2,'0')+'<span style="font-size:.4em;margin-left:.2em;vertical-align:top">'+ampm+'</span></div></div>'}
 if(tp==='orbita'){const ang=(v)=>v*Math.PI/180;const hA=((hh%12)+mm/60)*30,mA=(mm+ss/60)*6,sA=ss*6;
  const pt=(r,deg)=>[100+r*Math.sin(ang(deg)),100-r*Math.cos(ang(deg))];const [hx,hy]=pt(42,hA),[mx,my]=pt(62,mA),[sx,sy]=pt(74,sA);
  const tiques=[...Array(60).keys()].map(i=>{const [x1,y1]=pt(88,i*6),[x2,y2]=pt(i%5===0?82:85,i*6);return '<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" stroke="#000" stroke-opacity="'+(i%5===0?'.7':'.25')+'" stroke-width="'+(i%5===0?1.6:0.8)+'"/>'}).join('');
  const num=(n,deg)=>{const [x,y]=pt(70,deg);return '<text x="'+x+'" y="'+(y+4)+'" text-anchor="middle" font-size="11" font-weight="700" fill="#000" style="font-family:Anton,Anton,system-ui,sans-serif">'+n+'</text>'};
  return '<svg viewBox="0 0 200 200" role="img" aria-label="Relógio em órbita" style="width:min(80vw,62vh);height:min(80vw,62vh)">'+tiques+num(12,0)+num(3,90)+num(6,180)+num(9,270)+
   '<text x="100" y="104" text-anchor="middle" font-size="5" font-weight="700" fill="#000" style="font-family:Anton,Anton,system-ui,sans-serif;letter-spacing:.3px">CO\'WATCH!</text>'+
   '<circle cx="'+hx+'" cy="'+hy+'" r="6.5" fill="#000"/><circle cx="'+mx+'" cy="'+my+'" r="5" fill="#000"/><circle cx="'+sx+'" cy="'+sy+'" r="4.2" fill="#e8322b"/></svg>'}
 if(tp==='analogico'){const hA=((hh%12)+mm/60)*30,mA=(mm+ss/60)*6,sA=ss*6;const pt=(r,deg)=>[100+r*Math.sin(deg*Math.PI/180),100-r*Math.cos(deg*Math.PI/180)];
  const tiques=[...Array(60).keys()].map(i=>{const [x1,y1]=pt(92,i*6),[x2,y2]=pt(i%5===0?80:88,i*6);return '<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" stroke="#000" stroke-opacity="'+(i%5===0?'.9':'.35')+'" stroke-width="'+(i%5===0?2.4:1)+'" stroke-linecap="round"/>'}).join('');
  const num=(n,deg)=>{const [x,y]=pt(66,deg);return '<text x="'+x+'" y="'+(y+7)+'" text-anchor="middle" font-size="17" font-weight="600" fill="#000" style="font-family:Anton,Anton,system-ui,sans-serif">'+n+'</text>'};
  const [hx,hy]=pt(44,hA),[mx,my]=pt(68,mA),[sx,sy]=pt(74,sA),[tx,ty]=pt(-14,sA);
  return '<svg viewBox="0 0 200 200" role="img" aria-label="Relógio analógico" style="width:min(84vw,66vh);height:min(84vw,66vh)">'+tiques+num(12,0)+num(3,90)+num(6,180)+num(9,270)+
   '<line x1="100" y1="100" x2="'+hx+'" y2="'+hy+'" stroke="#000" stroke-width="5" stroke-linecap="round"/><line x1="100" y1="100" x2="'+mx+'" y2="'+my+'" stroke="#000" stroke-width="3.2" stroke-linecap="round"/><line x1="'+tx+'" y1="'+ty+'" x2="'+sx+'" y2="'+sy+'" stroke="#e8322b" stroke-width="1.2"/><circle cx="100" cy="100" r="4.5" fill="#000"/><circle cx="100" cy="100" r="2" fill="#e8322b"/></svg>'}
 if(tp==='grande'){const hA=((hh%12)+mm/60)*30,mA=(mm+ss/60)*6,sA=ss*6;const pt=(r,deg)=>[50+r*Math.sin(deg*Math.PI/180),50-r*Math.cos(deg*Math.PI/180)];
  const nums=[...Array(12).keys()].map(i=>{const [x,y]=pt(34,(i+1)*30);return '<text x="'+x+'" y="'+(y+6)+'" text-anchor="middle" font-size="19" font-weight="900" fill="#000" style="font-family:Anton,Anton,system-ui,sans-serif">'+(i+1)+'</text>'}).join('');
  const [hx,hy]=pt(20,hA),[mx,my]=pt(31,mA),[sx,sy]=pt(38,sA),[tx,ty]=pt(-8,sA);
  return '<svg viewBox="0 0 100 100" role="img" aria-label="Relógio grande" style="width:min(88vw,80vh);height:min(88vw,80vh)">'+nums+'<line x1="50" y1="50" x2="'+hx+'" y2="'+hy+'" stroke="#000" stroke-width="3.6" stroke-linecap="round"/><line x1="50" y1="50" x2="'+mx+'" y2="'+my+'" stroke="#000" stroke-width="2.4" stroke-linecap="round"/><line x1="'+tx+'" y1="'+ty+'" x2="'+sx+'" y2="'+sy+'" stroke="#e8322b" stroke-width=".7"/><circle cx="50" cy="50" r="1.6" fill="#e8322b"/></svg>'}
 if(tp==='bolas')return '<div id="bolasBox" role="img" aria-label="Relógio de bolas que caem a cada segundo" style="position:relative;width:100%;height:min(78vh,720px);margin:0;overflow:hidden"></div>';
 return ''}

function apresTick(){if(apresRelogioTipo()==='matriz')return;if(apresRelogioTipo()==='bolas'){bolasTick();return}if(['radio','orbita','analogico','grande','assistir','adaptativo'].includes(apresRelogioTipo())){const c=document.getElementById('apClock');if(c)c.innerHTML=apresRelogioHtml();return}const agora=new Date();if(apresRelogioTipo()==='analogico'){const h=document.querySelector('#apres [data-h]'),m=document.querySelector('#apres [data-m]'),sg=document.querySelector('#apres [data-s]');if(!h)return;h.setAttribute('transform','rotate('+((agora.getHours()%12+agora.getMinutes()/60)*30)+' 50 50)');m.setAttribute('transform','rotate('+((agora.getMinutes()+agora.getSeconds()/60)*6)+' 50 50)');sg.setAttribute('transform','rotate('+(agora.getSeconds()*6)+' 50 50)')}
 else{const hm=document.getElementById('apHm');if(hm)hm.textContent=agora.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})}
 const ss=document.querySelector('#apRel + *, #apres span[style*="font-size:.35em"]');if(ss&&apresRelogioTipo()!=='analogico')ss.textContent=String(agora.getSeconds()).padStart(2,'0')}

function apresFocoHtml(){const p=S.p;const fase={focus:'Foco',rest:'Pausa curta',long:'Pausa longa'}[p.mode]||'Foco';const restante=Math.max(0,Math.round(p.left||0));const mm=String(Math.floor(restante/60)).padStart(2,'0'),ss=String(restante%60).padStart(2,'0');
 const hoje=dayKey(new Date());const tarefa=(S.tasks||[]).find(t=>!t.d&&t.due===hoje);
 return '<div style="text-align:center;color:#111"><div style="font-size:clamp(16px,2.6vw,22px);opacity:.75">'+fase+(p.run?'':' · pausado')+'</div><div id="apFocoT" style="font:400 clamp(64px,16vw,170px)/1 Anton,system-ui,sans-serif;font-variant-numeric:tabular-nums;margin:0.625rem 0">'+mm+':'+ss+'</div>'+(tarefa?'<div style="font-size:clamp(16px,2.6vw,24px);opacity:.9">'+esc(tarefa.t)+'</div>':'')+'</div>'}

function apresDestaqueHtml(){const atual=(apresPref('apres_destaque','#FF9F0A')||'').toUpperCase();const ops=[['#FF9F0A','Laranja'],['#64D2FF','Ciano'],['#30D158','Verde']];
 return '<div style="background:rgba(0,0,0,.06);border-radius:1.125rem;padding:0.875rem"><div style="font-size:0.75rem;opacity:.7;margin-bottom:0.5rem">Destaque dos minutos e segundos</div><div role="group" aria-label="Cor de destaque" style="display:flex;gap:0.5rem;align-items:center;flex-wrap:wrap">'+ops.map(([c,n])=>'<button type="button" class="chip" data-a="apDest" data-c="'+c+'" aria-label="Destaque '+n+'" aria-pressed="'+(atual===c)+'" style="width:2.5rem;height:2.5rem;border-radius:50%;padding:0;background:'+c+';border:0.125rem solid '+(atual===c?'#111':'rgba(0,0,0,.25)')+'"></button>').join('')+'<input type="text" id="apDestHex" data-a="apDestHex" value="'+atual+'" maxlength="7" aria-label="Código HEX da cor de destaque" style="width:6rem;border-radius:0.625rem;padding:0.5rem;border:1px solid rgba(0,0,0,.2);background:#fff;color:#111;font:inherit"></div></div>'}

function apresCartaoMusica(){const fonte=apresFonte();const rd=RADIO.s.list[RADIO.s.cur];const tr=S.m&&S.m.list[S.m.i];
 if(fonte!=='spotify'){const tocando=RADIO.radioTocando();const fav=!!(rd&&RADIO.s.favs&&rd.u&&RADIO.s.favs.includes(rd.u));const ini=(rd&&rd.n?rd.n:'R').trim().charAt(0).toUpperCase();
  const capa=rd&&rd.img?'<img src="'+esc(rd.img)+'" alt="Capa de '+esc(rd.n||'rádio')+'" style="width:100%;height:100%;object-fit:cover">':'<div aria-hidden="true" style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;font:400 3.5rem/1 Anton,system-ui,sans-serif;color:#fff;background:#1d1d1f">'+esc(ini)+'</div>';
  const btn=(a,l,t)=>'<button type="button" class="chip" data-a="'+a+'" aria-label="'+l+'" style="min-width:2.75rem;min-height:2.75rem">'+t+'</button>';
  return '<div id="apCartao" role="group" aria-label="Rádio. Arraste para trocar de estação" style="touch-action:pan-y;background:rgba(0,0,0,.06);border-radius:1.1rem;padding:.75rem;color:#111;user-select:none">'+
   '<div style="display:flex;justify-content:flex-end;align-items:center;gap:.5rem"><button type="button" class="chip" data-a="apFonte" aria-label="Trocar para Spotify" title="Trocar para Spotify" style="min-width:2.5rem;min-height:2.5rem;padding:0 .6rem;display:inline-flex;align-items:center;justify-content:center"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="10" fill="currentColor"/><path d="M6.5 9.2c3.6-1.1 7.6-.8 10.9 1" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/><path d="M7.3 12.4c3-.9 6.3-.6 8.9.9" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/><path d="M8.1 15.4c2.4-.7 5-.5 7 .7" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/></svg></button></div>'+
   '<div style="display:flex;gap:.75rem;align-items:center;margin-top:.6rem"><div style="width:5.25rem;height:5.25rem;border-radius:1rem;overflow:hidden;flex:none">'+capa+'</div><div style="min-width:0"><div style="font-weight:400;font-size:1rem;overflow-wrap:anywhere">'+esc(rd?rd.n:'Nenhuma rádio')+'</div><div style="font-size:.8rem;opacity:.7">'+(tocando?'Ao vivo':'Parada')+'</div></div></div>'+
   '<div style="display:flex;gap:.5rem;justify-content:space-between;align-items:center;margin-top:.6rem;flex-wrap:wrap">'+btn('rFav',fav?'Remover dos favoritos':'Adicionar aos favoritos',fav?'♥':'♡')+btn('rPrev','Rádio anterior','⏮')+btn('rPlay',tocando?'Pausar':'Tocar',tocando?'❚❚':'▶')+btn('rNext','Próxima rádio','⏭')+btn('rRand','Rádio aleatória','🔀')+'</div></div>'}
 const tocando=!!S.m.play;const logado=!!(tr&&S.tok);const titulo=logado?tr.t:'Spotify não conectado';const sub=logado?(tr.a||''):'';
 const btn=(a,l,t,big)=>'<button type="button" class="chip" data-a="'+a+'" aria-label="'+l+'" style="min-width:'+(big?'3.25rem':'2.75rem')+';min-height:'+(big?'3.25rem':'2.75rem')+';font-size:'+(big?'1.2rem':'1rem')+'">'+t+'</button>';
 return '<div id="apCartao" role="group" aria-label="Spotify. Arraste para trocar de faixa" style="touch-action:pan-y;background:rgba(0,0,0,.06);border-radius:1.1rem;padding:.75rem;color:#111;user-select:none">'+
  '<div style="display:flex;justify-content:flex-end;align-items:center;gap:.5rem"><button type="button" class="chip" data-a="apFonte" aria-label="Trocar para rádio" title="Trocar para rádio" style="min-width:2.5rem;min-height:2.5rem;padding:0 .6rem;display:inline-flex;align-items:center;justify-content:center"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><rect x="3" y="8" width="18" height="13" rx="2"/><path d="M7 8l10-5"/><circle cx="15" cy="14.5" r="2.5"/><path d="M6 12h3"/></svg></button></div>'+
  '<div style="font-weight:400;margin-top:.5rem;overflow-wrap:anywhere">'+esc(titulo)+'</div><div style="font-size:.8rem;opacity:.75">'+esc(sub)+'</div>'+
  '<div style="display:flex;gap:.5rem;justify-content:space-between;align-items:center;margin-top:.6rem">'+btn('apSpPrev','Faixa anterior','⏮',false)+btn('apMusPlay',tocando?'Pausar':'Tocar',tocando?'❚❚':'▶',true)+btn('apSpNext','Próxima faixa','⏭',false)+'</div></div>'}

function apresSomHtml(){const modo=apresPref('apres_som','sistema');const sis=+apresPref('apres_master',100),mus=+apresPref('apres_musica',60);
 const seg=(v,l)=>'<button type="button" class="chip" data-a="apSom" data-v="'+v+'" aria-pressed="'+(modo===v)+'" style="flex:1">'+l+'</button>';
 const slider=(id,label,val,ev)=>'<label style="display:block;font-size:0.75rem;opacity:.8;margin-top:0.625rem">'+label+'<div style="position:relative;margin-top:0.25rem;background:rgba(0,0,0,.08);border-radius:0.875rem;height:2.25rem;overflow:hidden"><input type="range" min="0" max="100" value="'+val+'" data-a="'+ev+'" aria-label="'+label+'" style="width:100%;height:100%;margin:0"><span aria-hidden="true" style="position:absolute;right:0.75rem;top:0.5rem;pointer-events:none;font-weight:400">'+val+'%</span></div></label>';
 return '<div style="background:rgba(0,0,0,.06);border-radius:1.125rem;padding:0.875rem"><div style="font-size:0.75rem;opacity:.7;margin-bottom:0.5rem">Sistema de som</div><div role="group" aria-label="Modo de som" style="display:flex;gap:0.25rem;background:rgba(0,0,0,.08);border-radius:0.875rem;padding:0.25rem">'+seg('mudo','Mudo')+seg('sistema','Sistema')+seg('assistir','Assistir')+'</div>'+slider('sis','Sistema',sis,'apMaster')+slider('mus','Música',mus,'apMusica')+'</div>'}

function apresAplicarSom(){const modo=apresPref('apres_som','sistema');const sis=+apresPref('apres_master',100)/100,mus=+apresPref('apres_musica',60)/100;
 let vol=sis*mus;if(modo==='assistir')vol=vol*0.4;const muda=modo==='mudo';
 if(apresFonte()==='spotify'){spApi('/me/player/volume?volume_percent='+Math.round(muda?0:vol*100),{method:'PUT'})}
 else if(RA){RA.muted=muda;RA.volume=Math.max(0,Math.min(1,vol));RADIO.s.vol=RA.volume}}

function apresCoresHtml(){const atual=(apresPref('apres_cor','#DFF0C4')||'').toUpperCase();
 const sw=APRES_CORES.map(([c,n])=>'<button type="button" class="chip" data-a="apCor" data-c="'+c+'" aria-label="Fundo '+n+' '+c+'" aria-pressed="'+(atual===c.toUpperCase())+'" style="width:2.75rem;height:2.75rem;border-radius:50%;padding:0;background:'+c+';border:0.125rem solid '+(atual===c.toUpperCase()?'#111':'rgba(0,0,0,.25)')+'"></button>').join('');
 const livre=!APRES_CORES.some(([c])=>c.toUpperCase()===atual);
 return '<div role="group" aria-label="Cores de fundo" style="display:flex;gap:0.5rem;flex-wrap:wrap;align-items:center">'+sw+
  '<label style="width:2.75rem;height:2.75rem;border-radius:50%;display:inline-block;position:relative;overflow:hidden;cursor:pointer;background:conic-gradient(red,yellow,lime,cyan,blue,magenta,red);border:0.125rem solid '+(livre?'#111':'rgba(0,0,0,.25)')+'"><span class="sr">Escolher outra cor</span><input type="color" id="apCorLivre" data-a="apCorLivre" value="'+(livre?atual.toLowerCase():'#0e8f96')+'" style="opacity:0;position:absolute;inset:0;width:100%;height:100%;cursor:pointer"></label></div>'}

function apresRender(){let el=document.getElementById('apres');if(!el){el=document.createElement('div');el.id='apres';el.setAttribute('role','region');el.setAttribute('aria-label','Modo apresentação');document.body.appendChild(el)}
 const modo=apresModoAtual();const cor=apresPref('apres_cor','#DFF0C4');el.style.background=cor;el.style.color='#111';
 const menu='<aside aria-label="Preferências da apresentação" style="width:min(300px,86vw);background:rgba(255,255,255,.7);border-radius:1.375rem;padding:0.875rem;display:flex;flex-direction:column;gap:0.75rem;color:#111;overflow:auto;max-height:100%">'+
  '<div style="display:flex;justify-content:space-between;align-items:center"><b>Preferências</b><button type="button" class="chip" data-a="apSair">Sair</button></div>'+
  apresModosHtml()+
  apresRelCardHtml()+
  apresCartaoMusica()+(apresRelogioTipo()==='bolas'?bolasMovimentoHtml():'')+apresDestaqueHtml()+apresSomHtml()+
  '<div><div style="font-size:0.75rem;opacity:.7;margin-bottom:0.375rem">Cor de fundo</div>'+apresCoresHtml()+'</div></aside>';
 const principal='<main style="flex:1;min-width:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1.125rem;padding:1rem">'+
  
  (modo==='cronometro'?apresCronoHtml():modo==='foco'?apresFocoHtml()+apresFocoBotoesHtml():'<div id="apClock" style="width:100%;display:flex;justify-content:center">'+apresRelogioHtml()+'</div>')+
  '</main>';
 el.innerHTML='<div style="display:flex;gap:1.125rem;width:100%;height:100%;padding:1.125rem;box-sizing:border-box;align-items:stretch">'+menu+principal+'</div>';
const recolhido=ls.get('apres_menu')==='0';const asideEl=el.querySelector('aside[aria-label="Preferências da apresentação"]');
const botaoRec=(txt,lab)=>{const b=document.createElement('button');b.type='button';b.className='chip';b.dataset.a='apRecolher';b.setAttribute('aria-expanded',String(!recolhido));b.setAttribute('aria-label',lab);b.textContent=txt;b.style.cssText='min-height:2.5rem;padding:0 0.9rem;flex:none';return b};
if(asideEl&&asideEl.firstElementChild){const hdr=asideEl.firstElementChild;hdr.insertBefore(botaoRec('Recolher','Recolher preferências'),hdr.lastElementChild)}
if(recolhido&&asideEl){asideEl.style.display='none';const fl=botaoRec('Preferências','Mostrar preferências');fl.setAttribute('aria-expanded','false');fl.style.cssText+=';position:absolute;top:1rem;left:1rem;z-index:2';el.appendChild(fl)}el.style.color='#000';if(apresRelogioTipo()==='bolas'&&modo!=='foco')bolasRender();
 el.hidden=false}

function matrizMascara(cols,rows,txt){const off=document.createElement('canvas');off.width=cols;off.height=rows;const c=off.getContext('2d',{willReadFrequently:true});
 c.fillStyle='#000';c.fillRect(0,0,cols,rows);c.fillStyle='#fff';c.textBaseline='middle';c.textAlign='center';
 let fs=rows*0.95;c.font='800 '+fs+'px Anton,system-ui,sans-serif';const wtxt=c.measureText(txt).width;if(wtxt>cols*0.96){fs=fs*(cols*0.96)/wtxt;c.font='800 '+fs+'px Anton,system-ui,sans-serif'}
 c.fillText(txt,cols/2,rows/2);const d=c.getImageData(0,0,cols,rows).data;const m=new Array(cols*rows);for(let i=0;i<cols*rows;i++)m[i]=d[i*4]>127;return m}

function matrizLayout(cv){const dpr=window.devicePixelRatio||1;const w=cv.clientWidth,h=cv.clientHeight;cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);
 const ctx=cv.getContext('2d');ctx.setTransform(dpr,0,0,dpr,0,0);const cell=Math.max(11,Math.min(w,h)/34);const cols=Math.max(8,Math.floor(w/cell)),rows=Math.max(5,Math.floor(h/cell));
 const cells=[];for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){const x0=c*cell+cell/2,y0=r*cell+cell/2;cells.push({n:String(Math.floor(Math.random()*60)).padStart(2,'0'),x0,y0,x:Math.random()*w,y:Math.random()*h,rot:Math.random()*6.28,sc:0.4+Math.random()*0.6,on:false,hl:false})}
 Object.assign(MATRIZ,{cells,cols,rows,cell,w,h,last:'',lastSec:-1});return ctx}

function matrizTexto(){const a=new Date();return String(a.getHours()).padStart(2,'0')+':'+String(a.getMinutes()).padStart(2,'0')+':'+String(a.getSeconds()).padStart(2,'0')}

function matrizQuadro(){const cv=document.getElementById('apMatriz');if(!cv){cancelAnimationFrame(MATRIZ.raf);MATRIZ.raf=0;return}
 const cw=cv.clientWidth,ch=cv.clientHeight;if(!MATRIZ.cells.length||Math.abs(cw-MATRIZ.w)>2||Math.abs(ch-MATRIZ.h)>2)matrizLayout(cv);
 const ctx=cv.getContext('2d');const txt=matrizTexto();const agora=new Date();const sec=agora.getSeconds();
 if(txt!==MATRIZ.last){MATRIZ.last=txt;const mask=matrizMascara(MATRIZ.cols,MATRIZ.rows,txt);
  MATRIZ.cells.forEach((cl,i)=>{const col=i%MATRIZ.cols,row=Math.floor(i/MATRIZ.cols);const pos=row*MATRIZ.cols+col;cl.on=mask[pos];const frac=col/MATRIZ.cols;cl.hl=frac>=0.5*0.55&&true;cl.sec=(frac>=0.55);cl.n=cl.on?String(Math.floor(Math.random()*60)).padStart(2,'0'):cl.n});
  if(sec!==MATRIZ.lastSec){MATRIZ.lastSec=sec;MATRIZ.pulse=1}}
 const reduzido=MOVIMENTO_REDUZIDO();const dest=(apresPref('apres_destaque','#FF9F0A'));const vel=reduzido?1:0.16;MATRIZ.pulse*=reduzido?0:0.88;
 ctx.clearRect(0,0,MATRIZ.w,MATRIZ.h);
 const cor=getComputedStyle(cv).color||'#111';
 MATRIZ.cells.forEach(cl=>{const tx=cl.on?cl.x0:cl.x0+(cl.x0*0.37%7)-3.5,ty=cl.on?cl.y0:cl.y0+(cl.y0*0.11%5)-2.5;
  const trot=cl.on?0:cl.rot;const tsc=cl.on?1:0.5;
  cl.x+=(tx-cl.x)*vel;cl.y+=(ty-cl.y)*vel;cl.rot+=(trot-cl.rot)*vel;cl.sc+=(tsc-cl.sc)*vel;
  const pulso=cl.on&&cl.sec?1+0.22*MATRIZ.pulse:1;
  ctx.save();ctx.translate(cl.x,cl.y);ctx.rotate(cl.rot);ctx.scale(cl.sc*pulso,cl.sc*pulso);
  ctx.font='700 '+(MATRIZ.cell*0.72)+'px Anton,system-ui,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.fillStyle=cl.on?(cl.sec?dest:cor):'rgba(120,120,120,.22)';ctx.fillText(cl.n,0,0);ctx.restore()});
 MATRIZ.raf=requestAnimationFrame(matrizQuadro)}

function matrizIniciar(){if(MATRIZ.raf)return;MATRIZ.cells=[];MATRIZ.raf=requestAnimationFrame(matrizQuadro)}

function apresMatrizCheck(){if(apresRelogioTipo()==='matriz'&&!MATRIZ.raf&&document.getElementById('apMatriz')){MATRIZ.cells=[];MATRIZ.w=0;matrizIniciar()}}

function bolasCfg(){return {mov:ls.get('bolas_mov')||'infinito',forma:ls.get('bolas_forma')||'squircle'}}

function bolasGeo(box){const W=box.clientWidth||320,H=box.clientHeight||600;const cols=W>=600?10:7;const colW=W/cols;const s=Math.max(28,Math.min(colW*0.86,H/12,76));return {W,H,cols,colW,s}}

function bolasElFor(it){const cfg=bolasCfg();const e=document.createElement('div');e.className='bola';e.dataset.bid=String(it.id);
 const dcor=apresPref('apres_destaque','#FF9F0A');
 e.style.cssText='position:absolute;left:0;top:0;width:'+it.s+'px;height:'+it.s+'px;border-radius:'+(cfg.forma==='circulo'?'50%':'24%')+';background:'+(it.kind?dcor:'#ffffff')+';color:#000000;border:1px solid rgba(0,0,0,.12);box-shadow:0 .15rem .4rem rgba(0,0,0,.18);display:flex;align-items:center;justify-content:center;font:400 '+Math.round(it.s*0.4)+'px/1 Anton,system-ui,sans-serif;cursor:grab;touch-action:none;user-select:none;will-change:transform';
 if(it.kind)e.style.color='#000000';
 e.textContent=it.n;e.setAttribute('aria-label','Bola '+it.n);e.setAttribute('role','button');e.setAttribute('tabindex','-1');it.el=e;
 e.style.transform='translate('+it.x+'px,'+it.y+'px) rotate('+it.rot+'deg)';return e}

function bolasRender(){const box=document.getElementById('bolasBox');if(!box)return;box.innerHTML='';box.style.touchAction='none';
 BOLAS.items.forEach(it=>box.appendChild(bolasElFor(it)));bolasIniciar()}

function bolasSpawn(){const box=document.getElementById('bolasBox');if(!box)return;const g=bolasGeo(box);const a=new Date();
 const ss=a.getSeconds();const nn=ss;const kind=(nn===a.getHours()%24)?'hora':(nn===a.getMinutes()?'min':null);
 const cfg=bolasCfg();const col=BOLAS.col%g.cols;BOLAS.col++;
 const it={id:++BOLAS.seq,n:String(ss).padStart(2,'0'),kind,s:Math.round(g.s),x:col*g.colW+(g.colW-g.s)/2,y:-g.s-20,vy:0,rot:Math.round((Math.random()-0.5)*16)};
 BOLAS.items.push(it);
 const cap=cfg.mov==='60'?60:160;while(BOLAS.items.length>cap){const v=BOLAS.items.shift();if(v.el&&v.el.parentNode)v.el.parentNode.removeChild(v.el)}
 box.appendChild(bolasElFor(it));bolasIniciar()}

function bolasTick(){bolasSpawn()}

function bolasFisica(dt,H){const G=H*2.6;const its=BOLAS.items;
 for(const it of its){if(BOLAS.drag&&BOLAS.drag.it===it)continue;it.vy+=G*dt;it.y+=it.vy*dt;
  if(it.y+it.s>H){it.y=H-it.s;it.vy=-it.vy*0.22;if(Math.abs(it.vy)<8)it.vy=0}}
 for(let pass=0;pass<3;pass++){
  const ord=its.slice().sort((p,q)=>q.y-p.y);
  for(const baixo of ord){for(const cima of its){if(cima===baixo||cima.y>=baixo.y)continue;
    if(Math.abs(cima.x-baixo.x)<baixo.s*0.9&&cima.y+cima.s>baixo.y){cima.y=baixo.y-cima.s*0.94;if(!(BOLAS.drag&&BOLAS.drag.it===cima)){cima.vy=Math.min(0,cima.vy)}}}}}}

function bolasQuadro(t){const box=document.getElementById('bolasBox');if(!box){BOLAS.raf=0;return}
 const dt=Math.min(0.033,BOLAS.last?(t-BOLAS.last)/1000:0.016);BOLAS.last=t;
 const g=bolasGeo(box);BOLAS.H=g.H;bolasFisica(dt,g.H);
 for(const it of BOLAS.items){if(it.el)it.el.style.transform='translate('+it.x.toFixed(1)+'px,'+it.y.toFixed(1)+'px) rotate('+it.rot+'deg)'}
 BOLAS.raf=requestAnimationFrame(bolasQuadro)}

function bolasIniciar(){if(BOLAS.raf)return;BOLAS.last=0;BOLAS.raf=requestAnimationFrame(bolasQuadro)}

function bolasSoltar(){const d=BOLAS.drag;if(!d)return;BOLAS.drag=null;const h=d.hist;
 if(h.length>1){const a=h[0],b=h[h.length-1];const dt=(b.t-a.t)/1000;d.it.vy=dt>0?Math.max(-1500,Math.min(1500,(b.y-a.y)/dt)):0}
 if(d.it.el)d.it.el.style.cursor='grab'}

function bolasMovimentoHtml(){const c=bolasCfg();const op=(g,v,l)=>'<button type="button" class="chip" data-a="'+g+'" data-v="'+v+'" aria-pressed="'+(c[g==='bMov'?'mov':'forma']===v)+'" style="min-height:2.75rem;justify-content:flex-start;text-align:left">'+l+'</button>';
 return '<div style="background:rgba(0,0,0,.06);border-radius:1.125rem;padding:0.75rem"><div style="display:flex;gap:0.625rem;align-items:center;margin-bottom:0.625rem"><span aria-hidden="true" style="width:2.125rem;height:2.125rem;border-radius:0.5625rem;background:#e8322b;display:inline-block"></span><div><div style="font-weight:400">Movimento</div><div style="font-size:0.75rem;opacity:.7">Squircle</div></div></div>'+
  '<div role="group" aria-label="Quantidade de bolas" style="display:grid;grid-template-columns:1fr 1fr;gap:0.375rem">'+op('bMov','infinito','Infinito')+op('bMov','60','60 bolas')+'</div><div role="group" aria-label="Forma" style="margin-top:0.375rem;display:grid;grid-template-columns:1fr;gap:0.375rem">'+op('bForma','squircle','Squircle')+'</div></div>'}

function apresModosHtml(){const modo=apresModoAtual();const b=(m,l)=>'<button type="button" class="chip" data-a="apModo" data-m="'+m+'" aria-pressed="'+(modo===m)+'" style="flex:1">'+l+'</button>';
 return '<div role="group" aria-label="Modo de tela" style="display:flex;gap:0.5rem">'+b('relogio','Relógio')+b('foco','Foco')+b('cronometro','Cronômetro')+'</div>'}

function apresRelCardHtml(){const aberto=ls.get('apres_rel_aberto')==='1';const atual=apresRelogioTipo();const rot=(APRES_RELOGIO_LISTA.find(x=>x[0]===atual)||APRES_RELOGIO_LISTA[0])[1];
 const ic='<span aria-hidden="true" style="width:2.75rem;height:2.75rem;border-radius:0.6875rem;background:#0a84ff;display:inline-flex;align-items:center;justify-content:center;flex:none"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg></span>';
 const lista=aberto?'<div role="group" aria-label="Modos do relógio" style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:0.5rem;margin-top:0.75rem">'+APRES_RELOGIO_LISTA.map(([k,l],i)=>{const sel=atual===k;const span=(i<2)?'span 2':(k==='adaptativo'?'span 4':'span 1');return '<button type="button" class="chip" data-a="apRelogio" data-t="'+k+'" aria-pressed="'+sel+'" style="grid-column:'+span+';min-height:3.5rem;justify-content:flex-start;align-items:flex-start;flex-direction:column;gap:0.375rem;padding:0.625rem;text-align:left;background:'+(sel?'#ffffff':'#f2f2f2')+';border:'+(sel?'1px solid #000':'1px solid transparent')+'"><span aria-hidden="true" style="width:0.5rem;height:0.5rem;border-radius:50%;background:'+(sel?'#000':'#b8b8b8')+'"></span><span>'+l+'</span></button>'}).join('')+'</div>':'';
 return '<div style="background:#ffffff;border:1px solid #d0d0d0;border-radius:1.125rem;padding:0.75rem"><button type="button" data-a="apRelAberto" aria-expanded="'+aberto+'" style="display:flex;gap:0.75rem;align-items:center;width:100%;background:none;border:0;padding:0;text-align:left;cursor:pointer;color:#000"> '+ic+'<span><b style="display:block;font-size:0.9375rem">Modo Relógio</b><span style="font-size:0.8125rem">'+rot+'</span></span></button>'+lista+'</div>'}

function apresCronoHtml(){const run=sw.run;const txt=swFmt(swMs());
 return '<div style="text-align:center;color:#000"><div id="apSwV" aria-live="off" style="font:800 clamp(4rem,18vw,12rem)/1 system-ui,-apple-system,sans-serif;font-variant-numeric:tabular-nums;letter-spacing:-0.02em">'+txt+'</div>'+
  '<div role="group" aria-label="Controles do cronômetro" style="display:flex;gap:0.75rem;justify-content:center;margin-top:1.25rem"><button type="button" class="chip" data-a="apSwGo" style="min-height:3rem;padding:0 1.25rem">'+(run?'Pausar':'Iniciar')+'</button><button type="button" class="chip" data-a="apSwReset" style="min-height:3rem;padding:0 1.25rem">Zerar</button></div></div>'}

function apresFocoBotoesHtml(){const p=S.p;return '<div role="group" aria-label="Controles do Pomodoro" style="display:flex;gap:0.625rem;justify-content:center;flex-wrap:wrap;margin-top:0.5rem"><button type="button" class="chip" data-a="apPgo" style="min-height:3rem;padding:0 18px">'+(p.run?'Pausar':'Iniciar')+'</button><button type="button" class="chip" data-a="apPrs" style="min-height:3rem;padding:0 18px">Reiniciar</button></div>'}

function apresAbrir(){S.apres=true;apresRender();apresMatrizCheck();clearInterval(S.apresT);S.apresT=setInterval(()=>{if(!S.apres)return;if(apresModoAtual()==='relogio')apresTick();else if(apresModoAtual()==='foco')apresRender();apresMatrizCheck()},1000);const b=document.querySelector('#apres [data-a="apSair"]');if(b)b.focus()}

function apresSair(){S.apres=false;clearInterval(S.apresT);const el=document.getElementById('apres');if(el)el.hidden=true}

function apresTrocarEstacao(d){const n=RADIO.s.list.length;if(!n)return;const i=((RADIO.s.cur+d)%n+n)%n;RADIO.s.cur=i;ls.set('rd_cur',i);RADIO.rdPlay(i);setTimeout(apresRender,150)}

function apresTrocarFaixa(d){if(!S.tok||!S.m)return;spApi(d>0?'/me/player/next':'/me/player/previous',{method:'POST'}).then(()=>setTimeout(apresRender,400))}

function jsonLS(k,def){try{const v=JSON.parse(ls.get(k)||'null');return v==null?def:v}catch(_){return def}}

function hojeK(){return dayKey(new Date())}

function sequencia(dias){const set=new Set(dias);let n=0;const d=new Date();if(!set.has(dayKey(d)))d.setDate(d.getDate()-1);while(set.has(dayKey(d))){n++;d.setDate(d.getDate()-1)}return n}

function habitosHtml(){const H=jsonLS('habitos',[]);const hj=hojeK();
 return '<section class="tp-card" aria-label="Hábitos diários" style="margin-bottom:0.75rem"><div class="tp-k">Hábitos de hoje</div>'+
  (H.length?'<ul class="svlist">'+H.map(h=>{const feito=(h.dias||[]).includes(hj);return '<li class="svd" style="display:flex;gap:0.5rem;align-items:center;padding:0.5rem 0"><button type="button" class="chip" data-a="habito" data-id="'+esc(h.id)+'" aria-pressed="'+feito+'">'+(feito?'✓ ':'')+esc(h.n)+'</button><span class="grow sub">sequência: '+sequencia(h.dias||[])+' dia(s)</span><button type="button" class="chip" data-a="habitoDel" data-id="'+esc(h.id)+'" aria-label="Remover hábito '+esc(h.n)+'">Remover</button></li>'}).join('')+'</ul>':'<p class="sub">Nenhum hábito. Crie um abaixo.</p>')+
  '<form id="habform" class="add" style="margin-top:0.5rem"><label class="sr" for="habn">Novo hábito</label><input id="habn" maxlength="40" placeholder="Ex.: beber água, ler 10 páginas" autocomplete="off"><button>Criar hábito</button></form></section>'}

function humorHtml(){const M=jsonLS('humor',{});const dias=[...Array(7).keys()].reverse().map(i=>dayKey(new Date(Date.now()-i*864e5)));const hj=M[hojeK()];
 const emo=['','😞','😕','😐','🙂','😄'];
 return '<section class="tp-card" aria-label="Registro de humor" style="margin-bottom:0.75rem"><div class="tp-k">Como você está hoje?</div><div class="redact" role="group" aria-label="Humor de hoje" style="margin:0.5rem 0">'+[1,2,3,4,5].map(n=>'<button type="button" class="chip" data-a="humor" data-v="'+n+'" aria-pressed="'+(hj===n)+'" aria-label="Humor '+n+' de 5">'+emo[n]+'</button>').join('')+'</div>'+
  '<div style="display:flex;align-items:flex-end;gap:0.375rem;height:5rem" role="img" aria-label="Humor dos últimos 7 dias">'+dias.map(k=>{const v=M[k]||0;return '<div style="flex:1;text-align:center;font-size:0.75rem"><i style="display:block;height:'+(v?v*16:3)+'px;background:'+(v?'#ff375f':'rgba(255,255,255,.15)')+';border-radius:0.25rem"></i>'+k.slice(8)+'</div>'}).join('')+'</div></section>'}

function estudoHtml(){const S2=jsonLS('estudo_sessoes',[]);const run=jsonLS('estudo_run',null);const tot={};S2.forEach(x=>{tot[x.m]=(tot[x.m]||0)+x.ms});
 return '<section class="tp-card" aria-label="Sessões de estudo" style="margin-bottom:0.75rem"><div class="tp-k">Sessões de estudo</div>'+
  (run?'<p style="margin:0.5rem 0">Estudando <b>'+esc(run.m)+'</b> · <span id="estt">'+fmtHM(Date.now()-run.t0)+'</span></p><button type="button" class="chip" data-a="estudoStop">Parar sessão</button>':
   '<form id="estform" class="add" style="margin:0.5rem 0"><label class="sr" for="estm">Matéria</label><input id="estm" list="estmats" maxlength="40" placeholder="Matéria (ex.: Inglês)" autocomplete="off"><datalist id="estmats">'+Object.keys(tot).map(m=>'<option value="'+esc(m)+'">').join('')+'</datalist><button>Iniciar</button></form>')+
  (Object.keys(tot).length?'<p class="sub" style="margin:0.5rem 0 2px">Total por matéria</p><ul class="svlist">'+Object.entries(tot).sort((a,b)=>b[1]-a[1]).map(([m,ms])=>'<li class="svd">'+esc(m)+': '+(ms/36e5).toFixed(1).replace('.',',')+' h</li>').join('')+'</ul>':'')+'</section>'}

function fmtHM(ms){const s=Math.floor(ms/1000),h=Math.floor(s/3600),m=Math.floor((s%3600)/60),x=s%60;return String(h).padStart(2,'0')+':'+String(m).padStart(2,'0')+':'+String(x).padStart(2,'0')}

function bemView(){return '<h2>Bem-estar</h2>'+habitosHtml()+humorHtml()+estudoHtml()+'<div class="tr-grid">'+posturaDom()+'</div>'}

function segundaK(d){const x=new Date(d);const w=(x.getDay()+6)%7;x.setDate(x.getDate()-w);return dayKey(x)}

function semanaDados(){const d=jsonLS('semana_prios',null);const k=segundaK(new Date());if(!d||d.semana!==k)return {semana:k,itens:[]};return d}

function semanaSalvar(d){ls.set('semana_prios',JSON.stringify(d))}

function mqOf(t){if(t.mq&&MQ[t.mq])return t.mq;const amanha=dayKey(new Date(Date.now()+864e5));const imp=['alta','media'].includes(t.pri);const urg=!!t.due&&t.due<=amanha;return imp&&urg?'fazer':imp?'planejar':urg?'delegar':'eliminar'}

function mqDefinir(id,q){const t=(S.tasks||[]).find(x=>String(x.id)===String(id));if(!t||!MQ[q])return;t.mq=q;t.mod=Date.now();t.dy=true;save();view();say('Tarefa movida para: '+MQ[q][0])}

function matrizHtml(){const abertas=(S.tasks||[]).filter(t=>!t.d);
 const zona=q=>{const itens=abertas.filter(t=>mqOf(t)===q);return '<section data-mq-zone="'+q+'" aria-labelledby="mq-'+q+'" style="min-height:6.875rem;border-radius:0.75rem;padding:0.5rem;background:rgba(255,255,255,.06)"><h4 id="mq-'+q+'" style="margin:0 0 2px;font-size:0.875rem">'+MQ[q][0]+'</h4><p class="sub" style="margin:0 0 6px;font-size:0.75rem">'+MQ[q][1]+' · '+itens.length+'</p><ul class="svlist" style="margin:0;padding:0;list-style:none">'+
  (itens.length?itens.map(t=>'<li draggable="true" data-mq-item="'+esc(String(t.id))+'" style="padding:0.375rem;margin-bottom:0.375rem;border-radius:0.625rem;background:var(--row);font-size:0.875rem;cursor:grab"><div style="margin-bottom:0.25rem">'+esc(t.t)+'</div><label class="sr" for="mqs-'+esc(String(t.id))+'">Mover '+esc(t.t)+' para outro quadrante</label><select id="mqs-'+esc(String(t.id))+'" data-a="mqSel" data-id="'+esc(String(t.id))+'" style="width:100%;min-height:2.25rem">'+Object.entries(MQ).map(([k,v])=>'<option value="'+k+'"'+(k===q?' selected':'')+'>'+v[0]+'</option>').join('')+'</select></li>').join(''):'<li class="sub" style="font-size:0.8125rem;list-style:none">Nenhuma tarefa aqui.</li>')+'</ul></section>'};
 return '<details open class="dt" style="margin:0.625rem 0" id="matrizdet"><summary>Matriz de Eisenhower</summary><p class="sub" style="margin:0.375rem 0">Arraste uma tarefa para outro quadrante ou use o seletor. Importância: prioridade alta ou média. Urgência: prazo até amanhã.</p><div role="group" aria-label="Matriz de Eisenhower" style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0.5rem">'+
  zona('fazer')+zona('planejar')+zona('delegar')+zona('eliminar')+'</div></details>'}

function semanaHtml(){const d=semanaDados();const it=d.itens||[];
 const feitos=it.filter(x=>x.tid?((S.tasks||[]).find(t=>String(t.id)===x.tid)||{}).d:x.d).length;const pc=it.length?Math.round(feitos/it.length*100):0;
 const abertas=(S.tasks||[]).filter(t=>!t.d&&!it.some(x=>x.tid===String(t.id)));
 return '<section class="tp-card" aria-label="Planejamento da semana" style="margin:0.625rem 0"><div class="tp-k">Prioridades da semana (até 5)</div>'+
  (it.length?'<div style="margin:0.5rem 0" role="progressbar" aria-label="Progresso das prioridades da semana" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+pc+'"><div style="font-size:0.875rem">'+feitos+' de '+it.length+' concluída(s)</div><div style="height:0.5rem;border-radius:0.25rem;background:rgba(255,255,255,.14);margin-top:0.25rem;overflow:hidden"><i style="display:block;height:100%;width:'+pc+'%;background:var(--acc,#30d158)"></i></div></div>'+
   '<ul class="svlist">'+it.map((x,i)=>{const done=x.tid?!!((S.tasks||[]).find(t=>String(t.id)===x.tid)||{}).d:!!x.d;const nome=x.tid?((S.tasks||[]).find(t=>String(t.id)===x.tid)||{}).t||x.t:x.t;return '<li class="svd" style="display:flex;gap:0.5rem;align-items:center;padding:0.375rem 0"><button type="button" class="chip" data-a="semFeito" data-i="'+i+'" aria-pressed="'+done+'" '+(x.tid?'disabled':'')+'>'+(done?'✓ ':'')+esc(nome)+'</button><button type="button" class="chip" data-a="semRem" data-i="'+i+'" aria-label="Remover prioridade">×</button></li>'}).join('')+'</ul>':'<p class="sub">Escolha as prioridades desta semana.</p>')+
  (it.length<5?'<form id="semform" class="add" style="margin-top:0.5rem"><label class="sr" for="semt">Nova prioridade</label><input id="semt" maxlength="80" placeholder="Nova prioridade (texto livre)" autocomplete="off"><button>Adicionar</button></form>'+
   (abertas.length?'<div class="add" style="margin-top:0.375rem"><label class="sr" for="semsel">Escolher tarefa existente</label><select id="semsel"><option value="">Escolher tarefa existente…</option>'+abertas.map(t=>'<option value="'+esc(String(t.id))+'">'+esc(t.t)+'</option>').join('')+'</select><button type="button" class="chip" data-a="semPegar">Usar</button></div>':''):'')+'</section>'}

function projetosDados(){return jsonLS('projetos',[])}

function projetoProgresso(p){const ts=(S.tasks||[]).filter(t=>t.proj===p.id);const f=ts.filter(t=>t.d).length;return {total:ts.length,feitas:f,pc:ts.length?Math.round(f/ts.length*100):0}}

function projetosHtml(){const P=projetosDados();const hj=hojeK();
 return '<details class="dt" style="margin:0.625rem 0" id="projdet"><summary>Projetos ('+P.length+')</summary>'+
  (P.length?'<ul class="svlist">'+P.map(p=>{const g=projetoProgresso(p);const atras=p.fim&&p.fim<hj&&g.pc<100;return '<li class="svd" style="padding:0.5rem 0"><div style="display:flex;justify-content:space-between;gap:0.5rem;flex-wrap:wrap"><b>'+esc(p.n)+'</b><span class="sub">'+(p.ini?esc(p.ini.split('-').reverse().join('/')):'')+(p.fim?' → '+esc(p.fim.split('-').reverse().join('/')):'')+'</span></div><div role="progressbar" aria-label="Progresso do projeto '+esc(p.n)+'" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+g.pc+'" style="height:0.5rem;border-radius:0.25rem;background:rgba(255,255,255,.14);margin:0.375rem 0;overflow:hidden"><i style="display:block;height:100%;width:'+g.pc+'%;background:var(--acc,#30d158)"></i></div><div class="sub" style="font-size:0.8125rem">'+g.feitas+' de '+g.total+' tarefa(s) · '+g.pc+'%'+(atras?' · atrasado':'')+'</div><button type="button" class="chip" data-a="projDel" data-id="'+esc(p.id)+'" style="margin-top:0.375rem">Apagar projeto</button></li>'}).join('')+'</ul>':'<p class="sub">Nenhum projeto. Crie um abaixo e vincule tarefas a ele.</p>')+
  '<form id="projform" class="tpalert" style="margin-top:0.5rem"><label for="projn" style="display:block;font-size:0.875rem;margin-bottom:0.375rem">Nome do projeto</label><input id="projn" maxlength="60" autocomplete="off" style="width:100%;box-sizing:border-box;border-radius:0.75rem;padding:0.625rem;background:var(--row);color:var(--ink);border:0;margin-bottom:0.5rem"><div class="add" style="margin:0"><label class="sr" for="projini">Início</label><input type="date" id="projini" value="'+hj+'"><label class="sr" for="projfim">Fim</label><input type="date" id="projfim"><button>Criar projeto</button></div></form>'+
  (P.length&&(S.tasks||[]).length?'<form id="projvinc" class="add" style="margin-top:0.625rem"><label class="sr" for="vtask">Tarefa</label><select id="vtask"><option value="">Escolha uma tarefa…</option>'+(S.tasks||[]).map(t=>'<option value="'+esc(String(t.id))+'">'+esc(t.t)+'</option>').join('')+'</select><label class="sr" for="vproj">Projeto</label><select id="vproj">'+P.map(p=>'<option value="'+esc(p.id)+'">'+esc(p.n)+'</option>').join('')+'</select><button>Vincular</button></form>':'')+
  '</details>'}

function navLabels(){const bk=$('#back')||NAV_REF.back,fw=$('#fwd')||NAV_REF.fwd;const i=TABS.findIndex(t=>t[0]===S.tab);
 const ant=i>0?TABS[i-1]:null,pro=(i>=0&&i<TABS.length-1)?TABS[i+1]:null;
 if(bk){bk.disabled=!ant;bk.innerHTML=ic('back')+'<span>'+(ant?ant[1]:'Início')+'</span>';bk.setAttribute('aria-label',ant?'Ir para '+ant[1]+' (aba anterior)':'Primeira aba')}
 if(fw){fw.disabled=!pro;fw.innerHTML='<span>'+(pro?pro[1]:'Fim')+'</span>'+ic('fwd');fw.setAttribute('aria-label',pro?'Ir para '+pro[1]+' (próxima aba)':'Última aba')}}

function notaCopiarDom(){const ap=document.querySelector('#view [data-a="ndel"]');if(!ap||ap.parentElement.querySelector('[data-a="ncopy"]'))return;const b=document.createElement('button');b.type='button';b.className='chip';b.dataset.a='ncopy';b.textContent='Copiar nota';ap.parentElement.insertBefore(b,ap)}

function clipWebSalvar(){ls.set('clip_web',JSON.stringify((S.clip||[]).filter(x=>x.web).slice(0,50)))}

function clipWebAdd(txt){const t=String(txt||'').trim();if(!t)return;S.clip=S.clip||[];if(S.clip.some(x=>x.web&&x.t===t))return;S.clip.unshift({id:'w'+Date.now().toString(36)+Math.random().toString(36).slice(2,5),t:t.slice(0,2000),a:'WEB',c:'#636366',h:new Date().toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'}),pin:false,web:true});S.clip=S.clip.slice(0,80);clipWebSalvar();if(S.tab==='clip')view()}

function livEstimativa(x){if(!x)return '';const H=livStats();const dias=[...Array(14).keys()].map(i=>dayKey(new Date(Date.now()-i*864e5)));
 const pags=dias.reduce((t,k)=>t+((H[k]&&H[k].p)||0),0);const ativos=dias.filter(k=>H[k]&&H[k].p>0).length;
 const total=x.tipo==='pdf'?(x.cap||0):(x.cap||0);if(!total)return '';const feito=x.tipo==='pdf'?(x.cur||0):(x.cur||0);const falta=Math.max(0,total-feito-1);
 if(!falta)return 'Último capítulo ou página';if(!pags||!ativos)return 'Leia alguns dias para estimar o término';
 const ritmo=pags/Math.max(1,ativos);const dicas=Math.ceil(falta/ritmo);return 'Faltam cerca de '+dicas+' dia(s) de leitura no seu ritmo'}

function livDestaquesHtml(x){const d=(x&&x.dest)||[];if(!d.length)return '<p class="sub" style="margin:0.375rem 0">Nenhum destaque. Selecione um trecho do texto para destacar.</p>';
 return '<ul class="svlist" aria-label="Destaques e anotações">'+d.map((k,i)=>'<li class="svd" style="padding:0.375rem 0"><div style="font-size:0.875rem">“'+esc(k.t.slice(0,160))+'”</div>'+(k.n?'<div class="sub" style="font-size:0.8125rem">Nota: '+esc(k.n)+'</div>':'')+'<button type="button" class="chip" data-a="destDel" data-i="'+i+'" style="margin-top:0.25rem">Remover</button></li>').join('')+'</ul>'}

function livEstilo(){return {noite:ls.get('liv_noite')==='1',fonte:parseInt(ls.get('liv_fonte'),10)||17,entre:parseFloat(ls.get('liv_entre'))||1.7,margem:parseInt(ls.get('liv_margem'),10)||12}}

function livAplicarEstilo(){const e=livEstilo();const cor=e.noite?'#e8e8ea':'#111111',fundo=e.noite?'#111113':'#f7f7f9';
 const t=$('#livTexto');if(t){t.style.fontSize=e.fonte+'px';t.style.lineHeight=String(e.entre);t.style.padding=e.margem+'px';t.style.background=fundo;t.style.color=cor}
 const r=LIV_OPEN.rend;if(r&&r.themes&&r.themes.override){try{r.themes.override('color',cor);r.themes.override('background',fundo);r.themes.override('font-size',e.fonte+'px');r.themes.override('line-height',String(e.entre));r.themes.override('padding',e.margem+'px')}catch(_){}}}

function livControlesHtml(){const e=livEstilo();return '<div class="livctl redact" role="group" aria-label="Aparência do leitor" style="margin:0.5rem 0"><button type="button" class="chip" data-a="lnoite" aria-pressed="'+e.noite+'">'+(e.noite?'Modo claro':'Modo noturno')+'</button><button type="button" class="chip" data-a="lfont" data-d="-1" aria-label="Diminuir fonte">A−</button><button type="button" class="chip" data-a="lfont" data-d="1" aria-label="Aumentar fonte">A+</button><button type="button" class="chip" data-a="lent" data-d="-0.1" aria-label="Diminuir entrelinha">Entrelinha −</button><button type="button" class="chip" data-a="lent" data-d="0.1" aria-label="Aumentar entrelinha">Entrelinha +</button><button type="button" class="chip" data-a="lmar" data-d="-4" aria-label="Diminuir margem">Margem −</button><button type="button" class="chip" data-a="lmar" data-d="4" aria-label="Aumentar margem">Margem +</button></div>'}

function livReaderDom(){const box=$('#livLeitor');if(!box||!LIV_OPEN.id)return;box.querySelectorAll('.livextra,.livctl').forEach(n=>n.remove());box.insertAdjacentHTML('afterbegin',livControlesHtml());livAplicarEstilo();
 const x=livrosMeta().find(y=>y.id===LIV_OPEN.id);if(!x)return;
 const est=livEstimativa(x);const div=document.createElement('div');div.className='livextra';div.style.marginTop='10px';
 div.innerHTML=(est?'<p class="sub" style="margin:0 0 8px">'+esc(est)+'</p>':'')+'<section aria-label="Destaques do livro" class="tp-card" style="margin:0"><div class="tp-k">Destaques e anotações</div>'+livDestaquesHtml(x)+'</section>';
 box.appendChild(div)}

function desejosDados(){return jsonLS('desejos',[])}

function desejosHtml(){const D=desejosDados();return '<details class="dt" style="margin-top:0.75rem" id="desdet"><summary>Lista de desejos ('+D.length+')</summary>'+
 (D.length?'<ul class="svlist">'+D.map((d,i)=>'<li class="svd" style="display:flex;gap:0.5rem;align-items:center;flex-wrap:wrap;padding:0.375rem 0"><span class="grow" style="min-width:0">'+esc(d.t)+(d.a?' <span class="sub">· '+esc(d.a)+'</span>':'')+'</span><button type="button" class="chip" data-a="desBusca" data-i="'+i+'">Buscar na loja</button><button type="button" class="chip" data-a="desDel" data-i="'+i+'" aria-label="Remover '+esc(d.t)+'">×</button></li>').join('')+'</ul>':'<p class="sub">Nenhum título na lista.</p>')+
 '<form id="desform" class="add" style="margin-top:0.5rem"><label class="sr" for="dest">Título</label><input id="dest" maxlength="120" placeholder="Título" autocomplete="off"><label class="sr" for="desa">Autor</label><input id="desa" maxlength="80" placeholder="Autor (opcional)" autocomplete="off"><label class="sr" for="desl">Loja</label><select id="desl">'+Object.entries(LOJAS).map(([k,v])=>'<option value="'+k+'">'+esc(v[0])+'</option>').join('')+'</select><button>Adicionar</button></form></details>'}

function tempoExtrasDom(){const v=$('#view');if(!v||S.tab!=='tempo')return;v.querySelectorAll('#tempoextra').forEach(n=>n.remove());
 if(ls.get('tc_fechado')===hojeK())return;
 const c=WX.data&&WX.data.current;const o=jsonLS('ontem',null);
 let txt;
 if(!c)txt='Clima indisponível no momento.';
 else if(!o||o.t==null)txt='Comparação com ontem ainda não disponível.';
 else{const hoje=Math.round(c.temperature_2m),ont=Math.round(o.t),dif=hoje-ont;
  txt=dif===0?'Hoje: '+hoje+'°, igual a ontem nesta hora ('+ont+'°).':'Hoje: '+hoje+'°. Ontem nesta hora: '+ont+'°. Está '+Math.abs(dif)+'° '+(dif>0?'mais quente':'mais fria')+'.'}
 const box=document.createElement('section');box.id='tempoextra';box.setAttribute('aria-label','Resumo do tempo comparado com ontem');box.className='tp-card';box.style.margin='0 0 10px';box.style.padding='10px 12px';
 box.innerHTML='<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:0.5rem"><div><div class="tp-k">Comparado com ontem</div><p style="margin:0.25rem 0 0;font-size:0.9375rem" role="status">'+esc(txt)+'</p></div><button type="button" class="chip" data-a="tcFechar" aria-label="Fechar resumo do tempo" style="flex:none">×</button></div>';
 v.prepend(box)}

function h1Aba(){const v=$('#view');const lab=TABS.find(t=>t[0]===S.tab);if(!v||!lab)return;
 const primeiro=v.firstElementChild;if(primeiro&&primeiro.tagName==='H1'&&primeiro.textContent.trim()===lab[1])return;
 v.querySelectorAll(':scope > h1').forEach(n=>n.remove());
 const h=document.createElement('h1');h.className='tela-titulo';h.textContent=lab[1];v.insertBefore(h,v.firstChild);
 v.querySelectorAll(':scope > h2').forEach(n=>{if(n.textContent.trim()===lab[1])n.remove()})}

function conforto(t,h,w){if(t==null||h==null||w==null)return null;const pt=Math.max(0,Math.abs(t-21)-3)*0.6;const ph=Math.max(0,(h-70)/10)+Math.max(0,(30-h)/10);const pw=Math.max(0,(w-25)/5);return Math.max(0,Math.min(10,Math.round((10-pt-ph-pw)*10)/10))}

function confortoRotulo(n){return n==null?'—':n>=8?'Ótimo':n>=6?'Bom':n>=4?'Razoável':'Desconfortável'}

function chuvaJanela(h,ini){if(!h||!h.time||!h.precipitation_probability)return null;const p=h.precipitation_probability;const t=h.time;const LIM=50;const fim=Math.min(p.length,ini+24);
 const agora=p[ini]>=LIM;let a=ini,b=-1;
 if(agora){b=ini;while(b<fim&&p[b]>=LIM)b++;return {agora:true,fim:t[Math.min(b,t.length-1)],horas:Math.max(1,b-ini)}}
 for(let i=ini;i<fim;i++){if(p[i]>=LIM){a=i;break}}
 if(a===ini&&!(p[a]>=LIM))return {agora:false,nada:true};
 let c=a;while(c<fim&&p[c]>=LIM)c++;return {agora:false,inicio:t[a],fim:t[Math.min(c,t.length-1)],horas:Math.max(1,c-a)}}

function tempoNovosDom(){const v=$('#view');if(!v||S.tab!=='tempo')return;v.querySelectorAll('#tempoNovos').forEach(n=>n.remove());
 const d=WX.data;const box=document.createElement('div');box.id='tempoNovos';box.style.display='flex';box.style.flexDirection='column';box.style.gap='10px';box.style.marginBottom='10px';
 if(!d||!d.current){box.innerHTML='<section class="tp-card"><p class="sub" style="margin:0">Dados de tempo indisponíveis para os novos cartões.</p></section>';v.prepend(box);return}
 const c=d.current,h=d.hourly||{};const ini=Math.max(0,(h.time||[]).indexOf(String(c.time).slice(0,13)+':00'));
 const ncur=conforto(c.temperature_2m,c.relative_humidity_2m,c.wind_speed_10m);
 const hoje=dayKey(new Date());const idxs=(h.time||[]).map((t,i)=>i).filter(i=>String(h.time[i]).startsWith(hoje)&&+String(h.time[i]).slice(11,13)>=8&&+String(h.time[i]).slice(11,13)<=20);
 const avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:null;
 const T=h.temperature_2m||[],U=h.relative_humidity_2m||[],W=h.wind_speed_10m||[];const nd=conforto(avg(idxs.map(i=>T[i]).filter(x=>x!=null)),avg(idxs.map(i=>U[i]).filter(x=>x!=null)),avg(idxs.map(i=>W[i]).filter(x=>x!=null)));
 const conf='<section class="tp-card" aria-label="Índice de conforto" style="margin:0"><div class="tp-k">Índice de conforto (0 a 10)</div><div style="display:flex;gap:1rem;flex-wrap:wrap;margin-top:0.375rem"><div><div style="font-size:0.75rem" class="sub">Agora</div><b style="font-size:1.25rem">'+(ncur==null?'—':ncur.toFixed(1).replace('.',','))+'</b> <span style="font-size:0.875rem">'+confortoRotulo(ncur)+'</span></div><div><div style="font-size:0.75rem" class="sub">Hoje (8h às 20h)</div><b style="font-size:1.25rem">'+(nd==null?'—':nd.toFixed(1).replace('.',','))+'</b> <span style="font-size:0.875rem">'+confortoRotulo(nd)+'</span></div></div><p class="sub" style="font-size:0.75rem;margin:0.5rem 0 0">Estimativa simples com temperatura (ideal perto de 21°), umidade (ideal entre 30% e 70%) e vento (incômodo acima de 25 km/h). Não é um índice oficial.</p></section>';
 const j=chuvaJanela(h,ini);let chuvaTxt;
 if(!j)chuvaTxt='Previsão de chuva indisponível.';
 else if(j.nada)chuvaTxt='Sem chuva prevista nas próximas 24 horas (probabilidade abaixo de 50%).';
 else if(j.agora)chuvaTxt='Chuva em andamento. Deve terminar por volta das '+j.fim.slice(11,13)+'h, em cerca de '+j.horas+' h.';
 else chuvaTxt='Chuva deve começar por volta das '+j.inicio.slice(11,13)+'h e durar cerca de '+j.horas+' h (termina por volta das '+j.fim.slice(11,13)+'h).';
 const chuva='<section class="tp-card" aria-label="Previsão de chuva" style="margin:0"><div class="tp-k">Sensação de chuva (próximas 24 h)</div><p style="margin:0.375rem 0 0;font-size:0.9375rem" role="status">'+esc(chuvaTxt)+'</p><p class="sub" style="font-size:0.75rem;margin:0.375rem 0 0">Considera chuva quando a probabilidade é de 50% ou mais em cada hora.</p></section>';
  box.innerHTML='<div class="tp-resumo-grid">'+conf+chuva+'</div>';const alvo=[...v.querySelectorAll('*')].find(e=>e.childElementCount===0&&/Previsão de 10 dias/i.test(e.textContent));if(alvo){let no=alvo;while(no.parentElement&&no.parentElement!==v)no=no.parentElement;no.after(box)}else v.prepend(box)}

function bgCorHora(h){const pts=[[0,[5,7,15]],[6,[42,31,61]],[12,[22,48,77]],[18,[63,35,56]],[24,[5,7,15]]];
 let i=0;while(i<pts.length-2&&h>pts[i+1][0])i++;const [h0,c0]=pts[i],[h1,c1]=pts[i+1];const t=Math.max(0,Math.min(1,(h-h0)/(h1-h0)));
 const m=c0.map((v,k)=>Math.round(v+(c1[k]-v)*t));return 'rgb('+m.join(',')+')'}

function bgAplicar(){const n=$('#notch');if(!n)return;const cor=getComputedStyle(n).color;const nums=(cor.match(/\d+/g)||[0,0,0]).map(Number);
 const claroTexto=(0.2126*nums[0]+0.7152*nums[1]+0.0722*nums[2])/255>0.6;
 if(ls.get('bg_anim')==='0'||!claroTexto){n.dataset.bganim='0';return}
 const agora=new Date();const h=agora.getHours()+agora.getMinutes()/60;
 document.documentElement.style.setProperty('--bgg','linear-gradient(160deg, '+bgCorHora(h)+' 0%, #000 100%)');n.dataset.bganim='1'}

function slideAplicar(){const v=$('#view');if(!v||!S.slideGo)return;S.slideGo=false;v.classList.remove('slide-in');
 if(ls.get('slide_on')==='0'||MOVIMENTO_REDUZIDO())return;
 v.style.setProperty('--dir',String(S.slideDir||1));v.classList.remove('slide-in');void v.offsetWidth;v.classList.add('slide-in');
 v.addEventListener('animationend',()=>v.classList.remove('slide-in'),{once:true})}

function notaSanitizar(html){const doc=new DOMParser().parseFromString('<body>'+String(html||'')+'</body>','text/html');
 const limpa=no=>{[...no.childNodes].forEach(f=>{if(f.nodeType===3)return;if(f.nodeType!==1){f.remove();return}
  if(!NOTA_TAGS[f.tagName]){while(f.firstChild)no.insertBefore(f.firstChild,f);f.remove();return}
  const est=f.getAttribute('style')||'';const keep=[];const fs=est.match(/font-size:\s*(\d+px)/),ta=est.match(/text-align:\s*(left|center|right)/);
  if(fs)keep.push('font-size:'+fs[1]);if(ta)keep.push('text-align:'+ta[1]);
  [...f.attributes].forEach(at=>f.removeAttribute(at.name));
  if(f.tagName==='SPAN'&&!keep.some(k=>k.startsWith('font-size')))while(f.firstChild)no.insertBefore(f.firstChild,f),f.remove();
  else if(keep.length)f.setAttribute('style',keep.join(';'));
  limpa(f)})};
 limpa(doc.body);return doc.body.innerHTML.slice(0,60000)}

function notaHtmlDe(c){if(c.h)return notaSanitizar(c.h);return String(c.t||'').split('\n').map(l=>l?esc(l):'<br>').join('<br>')}

function notaInputRico(el){const L=notesList(),c=notaCurItem(L);c.h=notaSanitizar(el.innerHTML);c.t=(el.innerText||el.textContent||'').replace(/\n{3,}/g,'\n\n').slice(0,5000);c.at=Date.now();notesSave(L);const ct=$('#nct');if(ct)ct.textContent=c.t.length+' de 5000'}

function notaFmt(cmd){const ed=$('#notas');if(!ed)return;ed.focus();
 if(cmd==='h2')document.execCommand('formatBlock',false,'h2');
 else if(cmd==='ul')document.execCommand('insertUnorderedList');
 else if(cmd==='ol')document.execCommand('insertOrderedList');
 else document.execCommand(cmd,false,null);
 notaInputRico(ed)}

function notaTamanho(px){const ed=$('#notas');if(!ed)return;ed.focus();document.execCommand('fontSize',false,'7');
 ed.querySelectorAll('font[size="7"]').forEach(f=>{const sp=document.createElement('span');sp.style.fontSize=px+'px';sp.innerHTML=f.innerHTML;f.replaceWith(sp)});notaInputRico(ed)}

function onOn(){return ls.get('onenote_on')==='1'&&ls.get('ms_notes')==='1'&&msOn()}

function onAgendar(){if(!onOn())return;clearTimeout(onTimer);onTimer=setTimeout(onSync,4000)}

function onCorpo(n){return n.h?n.h:esc(n.t||'').replace(/\n/g,'<br>')}

function onHtml(n){return '<!DOCTYPE html><html><head><title>'+esc(n.n||'Nota')+'</title><meta name="created" content="'+new Date(n.at||Date.now()).toISOString()+'"/></head><body>'+onCorpo(n)+'</body></html>'}

function onenoteAjusteDom(){const v=$('#view');if(!v||v.querySelector('#oneNoteBox'))return;const box=document.createElement('details');box.id='oneNoteBox';box.className='dt';box.style.marginTop='0.75rem';
 box.innerHTML='<summary>OneNote</summary><label class="opt row" style="margin:0.5rem 0"><input type="checkbox" id="oOneNote"'+(ls.get('onenote_on')==='1'?' checked':'')+'><span>Sincronizar notas com o OneNote (Notas do painel)</span></label><p class="sub" style="margin:0.25rem 0 0">Envio de uma via: as notas do painel vão para a seção Notas do painel no OneNote, pelo app do Office. Edições feitas no OneNote não voltam ao painel.</p>';
 v.appendChild(box)}

async function onSecao(){const salvo=ls.get('onenote_sec');if(salvo)return salvo;
 const nb=await gj('/me/onenote/notebooks?$select=id,displayName');const bloco=nb.j&&nb.j.value&&nb.j.value[0];if(!bloco)return null;
 const sec=await gj('/me/onenote/notebooks/'+bloco.id+'/sections?$select=id,displayName');
 const achada=sec.j&&sec.j.value&&sec.j.value.find(x=>x.displayName==='Notas do painel');
 let id=achada&&achada.id;
 if(!id){const cria=await gj('/me/onenote/notebooks/'+bloco.id+'/sections',{method:'POST',body:JSON.stringify({displayName:'Notas do painel'})});id=cria.j&&cria.j.id}
 if(id)ls.set('onenote_sec',id);return id||null}

async function onSync(){if(!onOn()||S.onBusy)return;S.onBusy=true;
 try{const sid=await onSecao();if(!sid){syncErr('Não foi possível acessar o OneNote');return}
  const L=notesList();let mudou=false;
  for(const n of L){if(!n.at||(n.onAt&&n.onAt>=n.at))continue;
   if(n.one){const r=await gj('/me/onenote/pages/'+n.one+'/content',{method:'PATCH',body:JSON.stringify([{target:'body',action:'replace',content:onCorpo(n)}])});
    if(r.ok){n.onAt=Date.now();mudou=true;continue}if(r.status===404)n.one=null;else if(r.status===403){say('Permissão de notas não concedida. Autorize o OneNote em Ajustes');return}}
   const r=await gj('/me/onenote/sections/'+sid+'/pages',{method:'POST',headers:{'Content-Type':'text/html'},body:onHtml(n)});
   if(r.ok&&r.j&&r.j.id){n.one=r.j.id;n.onAt=Date.now();mudou=true}
   else if(r.status===403){say('Permissão de notas não concedida. Autorize o OneNote em Ajustes');return}}
  if(mudou){ls.set('notas_list',JSON.stringify(L));syncOk('Notas sincronizadas com o OneNote')}
 }catch(_){say('Sincronização com o OneNote falhou. Tente de novo')}finally{S.onBusy=false}}

function kbLoad(){if(S.kb)return S.kb;let d=null;try{d=JSON.parse(ls.get('kanban')||'null')}catch(_){}
 S.kb={cards:(d&&Array.isArray(d.cards))?d.cards:[],seq:(d&&d.seq)||0,sel:null};return S.kb}
