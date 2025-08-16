export interface Transaction {
  id: string;
  date: string;
  type: 'deposit' | 'withdrawal' | 'transfer' | 'payment';
  amount: number;
  currency: string;
  status: 'completed' | 'pending' | 'failed';
  description: string;
  fromAccount?: {
    name: string;
    accountNumber: string;
  };
  toAccount?: {
    name: string;
    accountNumber: string;
  };
  fee?: number;
  creditCard?: {
    number: string;
    brand: string;
  };
}

export interface Balance {
  balance: number;
  currency: string;
}

export type RootStackParamList = {
  Balance: undefined;
  Transactions: undefined;
  TransactionDetail: { transactionId: string };
};
