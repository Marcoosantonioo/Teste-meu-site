/* Lógica de rádio sem dependência de DOM, áudio ou estado: pode ser testada isoladamente. Carregado antes de radio.js. */
function radHM(s){const p=String(s||'').split(':');return (+p[0])*60+(+p[1]||0)}

function radMesclaLista(a,b){const out=[];[...(Array.isArray(b)?b:[]),...(Array.isArray(a)?a:[])].forEach(u=>{if(u&&!out.includes(u))out.push(u)});return out}
/* Faixas tocadas: mantém só as dos últimos 30 dias e no máximo 30 itens. */
function radFaixasValidas(h,agora){return (Array.isArray(h)?h:[]).filter(x=>x&&typeof x.h==='number'&&agora-x.h<30*864e5).slice(0,30)}
