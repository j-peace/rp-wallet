# RPWallet - Carteira Digital React Native

Aplicação de carteira digital com autenticação biométrica e gerenciamento de transações.

## 🚀 Funcionalidades

- **Autenticação Segura**: PIN + biometria
- **Gerenciamento de Carteira**: Saldo e histórico de transações
- **Detalhes de Transações**: Informações completas para record-keeping
- **Cross-Platform**: iOS e Android
- **Módulos Nativos**: Integração com funcionalidades do dispositivo
- **Validações Robustas**: Sistema de validação para manter confiabilidade

## 📱 Implementação da Tela Inicial

### Estrutura tela
✅ **Saldo da Carteira**: Exibição em tempo real  
✅ **Lista de Transações**: Transações recentes  
✅ **Idioma do Dispositivo**: Módulo nativo de linguagem  
✅ **Cross-Platform**: Funcionalidade iOS e Android  

### Implementação Técnica

**Módulo Nativo de Linguagem**: Implementado em Kotlin para Android e Swift para iOS, retornando idioma e país do dispositivo.

**Integração React Native**: Serviço TypeScript que se comunica com os módulos nativos através da ponte React Native.

**Componente da Tela Inicial**: BalanceScreen que carrega e exibe informações de idioma, saldo e transações usando React hooks.

## 💳 Detalhes das Transações

### Estrutura tela
✅ **Transaction Details**: Permite ao usuário visualizar detalhes de cada transação, incluindo informações relevantes para record-keeping preciso (ex: cartão de crédito usado na transação).

### Informações Exibidas
- **Dados Básicos**: Tipo, valor, status, descrição, data/hora
- **Informações Financeiras**: Taxas aplicadas, moeda
- **Contas Envolvidas**: Origem e destino com números de conta
- **Cartão de Crédito**: Marca e últimos 4 dígitos (mascarados)
- **Navegação**: Toque na transação → Tela de detalhes completa

## 🛡️ Sistema de Validações

✅ **Validações Frontend**: Sistema robusto para manter confiabilidade do app enquanto funcionalidades do backend estão em desenvolvimento.

**Componentes**:
- **ValidationService**: Validações básicas (números, strings, emails)
- **ErrorHandlingService**: Tratamento de erros HTTP com mensagens amigáveis
- **DataValidationSchemas**: Validação de dados de saldo e transações
- **API Service**: Validação automática de todas as respostas

**Benefícios**: App mais confiável, seguro e com melhor UX mesmo com dados inválidos da API.

## 🛠️ Configuração

```bash
git clone <repository-url>
cd RPWallet
npm install
cd ios && pod install && cd ..
npm run android  # ou npm run ios
```

## 📊 Estrutura

```
RPWallet/
├── android/app/src/main/java/com/rpwallet/
│   ├── LanguageModule.kt      # Módulo nativo Android
│   └── LanguagePackage.kt     # Registro do módulo
├── ios/RPWallet/
│   ├── LanguageModule.h       # Módulo nativo iOS
│   └── LanguageModule.m       # Implementação iOS
└── src/
    ├── screens/
    │   ├── BalanceScreen.tsx        # Tela inicial
    │   └── TransactionDetailScreen.tsx  # Detalhes das transações
    ├── services/
    │   ├── api.ts                   # API com validações
    │   ├── authService.ts           # Autenticação
    │   ├── languageService.ts       # Serviço de linguagem
    │   └── validation/              # Sistema de validações
    │       ├── index.ts             # Exportações
    │       ├── validationService.ts # Validações básicas
    │       ├── errorHandlingService.ts # Tratamento de erros
    │       └── dataValidationSchemas.ts # Schemas de validação
```

## 🔧 Tecnologias

- **React Native**: Framework principal
- **TypeScript**: Type safety
- **Módulos Nativos**: Kotlin (Android) + Swift (iOS)
- **Bridge Communication**: React Native ↔ Native
- **Sistema de Validação**: Validações robustas para confiabilidade

## 🔄 Compatibilidade

✅ **Deploy Semanal**: Stores (Play Store e App Store)  
✅ **CodePush**: Atualizações OTA para funcionalidades críticas  
✅ **Compatibilidade**: Suporte a versões anteriores  
✅ **CI/CD**: Pipeline automatizado de build e deploy  
✅ **Validações Frontend**: Sistema robusto para manter confiabilidade

## 🚀 Melhorias Futuras

- Atualizações em tempo real
- Suporte offline
- Notificações push
- Analytics
- Validações mais avançadas (CPF, CNPJ, etc.)
