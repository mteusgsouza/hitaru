# 01 — Fundação visual

Referência: `docs/mock/` (paleta washi/sumi, shu #B83A26, ai #2D4778).

- Fontes: Inter (UI) e Noto Serif JP (kanji) via `expo-font`/`@expo-google-fonts`; tipografia do tema passa a usá-las.
- Conferir tokens com o mock (fundo #F6F3EC, superfícies, bordas #E6E0D4, texto secundário #6A655C); ajustar paleta se faltar algo.
- Componentes em `packages/ui` (cada um com teste): `Card`, `ListItem` (ícone kanji + título + meta + trailing), `ProgressBar`, `SegmentedControl`, `IconButton`, `Badge`, `KanjiTile`, `StatBars` (barras simples), `TabBar`.
- Marca: `HitaruLogo` (SVG via `react-native-svg`, variantes principal/noturno/mono/selo/kana ひ — ver `Brand.dc.html`).
- Loading: sol mergulhando na água ou água subindo (animação com `react-native-reanimated`), componente `HitaruLoader`.
- Pronto quando: componentes com testes, story simples em uma rota `/_dev` opcional, checks limpos.
