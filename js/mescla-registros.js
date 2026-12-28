/* Mesclagem de registros do diário: uma regra para a importação da aba e para a sincronização do painel.
   Regra: a versão com data de alteração (updatedAt) mais recente vence; se empatar, vale o histórico mais longo.
   Itens inválidos são contados como ignorados. Não altera as listas recebidas. */
function valido(x) {
  if (!x || typeof x !== "object") return false;
  if (typeof x.id !== "string" || !x.id) return false;
  if (typeof x.date !== "string" || !x.date) return false;
  if (typeof x.time !== "string" || !x.time) return false;
  if (x.history !== undefined && !Array.isArray(x.history)) return false;
  return true;
}
/* Identificador deste aparelho, criado uma vez e guardado no armazenamento local. Usado para saber quem alterou cada lançamento. */
function dispositivoLocal() {
  try {
    var k = "diario_dispositivo_v1";
    var v = localStorage.getItem(k);
    if (!v) {
      v = (typeof crypto !== "undefined" && crypto.randomUUID) ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(36).slice(2);
      localStorage.setItem(k, v);
    }
    return v;
  } catch (e) { return null; }
}
function mesclaRegistros(atuais, recebidos, opcoes) {
  var validar = (opcoes && opcoes.validar) || valido;
  var aparelho = opcoes && opcoes.dispositivoLocal ? opcoes.dispositivoLocal : null;
  var deOutroAparelho = [];
  var lista = (atuais || []).slice();
  var posicao = {};
  lista.forEach(function (x, i) { if (x && x.id) posicao[x.id] = i; });
  var add = 0, upd = 0, ign = 0;
  (recebidos || []).forEach(function (x) {
    if (!validar(x)) { ign++; return; }
    var i = posicao[x.id];
    if (i === undefined) { posicao[x.id] = lista.length; lista.push(x); add++; return; }
    var atual = lista[i];
    var ua = String(x.updatedAt || ""), uc = String(atual.updatedAt || "");
    var nIn = (x.history || []).length, nAt = (atual.history || []).length;
    if (ua > uc || (ua === uc && nIn > nAt)) {
      lista[i] = x; upd++;
      if (aparelho && x.dispositivo && x.dispositivo !== aparelho) deOutroAparelho.push(x.id);
    } else { ign++; }
  });
  return { lista: lista, add: add, upd: upd, ign: ign, deOutroAparelho: deOutroAparelho };
}
if (typeof window !== "undefined") window.mesclaRegistros = mesclaRegistros;
