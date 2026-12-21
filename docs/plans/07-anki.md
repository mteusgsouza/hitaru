# 07 — Integração Anki

- `packages/anki-io`: importar/exportar `.apkg` (zip + SQLite; `anki21b` com zstd), mantendo GUIDs.
- Cliente AnkiConnect (desktop) e AnkiDroid ContentProvider (Android) para sincronizar progresso.
- Pronto quando: importar um deck real do AnkiWeb e exportar de volta sem perder progresso; testes com fixtures pequenas.
