# RP Wallet - Sistema de Carteira Digital

Sistema de carteira digital em React Native com autenticação segura.

## Funcionalidades

- **Carteira**: Saldo, transações e detalhes
- **Autenticação**: PIN + Biometria (fingerprint/FaceID)
- **Segurança**: KeyStore/Keychain para armazenamento seguro

## Autenticação

**Requisito atendido**: PIN obrigatório na primeira execução, vinculado à biometria. Login subsequente requer autenticação biométrica.

**Implementação**:
- `PinSetupScreen.tsx` - Setup do PIN
- `BiometricAuthScreen.tsx` - Integração biometria
- `ProtectedRoute.tsx` - Rotas protegidas
- `authService.ts` - Gerenciamento de auth

## Instalação

```bash
cd RPWallet
yarn install
npx react-native run-android  # ou run-ios
```

## Estrutura

```
src/
├── screens/          # Telas da aplicação
├── components/       # Componentes reutilizáveis
├── services/         # Serviços (API, Auth)
└── types/           # Definições TypeScript
```

## Tecnologias

- React Native 0.81.0
- TypeScript
- React Navigation v7

