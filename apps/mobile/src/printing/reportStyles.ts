import { fontFamilies, lightTheme } from '@hitaru/ui';

const c = lightTheme.colors;
const JAPANESE = `'Hiragino Sans', 'Noto Sans JP', 'Yu Gothic UI', ${fontFamilies.serifMedium}`;
/** Cada peso é uma família própria; no celular, onde elas não estão no papel, vale a do sistema. */
const BOLD = `font-family: ${fontFamilies.bold}, ${JAPANESE}, system-ui, sans-serif; font-weight: 700`;

/** Papel é sempre claro, qualquer que seja o tema do app. */
export const REPORT_STYLES = `
@page { size: A4; margin: 14mm; }
.report { color: ${c.text}; background: ${c.surface}; font: 11px/1.45 ${fontFamilies.regular}, ${JAPANESE}, system-ui, sans-serif; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
.report * { box-sizing: border-box; }
.report h1, .report h2, .report p { margin: 0; }
.report h1, .report h2, .report strong, .report .brand { ${BOLD}; }
.report h1 { font-size: 24px; line-height: 1.2; }
.report h2 { font-size: 13px; margin-bottom: 8px; }
.report .muted { color: ${c.textMuted}; }
.report header { display: flex; justify-content: space-between; align-items: flex-end; padding-bottom: 10px; border-bottom: 2px solid ${c.text}; }
.report .brand { font-size: 15px; }
.report .brand span { color: ${c.accent}; }
.report section { margin-top: 18px; break-inside: avoid; }
.report .flow { break-inside: auto; }
.report .stats { display: flex; gap: 12px; margin-bottom: 8px; }
.report .stats div { flex: 1; }
.report .stats strong { display: block; font-size: 17px; }
.report .columns { display: grid; grid-template-columns: 1.25fr 1fr; gap: 24px; }
.report .chart { margin-top: 8px; }
.report .half { grid-template-columns: 1fr 1fr; }
.report .months { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; }
.report .month { break-inside: avoid; }
.report .grid { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 3px; text-align: center; }
.report .cell { height: 46px; padding: 3px 0; border: 1px solid ${c.border}; border-radius: 7px; display: flex; flex-direction: column; align-items: center; justify-content: space-between; line-height: 1.2; }
.report .months .cell { height: 21px; font-size: 9px; border-radius: 4px; }
.report .months h2 { font-size: 11px; margin-bottom: 4px; }
.report .cell small { font-size: 8.5px; }
.report .future { opacity: 0.5; }
.report .legend { display: flex; flex-wrap: wrap; gap: 4px 12px; margin-bottom: 10px; font-size: 9px; color: ${c.textMuted}; }
.report .legend span { display: inline-flex; align-items: center; gap: 4px; }
.report .swatch { width: 10px; height: 10px; border-radius: 3px; border: 1px solid ${c.borderStrong}; }
.report .line { display: flex; justify-content: space-between; gap: 8px; }
.report .track { height: 5px; margin: 2px 0 7px; border-radius: 3px; background: ${c.surfaceMuted}; overflow: hidden; }
.report .track div { height: 100%; background: ${c.link}; }
.report table { width: 100%; border-collapse: collapse; }
.report th { font-weight: 400; color: ${c.textMuted}; }
.report th, .report td { text-align: right; padding: 1.5px 0; }
.report th:first-child, .report td:first-child { text-align: left; }
.report .bars { display: flex; align-items: flex-end; gap: 5px; height: 84px; }
.report .bars div { flex: 1; min-width: 0; text-align: center; font-size: 9px; }
.report .bars i { display: block; margin: 2px 0; border-radius: 3px 3px 0 0; background: ${c.chartBar}; }
.report .bars i.top { background: ${c.accent}; }
.report footer { break-before: avoid; display: flex; justify-content: space-between; margin-top: 22px; padding-top: 8px; border-top: 1px solid ${c.border}; font-size: 9px; color: ${c.textMuted}; }
`;
