# Dados do dicionário

`src/data/words.json` é derivado do [JMdict](https://www.edrdg.org/wiki/index.php/JMdict-EDICT_Dictionary_Project), do
[Electronic Dictionary Research and Development Group](https://www.edrdg.org/) (EDRDG), usado conforme a
[licença do grupo](https://www.edrdg.org/edrdg/licence.html):
[CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). O arquivo derivado segue a mesma licença.

O que mudou:

- só as palavras que o JMdict marca como comuns, com a grafia, a leitura e as outras formas usuais;
- significados traduzidos do inglês para o português do Brasil por IA, resumidos e reordenados, **sem revisão de alguém
  fluente em japonês**.

O crédito aparece na busca do dicionário e em Perfil → Configurações → Créditos (`apps/mobile/src/app/credits.tsx`).

## Atualizar

A licença pede um procedimento regular de atualização; para sites, o exemplo é uma vez por mês.

1. `pnpm --filter @hitaru/jmdict import` baixa a versão do dia e mantém a tradução do que não mudou. As palavras novas, ou
   com o sentido em inglês alterado, ficam em `data/pending.txt`.
2. Traduza a lista seguindo [TRANSLATION.md](TRANSLATION.md) e salve em `data/translated.txt`.
3. Rode o comando de novo. Ele confere as linhas e refaz `src/data/words.json` e `data/sources.txt`, que guarda de qual texto
   em inglês saiu cada tradução e não vai para o app.

O arquivo original do JMdict não entra no repositório.
