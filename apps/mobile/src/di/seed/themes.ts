import type { SeedDeck } from './buildDeck';
import { CONTENT } from './content';

const theme = (name: string, title: string, description: string, tags: string[], entries: SeedDeck['entries'], version = 1): SeedDeck => ({
  id: `official-theme-${name}`, title, description, category: 'vocabulary', tags: ['tema', 'temas', 'frases', ...tags], version, entries,
});

/** Palavras de um assunto, cada uma numa frase original no estilo dele. */
export const THEMES: SeedDeck[] = [
  theme('anime', 'Japonês de anime e mangá', 'Falas informais e dramáticas', ['anime', 'mangá'], CONTENT.anime),
  theme('travel', 'Viajar ao Japão', 'Do aeroporto ao hotel, com frases prontas', ['viagem', 'turismo'], CONTENT.travel),
  theme('talk', 'Conversar no dia a dia', 'O que se diz entre amigos', ['conversa', 'amigos'], CONTENT.talk),
  theme('work', 'Japonês no trabalho', 'Reuniões, prazos e e-mails', ['trabalho', 'negócios'], CONTENT.work, 2),
  theme('food', 'Comida e restaurante', 'Pedir, provar e cozinhar', ['comida', 'restaurante'], CONTENT.food, 2),
  theme('games', 'Japonês de jogos', 'Menus, batalhas e aventuras', ['jogos', 'games'], CONTENT.games),
  theme('music', 'Japonês de música', 'Shows, instrumentos e palavras de canção', ['música'], CONTENT.music),
  theme('sounds', 'Onomatopeias', 'ドキドキ, ふわふわ: palavras que soam como o que dizem', ['mangá', 'sons'], CONTENT.sounds),
  theme('internet', 'Internet e gírias', 'Posts, lives e o que se escreve no chat', ['gírias', 'celular'], CONTENT.internet),
  theme('shopping', 'No konbini e nas lojas', 'O que você ouve e responde no caixa', ['compras', 'konbini', 'loja'], CONTENT.shopping),
  theme('home', 'Casa e rotina', 'Do despertador ao banho, e o que se diz à porta', ['casa', 'rotina'], CONTENT.home),
  theme('family', 'Família e pessoas', 'A sua família e a dos outros têm nomes diferentes', ['família'], CONTENT.family),
  theme('feelings', 'Sentimentos e jeitos de ser', 'Dizer como você está e como as pessoas são', ['emoções', 'personalidade'], CONTENT.feelings),
  theme('body', 'Corpo e saúde', 'Explicar o que dói e entender a farmácia', ['saúde', 'médico', 'corpo'], CONTENT.body),
  theme('nature', 'Clima e natureza', 'Tufões, cerejeiras e vaga-lumes', ['tempo', 'estações', 'natureza'], CONTENT.nature),
  theme('signs', 'Placas e avisos', 'Os kanji que estão pela rua', ['rua', 'viagem', 'kanji'], CONTENT.signs),
  theme('festivals', 'Festas e tradições', 'O ano japonês, do primeiro santuário ao último sino', ['cultura', 'festival'], CONTENT.festivals),
  theme('folklore', 'Lendas e criaturas', 'Raposas, kappas e fantasmas dos contos antigos', ['cultura', 'yokai', 'mangá'], CONTENT.folklore),
];
