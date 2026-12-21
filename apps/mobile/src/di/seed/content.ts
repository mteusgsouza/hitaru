import type { SeedEntry } from './buildDeck';

/** [expressão, leitura, significado, frase de exemplo original?, tradução?] */
type Row = [string, string, string, string?, string?];

const toEntry = ([expression, reading, meaning, example, translation]: Row): SeedEntry => ({
  expression,
  reading,
  meaning,
  extra: example ? { example, translation: translation ?? '' } : {},
});

const KANJI: Row[] = [
  ['日', 'にち・ひ', 'dia, sol'],
  ['月', 'げつ・つき', 'mês, lua'],
  ['火', 'か・ひ', 'fogo'],
  ['水', 'すい・みず', 'água'],
  ['木', 'もく・き', 'árvore, madeira'],
  ['金', 'きん・かね', 'ouro, dinheiro'],
  ['土', 'ど・つち', 'terra, solo'],
  ['人', 'じん・ひと', 'pessoa'],
  ['山', 'さん・やま', 'montanha'],
  ['川', 'せん・かわ', 'rio'],
  ['口', 'こう・くち', 'boca'],
  ['目', 'もく・め', 'olho'],
  ['手', 'しゅ・て', 'mão'],
  ['大', 'だい・おおきい', 'grande'],
  ['小', 'しょう・ちいさい', 'pequeno'],
  ['上', 'じょう・うえ', 'em cima'],
  ['下', 'か・した', 'embaixo'],
  ['中', 'ちゅう・なか', 'dentro, meio'],
  ['学', 'がく・まなぶ', 'estudar'],
  ['本', 'ほん・もと', 'livro, origem'],
];

const VOCABULARY: Row[] = [
  ['食べる', 'たべる', 'comer', '朝ごはんを食べました。', 'Tomei o café da manhã.'],
  ['飲む', 'のむ', 'beber', 'お茶を飲みませんか。', 'Que tal um chá?'],
  ['見る', 'みる', 'ver, assistir', '夜に映画を見ます。', 'À noite vejo um filme.'],
  ['聞く', 'きく', 'ouvir, perguntar', '毎日ラジオを聞いています。', 'Ouço rádio todo dia.'],
  ['読む', 'よむ', 'ler', '寝る前に本を読みます。', 'Leio um livro antes de dormir.'],
  ['書く', 'かく', 'escrever', 'ノートに漢字を書いた。', 'Escrevi kanji no caderno.'],
  ['話す', 'はなす', 'falar', '友だちと日本語で話した。', 'Falei em japonês com um amigo.'],
  ['行く', 'いく', 'ir', '明日は図書館へ行きます。', 'Amanhã vou à biblioteca.'],
  ['来る', 'くる', 'vir', 'また来てください。', 'Volte mais vezes.'],
  ['帰る', 'かえる', 'voltar para casa', '七時に帰ります。', 'Volto para casa às sete.'],
  ['勉強', 'べんきょう', 'estudo', '少しずつ勉強しましょう。', 'Vamos estudar aos poucos.'],
  ['時間', 'じかん', 'tempo, hora', '今日は時間があります。', 'Hoje tenho tempo.'],
  ['友達', 'ともだち', 'amigo', '友達に会いました。', 'Encontrei um amigo.'],
  ['先生', 'せんせい', 'professor', '先生に質問しました。', 'Fiz uma pergunta ao professor.'],
  ['学校', 'がっこう', 'escola', '学校は駅の近くです。', 'A escola fica perto da estação.'],
  ['水', 'みず', 'água', '水を一杯ください。', 'Um copo de água, por favor.'],
  ['新しい', 'あたらしい', 'novo', '新しい単語を覚えた。', 'Decorei uma palavra nova.'],
  ['高い', 'たかい', 'alto, caro', 'この靴は少し高いです。', 'Este sapato é um pouco caro.'],
  ['静か', 'しずか', 'silencioso, calmo', '朝の公園は静かです。', 'De manhã o parque é calmo.'],
  ['楽しい', 'たのしい', 'divertido', '旅行はとても楽しかった。', 'A viagem foi muito divertida.'],
];

const GRAMMAR: Row[] = [
  ['〜てもいい', 'てもいい', 'pode (permissão)', 'ここで写真を撮ってもいいですか。', 'Posso tirar fotos aqui?'],
  ['〜てはいけない', 'てはいけない', 'não pode (proibição)', 'ここで泳いではいけません。', 'Não se pode nadar aqui.'],
  ['〜なければならない', 'なければならない', 'ter que', 'もう帰らなければなりません。', 'Já preciso voltar.'],
  ['〜たことがある', 'たことがある', 'já ter feito', '京都へ行ったことがあります。', 'Já fui a Kyoto.'],
  ['〜ながら', 'ながら', 'enquanto', '音楽を聞きながら歩く。', 'Caminho ouvindo música.'],
  ['〜そうだ', 'そうだ', 'parece que (aparência)', '雨が降りそうですね。', 'Parece que vai chover.'],
  ['〜すぎる', 'すぎる', 'demais', '昨日は食べすぎました。', 'Ontem comi demais.'],
  ['〜ようにする', 'ようにする', 'procurar fazer', '毎日歩くようにしています。', 'Procuro caminhar todo dia.'],
  ['〜ておく', 'ておく', 'fazer com antecedência', '旅行の前に予約しておく。', 'Reservo antes da viagem.'],
  ['〜かもしれない', 'かもしれない', 'talvez', '彼は来ないかもしれない。', 'Talvez ele não venha.'],
];

export const KANJI_ENTRIES = KANJI.map(toEntry);
export const VOCABULARY_ENTRIES = VOCABULARY.map(toEntry);
export const GRAMMAR_ENTRIES = GRAMMAR.map(toEntry);
