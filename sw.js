const VERSAO = 'painel-v259';
const ARQUIVOS = ['./', './notch-panel.html', './estilo/notch.css', './estilo/radio.css', './estilo/treino.css', './js/notch-funcoes-01-inicio.js', './js/notch-funcoes-02-radio-buscar.js', './js/notch-funcoes-03-epub-com.js', './js/notch-funcoes-04-kanban-cartoes.js', './js/notch-funcoes-05-agrupamento-utilidades.js', './js/notch-funcoes-06-casa-listas.js', './js/notch-funcoes-07-musica-historico.js', './js/notch.js', './js/radio.js', './js/dados.js', './js/radio-logica.js', './js/radio-config.js', './js/radio-player.js', './js/radio-secoes.js', './js/radio-menus.js', './js/radio-grade.js', './js/treino.js', './diario.html', './segundo-cerebro.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './js/sw-registro.js', './js/diario.js', './js/mescla-registros.js', './estilo/diario.css'];

self.addEventListener('message', e => {
  if (e.data === 'skip') self.skipWaiting();
});

self.addEventListener('install', e => {
  // Cada arquivo é guardado à parte: um arquivo ausente (ex.: ícone ainda não enviado) não impede a atualização do painel
  // Não ativa sozinha: a página mostra o aviso e a versão nova entra quando o usuário confirmar
  e.waitUntil(caches.open(VERSAO).then(c => Promise.allSettled(ARQUIVOS.map(u => c.add(u)))));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(nomes => Promise.all(nomes.filter(n => n !== VERSAO).map(n => caches.delete(n))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // Arquivos do próprio painel: tenta a rede primeiro (para receber atualizações) e usa o cache sem internet
  if (url.origin === self.location.origin) {
    e.respondWith(
      fetch(req)
        .then(resp => {
          if (resp.ok) { const copia = resp.clone(); caches.open(VERSAO).then(c => c.put(req, copia)); }
          return resp;
        })
        .catch(() => caches.match(req).then(r => r || caches.match('./notch-panel.html')))
    );
    return;
  }

  // Bibliotecas de CDN (versões fixas): cache primeiro
  if (url.hostname === 'cdnjs.cloudflare.com') {
    e.respondWith(
      caches.match(req).then(r => r || fetch(req).then(resp => {
        if (resp.ok) { const copia = resp.clone(); caches.open(VERSAO).then(c => c.put(req, copia)); }
        return resp;
      }))
    );
  }
  // Spotify, Microsoft, Open-Meteo e demais: sempre direto na rede (dados ao vivo, não guardados)
});
