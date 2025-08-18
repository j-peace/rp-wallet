import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';

// Tipos
export type Theme = 'light' | 'dark' | 'system';
export type Language = 'pt-BR' | 'en-US' | 'es-ES';

export interface NotificationSettings {
  pushEnabled: boolean;
  emailEnabled: boolean;
  smsEnabled: boolean;
  transactionAlerts: boolean;
  securityAlerts: boolean;
  marketingAlerts: boolean;
}

export interface SecuritySettings {
  biometricEnabled: boolean;
  pinEnabled: boolean;
  twoFactorEnabled: boolean;
  sessionTimeout: number; // em minutos
  maxLoginAttempts: number;
}

export interface SettingsState {
  theme: Theme;
  language: Language;
  notifications: NotificationSettings;
  security: SecuritySettings;
  isLoading: boolean;
  error: string | null;
  lastUpdated: string | null;
}

// Estado inicial
const initialState: SettingsState = {
  theme: 'system',
  language: 'pt-BR',
  notifications: {
    pushEnabled: true,
    emailEnabled: true,
    smsEnabled: false,
    transactionAlerts: true,
    securityAlerts: true,
    marketingAlerts: false,
  },
  security: {
    biometricEnabled: false,
    pinEnabled: false,
    twoFactorEnabled: false,
    sessionTimeout: 30,
    maxLoginAttempts: 5,
  },
  isLoading: false,
  error: null,
  lastUpdated: null,
};

// Thunks assíncronos
export const loadSettings = createAsyncThunk(
  'settings/loadSettings',
  async (_, { rejectWithValue }) => {
    try {
      // Simula carregamento das configurações
      const response = await new Promise<Partial<SettingsState>>((resolve) => {
        setTimeout(() => {
          resolve({
            theme: 'light',
            language: 'pt-BR',
            notifications: {
              pushEnabled: true,
              emailEnabled: true,
              smsEnabled: false,
              transactionAlerts: true,
              securityAlerts: true,
              marketingAlerts: false,
            },
            security: {
              biometricEnabled: false,
              pinEnabled: false,
              twoFactorEnabled: false,
              sessionTimeout: 30,
              maxLoginAttempts: 5,
            },
          });
        }, 500);
      });
      
      return response;
    } catch (error) {
      return rejectWithValue('Erro ao carregar configurações');
    }
  }
);

export const saveSettings = createAsyncThunk(
  'settings/saveSettings',
  async (settings: Partial<SettingsState>, { rejectWithValue }) => {
    try {
      // Simula salvamento das configurações
      await new Promise<void>((resolve) => setTimeout(resolve, 800));
      return settings;
    } catch (error) {
      return rejectWithValue('Erro ao salvar configurações');
    }
  }
);

// Slice
const settingsSlice = createSlice({
  name: 'settings',
  initialState,
  reducers: {
    // Ações síncronas
    setTheme: (state, action: PayloadAction<Theme>) => {
      state.theme = action.payload;
      state.lastUpdated = new Date().toISOString();
    },
    
    setLanguage: (state, action: PayloadAction<Language>) => {
      state.language = action.payload;
      state.lastUpdated = new Date().toISOString();
    },
    
    updateNotificationSettings: (state, action: PayloadAction<Partial<NotificationSettings>>) => {
      state.notifications = { ...state.notifications, ...action.payload };
      state.lastUpdated = new Date().toISOString();
    },
    
    updateSecuritySettings: (state, action: PayloadAction<Partial<SecuritySettings>>) => {
      state.security = { ...state.security, ...action.payload };
      state.lastUpdated = new Date().toISOString();
    },
    
    toggleNotification: (state, action: PayloadAction<keyof NotificationSettings>) => {
      const key = action.payload;
      state.notifications[key] = !state.notifications[key];
      state.lastUpdated = new Date().toISOString();
    },
    
    toggleSecurityFeature: (state, action: PayloadAction<keyof SecuritySettings>) => {
      const key = action.payload;
      if (typeof state.security[key] === 'boolean') {
        (state.security[key] as boolean) = !(state.security[key] as boolean);
        state.lastUpdated = new Date().toISOString();
      }
    },
    
    setSessionTimeout: (state, action: PayloadAction<number>) => {
      state.security.sessionTimeout = action.payload;
      state.lastUpdated = new Date().toISOString();
    },
    
    setMaxLoginAttempts: (state, action: PayloadAction<number>) => {
      state.security.maxLoginAttempts = action.payload;
      state.lastUpdated = new Date().toISOString();
    },
    
    resetToDefaults: (state) => {
      state.theme = 'system';
      state.language = 'pt-BR';
      state.notifications = {
        pushEnabled: true,
        emailEnabled: true,
        smsEnabled: false,
        transactionAlerts: true,
        securityAlerts: true,
        marketingAlerts: false,
      };
      state.security = {
        biometricEnabled: false,
        pinEnabled: false,
        twoFactorEnabled: false,
        sessionTimeout: 30,
        maxLoginAttempts: 5,
      };
      state.lastUpdated = new Date().toISOString();
    },
    
    clearError: (state) => {
      state.error = null;
    },
    
    setError: (state, action: PayloadAction<string>) => {
      state.error = action.payload;
    },
  },
  
  extraReducers: (builder) => {
    // Carregar configurações
    builder
      .addCase(loadSettings.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(loadSettings.fulfilled, (state, action) => {
        state.isLoading = false;
        if (action.payload.theme) state.theme = action.payload.theme;
        if (action.payload.language) state.language = action.payload.language;
        if (action.payload.notifications) state.notifications = { ...state.notifications, ...action.payload.notifications };
        if (action.payload.security) state.security = { ...state.security, ...action.payload.security };
        state.lastUpdated = new Date().toISOString();
      })
      .addCase(loadSettings.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });
    
    // Salvar configurações
    builder
      .addCase(saveSettings.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(saveSettings.fulfilled, (state, action) => {
        state.isLoading = false;
        if (action.payload.theme) state.theme = action.payload.theme;
        if (action.payload.language) state.language = action.payload.language;
        if (action.payload.notifications) state.notifications = { ...state.notifications, ...action.payload.notifications };
        if (action.payload.security) state.security = { ...state.security, ...action.payload.security };
        state.lastUpdated = new Date().toISOString();
      })
      .addCase(saveSettings.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });
  },
});

// Exporta ações
export const {
  setTheme,
  setLanguage,
  updateNotificationSettings,
  updateSecuritySettings,
  toggleNotification,
  toggleSecurityFeature,
  setSessionTimeout,
  setMaxLoginAttempts,
  resetToDefaults,
  clearError,
  setError,
} = settingsSlice.actions;

// Exporta reducer
export default settingsSlice.reducer;

// Seletores
export const selectTheme = (state: { settings: SettingsState }) => state.settings.theme;
export const selectLanguage = (state: { settings: SettingsState }) => state.settings.language;
export const selectNotifications = (state: { settings: SettingsState }) => state.settings.notifications;
export const selectSecurity = (state: { settings: SettingsState }) => state.settings.security;
export const selectIsLoading = (state: { settings: SettingsState }) => state.settings.isLoading;
export const selectError = (state: { settings: SettingsState }) => state.settings.error;
export const selectLastUpdated = (state: { settings: SettingsState }) => state.settings.lastUpdated;

// Seletores computados
export const selectIsDarkMode = (state: { settings: SettingsState }) => {
  const theme = state.settings.theme;
  if (theme === 'system') {
    // Aqui você pode implementar a lógica para detectar o tema do sistema
    return false; // Por enquanto, retorna false
  }
  return theme === 'dark';
};

export const selectActiveNotifications = (state: { settings: SettingsState }) => {
  const notifications = state.settings.notifications;
  return Object.values(notifications).filter(Boolean).length;
};
