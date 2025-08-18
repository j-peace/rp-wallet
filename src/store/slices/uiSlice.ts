import { createSlice, PayloadAction } from '@reduxjs/toolkit';

// Tipos
export type ModalType = 'confirm' | 'alert' | 'form' | 'loading' | null;

export interface ModalState {
  isOpen: boolean;
  type: ModalType;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  onConfirm?: () => void;
  onCancel?: () => void;
}

export interface ToastState {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message: string;
  duration: number;
  timestamp: number;
}

export interface NavigationState {
  currentRoute: string;
  previousRoute: string | null;
  navigationStack: string[];
  isNavigating: boolean;
}

export interface UIState {
  isLoading: boolean;
  loadingText: string;
  modal: ModalState;
  toasts: ToastState[];
  navigation: NavigationState;
  sidebarOpen: boolean;
  bottomSheetOpen: boolean;
  keyboardVisible: boolean;
  networkStatus: 'online' | 'offline' | 'connecting';
  appState: 'active' | 'background' | 'inactive';
}

// Estado inicial
const initialState: UIState = {
  isLoading: false,
  loadingText: 'Carregando...',
  modal: {
    isOpen: false,
    type: null,
    title: '',
    message: '',
    confirmText: 'Confirmar',
    cancelText: 'Cancelar',
  },
  toasts: [],
  navigation: {
    currentRoute: '',
    previousRoute: null,
    navigationStack: [],
    isNavigating: false,
  },
  sidebarOpen: false,
  bottomSheetOpen: false,
  keyboardVisible: false,
  networkStatus: 'online',
  appState: 'active',
};

// Slice
const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    // Loading
    setLoading: (state, action: PayloadAction<{ isLoading: boolean; text?: string }>) => {
      state.isLoading = action.payload.isLoading;
      if (action.payload.text) {
        state.loadingText = action.payload.text;
      }
    },
    
    // Modal
    openModal: (state, action: PayloadAction<Omit<ModalState, 'isOpen'>>) => {
      state.modal = {
        ...action.payload,
        isOpen: true,
      };
    },
    
    closeModal: (state) => {
      state.modal.isOpen = false;
      state.modal.type = null;
      state.modal.title = '';
      state.modal.message = '';
      state.modal.onConfirm = undefined;
      state.modal.onCancel = undefined;
    },
    
    updateModal: (state, action: PayloadAction<Partial<ModalState>>) => {
      state.modal = { ...state.modal, ...action.payload };
    },
    
    // Toast
    addToast: (state, action: PayloadAction<Omit<ToastState, 'id' | 'timestamp'>>) => {
      const toast: ToastState = {
        ...action.payload,
        id: Date.now().toString(),
        timestamp: Date.now(),
      };
      state.toasts.push(toast);
    },
    
    removeToast: (state, action: PayloadAction<string>) => {
      state.toasts = state.toasts.filter(toast => toast.id !== action.payload);
    },
    
    clearToasts: (state) => {
      state.toasts = [];
    },
    
    // Navegação
    setCurrentRoute: (state, action: PayloadAction<string>) => {
      if (state.navigation.currentRoute !== action.payload) {
        state.navigation.previousRoute = state.navigation.currentRoute;
        state.navigation.currentRoute = action.payload;
        state.navigation.navigationStack.push(action.payload);
      }
    },
    
    setNavigating: (state, action: PayloadAction<boolean>) => {
      state.navigation.isNavigating = action.payload;
    },
    
    clearNavigationStack: (state) => {
      state.navigation.navigationStack = [];
    },
    
    goBack: (state) => {
      if (state.navigation.navigationStack.length > 1) {
        state.navigation.navigationStack.pop();
        const previousRoute = state.navigation.navigationStack[state.navigation.navigationStack.length - 1];
        if (previousRoute) {
          state.navigation.currentRoute = previousRoute;
        }
      }
    },
    
    // Sidebar e Bottom Sheet
    toggleSidebar: (state) => {
      state.sidebarOpen = !state.sidebarOpen;
    },
    
    setSidebarOpen: (state, action: PayloadAction<boolean>) => {
      state.sidebarOpen = action.payload;
    },
    
    toggleBottomSheet: (state) => {
      state.bottomSheetOpen = !state.bottomSheetOpen;
    },
    
    setBottomSheetOpen: (state, action: PayloadAction<boolean>) => {
      state.bottomSheetOpen = action.payload;
    },
    
    // Teclado
    setKeyboardVisible: (state, action: PayloadAction<boolean>) => {
      state.keyboardVisible = action.payload;
    },
    
    // Status da rede
    setNetworkStatus: (state, action: PayloadAction<'online' | 'offline' | 'connecting'>) => {
      state.networkStatus = action.payload;
    },
    
    // Estado do app
    setAppState: (state, action: PayloadAction<'active' | 'background' | 'inactive'>) => {
      state.appState = action.payload;
    },
    
    // Utilitários
    resetUI: (state) => {
      state.isLoading = false;
      state.loadingText = 'Carregando...';
      state.modal = initialState.modal;
      state.toasts = [];
      state.sidebarOpen = false;
      state.bottomSheetOpen = false;
      state.keyboardVisible = false;
    },
  },
});

// Exporta ações
export const {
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
} = uiSlice.actions;

// Exporta reducer
export default uiSlice.reducer;

// Seletores
export const selectIsLoading = (state: { ui: UIState }) => state.ui.isLoading;
export const selectLoadingText = (state: { ui: UIState }) => state.ui.loadingText;
export const selectModal = (state: { ui: UIState }) => state.ui.modal;
export const selectToasts = (state: { ui: UIState }) => state.ui.toasts;
export const selectNavigation = (state: { ui: UIState }) => state.ui.navigation;
export const selectSidebarOpen = (state: { ui: UIState }) => state.ui.sidebarOpen;
export const selectBottomSheetOpen = (state: { ui: UIState }) => state.ui.bottomSheetOpen;
export const selectKeyboardVisible = (state: { ui: UIState }) => state.ui.keyboardVisible;
export const selectNetworkStatus = (state: { ui: UIState }) => state.ui.networkStatus;
export const selectAppState = (state: { ui: UIState }) => state.ui.appState;

// Seletores computados
export const selectIsOnline = (state: { ui: UIState }) => state.ui.networkStatus === 'online';
export const selectIsOffline = (state: { ui: UIState }) => state.ui.networkStatus === 'offline';
export const selectIsConnecting = (state: { ui: UIState }) => state.ui.networkStatus === 'connecting';
export const selectIsAppActive = (state: { ui: UIState }) => state.ui.appState === 'active';
export const selectIsAppBackground = (state: { ui: UIState }) => state.ui.appState === 'background';

// Helpers para criar toasts rapidamente
export const createSuccessToast = (title: string, message: string) => ({
  type: 'success' as const,
  title,
  message,
  duration: 3000,
});

export const createErrorToast = (title: string, message: string) => ({
  type: 'error' as const,
  title,
  message,
  duration: 5000,
});

export const createWarningToast = (title: string, message: string) => ({
  type: 'warning' as const,
  title,
  message,
  duration: 4000,
});

export const createInfoToast = (title: string, message: string) => ({
  type: 'info' as const,
  title,
  message,
  duration: 3000,
});
