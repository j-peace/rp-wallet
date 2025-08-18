// Exporta todas as slices
export { default as authReducer } from './authSlice';
export { default as walletReducer } from './walletSlice';
export { default as settingsReducer } from './settingsSlice';
export { default as uiReducer } from './uiSlice';

// Exporta ações da slice de autenticação
export {
  loginUser,
  logoutUser,
  checkBiometricAuth,
  setUser,
  clearUser,
  setToken,
  setBiometricEnabled,
  setPinSet,
  incrementLoginAttempts,
  resetLoginAttempts,
  clearError,
  setError,
} from './authSlice';

// Exporta ações da slice da carteira
export {
  fetchBalance,
  fetchTransactions,
  addTransaction,
  setBalance,
  addLocalTransaction,
  updateTransactionStatus,
  clearTransactions,
} from './walletSlice';

// Exporta ações da slice de configurações
export {
  loadSettings,
  saveSettings,
  setTheme,
  setLanguage,
  updateNotificationSettings,
  updateSecuritySettings,
  toggleNotification,
  toggleSecurityFeature,
  setSessionTimeout,
  setMaxLoginAttempts,
  resetToDefaults,
} from './settingsSlice';

// Exporta ações da slice de UI
export {
  setLoading,
  openModal,
  closeModal,
  updateModal,
  addToast,
  removeToast,
  clearToasts,
  setCurrentRoute,
  setNavigating,
  clearNavigationStack,
  goBack,
  toggleSidebar,
  setSidebarOpen,
  toggleBottomSheet,
  setBottomSheetOpen,
  setKeyboardVisible,
  setNetworkStatus,
  setAppState,
  resetUI,
} from './uiSlice';

// Exporta tipos
export type {
  User,
  AuthState,
  Transaction,
  WalletState,
  Theme,
  Language,
  NotificationSettings,
  SecuritySettings,
  SettingsState,
  ModalType,
  ModalState,
  ToastState,
  NavigationState,
  UIState,
} from './authSlice';
export type { Transaction, WalletState } from './walletSlice';
export type { Theme, Language, NotificationSettings, SecuritySettings, SettingsState } from './settingsSlice';
export type { ModalType, ModalState, ToastState, NavigationState, UIState } from './uiSlice';

// Exporta seletores
export {
  selectUser,
  selectIsAuthenticated,
  selectIsLoading as selectAuthLoading,
  selectError as selectAuthError,
  selectToken,
  selectBiometricEnabled,
  selectPinSet,
  selectLoginAttempts,
} from './authSlice';

export {
  selectBalance,
  selectTransactions,
  selectIsLoading as selectWalletLoading,
  selectError as selectWalletError,
  selectLastSync,
  selectPendingTransactions,
  selectCompletedTransactions,
  selectTotalCredits,
  selectTotalDebits,
} from './walletSlice';

export {
  selectTheme,
  selectLanguage,
  selectNotifications,
  selectSecurity,
  selectIsLoading as selectSettingsLoading,
  selectError as selectSettingsError,
  selectLastUpdated,
  selectIsDarkMode,
  selectActiveNotifications,
} from './settingsSlice';

export {
  selectIsLoading as selectUILoading,
  selectLoadingText,
  selectModal,
  selectToasts,
  selectNavigation,
  selectSidebarOpen,
  selectBottomSheetOpen,
  selectKeyboardVisible,
  selectNetworkStatus,
  selectAppState,
  selectIsOnline,
  selectIsOffline,
  selectIsConnecting,
  selectIsAppActive,
  selectIsAppBackground,
} from './uiSlice';

// Exporta helpers
export {
  createSuccessToast,
  createErrorToast,
  createWarningToast,
  createInfoToast,
} from './uiSlice';
