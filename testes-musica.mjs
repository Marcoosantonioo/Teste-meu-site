import {JSDOM,VirtualConsole} from 'jsdom';
import fs from 'fs';
const sl=ms=>new Promise(r=>setTimeout(r,ms));
let ok=0,falhas=[];const t=(c,m)=>{if(c)ok++;else falhas.push(m);console.log((c?'OK   ':'FALHA')+' '+m)};
const html=fs.readFileSync('notch-panel.html','utf8').replace(/<script src="([^"]+)"><\/script>/g,(m,src)=>'<script>'+fs.readFileSync(src,'utf8')+'</script>');
const chamadas=[];
const resp=(body,status=200)=>({ok:status<400,status,json:async()=>body,text:async()=>body===undefined?'':JSON.stringify(body)});
function rota(url,opt){chamadas.push({url,m:(opt&&opt.method)||'GET'});
 const u=new URL(url);const p=u.pathname;
 if(p==='/v1/search') return resp({tracks:{items:[{name:'Música Y',uri:'spotify:track:y',artists:[{name:'Banda Z'}]}]},artists:{items:[{id:'art1',name:'Artista X'}]},albums:{items:[]},playlists:{items:[]},shows:{items:[]}});
 if(p==='/v1/artists/art1') return resp({id:'art1',name:'Artista X',images:[{url:'https://img/a.jpg'}],genres:['rock'],followers:{total:1234}});
 if(p==='/v1/artists/art1/top-tracks') return resp({tracks:[{name:'Hit 1',uri:'spotify:track:h1'}]});
 if(p==='/v1/artists/art1/albums') return resp({items:[{id:'al1',name:'Álbum 1',uri:'spotify:album:al1',release_date:'2020-05-01',images:[]}]});
 if(p==='/v1/me/following/contains') return resp([false]);
 if(p==='/v1/me/following') return resp(undefined,204);
 if(p==='/v1/albums/al1') return resp({id:'al1',name:'Álbum 1',artists:[{name:'Artista X'}],release_date:'2020-05-01',total_tracks:9,images:[]});
 if(p==='/v1/me/albums/contains') return resp([true]);
 if(p==='/v1/me/albums') return resp(undefined,200);
 if(p==='/v1/me/player/devices') return resp({devices:[{is_active:true,name:'PC'}]});
 if(p==='/v1/tracks/t1') return resp({id:'t1',artists:[{id:'art1'}]});
 if(p==='/v1/me/player/queue') return resp(undefined,204);
 return resp({});
}
const dom=new JSDOM(html,{url:'http://localhost:8000/n.html',runScripts:'dangerously',pretendToBeVisual:true,virtualConsole:new VirtualConsole(),
 beforeParse(w){w.fetch=(url,opt)=>Promise.resolve(rota(String(url),opt));w.Audio=function(){const a=w.document.createElement('audio');a.play=()=>Promise.resolve();a.pause=()=>{};a.load=()=>{};return a}}});
const w=dom.window;await sl(300);
const d=w.document;
w.eval("S.tok='tok';S.tab='music';S.open=true;");
// 1) biblioteca ordenada
w.eval("S.musSec='albuns';S.musLib={albuns:[{id:'1',n:'Zebra',sub:'Q',uri:'u1'},{id:'2',n:'Abacaxi',sub:'B',uri:'u2'},{id:'3',n:'Mamão',sub:'A',uri:'u3'}]};S.musLibAt={albuns:Date.now()};S.musOrd='az';S.musTela='menu';view()");
await sl(40);
const nomes=[...d.querySelectorAll('#view .mus-card b')].map(b=>b.textContent);
t(JSON.stringify(nomes)===JSON.stringify(['Abacaxi','Mamão','Zebra']),'biblioteca ordenada de A a Z: '+nomes.join(', '));
w.eval("S.musOrd='artista';view()");await sl(30);
t(JSON.stringify([...d.querySelectorAll('#view .mus-card b')].map(b=>b.textContent))===JSON.stringify(['Mamão','Abacaxi','Zebra']),'ordenação por artista');
t(!!d.querySelector('#musOrd'),'seletor de ordenação existe');
// 2) página de artista
w.eval("S.musSec='artistas';S.musLib.artistas=[{id:'art1',n:'Artista X',sub:'Artista',uri:'spotify:artist:art1',kind:'artist',_lib:true}];S.musLibAt.artistas=Date.now();S.musOrd='padrao';view()");await sl(30);
const cardArt=d.querySelector('[data-a="musArtista"][data-id="art1"]');
t(!!cardArt,'cartão de artista abre a página (ação musArtista)');
cardArt.click();await sl(120);
t(w.eval('S.musTela')==='artista','página de artista abre');
const txt=d.querySelector('#view').textContent;
t(txt.includes('Populares')&&txt.includes('Hit 1'),'página de artista mostra populares');
t(txt.includes('Álbuns e singles')&&txt.includes('Álbum 1'),'página de artista mostra álbuns e singles');
t(txt.includes('1.234')||txt.includes('1234'),'página de artista mostra seguidores');
// seguir artista
d.querySelector('[data-a="musArtSeguir"]').click();await sl(120);
t(w.eval("S.musArtCache.art1.seguindo")===true,'seguir artista atualiza o estado');
t(chamadas.some(c=>c.m==='PUT'&&c.url.includes('/me/following')),'seguir chama a API (PUT /me/following)');
// 3) álbum: cabeçalho e salvar
w.eval("S.musPlId='al1';S.musPlKind='album';S.musPlCtx='spotify:album:al1';S.musSec='faixas';S.musFaixas={al1:[{name:'Faixa 1',uri:'spotify:track:f1',artists:[{name:'Artista X'}]}]};S.musTela='menu';view()");await sl(120);
const cab=d.querySelector('#view').textContent;
t(cab.includes('Álbum 1')&&cab.includes('9 faixas'),'álbum mostra nome e número de faixas');
const btnAlb=d.querySelector('[data-a="musAlbSalvar"]');
t(!!btnAlb&&btnAlb.getAttribute('aria-pressed')==='true','álbum indica que já está salvo');
btnAlb.click();await sl(120);
t(chamadas.some(c=>c.m==='DELETE'&&c.url.includes('/me/albums')),'desmarcar álbum chama a API (DELETE /me/albums)');
// 4) busca em abas
w.eval("S.tab='music';S.musTela='menu';S.musSec='playlists';view()");await sl(40);
w.eval("spBusca&&0");
// monta a caixa de busca (criada quando a aba Música é aberta)
w.eval("spBuscaDom()");await sl(20);
const abas=[...d.querySelectorAll('#spBusca [role="tab"]')].map(b=>b.textContent.trim());
t(JSON.stringify(abas)===JSON.stringify(['Tudo','Músicas','Artistas','Álbuns','Playlists','Podcasts']),'busca tem as abas Tudo, Músicas, Artistas, Álbuns, Playlists, Podcasts');
t(d.querySelectorAll('#spBusca [role="tab"][aria-selected="true"]').length===1,'exatamente uma aba selecionada');
d.getElementById('spBuscaQ').value='rock';
d.querySelector('[data-a="spAba"][data-t="tudo"]').click();await sl(150);
const busca=chamadas.filter(c=>c.url.includes('/search')).pop();
t(!!busca&&busca.url.includes('track%2Cartist%2Calbum%2Cplaylist%2Cshow'),'aba Tudo faz uma busca com todos os tipos');
const res=d.getElementById('spBuscaRes').textContent;
t(res.includes('Música Y')&&res.includes('Artista X')&&res.includes('Músicas')&&res.includes('Artistas'),'resultados aparecem agrupados por tipo');
// teclado nas abas
const primeira=d.querySelector('#spBusca [role="tab"]');primeira.focus();
primeira.dispatchEvent(new w.KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}));await sl(20);
t(w.eval('S.spBuscaAba')==='track'||w.eval('S.spBuscaAba')==='artist','seta direita troca de aba pelo teclado');
// 5) tela de reprodução
w.eval("S.m.list=[{t:'Faixa Teste',a:'Banda',al:'Disco',d:200,img:'https://img/c.jpg',uri:'spotify:track:t'}];S.m.i=0;S.m.pos=30;S.m.play=true;S.musTela='player';view()");await sl(40);
t(!!d.querySelector('#view .mus-player img[src="https://img/c.jpg"]'),'reprodução mostra capa grande');
t(d.querySelectorAll('#mpos').length===1,'reprodução tem um único indicador de posição (sem id duplicado)');
t(!!d.querySelector('#view input#mseek'),'reprodução tem a barra de posição');
t(!!d.querySelector('#view .mus-player [data-a="play"]'),'reprodução tem controle de tocar e pausar');
t(!!d.querySelector('#view [data-a="musMenuVoltar"]'),'reprodução tem como voltar à biblioteca');
d.querySelector('[data-a="musMenuVoltar"]').click();await sl(40);
t(w.eval('S.musTela')==='menu','voltar leva à biblioteca');
// 6) rádio da faixa: usa gêneros, não artistas parecidos
{ const inicio=chamadas.length;
  w.eval("S.m.uri='spotify:track:t1';musIrParaRadio()");await sl(300);
  const novas=chamadas.slice(inicio);
  const decod=novas.map(c=>decodeURIComponent(c.url));
  t(decod.some(u=>u.includes('genre:"rock"')),'rádio busca faixas pelo gênero do artista');
  t(!novas.some(c=>c.url.includes('related-artists')),'rádio não usa artistas parecidos');
  t(novas.some(c=>c.m==='POST'&&c.url.includes('/me/player/queue')),'rádio coloca faixas na fila');
  t(!novas.some(c=>c.url.includes('spotify%3Atrack%3At1')&&c.m==='POST'),'rádio não coloca a faixa atual na fila');
}
console.log(`\n${ok} OK, ${falhas.length} FALHA`);
dom.window.close();process.exit(falhas.length?1:0);
