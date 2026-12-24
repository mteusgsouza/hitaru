# 09 — Desktop

- `apps/desktop` com Tauri empacotando o build web do Expo.
- Layout responsivo (navegação lateral em telas largas), atalhos de teclado no estudo.

## Depois de publicar

Não mudar `identifier` nem `useHttpsScheme` em `apps/desktop/src-tauri/tauri.conf.json`: os dados do usuário ficam
ligados a eles.
