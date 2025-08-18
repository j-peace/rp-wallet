import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';

// Tipos
export interface User {
  id: string;
  email: string;
  name: string;
  phone?: string;
  avatar?: string;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  token: string | null;
  biometricEnabled: boolean;
  pinSet: boolean;
  loginAttempts: number;
  lastLoginAttempt: number | null;
}

// Estado inicial
const initialState: AuthState = {
  user: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,
  token: null,
  biometricEnabled: false,
  pinSet: false,
  loginAttempts: 0,
  lastLoginAttempt: null,
};

// Thunks assíncronos
export const loginUser = createAsyncThunk(
  'auth/loginUser',
  async (credentials: { email: string; password: string }, { rejectWithValue }) => {
    try {
      // Simula chamada à API
      const response = await new Promise((resolve) => {
        setTimeout(() => {
          resolve({
            user: {
              id: '1',
              email: credentials.email,
              name: 'Usuário Teste',
              phone: '+55 11 99999-9999',
            },
            token: 'fake-jwt-token-' + Date.now(),
          });
        }, 1000);
      });
      
      return response as { user: User; token: string };
    } catch (error) {
      return rejectWithValue('Falha no login');
    }
  }
);

export const logoutUser = createAsyncThunk(
  'auth/logoutUser',
  async (_, { rejectWithValue }) => {
    try {
      // Simula limpeza de dados
      await new Promise<void>((resolve) => setTimeout(resolve, 500));
      return true;
    } catch (error) {
      return rejectWithValue('Erro ao fazer logout');
    }
  }
);

export const checkBiometricAuth = createAsyncThunk(
  'auth/checkBiometricAuth',
  async (_, { rejectWithValue }) => {
    try {
      // Simula verificação de biometria
      const isAvailable = Math.random() > 0.3; // 70% de chance de estar disponível
      return isAvailable;
    } catch (error) {
      return rejectWithValue('Erro ao verificar biometria');
    }
  }
);

// Slice
const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    // Ações síncronas
    setUser: (state, action: PayloadAction<User>) => {
      state.user = action.payload;
      state.isAuthenticated = true;
    },
    
    clearUser: (state) => {
      state.user = null;
      state.isAuthenticated = false;
      state.token = null;
    },
    
    setToken: (state, action: PayloadAction<string>) => {
      state.token = action.payload;
    },
    
    setBiometricEnabled: (state, action: PayloadAction<boolean>) => {
      state.biometricEnabled = action.payload;
    },
    
    setPinSet: (state, action: PayloadAction<boolean>) => {
      state.pinSet = action.payload;
    },
    
    incrementLoginAttempts: (state) => {
      state.loginAttempts += 1;
      state.lastLoginAttempt = Date.now();
    },
    
    resetLoginAttempts: (state) => {
      state.loginAttempts = 0;
      state.lastLoginAttempt = null;
    },
    
    clearError: (state) => {
      state.error = null;
    },
    
    setError: (state, action: PayloadAction<string>) => {
      state.error = action.payload;
    },
  },
  
  extraReducers: (builder) => {
    // Login
    builder
      .addCase(loginUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.isAuthenticated = true;
        state.loginAttempts = 0;
        state.lastLoginAttempt = null;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
        state.loginAttempts += 1;
        state.lastLoginAttempt = Date.now();
      });
    
    // Logout
    builder
      .addCase(logoutUser.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.isLoading = false;
        state.user = null;
        state.token = null;
        state.isAuthenticated = false;
        // NÃO limpa pinSet - o PIN continua configurado
        // NÃO limpa biometricEnabled - a configuração continua
        state.loginAttempts = 0;
        state.lastLoginAttempt = null;
      })
      .addCase(logoutUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });
    
    // Biometria
    builder
      .addCase(checkBiometricAuth.fulfilled, (state, action) => {
        state.biometricEnabled = action.payload;
      });
  },
});

// Exporta ações
export const {
  setUser,
  clearUser,
  setToken,
  setBiometricEnabled,
  setPinSet,
  incrementLoginAttempts,
  resetLoginAttempts,
  clearError,
  setError,
} = authSlice.actions;

// Exporta reducer
export default authSlice.reducer;

// Seletores
export const selectUser = (state: { auth: AuthState }) => state.auth.user;
export const selectIsAuthenticated = (state: { auth: AuthState }) => state.auth.isAuthenticated;
export const selectIsLoading = (state: { auth: AuthState }) => state.auth.isLoading;
export const selectError = (state: { auth: AuthState }) => state.auth.error;
export const selectToken = (state: { auth: AuthState }) => state.auth.token;
export const selectBiometricEnabled = (state: { auth: AuthState }) => state.auth.biometricEnabled;
export const selectPinSet = (state: { auth: AuthState }) => state.auth.pinSet;
export const selectLoginAttempts = (state: { auth: AuthState }) => state.auth.loginAttempts;
