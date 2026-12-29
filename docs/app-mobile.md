# MOVA no iPhone e no Android

O app usa o mesmo código do site, empacotado com [Capacitor](https://capacitorjs.com). Precisa de Node 24 e bun; para abrir os projetos, Xcode 27 (iPhone) e Android Studio (Android).

```bash
bun install
bun run app:sync      # monta o site e copia para ios/ e android/
bun run app:ios       # abre no Xcode
bun run app:android   # abre no Android Studio
```

## Antes de publicar

- **Identificador:** `com.movaapp.mova` (em `capacitor.config.ts`, `android/app/build.gradle` e no projeto do Xcode). Não pode mudar depois da primeira publicação.
- **Firebase:** cadastrar no console um app Android e um app iOS com esse identificador.
  - `google-services.json` vai em `android/app/`. Cadastrar também o SHA-1 da chave de assinatura do Google Play.
  - `GoogleService-Info.plist` vai em `ios/App/App/` e precisa ser adicionado ao projeto no Xcode. Copiar o `REVERSED_CLIENT_ID` dele para os URL Types.
  - Sem esses arquivos o app abre, mas o login com Google não funciona.
- **Login com Apple:** ativar no Firebase e no identificador do app na conta Apple. Só aparece no iPhone.
- **Ícone:** `assets/` foi ampliado de um arquivo de 192 px. Trocar por um original de 1024 px e rodar `npx @capacitor/assets generate --ios --android`.

## Ainda falta

- Revogar o acesso do "Entrar com Apple" ao excluir a conta, como a Apple pede.
- Página pública para pedir a exclusão da conta, exigida pelo Google Play.
