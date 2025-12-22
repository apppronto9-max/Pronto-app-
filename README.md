# PRONTÔ Mobile

Aplicativo mobile React Native/Expo para o marketplace de servicos PRONTÔ.

## Requisitos

- Node.js 18+
- Expo CLI
- iOS Simulator (Mac) ou Android Emulator

## Instalacao

```bash
cd mobile
npm install
```

## Configuracao

A URL da API ja esta configurada em `app.json`:

```json
{
  "expo": {
    "extra": {
      "apiUrl": "https://workspace.apppronto9.repl.co"
    }
  }
}
```

## Executando

```bash
npm start
```

Escaneie o QR code com o app Expo Go (Android) ou Camera (iOS).

Para rodar no simulador:
```bash
npm run ios
npm run android
```

## Build para producao

```bash
# iOS
eas build --platform ios

# Android
eas build --platform android
```

## Estrutura

```
mobile/
├── App.js                 # Entrada do app
├── app.json              # Configuracao Expo
├── src/
│   ├── components/       # Componentes reutilizaveis
│   ├── context/          # Contextos React (Auth)
│   ├── navigation/       # Navegacao
│   ├── screens/          # Telas
│   ├── services/         # Servicos de API
│   └── theme/            # Cores e estilos
```

## Fluxo do app

### Cliente
1. Login/Cadastro como "Cliente"
2. Buscar prestadores por categoria e cidade
3. Solicitar servico
4. Acompanhar pedidos
5. Confirmar conclusao com codigo

### Prestador
1. Login/Cadastro como "Prestador"
2. Configurar perfil (categoria, cidade, preco)
3. Receber pedidos
4. Aceitar pedidos
5. Informar codigo de conclusao ao cliente
