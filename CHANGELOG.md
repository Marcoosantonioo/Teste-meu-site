# Changelog

## painel-v259
Diário: botão "Exportar cifrado" (e demais exportações).
- Causa: os erros e o progresso do backup eram mostrados no topo da página, no formulário de lançamentos. O botão fica num cartão mais abaixo, então com senha curta (menos de 10 caracteres) o clique não gerava arquivo e a mensagem não aparecia onde o usuário estava.
- Correção: nova área de status ao lado dos botões de backup (backupStatus). Erros de senha, de criptografia e de tamanho na importação, o andamento "Criptografando, aguarde…" e a confirmação aparecem ali.
- Verificado: o iframe do diário no painel não tem sandbox, então o download não é bloqueado.
- Testes: testes-diario-config.mjs (13 verificações), incluindo o erro visível e a geração do arquivo cifrado.

## painel-v258
Correções relatadas na aba Diário.
- Botão Configurações: o cartão de configurações fica depois de vários blocos e abria fora da tela, então o clique parecia não ter efeito. Agora o cartão é levado para a tela, o foco vai para o título e o botão informa aria-expanded.
- Sincronização entre aparelhos: as falhas da sincronização automática eram silenciosas (sem senha, senha diferente, conta desconectada, erro da nuvem ou de envio). Agora o motivo da última falha é registrado (diario_sync_erro) e aparece no estado da sincronização. Um sincronismo bem-sucedido limpa o registro.
- Causa do problema de reflexo entre aparelhos: não confirmada. Não tenho acesso à nuvem neste ambiente. Com o motivo registrado, a próxima ocorrência mostra a causa.
- Testes: testes-diario-config.mjs (9 verificações).
- Ambiente: a pasta de trabalho foi recriada a partir da v257 e as dependências reinstaladas. A linha de base de falhas usada antes foi perdida; as 8 falhas atuais são as mesmas de exclusão de treinos já conhecidas.

## painel-v257
Diário, item 7: aviso de edição feita em outro aparelho.
- Cada lançamento guarda o identificador do aparelho que o alterou pela última vez (campo dispositivo). O identificador é criado uma vez por aparelho e fica no armazenamento local (diario_dispositivo_v1).
- Na sincronização, quando uma edição mais nova de outro aparelho substitui a versão local, o painel avisa quantos lançamentos foram atualizados por outro aparelho.
- Registros antigos, sem identificador, não geram aviso. A importação de arquivo não gera esse aviso, porque já mostra o resumo.
- A montagem do backup do painel usa a mesclagem sem aviso, porque não é sincronização.
- Testes: testes-aparelho.mjs (11 verificações). testes-funcoes.mjs passa a carregar dispositivoLocal (21 de 21).
- Limitação: o identificador é por armazenamento local. Limpar os dados do navegador gera um novo identificador, e a próxima edição deste aparelho será tratada como de outro aparelho pelos outros.

## painel-v256
Diário, itens restantes da análise:
- Item 3: o diálogo de confirmação não usa mais confirm() nativo. Sem suporte a <dialog> modal, o diálogo próprio abre sem modal.
- Item 4: PIN novo de 6 a 8 números (antes, 4 a 8). PINs antigos de 4 dígitos continuam desbloqueando.
- Item 5: a regra de mesclagem por updatedAt está numa função única (js/mescla-registros.js), usada pela importação do diário e pela sincronização do painel. A sincronização mantém o critério anterior (somente id válido).
- Item 8: indicador de status enquanto o backup cifrado é criptografado ou descriptografado. Limpa em caso de falha.
- Item 9: campos de data, hora, duração e local ficam ligados à mensagem de erro (aria-describedby e aria-invalid), e são desligados quando o erro some.
- Item 10: depois da importação, o foco vai para o resumo.
- Item 11 (verificado): a exportação CSV contém só os registros ativos, de propósito. A lixeira não entra, porque é o relatório dos registros.
- Testes: testes-funcoes.mjs passa a carregar mescla-registros.js (21 de 21). testes-diario.mjs e testes-diario-backup.mjs incluem o novo arquivo na página montada.

Não aplicados nesta versão:
- Item 6 (dividir o diario.js em módulos): refatoração grande, fica para uma rodada própria.
- Item 7 (aviso de edição feita em outro aparelho na sincronização): exige identificar o aparelho de origem em cada lançamento, uma decisão de formato de dados.
- Item 12 (testes no navegador): não é possível neste ambiente.

## painel-v255
- Diário (item 1): ao abrir a página, os itens da lixeira com mais de 30 dias são apagados do armazenamento (antes só eram escondidos). O usuário é avisado quantos foram apagados.
- Diário (item 2): importação recusa arquivos acima de 2 MB, com mensagem. Cada lançamento é validado (id, data, hora e histórico em formato de lista de alterações). Lançamentos inválidos são contados como ignorados, sem derrubar a tela. Itens da lixeira importados passam pela mesma validação.
- Testes: testes-diario-backup.mjs (21 verificações).
## painel-v254
- Diário (item 1): o backup comum e o cifrado passam a incluir a lixeira. O formato novo (diario-backup-v2) guarda lançamentos e lixeira. A importação aceita o formato novo e os arquivos antigos (lista de lançamentos). A lixeira é mesclada sem duplicar o que já existe.
- Diário (item 3): o backup comum não marca a data do último backup. O lembrete de backup cifrado continua valendo só para o arquivo cifrado. A exportação comum mostra a mensagem "sem cifragem".
- Testes: testes-diario-backup.mjs (13 verificações), incluindo ida e volta cifrada numa página nova, simulando um aparelho novo.
- Pendente: nenhum item da análise do diário.
## painel-v253
- Diário (item 2): a importação mescla por data de alteração (updatedAt), como a sincronização. Um backup com edição mais recente atualiza o lançamento. Uma versão mais antiga não sobrescreve a atual. Antes, edições do backup eram ignoradas.
- Diário (item 4): a importação mostra um resumo com quantos lançamentos foram adicionados, atualizados e ignorados (incluindo entradas sem data ou hora).
- Diário (item 5): o backup geral avisa quando o diário está no arquivo sem cifragem, e indica o backup cifrado como alternativa.
- Correção: o resumo da importação era apagado pelo temporizador de mensagens anteriores. O temporizador agora é cancelado antes de escrever o resumo.
- Testes: testes-diario-backup.mjs (7 verificações).
- Pendente do diário (itens 1, 3 e outros da análise): a lixeira ainda não entra no backup do diário, e o backup comum continua em claro (com aviso).
## painel-v252
- Rádio (item 1, parcial): a ordem final da seção do rádio passou a ser definida num único ponto, radOrdemFinal, chamada no fim de radPagina. Reatribui os filhos só quando a ordem está errada, e é idempotente.
- Ainda não feito: as funções anteriores (radOrdemPagina, radOrdenaHome, radSimplificaHome, radAvisaOuvidas, radAgrupaConfig, radFimMontar) continuam inserindo elementos em posições intermediárias. Eliminar essas inserções exige montar as seções dentro de radioView, em sequência. Isso fica para a próxima rodada.
- Item 11 (segunda chamada de radPagina no laço da #view): continua adiado, porque depende do item 1.
- Testes: testes-radio-v251.mjs ganhou 6 verificações de ordem final (20 no total).

## painel-v251
Status dos 12 pontos de melhoria de layout e funcionalidade (aba Rádio):
- 1 (montagem na ordem final em radioView): NÃO aplicado. Refatoração grande; é o próximo passo.
- 2 (!important no CSS): NÃO aplicado. Precisa de comparação visual antes e depois (v250 removeu só 9 declarações mortas).
- 3 (grade de 139 emissoras): APLICADO. A grade mostra 24 por vez, com "Mostrar mais (n)".
- 4 (Parecidas repete a grade): PARCIAL. Parecidas não repete mais as favoritas nem as 8 ouvidas recentes. Continua repetindo emissoras que estão na grade, por ser a sugestão de gênero.
- 5 (gêneros com nomes pouco claros): PARCIAL. O chip mostra os subgêneros no tooltip (title). Não há segunda linha visível.
- 6 (configurações dentro da aba): NÃO aplicado. Mover para Ajustes exige reescrever a montagem; é uma decisão de produto.
- 7 (teste em dispositivo real): NÃO é possível daqui. Precisa de iPad, celular e leitor de tela.
- 8 (ouvidas com emissoras removidas): APLICADO. Aviso na seção Ouvidas, com botão "Limpar do histórico" que remove só as entradas que não existem mais.
- 9 (possíveis duplicatas): APLICADO como informação. Aparece no bloco de configurações para revisão. Nada é removido.
- 10 (Mover para início/fim no menu): NÃO aplicado. Decisão de produto (foi removido de propósito na v246).
- 11 (montagem disparada duas vezes): NÃO aplicado. Remover a segunda chamada muda o contrato do laço da #view e exige verificação no navegador.
- 12 (verificação de integridade da entrega): APLICADO. MANIFESTO.json com SHA-256 de cada arquivo (scripts/gerar-manifesto.mjs), além das checagens de referências do build.
- Testes: testes-radio-v251.mjs (14 verificações). Contrato de dependências com 41 nomes.

## painel-v250
- CSS da aba Rádio (item 2, parcial): removidas 9 declarações mortas. Eram propriedades que um seletor idêntico, no mesmo contexto, redefinia depois com importância igual ou maior. O resultado da cascata não muda.
- !important: 1.233 para 1.231. A maioria é necessária para vencer regras de outros arquivos (notch.css, treino.css) e não pode sair sem verificação visual.
- Pendente do item 2: reduzir os !important de fato exige (a) mapear quais sobrepõem notch.css e (b) uma comparação visual antes/depois em largura de iPad e celular. Não é verificável só com jsdom.
- Nenhuma mudança de comportamento. Todos os testes do rádio, da música, do diário e a suíte do projeto (333/8, sem falha nova) continuam iguais.

## painel-v249
- Rádio (item 1, parcial): a montagem da aba Rádio passou a ter um único ponto de entrada, radPagina, em radio-secoes.js. Ela roda ao final de cada renderização (view) e também no laço da #view (notch.js), que agora a chama por último.
- Removido o observador próprio do rádio (radio.js). Antes eram dois observadores e uma chamada solta (radFimMontar) no laço.
- Etapas de radPagina: ordem das seções, acabamento, pós-render (rótulos, filtros, atalhos, configurações), status do cartão Ouça agora, rodapé. Cada etapa é idempotente.
- Correções encontradas no caminho: radAcabamentoDom recebe a #view (sem ele lançava exceção e interrompia a montagem); o status do cartão Ouça agora não era atualizado depois da renderização.
- Pendente do item 1: as seções ainda são reordenadas depois de montadas (radOrdemPagina, radOrdenaHome, radSimplificaHome). O passo final é montar as seções já na ordem em radioView, sem mover nós.
- Testes: testes-radio-home.mjs ganhou verificações da montagem única (27 no total).
- Observação: o laço da #view ainda roda radPagina nas mutações, e isso é idempotente. Não há loop.

## painel-v248
- Rádio (item 5): os blocos de gênero já são coloridos na versão atual (radCorDe). Nenhuma mudança. A captura que motivou a lista é de uma versão anterior.
- Rádio (item 6): a faixa de gêneros mostra 6 gêneros e o botão "Ver todos os gêneros (n)", com aria-expanded. O gênero selecionado fica visível mesmo quando está fora dos 6 primeiros.
- Rádio (item 7): o chip "Todas" da faixa de gêneros virou "Todos os gêneros", para não repetir o botão Todas da navegação. O chip "Favoritas" saiu da faixa, porque a navegação já tem o botão.
- Rádio (item 10): as sugestões de Parecidas não repetem emissoras com o mesmo endereço ou o mesmo nome (sem acento e sem maiúsculas). A lista do usuário não é alterada. Nomes diferentes com endereços diferentes são mantidos.
- Rádio (item 11): gêneros com subtítulo (Lo-fi · beats, Lo-fi · foco) são agrupados pelo gênero base. Efeito colateral: "Brasil · …" também passa a ser um só gênero, "Brasil".
- Rádio (item 12): chips de Parecidas com nome longo mostram reticências, e o nome completo aparece no título do chip.
- Funções novas em radio-logica.js: radGeneroBase e radUnicos. Contrato de dependências atualizado (40 nomes).
- Testes: testes-radio-pendentes.mjs (18 verificações).
- Não aplicado: nenhum item pendente da lista. A captura de blocos grandes de gênero não corresponde ao código atual.

## painel-v247
- Rádio: ao abrir a aba, a grade "Todas as estações" aparece logo abaixo de "Ouça agora", antes de Parecidas e dos gêneros.
- Rádio: atalhos de "Suas favoritas" e "Ouvidas recentemente" no topo, quando houver favoritas ou histórico. São botões com o nome da emissora, que tocam ao toque. Não repetem os cartões da grade.
- Rádio: foco visível em todos os botões da aba (contorno de 3 px com a cor do texto).
- Rádio: espaço inferior para a barra do player não cobrir o último bloco.
- Rádio: a reordenação do topo é idempotente pelo estado do DOM. Não entra em loop com o observador.
- Testes: testes-radio-home.mjs ganhou verificações de ordem, de atalhos, de tocar pelo atalho e de CSS (23 verificações).
- Pendentes da lista de sugestões: itens 5, 6, 7, 10, 11 e 12. O item 4 não se aplica ao projeto atual.

## painel-v246
- Menu "…" da emissora enxugado. Saem: Tocar uma aleatória (já existe o botão Surpreenda), Dormir em 15, 30 e 60 min (o diálogo Definir temporizador cobre todos os minutos), Mover para o início e Mover para o fim das favoritas (cima e baixo cobrem qualquer posição), Tocando agora (tela cheia) e Ajustar volume (já existem na pílula e no cartão Ouça agora).
- Os itens que ficam aparecem só quando se aplicam: Tocar agora (se a emissora não está tocando), Mover para cima e para baixo (se for favorita), Remover do histórico (se estiver no histórico), Estender e Cancelar temporizador (com temporizador ativo), Trocar qualidade (com endereço alternativo), Enviar para outro aparelho (com AirPlay disponível no navegador).
- Manipuladores e textos dos itens retirados foram removidos do código.
- Testes: os três testes de temporizador da suíte agora escolhem o tempo pelo diálogo Definir temporizador. testes-radio-home.mjs verifica o menu nos dois estados (16 verificações).
- Decisão a confirmar: Mover para o início e Mover para o fim saíram do menu, por enxugamento. Se quiser de volta, basta reinserir os dois botões e seus manipuladores.

## painel-v245
- Limpeza de código obsoleto do rádio, depois da tela inicial em grade única (v244):
  - Arrasto dos carrosséis (destaques) e reordenação de favoritas por arrasto: removidos. Só agiam sobre contêineres que não existem mais.
  - Geração do carrossel de destaques e da seção de favoritas na tela inicial: removida. Antes eram criados e depois apagados pelo filtro.
  - Ordenação das "mais ouvidas" por nome em radTodasHtml: removida (a comparação com o histórico nunca batia).
  - Setas de carrossel (criação e clique): removidas.
  - Ajustes de seção que dependiam dos contêineres removidos (ordem de seções, destaque da emissora atual no carrossel, renomear o cabeçalho de sugestões): removidos.
  - CSS: 54 regras inteiras e 87 seletores obsoletos de regras mistas removidos (destaques, carrossel, favoritas da tela inicial, setas, arrasto e classes sem uso no radio.css). Comentários preservados.
  - Variável não usada e fallback sem efeito: removidos.
- Favoritas vazias: a mensagem que existia na seção removida voltou, agora no filtro Favoritas.
- Testes: testes-radio-home.mjs ganhou a verificação da mensagem de favoritas vazias (12 verificações). testes-radio-ajustes.mjs passou a verificar que nenhuma regra desliga o toque num cartão.
- Pendente, sem prova suficiente para remover: classes np-state (notch.css) e tr-x (treino.css), que não aparecem em JavaScript; a análise por substring não distingue uso real. Precisam de revisão visual.
- Pendente: o restante de variáveis não usadas nos módulos da música e do painel (avisos do lint), fora do rádio.

## painel-v244
- Rádio (item 1): nomes de "recentes" unificados. Emissoras: Ouvidas recentemente. Faixas: Faixas recentes. Buscas: Buscas recentes. "Histórico e buscas recentes" virou Histórico de buscas.
- Rádio (item 2): a tela inicial tem uma grade única, Todas as estações, com três filtros: Todas, Favoritas e Ouvidas recentemente. Os carrosséis de destaques e de favoritas saíram da tela inicial, então cada emissora aparece uma vez na grade. A seção Parecidas com… continua e pode repetir emissoras da grade.
- Correção: Ouvidas recentemente comparava o histórico (que guarda endereços) com nomes. Por isso mostrava as primeiras emissoras da lista, e não as ouvidas. Agora compara com endereços.
- Rádio (item 3, parcial): Ajustes ganhou o atalho "Abrir configurações do rádio", que abre o bloco de configurações já expandido. O conteúdo continua na aba Rádio.
- Rádio (item 4): "Mover para o fim das favoritas" no menu de cada favorita. Não foram incluídos botões ▲▼, por pedido.
- Rádio (item 6): cartões e menus separados em radio-menus.js (314 linhas). radio-grade.js caiu de 812 para 476 linhas. radio-secoes.js (80 linhas) tem as seções da tela.
- Rádio (item 7, parcial): os ajustes pós-render passam por um único ponto de entrada (radPosRender). A ordem interna de montagem não foi reescrita.
- Correção: o título original "Estações favoritas" voltou a valer no cabeçalho do filtro de favoritas.
- Correção de registro: na v243, o item "4" do changelog era a exportação, que era o item 6 da lista. Os nomes de recentes (item 4 da lista) só foram aplicados agora.
- Não aplicados: item 8 (1.322 !important no CSS) e item 9 (testes em dispositivos). Ambos exigem navegador ou aparelho.
- Testes: testes-radio-home.mjs (11 verificações). testes-radio-cliques.mjs e testes-radio-ajustes.mjs foram reescritos para o fluxo com filtros.

## painel-v243
- Rádio (item 2): cada cartão e botão "Mais opções" diz também a seção onde está (por exemplo, "Dois · Suas favoritas"), para que os nomes não se repitam.
- Rádio (item 4): botão "Exportar (.m3u)" no cabeçalho de Suas favoritas, além do que já havia na seção.
- Rádio (item 5): as três seções de configuração (estatísticas, conexão e dados) ficam num único bloco recolhível, "Configurações do rádio", fechado por padrão. Mover para Ajustes ainda depende de reescrever a montagem dessas seções.
- Rádio (item 7): a ordem das seções da tela inicial (Ouça agora, Suas favoritas, Todas as estações) passou a ser verificada por teste, depois de tocar uma emissora e de redesenhar a aba. A montagem em si não foi refatorada.
- Rádio (item 8): radio.js dividido por grupo, sem mudar o código que executa: radio-config.js (backup, sincronização, importação, logotipos e estatísticas), radio-player.js (reprodução, falhas, temporizador e reconexão) e radio-grade.js (cartões, carrosséis e ações de lista). Os três carregam antes de radio.js. O conjunto de 128 funções foi conferido.
- Rádio (item 10): conferido que só a regra de arrasto desliga o toque num cartão. As demais regras de pointer-events:none são decorativas (degradê, etiquetas, lupa, fundo). Coberto por teste.
- Não aplicados: item 3 (cada emissora aparecer uma só vez na tela inicial) muda o desenho da tela e depende de uma escolha sua entre remover os carrosséis ou transformá-los em filtros; item 9 (1.322 !important) exige reescrever o CSS com a tela real aberta.
- Testes: testes-radio-ajustes.mjs (15 verificações). Os testes de contrato e de texto passaram a ler todos os radio*.js.

## painel-v242
- Rádio: os botões das seções Ouvidas recentemente e Suas favoritas não respondiam ao toque. O arrasto horizontal desses carrosséis marcava o contêiner como arrastando já no primeiro toque, e a classe ficava presa porque era removida do elemento errado. Nesse estado, os cartões ficavam sem resposta até a aba ser redesenhada.
- Agora a classe só é adicionada quando o dedo se move mais de 5 px, e é removida do contêiner correto ao soltar.
- Testes: testes-radio-cliques.mjs (8 verificações). Contra a versão anterior, três delas falham.
- Limite: o jsdom não faz teste de área de toque. A causa do bloqueio no navegador (pointer-events:none durante o toque) foi deduzida do CSS e do código, e precisa de confirmação em celular e desktop.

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
