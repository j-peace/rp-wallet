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

## 📊 Sistema de Analytics e Traceabilidade

### ✅ **Requisito Atendido: Traceabilidade Completa para Transações Monetárias**

O sistema implementa rastreamento local completo que atende ao requisito de **full traceability** para o Product Team confirmar a funcionalidade do app.

#### **🎯 Rastreamento de Transações Monetárias**
- **ID único** de cada transação
- **Tipo** (crédito/débito) e **valor**
- **Status** (completa, pendente, falha)
- **Saldo antes e depois** da transação
- **Tempo de processamento**
- **Contexto completo** (conta, descrição, moeda)
- **Rastreamento de erros** com códigos e mensagens

#### **🔍 Dados Rastreados para o Product Team**
1. **Transações**: Valor, tipo, status, tempo de processamento
2. **Performance**: Tempo de carregamento de telas e APIs
3. **Erros**: Contexto completo, stack traces, ações do usuário
4. **Navegação**: Fluxo do usuário entre telas
5. **Autenticação**: Tentativas de login, configuração de PIN/biometria
6. **Metadados**: Versão do app, plataforma, dispositivo

#### **📱 Dashboard de Analytics**
- **Resumo Geral**: Total de eventos, transações, erros
- **Transações**: Lista detalhada de todas as transações rastreadas
- **Erros**: Log de erros com contexto completo
- **Exportação**: Dados em formato JSON para análise externa
- **Limpeza**: Remoção automática de eventos antigos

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
    │   ├── analyticsService.ts      # Sistema de analytics
    │   ├── analyticsConfig.ts       # Configuração analytics
    │   └── validation/              # Sistema de validações
    │       ├── index.ts             # Exportações
    │       ├── validationService.ts # Validações básicas
    │       ├── errorHandlingService.ts # Tratamento de erros
    │       └── dataValidationSchemas.ts # Schemas de validação
    └── components/
        └── AnalyticsDashboard.tsx   # Dashboard de analytics
```

## 🔧 Tecnologias

- **React Native**: Framework principal
- **TypeScript**: Type safety
- **Módulos Nativos**: Kotlin (Android) + Swift (iOS)
- **Bridge Communication**: React Native ↔ Native
- **Sistema de Validação**: Validações robustas para confiabilidade
- **Sistema de Analytics**: Rastreamento local completo para transações monetárias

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
- Validações mais avançadas (CPF, CNPJ, etc.)
