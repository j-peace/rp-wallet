# RPWallet - Digital Wallet React Native

Digital wallet application with biometric authentication and transaction management.

## 🚀 Features

- **Secure Authentication**: PIN + biometrics
- **Wallet Management**: Balance and transaction history
- **Transaction Details**: Complete information for record-keeping
- **Cross-Platform**: iOS and Android
- **Native Modules**: Device functionality integration
- **Robust Validations**: Validation system for reliability

## 📱 Home Screen Implementation

### Screen Structure
✅ **Wallet Balance**: Real-time display  
✅ **Transaction List**: Recent transactions  
✅ **Device Language**: Native language module  
✅ **Cross-Platform**: iOS and Android functionality  

### Technical Implementation

**Native Language Module**: Implemented in Kotlin for Android and Swift for iOS, returning device language and country.

**React Native Integration**: TypeScript service that communicates with native modules through React Native bridge.

**Home Screen Component**: BalanceScreen that loads and displays language information, balance and transactions using React hooks.

## 💳 Transaction Details

### Screen Structure
✅ **Transaction Details**: Allows users to view details of each transaction, including relevant information for accurate record-keeping (e.g., credit card used in transaction).

### Displayed Information
- **Basic Data**: Type, amount, status, description, date/time
- **Financial Information**: Applied fees, currency
- **Involved Accounts**: Origin and destination with account numbers
- **Credit Card**: Brand and last 4 digits (masked)
- **Navigation**: Tap transaction → Complete details screen

## 🛡️ Validation System

✅ **Frontend Validations**: Robust system to maintain app reliability while backend features are under development.

**Components**:
- **ValidationService**: Basic validations (numbers, strings, emails)
- **ErrorHandlingService**: HTTP error handling with user-friendly messages
- **DataValidationSchemas**: Balance and transaction data validation
- **API Service**: Automatic validation of all responses

**Benefits**: More reliable, secure app with better UX even with invalid API data.

## 📊 Analytics and Traceability System

### ✅ **Requirement Met: Complete Traceability for Monetary Transactions**

The system implements complete local tracking that meets the **full traceability** requirement for the Product Team to confirm app functionality.

#### **🎯 Monetary Transaction Tracking**
- **Unique ID** for each transaction
- **Type** (credit/debit) and **amount**
- **Status** (complete, pending, failed)
- **Balance before and after** transaction
- **Processing time**
- **Complete context** (account, description, currency)
- **Error tracking** with codes and messages

#### **🔍 Data Tracked for Product Team**
1. **Transactions**: Amount, type, status, processing time
2. **Performance**: Screen and API loading times
3. **Errors**: Complete context, stack traces, user actions
4. **Navigation**: User flow between screens
5. **Authentication**: Login attempts, PIN/biometric setup
6. **Metadata**: App version, platform, device

#### **📱 Analytics Dashboard**
- **General Summary**: Total events, transactions, errors
- **Transactions**: Detailed list of all tracked transactions
- **Errors**: Error log with complete context
- **Export**: Data in JSON format for external analysis
- **Cleanup**: Automatic removal of old events

## 🛠️ Setup

```bash
git clone <repository-url>
cd RPWallet
npm install
cd ios && pod install && cd ..
npm run android  # or npm run ios
```

## 📊 Structure

```
RPWallet/
├── android/app/src/main/java/com/rpwallet/
│   ├── LanguageModule.kt      # Android native module
│   └── LanguagePackage.kt     # Module registration
├── ios/RPWallet/
│   ├── LanguageModule.h       # iOS native module
│   └── LanguageModule.m       # iOS implementation
└── src/
    ├── screens/
    │   ├── BalanceScreen.tsx        # Home screen
    │   └── TransactionDetailScreen.tsx  # Transaction details
    ├── services/
    │   ├── api.ts                   # API with validations
    │   ├── authService.ts           # Authentication
    │   ├── languageService.ts       # Language service
    │   ├── analyticsService.ts      # Analytics system
    │   ├── analyticsConfig.ts       # Analytics configuration
    │   └── validation/              # Validation system
    │       ├── index.ts             # Exports
    │       ├── validationService.ts # Basic validations
    │       ├── errorHandlingService.ts # Error handling
    │       └── dataValidationSchemas.ts # Validation schemas
    └── components/
        └── AnalyticsDashboard.tsx   # Analytics dashboard
```

## 🔧 Technologies

- **React Native**: Main framework
- **TypeScript**: Type safety
- **Native Modules**: Kotlin (Android) + Swift (iOS)
- **Bridge Communication**: React Native ↔ Native
- **Validation System**: Robust validations for reliability
- **Analytics System**: Complete local tracking for monetary transactions

## 🔄 Compatibility

✅ **Weekly Deploy**: Stores (Play Store and App Store)  
✅ **CodePush**: OTA updates for critical features  
✅ **Compatibility**: Backward version support  
✅ **CI/CD**: Automated build and deploy pipeline  
✅ **Frontend Validations**: Robust system to maintain reliability

## 🚀 Future Improvements

- Real-time updates
- Offline support
- Push notifications
- Advanced validations (CPF, CNPJ, etc.)
