# 04 — Diário de imersão

Mock: `Diary`, `Entry`, `Challenge`.

- Domínio (`core/src/immersion`): `ImmersionEntry` (tipo: anime/série/vídeo/live/mangá/áudio/livro, título em texto, episódio, minutos, compreensão e, na live, se participou do chat), `CapturedPhrase` (texto, leitura, significado, timestamp opcional), `WeeklyChallenge`.
- Casos de uso: `LogImmersion`, `CapturePhrase`, `CreateDeckFromEntry` (deck privado ou deck existente), `GetWeeklyImmersion` (minutos por dia vs meta), `SubmitChallengeSentence`.
- Porta `Dictionary` (preenche leitura/significado; adaptador JMdict depois — por ora fake).
- Porta `SentenceCorrector` para o desafio; adaptador real (IA) fica para decisão do usuário, usar fake.
- Sem imagens/capas de obras; título é texto livre.
- Pronto quando: registrar → capturar frases → criar deck → estudar esse deck funciona; testes dos casos de uso.
