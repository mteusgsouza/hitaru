# 11 — Áudio

- Modo de estudo "Ouvir" (`listening`): toca o card, esconde o texto e a pessoa se avalia.
- Seção de audição (聴解) no simulado JLPT.

## Como funciona

- Porta `SpeechSynthesizer`, com a voz japonesa do próprio aparelho (`expo-speech`; Web Speech na web e no desktop).
  Nenhum áudio é gravado nem hospedado.
- `spokenText`: palavras são lidas pela leitura em kana; frases, pelo texto normal.
- Sem voz em japonês no aparelho, o modo explica o que falta e o simulado sai sem audição.
- No Anki, o card de "Ouvir" usa a voz do próprio Anki (`{{tts ja_JP:expression}}`). Decks exportados antes deste modo
  mantêm o tipo de nota antigo: os cards de "Ouvir" deles ficam só no app.

## Para publicar

`supabase/migrations/20261226000000_listening_mode.sql` precisa ser aplicado antes: sem ele, o servidor recusa decks
publicados com o modo Ouvir.
