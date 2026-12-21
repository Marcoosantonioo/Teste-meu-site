// Lint do painel. Os scripts compartilham o escopo global (um arquivo usa funções de outro),
// então 'no-undef' fica desligado; as demais regras de 'recommended' continuam ativas.
import js from '@eslint/js';
import globals from 'globals';

export default [
  js.configs.recommended,
  {
    files: ['js/**/*.js', 'sw.js'],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'script',
      globals: {...globals.browser, ...globals.serviceworker},
    },
    rules: {
      'no-undef': 'off',
      // declarações de nível superior são globais (usadas por outros arquivos): só verifica variáveis locais
      'no-unused-vars': ['warn', {vars: 'local'}],
      'no-empty': 'warn',
      'no-useless-escape': 'warn',
      'no-cond-assign': 'warn',
      'no-prototype-builtins': 'warn',
      // regex com caracteres de controle servem para remover esses caracteres da entrada (sanitização)
      'no-control-regex': 'off',
    },
  },
];
