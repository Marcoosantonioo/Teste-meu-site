// Testes unitários das funções puras do notch.js (sem navegador).
// Uso: node testes-funcoes.mjs  (lê todas as partes js/notch*.js, na ordem alfabética de nome)
import {readFileSync} from 'node:fs';
import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';

const arqs = process.argv.slice(2).length ? process.argv.slice(2) : fs.readdirSync('js').filter(n => /^notch.*\.js$/.test(n) || n === 'mescla-registros.js').map(n => 'js/' + n);
const src = arqs.map(a => readFileSync(a, 'utf8')).join('\n');

// Copia o texto de uma função de nível superior contando chaves e pulando strings.
function extrai(nome) {
  const m = new RegExp('(^|\\n)function\\s+' + nome + '\\s*\\(').exec(src);
  assert.ok(m, 'função não encontrada: ' + nome);
  const ini = m.index + m[1].length;
  let prof = 0, q = null, abriu = false;
  for (let k = src.indexOf('{', ini); k < src.length; k++) {
    const c = src[k];
    if (q) { if (c === '\\') { k++; continue; } if (c === q) q = null; continue; }
    if (c === "'" || c === '"' || c === '`') { q = c; continue; }
    if (c === '{') { prof++; abriu = true; }
    else if (c === '}' && --prof === 0 && abriu) return src.slice(ini, k + 1);
  }
  throw new Error('fim da função não encontrado: ' + nome);
}

const nomes = ['feriadoChave','parseT','tempoParaSeg','segParaTempo','conforto','confortoRotulo',
  'boletoLer','pascoa','feriadosSP','gbQuery','htmlTexto','livNorm','tpUv','bussola','chuvaJanela','diarioMesclar','mesclaRegistros','valido','dispositivoLocal'];
const api = vm.runInNewContext(nomes.map(extrai).join('\n') + '\n({' + nomes.join(',') + '})', {DIARIO_CONFIG_LOCAL: ['pinHash','pinSalt','lastBackup']});

let ok = 0; const falhas = [];
function teste(nome, fn) {
  try { fn(); ok++; } catch (e) { falhas.push(nome + ' → ' + String(e.message).split('\n')[0]); }
}

teste('parseT aceita minutos e min:seg', () => {
  assert.equal(api.parseT('25'), 1500);
  assert.equal(api.parseT('2:40'), 160);
  assert.equal(api.parseT('3:10'), 190);
  assert.equal(api.parseT('180:00'), 10800);
});
teste('parseT recusa fora de 0:05 a 180:00 e texto inválido', () => {
  assert.equal(api.parseT('0:04'), null);
  assert.equal(api.parseT('181'), null);
  assert.equal(api.parseT('abc'), null);
});

teste('tempoParaSeg e segParaTempo', () => {
  assert.equal(api.tempoParaSeg('01:20:00'), 4800);
  assert.equal(api.tempoParaSeg('35:30'), 2130);
  assert.equal(api.tempoParaSeg('x'), null);
  assert.equal(api.segParaTempo(4800), '1:20:00');
  assert.equal(api.segParaTempo(-65), '-0:01:05');
});

teste('conforto (índice de 0 a 10)', () => {
  assert.equal(api.conforto(21, 50, 0), 10);
  assert.equal(api.conforto(30, 50, 0), 6.4);
  assert.equal(api.conforto(40, 10, 60), 0);
  assert.equal(api.conforto(null, 50, 0), null);
});
teste('confortoRotulo', () => {
  assert.equal(api.confortoRotulo(9), 'Ótimo');
  assert.equal(api.confortoRotulo(7), 'Bom');
  assert.equal(api.confortoRotulo(5), 'Razoável');
  assert.equal(api.confortoRotulo(3), 'Desconfortável');
  assert.equal(api.confortoRotulo(null), '—');
});

// Código de barras de 44 dígitos e linha digitável de 47 montada a partir dele
const B = '3419' + '7' + '1000' + '0000012345' + '1234567890123456789012345';
const LINHA = B.slice(0,4) + B.slice(19,24) + '0' + B.slice(24,34) + '0' + B.slice(34,44) + '0' + B.slice(4,5) + B.slice(5,19);
assert.equal(B.length, 44); assert.equal(LINHA.length, 47);

teste('boletoLer: código de barras de 44 dígitos', () => {
  const r = api.boletoLer(B);
  assert.equal(r.cod, B);
  assert.equal(r.valor, 123.45);
  assert.equal(r.venc, '2000-07-03');
});
teste('boletoLer: linha digitável de 47 dígitos volta ao código de barras', () => {
  const r = api.boletoLer(LINHA);
  assert.equal(r.cod, B);
  assert.equal(r.valor, 123.45);
  assert.equal(r.venc, '2000-07-03');
});
teste('boletoLer recusa tamanhos inválidos', () => {
  assert.equal(api.boletoLer('123'), null);
});

teste('Páscoa e feriados móveis de 2026', () => {
  const p = api.pascoa(2026);
  assert.equal(p.getMonth(), 3); assert.equal(p.getDate(), 5);
  const f = api.feriadosSP(2026);
  const dia = n => { const x = f.find(y => y.n === n); return x ? api.feriadoChave(x.d) : null; };
  assert.equal(dia('Carnaval (terça-feira)'), '2026-02-17');
  assert.equal(dia('Sexta-feira Santa'), '2026-04-03');
  assert.equal(dia('Corpus Christi'), '2026-06-04');
  assert.equal(dia('Natal'), '2026-12-25');
});

teste('gbQuery: ISBN vira busca isbn:, o resto segue como texto', () => {
  assert.equal(api.gbQuery('978-8535902778'), 'isbn:9788535902778');
  assert.equal(api.gbQuery('  Dom Casmurro '), 'Dom Casmurro');
});
teste('htmlTexto remove tags e entidades', () => {
  assert.equal(api.htmlTexto('<p>Olá&nbsp;mundo<br>teste</p>'), 'Olá mundo teste');
});
teste('livNorm normaliza para comparação', () => {
  assert.equal(api.livNorm('Ação & Reação!'), 'acao reacao');
});

teste('tpUv e bussola', () => {
  assert.equal(api.tpUv(2), 'Baixo'); assert.equal(api.tpUv(5), 'Moderado');
  assert.equal(api.tpUv(7), 'Alto'); assert.equal(api.tpUv(9), 'Muito alto');
  assert.equal(api.tpUv(11), 'Extremo');
  assert.equal(api.bussola(0), 'N'); assert.equal(api.bussola(90), 'L');
  assert.equal(api.bussola(180), 'S'); assert.equal(api.bussola(null), '');
});

teste('chuvaJanela: início e duração quando começa depois de agora', () => {
  const h = { time: ['2026-01-01T10:00','2026-01-01T11:00','2026-01-01T12:00','2026-01-01T13:00','2026-01-01T14:00'],
              precipitation_probability: [10,60,70,20,10] };
  const j = api.chuvaJanela(h, 0);
  assert.equal(j.agora, false);
  assert.equal(j.inicio, '2026-01-01T11:00');
  assert.equal(j.fim, '2026-01-01T13:00');
  assert.equal(j.horas, 2);
});
teste('chuvaJanela: chuva em andamento e sem chuva', () => {
  const t = ['2026-01-01T10:00','2026-01-01T11:00','2026-01-01T12:00'];
  const a = api.chuvaJanela({ time: t, precipitation_probability: [70,60,10] }, 0);
  assert.equal(a.agora, true); assert.equal(a.horas, 2); assert.equal(a.fim, '2026-01-01T12:00');
  const b = api.chuvaJanela({ time: t, precipitation_probability: [10,20,30] }, 0);
  assert.equal(b.nada, true);
});

teste('abas usam o padrão tablist (WAI-ARIA)', () => {
  assert.match(src, /role="tablist"/);
  assert.match(src, /role="tab" aria-selected=/);
});
teste('setOpen atualiza aria-expanded e data-open', () => {
  const s = extrai('setOpen');
  assert.match(s, /aria-expanded/);
  assert.match(s, /dataset\.open='false'/);
});


teste('diarioMesclar: a data de alteração mais recente vence', () => {
  const r = api.diarioMesclar({registros:[{id:'x',updatedAt:'2026-03-01T00:00:00Z',history:[]}],lixeira:[],config:{}},
                              {registros:[{id:'x',updatedAt:'2026-02-01T00:00:00Z',history:[{},{},{}]}],lixeira:[],config:{}});
  assert.equal(r.registros.length, 1);
  assert.equal(r.registros[0].updatedAt, '2026-03-01T00:00:00Z');
});
teste('diarioMesclar: sem data, vale o histórico mais longo', () => {
  const r = api.diarioMesclar({registros:[{id:'y',history:[{}]}],lixeira:[],config:{}},
                              {registros:[{id:'y',history:[{},{}]}],lixeira:[],config:{}});
  assert.equal(r.registros[0].history.length, 2);
});
teste('diarioMesclar: une lançamentos diferentes e ordena por data e hora', () => {
  const r = api.diarioMesclar({registros:[{id:'b',date:'2026-01-02',time:'10:00'}],lixeira:[],config:{}},
                              {registros:[{id:'a',date:'2026-01-01',time:'09:00'}],lixeira:[],config:{}});
  assert.equal(JSON.stringify(r.registros.map(x => x.id)), JSON.stringify(['a','b']));
});
teste('diarioMesclar: o PIN local não é trazido pela nuvem', () => {
  const r = api.diarioMesclar({registros:[],lixeira:[],config:{}},
                              {registros:[],lixeira:[],config:{pinHash:'OUTRO'}});
  assert.equal(r.config.pinHash, undefined);
});

console.log(`${ok} passaram, ${falhas.length} falharam`);
for (const f of falhas) console.log('  FALHA: ' + f);
process.exitCode = falhas.length ? 1 : 0;
