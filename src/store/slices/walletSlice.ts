import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';

// Tipos
export interface Transaction {
  id: string;
  type: 'credit' | 'debit' | 'transfer';
  amount: number;
  description: string;
  category: string;
  date: string;
  status: 'pending' | 'completed' | 'failed';
  recipient?: string;
  sender?: string;
}

export interface WalletState {
  balance: number;
  transactions: Transaction[];
  isLoading: boolean;
  error: string | null;
  lastSync: string | null;
  pendingTransactions: Transaction[];
}

// Estado inicial
const initialState: WalletState = {
  balance: 0,
  transactions: [],
  isLoading: false,
  error: null,
  lastSync: null,
  pendingTransactions: [],
};

// Thunks assíncronos
export const fetchBalance = createAsyncThunk(
  'wallet/fetchBalance',
  async (_, { rejectWithValue }) => {
    try {
      // Simula chamada à API
      const response = await new Promise<number>((resolve) => {
        setTimeout(() => {
          resolve(1250.75); // Saldo simulado
        }, 800);
      });
      
      return response;
    } catch (error) {
      return rejectWithValue('Erro ao buscar saldo');
    }
  }
);

export const fetchTransactions = createAsyncThunk(
  'wallet/fetchTransactions',
  async (_, { rejectWithValue }) => {
    try {
      // Simula chamada à API
      const response = await new Promise<Transaction[]>((resolve) => {
        setTimeout(() => {
          resolve([
            {
              id: '1',
              type: 'credit',
              amount: 500.00,
              description: 'Depósito',
              category: 'Depósito',
              date: new Date().toISOString(),
              status: 'completed',
            },
            {
              id: '2',
              type: 'debit',
              amount: 25.50,
              description: 'Pagamento de conta',
              category: 'Contas',
              date: new Date(Date.now() - 86400000).toISOString(),
              status: 'completed',
            },
            {
              id: '3',
              type: 'transfer',
              amount: 100.00,
              description: 'Transferência para João',
              category: 'Transferência',
              date: new Date(Date.now() - 172800000).toISOString(),
              status: 'completed',
              recipient: 'João Silva',
            },
          ]);
        }, 1000);
      });
      
      return response;
    } catch (error) {
      return rejectWithValue('Erro ao buscar transações');
    }
  }
);

export const addTransaction = createAsyncThunk(
  'wallet/addTransaction',
  async (transaction: Omit<Transaction, 'id' | 'date' | 'status'>, { rejectWithValue }) => {
    try {
      // Simula chamada à API
      const newTransaction: Transaction = {
        ...transaction,
        id: Date.now().toString(),
        date: new Date().toISOString(),
        status: 'pending',
      };
      
      await new Promise<void>((resolve) => setTimeout(resolve, 500));
      
      return newTransaction;
    } catch (error) {
      return rejectWithValue('Erro ao adicionar transação');
    }
  }
);

// Slice
const walletSlice = createSlice({
  name: 'wallet',
  initialState,
  reducers: {
    // Ações síncronas
    setBalance: (state, action: PayloadAction<number>) => {
      state.balance = action.payload;
    },
    
    addLocalTransaction: (state, action: PayloadAction<Transaction>) => {
      state.transactions.unshift(action.payload);
      if (action.payload.type === 'credit') {
        state.balance += action.payload.amount;
      } else if (action.payload.type === 'debit') {
        state.balance -= action.payload.amount;
      }
    },
    
    updateTransactionStatus: (state, action: PayloadAction<{ id: string; status: Transaction['status'] }>) => {
      const transaction = state.transactions.find(t => t.id === action.payload.id);
      if (transaction) {
        transaction.status = action.payload.status;
      }
    },
    
    clearError: (state) => {
      state.error = null;
    },
    
    setError: (state, action: PayloadAction<string>) => {
      state.error = action.payload;
    },
    
    clearTransactions: (state) => {
      state.transactions = [];
      state.pendingTransactions = [];
    },
  },
  
  extraReducers: (builder) => {
    // Buscar saldo
    builder
      .addCase(fetchBalance.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchBalance.fulfilled, (state, action) => {
        state.isLoading = false;
        state.balance = action.payload;
        state.lastSync = new Date().toISOString();
      })
      .addCase(fetchBalance.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });
    
    // Buscar transações
    builder
      .addCase(fetchTransactions.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchTransactions.fulfilled, (state, action) => {
        state.isLoading = false;
        state.transactions = action.payload;
        state.lastSync = new Date().toISOString();
      })
      .addCase(fetchTransactions.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });
    
    // Adicionar transação
    builder
      .addCase(addTransaction.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(addTransaction.fulfilled, (state, action) => {
        state.isLoading = false;
        state.transactions.unshift(action.payload);
        state.pendingTransactions.push(action.payload);
        
        // Atualiza saldo
        if (action.payload.type === 'credit') {
          state.balance += action.payload.amount;
        } else if (action.payload.type === 'debit') {
          state.balance -= action.payload.amount;
        }
      })
      .addCase(addTransaction.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });
  },
});

// Exporta ações
export const {
  setBalance,
  addLocalTransaction,
  updateTransactionStatus,
  clearError,
  setError,
  clearTransactions,
} = walletSlice.actions;

// Exporta reducer
export default walletSlice.reducer;

// Seletores
export const selectBalance = (state: { wallet: WalletState }) => state.wallet.balance;
export const selectTransactions = (state: { wallet: WalletState }) => state.wallet.transactions;
export const selectIsLoading = (state: { wallet: WalletState }) => state.wallet.isLoading;
export const selectError = (state: { wallet: WalletState }) => state.wallet.error;
export const selectLastSync = (state: { wallet: WalletState }) => state.wallet.lastSync;
export const selectPendingTransactions = (state: { wallet: WalletState }) => state.wallet.pendingTransactions;

// Seletores computados
export const selectCompletedTransactions = (state: { wallet: WalletState }) => 
  state.wallet.transactions.filter(t => t.status === 'completed');

export const selectTotalCredits = (state: { wallet: WalletState }) => 
  state.wallet.transactions
    .filter(t => t.type === 'credit' && t.status === 'completed')
    .reduce((sum, t) => sum + t.amount, 0);

export const selectTotalDebits = (state: { wallet: WalletState }) => 
  state.wallet.transactions
    .filter(t => t.type === 'debit' && t.status === 'completed')
    .reduce((sum, t) => sum + t.amount, 0);
