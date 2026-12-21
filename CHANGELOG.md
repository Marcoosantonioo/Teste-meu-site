# Changelog

## painel-v241
- Rádio: temporizador com atalhos de 15, 30 e 60 minutos no menu (antes só havia "Definir temporizador…"). Os três testes de temporizador da suíte passam.
- Rádio: exportar as favoritas como arquivo .m3u, pelo botão da lista de favoritas.
- Rádio: cartão Agora mostra o título da faixa (lido dos metadados do stream) e o estado da conexão: Ao vivo, Conectando…, Falha ao conectar ou Sem conexão.
- Rádio: atalhos de teclado na aba Rádio. Espaço toca ou para; setas trocam de emissora. Não agem quando o foco está em campo, botão ou diálogo.
- Rádio: campos sem rótulo recebem nome acessível (aria-label). O botão Ouvir do cartão Agora tem o nome da emissora.
- Rádio: os dois "Entendi" têm nomes diferentes.
- Rádio: tamanhos de fonte e cores do radio.css viram tokens (--rad-fs-*, --rad-c-*) em :root, com os mesmos valores.
- Correção: o cartão Ouça agora e o Continue ouvindo não apareciam no primeiro carregamento, porque a condição exigia radSec === 'todas' e essa variável nunca era inicializada.
- Testes: testes-radio-16.mjs (15 verificações).
- Não aplicado nesta versão (exigem reorganização da tela e teste no navegador): mover configurações para Ajustes (itens 1 e 3), menu lateral de seções (9), remover duplicidade de listas e cartões (2 e 10), e substituir os !important (13).

## painel-v240
- Rádio: emissoras fora do ar (marcadas na verificação) vão para o fim da lista, na grade principal, em Destaques e nas Favoritas da tela inicial. A ordem entre elas não muda.
- Rádio: botão "Ocultar emissoras fora do ar" (aria-pressed), que aparece só quando há emissora com falha. A preferência fica salva no aparelho.
- Os índices reais das emissoras não mudam: tocar, favoritar e reordenar continuam certos.
- Testes: testes-radio-fora.mjs (11 verificações).

## painel-v239
- Diário: PIN passa de djb2 (checksum sem custo, testável offline em segundos) para PBKDF2-SHA-256 com 200 mil iterações. PINs antigos são convertidos no primeiro desbloqueio certo.
- Diário: após 5 tentativas erradas, o PIN fica bloqueado por 30 s, dobrando a cada erro, até 15 min. O contador fica no aparelho.
- Diário: a data de alteração só muda quando um campo muda de fato (antes mudava a cada salvamento, o que podia vencer uma edição real de outro aparelho).
- Diário: histórico de cada lançamento limitado a 50 alterações.
- Diário: a página atualiza quando outra janela altera os dados (evento storage).
- Diário: mensagens de erro, de aviso e de lixeira esvaziada são anunciadas numa região de status (WCAG 4.1.3).
- Diário: esvaziar a lixeira usa uma confirmação própria (dialog); registro duplicado pede um segundo toque em Salvar, sem confirm().
- Diário: depois de excluir um registro, o foco vai para Desfazer.
- Diário: senha do backup cifrado e senha da sincronização com no mínimo 10 caracteres (antes 6 e 8).
- Diário: CSS em estilo/diario.css e JavaScript em js/diario.js. Sem script nem estilo embutidos.
- Testes: testes-diario.mjs (19 verificações).
- Limites: o limite de tentativas fica no aparelho; quem limpar o armazenamento do navegador zera o contador. PIN de 4 dígitos continua fraco se o hash vazar; recomenda-se 6 ou mais.
- Confirmado sem alteração: a exportação JSON grava só os lançamentos, sem a configuração do PIN.

## painel-v238
- "Ir para rádio" monta a fila com faixas dos gêneros do artista da faixa atual (busca pelo filtro genre:). Deixa de usar artistas parecidos (related-artists), que o Spotify restringiu para apps novos.
- No máximo 3 faixas por artista na rádio, para haver variedade. A faixa atual não entra na fila.
- Se o artista não tiver gênero cadastrado, a mensagem informa isso, em vez de falhar em silêncio.
- Testes: quatro verificações novas em testes-musica.mjs (28 no total).

## painel-v237
- Música: biblioteca com ordenação (padrão, A a Z, artista), além do filtro de texto que já existia.
- Música: página de artista (populares, álbuns e singles, seguidores, seguir ou deixar de seguir). O cartão de artista na biblioteca abre a página; antes tocava o artista.
- Música: cabeçalho do álbum com nome, artista, ano, número de faixas e botão para salvar ou remover da biblioteca.
- Música: busca em abas (Tudo, Músicas, Artistas, Álbuns, Playlists, Podcasts), com navegação por setas. A aba Tudo faz uma só consulta com todos os tipos.
- Música: tela de reprodução com capa grande, título, artista, posição e controles. A barra inferior continua visível.
- Testes: testes-musica.mjs (24 verificações), com servidor de API falso.
- Não aplicado a pedido: letra sincronizada.

## painel-v236
- Verificação de emissoras com 4 testes simultâneos (antes, uma por vez: com 100 emissoras e timeout de 10 s, até cerca de 17 minutos).
- Erros de rede, áudio e de armazenamento do rádio são registrados (34 catches antes vazios). Mensagens repetidas em 30 s são registradas uma vez.
- Faixas tocadas: mantidas só por 30 dias e no máximo 30 itens (função radFaixasValidas, em radio-logica.js).
- Botão "Apagar buscas recentes", dentro de Buscas recentes.
- Exclusão de emissora anunciada na região de status.
- Cartões de emissora são botões com nome acessível (verificado por teste).
- Testes: testes-radio-3-10.mjs (16 verificações): máquina de estados de reprodução com elemento de áudio falso, desduplicação, verificação em paralelo, cartões, exclusão e retenção.
- Contrato de dependências do rádio atualizado (38 nomes).
- Não aplicado: item 6 (temporizador de sono, a pedido); redesenho parcial da aba (item 1) e camada de adaptadores para o estado global (item 2). São refactors que pedem teste no navegador; os testes desta versão dão a base para fazê-los depois.
- Não verificado: teste manual com leitor de tela (NVDA e VoiceOver).

## painel-v235
- Rádio: lógica sem dependência de interface (radHM e radMesclaLista) movida para js/radio-logica.js, carregado antes de radio.js. Testada isoladamente.
- Rádio: os timers que rodavam ao carregar o arquivo viraram a função radIniciarTimers(), chamada pela inicialização. Três deles passam a usar agendar(); o de 60 segundos continua como setTimeout.
- Rádio: contrato explícito de dependências (RADIO_DEPENDE_DE, 37 nomes) no topo do radio.js. O teste testes-radio-9-11.mjs confere que a lista é exatamente o conjunto de dependências reais.
- Teste: testes-radio-9-11.mjs (14 verificações).
- Não aplicado: o redesenho parcial da aba Rádio (a interface ainda é reconstruída a cada ação) e a remoção das dependências de estado global. São refactors grandes que pedem teste no navegador.

## painel-v234
- Rádio: o backup inclui as configurações (ordem, coleções, exclusões, favoritos, economia e modo carro). Histórico de buscas, escuta e caches ficam de fora.
- Escuta entre aparelhos (OneDrive) é opt-in: desligada por padrão, com a opção e o que é enviado descritos nos Ajustes.
- Aviso visível na busca: ela consulta o Radio Browser, um serviço de terceiros.
- Falhas de rede e áudio registradas no registro de erros, nos catches que cercam fetch, HLS e reprodução.
- Mensagem de falha da emissora informa o motivo: sem conexão, falha de rede, formato não suportado ou sem resposta.
- Verificação de emissoras passa a testar com o elemento de áudio (metadados ou reprodução), não com fetch no-cors, que não lê o áudio.
- Exclusão de emissora com diálogo próprio (dialog), foco no botão Cancelar e retorno ao foco de origem.
- Parada da rádio é anunciada na região de status (WCAG 4.1.3).
- Teste: testes-radio-1-8.mjs.
- Nota técnica: uma substituição feita por expressão regular apagou funções vizinhas e foi desfeita antes da entrega; o arquivo foi reaplicado com trechos exatos e conferido função por função.

## painel-v233
- `view()` e `tvPlayer()` deixaram de ser reatribuídas por wrappers: o foco e o caso Pluto estão dentro das próprias funções.
- Dois timers que não são cancelados (verificação do service worker e foco) passaram para `agendar()`. Os demais continuam com `setInterval` porque são cancelados ou porque carregam antes de `agendar()` existir.
- Código sem uso removido: `trTemaDoFundo` e `trMudou`.
- Testes de funções puras: 21 (inclui a mesclagem do diário).
- `package-lock.json` regenerado a partir do `package.json` atual.

Não aplicado nesta versão:
- Delegação de eventos (cerca de 167 registros): refactor grande, precisa de teste no navegador.
- Estado global `S` separado por responsabilidade: refactor grande.
- Auditoria de contraste de cor em todas as abas (WCAG 1.4.3 e 1.4.11): precisa de navegador.
- Teste de teclado e leitor de tela (WCAG 2.1.1 e 4.1.3): teste manual.
- Agrupamento das abas: decisão de produto.

## painel-v232
- Backup inclui o diário (lançamentos e lixeira). A configuração do diário (PIN) não entra no backup.
- Restauração grava o diário na chave que o diario.html lê; o diário é unido aos dados existentes, sem sobrescrever.
- Importação por arquivo ("Importar dados" em Ajustes) implementada: antes o botão não tinha código que lesse o arquivo. Confere o checksum, recusa arquivos acima de 2 MB e une aos dados existentes.
- Diário: cada lançamento guarda a data da última alteração (updatedAt). A mesclagem entre aparelhos usa essa data; sem data, vale o histórico, como antes.
- Troca da senha de sincronização do diário: exige a senha atual, lê o arquivo da nuvem com a senha antiga e regrava com a nova. Se a senha atual não conferir, nada muda.
- Tópico do ntfy.sh: mínimo de 16 caracteres e botão "Gerar nome aleatório".
- Auditoria de interpolações sem escape nos templates: nenhum caso confirmado. A mudança estrutural (um helper único de renderização) continua no plano.
- notch.js dividido: as 734 declarações de função de nível superior foram para 7 arquivos notch-funcoes-*.js, carregados antes do notch.js. A inicialização (código que executa) permanece no notch.js, na mesma ordem.
- ESLint: no-unused-vars passa a ignorar declarações globais de script (são usadas por outros arquivos). Lint: 0 erros.
- Service worker: versão painel-v232, com os novos arquivos no cache.
- Testes: testes-itens-1-6.mjs (backup, restauração, mesclagem, tópico do ntfy).

Não aplicado nesta versão:
- Tokens da Microsoft e do Spotify fora do navegador: depende de um backend e de decisão de hospedagem.
- Content-Security-Policy: sem teste em navegador real, a política pode bloquear o epub.js, os players ou o SDK do Spotify. Com um backend, a política pode ser enviada como cabeçalho em modo report-only antes de ser aplicada.

Este arquivo começa na v229. O histórico anterior está no CHANGELOG do repositório.

## painel-v231
- Tarefas são guardadas como texto puro. O escape acontece só na exibição, o que corrige o duplo escape em textos com &, < e aspas (no Kanban, na Caixa de entrada, na busca e no seletor do Pomodoro).
- Tarefas já salvas são migradas uma vez, ao abrir o painel. Backups antigos são decodificados na importação.
- Script de registro do service worker movido para js/sw-registro.js (sem script inline no HTML).
- O notch.js continua em um único arquivo. A divisão em partes foi testada e desfeita: scripts clássicos só enxergam funções declaradas em arquivos anteriores, e a inicialização do painel chama funções definidas depois.
- Código morto removido do radio.js (um bloco que nunca rodava e uma condição sempre verdadeira).
- Lint com ESLint: 0 erros. Os avisos restantes (código não usado e blocos vazios) são lista de limpeza.
- Acessibilidade (axe-core, todas as abas): container de abas com role=tablist só nas abas (botões extras da barra ficam fora); cartão do Kanban com role=button em div; título de grupo em h2; região de Notas com rótulo único. Sem violações, exceto contraste de cor, que precisa de navegador.
- Novo script scripts/build.mjs: confere as referências e gera dist/.
- Testes: testes-funcoes.mjs, testes-correcoes.mjs e testes-tarefas.mjs.

## painel-v230
- Abas usam o padrão tablist/tab/aria-selected.
- Leitura de linha digitável de 47 dígitos gera o código de barras correto.
- Novo arquivo testes-funcoes.mjs com 17 testes das funções puras.

## painel-v229
- Fechar o painel pelo botão funciona; aria-expanded acompanha o estado.
- Notificações enviadas ao ntfy.sh não contêm mais títulos de reuniões ou tarefas.
- Sanitizador de EPUB normaliza esquemas antes de validar href, src e action.
- Links importados em backups são aceitos apenas se forem https.
