# Changelog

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
