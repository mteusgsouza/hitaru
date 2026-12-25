# 16 — Entrar, criar conta e confirmar o e-mail

Refazer o acesso: uma tela para cada tarefa, confirmação por código no mesmo lugar em que a pessoa se cadastrou e
e-mails que passem confiança.

Mock: `docs/mock/Access.dc.html`, que substitui o passo 1 de `SignUp.dc.html` (nível e objetivos não mudam). Aprovado pelo
usuário em 24/12/2026.

## Problemas de hoje

- `AccountForm` é um formulário só para criar conta, entrar, pedir código e trocar senha. Depois do cadastro ele vira
  "Entrar" com um aviso em cima, e a pessoa não sabe em que passo está.
- O rodapé chega a ter cinco botões com peso parecido.
- O link de confirmação abre sempre o site, mesmo para quem se cadastrou no app. O site tem dados próprios, então mostra
  as boas-vindas do zero. Depois ainda é preciso voltar e digitar tudo de novo.
- O e-mail chega no modelo padrão do Supabase, em inglês, e com nome de pessoa como remetente. O modelo com a marca já
  existe em `supabase/templates`, mas não foi colado no painel.

## Decisão: código, sem link

O cadastro termina com um código de 6 dígitos digitado no próprio Hitaru. Decidido com o usuário.

- Funciona igual no app, na web e no desktop, e com o e-mail aberto em outro aparelho: ninguém muda de lugar.
- Leitores de e-mail que abrem links sozinhos não gastam a confirmação.
- Toda conta em uso tem e-mail confirmado, como o Supabase já exige hoje: não muda nada no banco, e um e-mail de outra
  pessoa não vira conta.

## Decisão: conta obrigatória em tudo que é publicado

O site aceitava uso sem conta, como versão de teste, até 24/12/2026, quando o usuário decidiu exigir conta nele também.

| Onde | "Continuar sem conta" |
|---|---|
| App (Android/iOS), desktop e site | não existe |
| Desenvolvimento local | existe, nas telas 1 e 3 |

- A regra fica num lugar só do `di/` (`guestAccess`, em `appAdapters.ts`) e vale a cada abertura, não só no primeiro uso.
- **Sem internet não tranca ninguém:** quem já entrou continua usando com a sessão guardada, mesmo vencida. Só o primeiro
  acesso exige conexão.
- **Quem já usava o app ou o site sem conta** vê as telas de acesso na atualização, com o aviso de que o progresso do
  aparelho vai junto. Nada é apagado.
- **Sair ou apagar a conta** leva às telas de acesso. O progresso continua no aparelho e vai para a próxima conta que entrar.
- **"Continuar sem conta" só vale enquanto nenhuma conta entrou no aparelho**, mesmo no desenvolvimento. Depois disso
  os dados são da conta: sair, ou a sessão cair, fecha o app até alguém entrar. Apagar a conta solta os dados.
- Um app ou site gerado sem as variáveis do Supabase não tem como entrar: no lugar das telas, mostra um aviso.

## Telas

Regra: cada tela tem um título, uma tarefa e **um** botão principal. Os outros caminhos são links em texto. Todas, menos a
primeira, têm Voltar.

Visual:

- **Botões compactos:** 44 px de altura, em pílula e com a largura do texto, na cor de texto do tema. Ficam à direita, logo
  abaixo dos campos, com o link alternativo na mesma linha, à esquerda. O vermelho fica para o sol, erros e apagar.
- **Cena do logo:** sol e mar ocupam as boas-vindas e viram uma faixa no topo das outras telas, onde o sol afunda a cada
  passo. É só decoração: escondida do leitor de tela.
- **Campos** com o rótulo dentro; o código, em seis casas (um campo só por baixo, para colar e preencher sozinho).
- **Janela larga** (a partir de 900 px): a cena à esquerda e o formulário à direita.

1. **Boas-vindas:** "Criar conta" (principal) e "Entrar" (secundário). No desenvolvimento, também "Continuar sem conta".
2. **Criar conta:** e-mail e senha, com botão de mostrar a senha e "mínimo de 8 caracteres" sempre visível. Google e Apple,
   quando ligados, ficam acima do e-mail. Link para Entrar.
3. **Código do cadastro:** mostra o e-mail usado; "Confirmar e entrar". Reenviar com espera de 60 s. Voltar permite corrigir
   o e-mail. No desenvolvimento, também "Continuar sem conta por enquanto".
4. **Entrar:** e-mail e senha, com "Esqueci a senha" junto do campo. Link para Criar conta.
5. **Recuperar senha:** primeiro o e-mail; depois o código e a senha nova, na mesma tela.
6. **Conta** (quem já entrou): um cartão com o e-mail, a situação da sincronização e "Sair". "Apagar conta" fica fora do
   cartão, como link, e abre a própria tela de confirmação. Pedido do usuário durante a etapa; não está no mock.

O e-mail digitado passa de uma tela para outra. Erros aparecem junto do campo a que se referem. O acesso sai da barra de
progresso do onboarding, que passa a contar só nível e objetivos. `/account` sem conta abre em "Criar conta".

## Regras

- **Código certo:** entra na hora, sincroniza e segue para o nível (ou volta para a tela de onde veio), sem digitar a senha
  de novo.
- **E-mail já cadastrado:** avisa no campo, com um link para Entrar com o e-mail preenchido. Com a confirmação ligada, o
  Supabase não devolve erro nesse caso, e sim um usuário com `identities` vazio: sem tratar, a pessoa esperaria um código
  que nunca chega.
- **Fechou o app antes do código:** ao entrar com e-mail e senha, o app envia outro código e abre a tela 3.
- **Sair:** o app salva na conta o que falta ("Salvando seu progresso…") e só então encerra a sessão. Se não conseguir e
  houver algo por enviar, a pessoa continua dentro e pode tentar de novo. Com tudo salvo, sai mesmo sem internet.
- **Entrar com outra conta no mesmo aparelho:** acontece direto, sem aviso (decisão do usuário: a pessoa tiraria
  conclusões erradas). O aparelho passa a ter só os dados de quem entrou. Se a sessão anterior caiu sozinha com algo por
  enviar, isso fica guardado à parte no aparelho (`sync_shelf`, migração 010) e sobe quando a dona entrar de novo ali.
- **Senha:** depois do código, gravar de novo a senha digitada. Se alguém tiver começado antes um cadastro com o e-mail de
  outra pessoa, a senha dele não pode continuar valendo.
- **Trocar a senha** pelo código encerra as sessões dos outros aparelhos.
- **Exportar relatório** (PDF e CSV) passa a pedir conta, como publicar e denunciar já pedem. Só aparece no
  desenvolvimento, para quem está sem conta; sem servidor configurado, exportar continua livre.

## E-mails

Em `supabase/templates`, em português, no visual atual:

- **Confirmação:** o código em destaque no lugar do link, como já é em `recovery.html`. Diz por que chegou, para qual e-mail,
  que não se deve passar o código a ninguém e o que fazer se não foi a pessoa. Assunto: "Seu código do Hitaru".
- **Recuperação** e **senha alterada:** mesmo rodapé, com o endereço do site.

No painel do Supabase, só o usuário tem acesso; o README dos modelos ganha o passo a passo:

1. Colar os modelos e os assuntos.
2. Código com 6 dígitos, e manter "Confirm email" ligado.
3. SMTP: remetente com nome **Hitaru** e endereço do domínio do app, não uma conta pessoal.
4. Aumentar o limite de e-mails por hora em Rate Limits: sem o código ninguém entra no app.
5. Conferir SPF, DKIM e DMARC do domínio, para não cair em spam nem aparecer como suspeito.

## Como fazer

1. **Mock** das telas e do e-mail; aprovação.
2. **Core:** em `AuthGateway`, `confirmSignUp(credentials, code)`; `signUp` recusa e-mail já cadastrado (`email_exists`).
   Caso de uso `ConfirmSignUp`, que termina com `adopt`, como `SignIn`. `ExportStudyReport` recusa quem não tem conta
   (`signed_out`). Fakes em `src/testing`.
3. **Cloud:** `verifyOtp` com `type: 'email'`, senha regravada, `identities` vazio e mensagens.
4. **UI:** tamanho compacto e seta no `Button`; rótulo dentro, mostrar senha e erro no `TextField`; `CodeField`; link em texto
   com área de toque de 44 px; a cena em SVG. As cores do mar viram tokens e entram no teste de contraste.
5. **App:** o portão de acesso, antes do onboarding, com a regra de `guestAccess`; uma tela e um hook por tarefa em `features/access`, no lugar de
   `AccountForm` e `useAccountForm`; o portão e `/account` usam as mesmas telas. `SignInPrompt` também no painel de exportar.
6. **Modelos** de e-mail e README.
7. **Virada:** publicar o app e colar os modelos no mesmo momento. O app antigo espera um link; o novo, um código.

## Pronto quando

- Um cadastro feito no app, na web e no desktop termina no mesmo lugar, já dentro da conta e com o progresso enviado.
- No app, no desktop e no site não há como usar sem conta; no desenvolvimento local, há.
- Quem já entrou abre o app sem internet, mesmo dias depois.
- Código errado, vencido e reenviado, falta de internet, e-mail já cadastrado e app fechado no meio têm mensagem clara e
  saída.
- Um cadastro abandonado por outra pessoa não deixa a senha dela valendo (testado contra o Supabase real).
- Nenhuma tela de acesso tem mais de um botão principal, e o teclado aberto não cobre o campo nem o botão no celular.
- E-mail real conferido no Gmail (celular, tema claro e escuro): em português, com logo, remetente Hitaru e fora do spam.
- `pnpm test`, `pnpm typecheck` e `pnpm lint` limpos.

## Antes de publicar nas lojas

- As duas lojas pedem uma conta de demonstração para revisar um app com login obrigatório.
- A Apple costuma recusar login obrigatório em apps que funcionariam sem conta (regra 5.1.1). O argumento é o sync e a
  comunidade; se recusarem, `guestAccess` liga o uso sem conta só no iOS.

## Fora da etapa

- Ligar Google e Apple (etapa 13).
- Trocar o e-mail da conta.
- Nome e foto de perfil.
