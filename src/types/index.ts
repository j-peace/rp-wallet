export interface Balance {
  balance: number;
  currency: string;
}

export interface Transaction {
  id: string;
  type: 'credit' | 'debit';
  amount: number;
  currency: string;
  description: string;
  date: string;
  status: 'completed' | 'pending' | 'failed';
}

export interface User {
  id: string;
  name: string;
  email: string;
  accountNumber: string;
}

export interface AuthState {
  isAuthenticated: boolean;
  isPinSet: boolean;
  user: User | null;
}

export type RootStackParamList = {
  PinSetup: undefined;
  BiometricAuth: undefined;
  Balance: undefined;
  Transactions: undefined;
  TransactionDetail: { transactionId: string };
};
