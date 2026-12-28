/* Lógica de rádio sem dependência de DOM, áudio ou estado: pode ser testada isoladamente. Carregado antes de radio.js. */
function radHM(s){const p=String(s||'').split(':');return (+p[0])*60+(+p[1]||0)}

function radMesclaLista(a,b){const out=[];[...(Array.isArray(b)?b:[]),...(Array.isArray(a)?a:[])].forEach(u=>{if(u&&!out.includes(u))out.push(u)});return out}
/* Faixas tocadas: mantém só as dos últimos 30 dias e no máximo 30 itens. */
function radFaixasValidas(h,agora){return (Array.isArray(h)?h:[]).filter(x=>x&&typeof x.h==='number'&&agora-x.h<30*864e5).slice(0,30)}

/* Gênero base: "Lo-fi · beats" vira "Lo-fi"; "Rock, Pop" vira "Rock" */
function radGeneroBase(g){return String(g||'').split(',')[0].split(' · ')[0].trim()}
/* Chave de nome para comparar emissoras: sem acento, minúsculas, só letras e números */
function radNomeChave(n){return String(n||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()}
/* Remove emissoras repetidas (mesmo endereço ou mesmo nome). Não altera a lista do usuário: só serve para sugestões. */
function radUnicos(pares){const urls=new Set(),nomes=new Set();return pares.filter(([x])=>{const u=String(x.u||''),n=radNomeChave(x.n);if(u&&urls.has(u))return false;if(n&&nomes.has(n))return false;if(u)urls.add(u);if(n)nomes.add(n);return true})}
/* Possíveis duplicatas para revisão manual: mesmas duas primeiras palavras do nome, endereços diferentes. Não remove nada. */
function radDuplicatasProvaveis(lista){const g={};(lista||[]).forEach(x=>{const t=radNomeChave(x.n).split(' ').filter(Boolean);if(t.length<2)return;const k=t.slice(0,2).join(' ');(g[k]=g[k]||[]).push(x)});
 return Object.keys(g).map(k=>({chave:k,nomes:[...new Set(g[k].map(x=>x.n))],urls:new Set(g[k].map(x=>x.u)).size})).filter(o=>o.nomes.length>1&&o.urls>1).slice(0,5)}

