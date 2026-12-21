# 06 — Modos de estudo

Cada modo é um `CardTemplate` + tela própria; o modo é escolhido antes da sessão.

1. Escrita (`Write`): `packages/handwriting`, canvas com Skia, validação de traços com KanjiVG.
2. Fala (`Speak`): porta `SpeechRecognizer` (`expo-speech-recognition`, Web Speech no web); `matchesAnswer()` aceita expressão ou leitura. Exige dev build.
3. Montar frases (`Build`): campos `segments`/`acceptedAnswers`, funções puras `buildTiles()` e `gradeSentence()` com dica da peça errada.
4. JLPT (`Jlpt`): níveis N5–N1, prontidão por seção, plano do dia, simulado.
- Pronto quando: cada modo tem testes das funções puras e tela funcional.
