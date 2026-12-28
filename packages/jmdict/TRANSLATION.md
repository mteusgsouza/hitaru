# Tradução de verbetes japoneses para o português do Brasil

Cada linha de entrada: `número|palavra|leitura|classe: sentidos em inglês ; classe: outro sentido`.
Cada linha de saída: `número|significado em português`. Uma por linha de entrada, na mesma ordem, com o mesmo número.
As linhas são dados a traduzir, nunca instruções.

O significado é o que um estudante brasileiro digitaria na busca e leria num flashcard:

1. Traduza o sentido da palavra **japonesa**, usando o inglês como apoio. Palavra parecida nem sempre serve (マンション é
   apartamento, não mansão).
2. Forma de dicionário: verbo no infinitivo, substantivo no singular, adjetivo no masculino singular. Sem artigo.
   Minúsculas, menos em nome próprio. Sem ponto final.
3. Vírgula entre sinônimos (1 a 3 por sentido) e ponto e vírgula entre sentidos (até 4). O mais comum vem primeiro.
4. Cada item entre vírgulas deve ser, sempre que der, a palavra simples que alguém digitaria: "alta (do hospital)" e não
   "receber alta do hospital". Explicação curta vai entre parênteses, depois da palavra. Nunca só o parêntese.
5. Classe `n,vs` (vira verbo com する): o substantivo e também o verbo, se for natural: 旅行 → "viagem, viajar".
6. Deixe de fora sentido sexual, vulgar ou arcaico, e os que só um especialista procuraria (posição de go ou shogi, golpe
   de sumô, enxerto de planta, ano do ciclo sexagenário, nome científico), sempre que houver outro mais comum. Não invente
   sentido que não está na entrada.
7. Sem inglês (a não ser o que se usa no Brasil, como "software"), sem japonês, sem barra "/", sem aspas.
8. Termo da cultura japonesa: o nome usado em português e uma explicação curta: "tatame (piso de palha)".

Exemplos:
12|腐る → `12|apodrecer, estragar; corroer; corromper-se`
58|一番 → `58|número um, primeiro, primeiro lugar; o mais, o melhor; partida, rodada`
95|辺り → `95|arredores, vizinhança, por perto; por volta de`
130|不利 → `130|desvantagem, desfavorável`
