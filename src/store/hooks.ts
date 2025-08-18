import { useDispatch, useSelector, TypedUseSelectorHook } from 'react-redux';
import type { RootState, AppDispatch } from './index';

// Hooks tipados para usar no projeto
export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;

// Hooks específicos para cada slice
export const useAuth = () => useAppSelector((state) => state.auth);
export const useWallet = () => useAppSelector((state) => state.wallet);
export const useSettings = () => useAppSelector((state) => state.settings);
export const useUI = () => useAppSelector((state) => state.ui);

// Hooks para seletores específicos
export const useUser = () => useAppSelector((state) => state.auth.user);
export const useIsAuthenticated = () => useAppSelector((state) => state.auth.isAuthenticated);
export const useAuthLoading = () => useAppSelector((state) => state.auth.isLoading);
export const useAuthError = () => useAppSelector((state) => state.auth.error);
export const useToken = () => useAppSelector((state) => state.auth.token);
export const useBiometricEnabled = () => useAppSelector((state) => state.auth.biometricEnabled);
export const usePinSet = () => useAppSelector((state) => state.auth.pinSet);

export const useBalance = () => useAppSelector((state) => state.wallet.balance);
export const useTransactions = () => useAppSelector((state) => state.wallet.transactions);
export const useWalletLoading = () => useAppSelector((state) => state.wallet.isLoading);
export const useWalletError = () => useAppSelector((state) => state.wallet.error);
export const useLastSync = () => useAppSelector((state) => state.wallet.lastSync);
export const usePendingTransactions = () => useAppSelector((state) => state.wallet.pendingTransactions);

export const useTheme = () => useAppSelector((state) => state.settings.theme);
export const useLanguage = () => useAppSelector((state) => state.settings.language);
export const useNotifications = () => useAppSelector((state) => state.settings.notifications);
export const useSecurity = () => useAppSelector((state) => state.settings.security);
export const useSettingsLoading = () => useAppSelector((state) => state.settings.isLoading);
export const useSettingsError = () => useAppSelector((state) => state.settings.error);

export const useUILoading = () => useAppSelector((state) => state.ui.isLoading);
export const useLoadingText = () => useAppSelector((state) => state.ui.loadingText);
export const useModal = () => useAppSelector((state) => state.ui.modal);
export const useToasts = () => useAppSelector((state) => state.ui.toasts);
export const useNavigation = () => useAppSelector((state) => state.ui.navigation);
export const useSidebarOpen = () => useAppSelector((state) => state.ui.sidebarOpen);
export const useBottomSheetOpen = () => useAppSelector((state) => state.ui.bottomSheetOpen);
export const useKeyboardVisible = () => useAppSelector((state) => state.ui.keyboardVisible);
export const useNetworkStatus = () => useAppSelector((state) => state.ui.networkStatus);
export const useAppState = () => useAppSelector((state) => state.ui.appState);

// Hooks para seletores computados
export const useIsDarkMode = () => useAppSelector((state) => {
  const theme = state.settings.theme;
  if (theme === 'system') {
    // Aqui você pode implementar a lógica para detectar o tema do sistema
    return false; // Por enquanto, retorna false
  }
  return theme === 'dark';
});

export const useActiveNotifications = () => useAppSelector((state) => {
  const notifications = state.settings.notifications;
  return Object.values(notifications).filter(Boolean).length;
});

export const useIsOnline = () => useAppSelector((state) => state.ui.networkStatus === 'online');
export const useIsOffline = () => useAppSelector((state) => state.ui.networkStatus === 'offline');
export const useIsConnecting = () => useAppSelector((state) => state.ui.networkStatus === 'connecting');
export const useIsAppActive = () => useAppSelector((state) => state.ui.appState === 'active');
export const useIsAppBackground = () => useAppSelector((state) => state.ui.appState === 'background');

export const useCompletedTransactions = () => useAppSelector((state) => 
  state.wallet.transactions.filter(t => t.status === 'completed')
);

export const useTotalCredits = () => useAppSelector((state) => 
  state.wallet.transactions
    .filter(t => t.type === 'credit' && t.status === 'completed')
    .reduce((sum, t) => sum + t.amount, 0)
);

export const useTotalDebits = () => useAppSelector((state) => 
  state.wallet.transactions
    .filter(t => t.type === 'debit' && t.status === 'completed')
    .reduce((sum, t) => sum + t.amount, 0)
);

// Hook para verificar se há erros em qualquer slice
export const useHasErrors = () => useAppSelector((state) => 
  !!(state.auth.error || state.wallet.error || state.settings.error)
);

// Hook para verificar se há loading em qualquer slice
export const useIsAnyLoading = () => useAppSelector((state) => 
  state.auth.isLoading || state.wallet.isLoading || state.settings.isLoading || state.ui.isLoading
);

// Hook para obter o primeiro erro disponível
export const useFirstError = () => useAppSelector((state) => 
  state.auth.error || state.wallet.error || state.settings.error || null
);
