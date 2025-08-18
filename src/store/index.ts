import { configureStore } from '@reduxjs/toolkit';
import { persistStore, persistReducer } from 'redux-persist';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { combineReducers } from 'redux';

// Import slices
import authReducer from './slices/authSlice';
import walletReducer from './slices/walletSlice';
import settingsReducer from './slices/settingsSlice';
import uiReducer from './slices/uiSlice';

// Configuração do persist
const persistConfig = {
  key: 'root',
  storage: AsyncStorage,
  whitelist: ['auth', 'settings'], // Só persiste auth e settings
  blacklist: ['ui', 'wallet'] // Não persiste dados temporários
};

// Combina todos os reducers
const rootReducer = combineReducers({
  auth: authReducer,
  wallet: walletReducer,
  settings: settingsReducer,
  ui: uiReducer,
});

// Aplica persist ao root reducer
const persistedReducer = persistReducer(persistConfig, rootReducer);

// Configura a store
export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['persist/PERSIST', 'persist/REHYDRATE'],
      },
    }),
  devTools: __DEV__, // Habilita Redux DevTools apenas em desenvolvimento
});

// Cria o persistor
export const persistor = persistStore(store);

// Tipos para TypeScript
export type RootState = ReturnType<typeof rootReducer>;
export type AppDispatch = typeof store.dispatch;

// Hooks tipados para usar no projeto
export type AppState = RootState;
