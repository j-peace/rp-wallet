import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { ActivityIndicator, View } from 'react-native';
import { Text } from 'react-native-gesture-handler';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';

import PinSetupScreen from './src/screens/PinSetupScreen';
import BiometricAuthScreen from './src/screens/BiometricAuthScreen';
import BalanceScreen from './src/screens/BalanceScreen';
import TransactionsScreen from './src/screens/TransactionsScreen';
import TransactionDetailScreen from './src/screens/TransactionDetailScreen';
import ProtectedRoute from './src/components/ProtectedRoute';
import { store, persistor } from './src/store';
import { useAuth, useUI } from './src/store/hooks';
import { loginUser, logoutUser, checkBiometricAuth } from './src/store/slices/authSlice';
import { loadSettings } from './src/store/slices/settingsSlice';
import { fetchBalance, fetchTransactions } from './src/store/slices/walletSlice';
import { setLoading, addToast } from './src/store/slices/uiSlice';
import { useAppDispatch } from './src/store/hooks';

export type RootStackParamList = {
  PinSetup: undefined;
  BiometricAuth: undefined;
  Balance: undefined;
  Transactions: undefined;
  TransactionDetail: { transactionId: string };
};

const Stack = createStackNavigator<RootStackParamList>();

// Componente que usa os hooks do Redux
function AppContent(): React.JSX.Element {
  const { isAuthenticated, pinSet, isLoading } = useAuth();
  const { isLoading: uiLoading } = useUI();
  const dispatch = useAppDispatch();
  const [isPersistReady, setIsPersistReady] = useState(false);

  useEffect(() => {
    const initializeApp = async () => {
      try {
        // Carrega configurações
        await dispatch(loadSettings());
        
        // Verifica biometria
        await dispatch(checkBiometricAuth());
        
        // Se estiver autenticado, carrega dados da carteira
        if (isAuthenticated) {
          await dispatch(fetchBalance());
          await dispatch(fetchTransactions());
        }
      } catch (error) {
        console.error('Erro ao inicializar aplicação:', error);
        dispatch(addToast({
          type: 'error',
          title: 'Erro',
          message: 'Falha ao inicializar aplicação',
          duration: 5000,
        }));
      }
    };

    // Aguarda um pequeno delay para garantir que o redux-persist foi reidratado
    const timer = setTimeout(() => {
      initializeApp();
      setIsPersistReady(true);
    }, 1000);

    return () => clearTimeout(timer);
  }, [isAuthenticated, dispatch]);

  // Determina a rota inicial baseada no estado
  const getInitialRoute = () => {
    if (!isPersistReady) {
      return 'PinSetup'; // Rota padrão enquanto carrega
    }
    
    if (!pinSet) {
      return 'PinSetup';
    }
    
    if (!isAuthenticated) {
      return 'BiometricAuth';
    }
    
    return 'Balance';
  };

  const initialRoute = getInitialRoute();

  // Aguarda o carregamento estar pronto
  if (isLoading || uiLoading || !isPersistReady) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#2ecc71" />
        <Text>Carregando...</Text>
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName={initialRoute}
        screenOptions={{
          headerShown: true,
        }}
      >
        
        <Stack.Screen
          name="PinSetup"
          component={PinSetupScreen}
          options={{
            title: 'Configurar PIN',
            headerShown: false,
          }}
        />
        
        <Stack.Screen
          name="BiometricAuth"
          component={BiometricAuthScreen}
          options={{
            title: 'Autenticação',
            headerShown: false,
          }}
        />
        
        <Stack.Screen
          name="Balance"
          options={{ 
            title: 'Saldo',
            headerShown: isAuthenticated,
          }}
        >
          {(props: any) => (
            <ProtectedRoute isAuthenticated={isAuthenticated}>
              <BalanceScreen {...props} />
            </ProtectedRoute>
          )}
        </Stack.Screen>
        
        <Stack.Screen
          name="Transactions"
          options={{ 
            title: 'Transações',
            headerShown: isAuthenticated,
          }}
        >
          {(props: any) => (
            <ProtectedRoute isAuthenticated={isAuthenticated}>
              <TransactionsScreen {...props} />
            </ProtectedRoute>
          )}
        </Stack.Screen>
        
        <Stack.Screen
          name="TransactionDetail"
          options={{ 
            title: 'Detalhes',
            headerShown: isAuthenticated,
          }}
        >
          {(props: any) => (
            <ProtectedRoute isAuthenticated={isAuthenticated}>
              <TransactionDetailScreen {...props} />
            </ProtectedRoute>
          )}
        </Stack.Screen>
      </Stack.Navigator>
    </NavigationContainer>
  );
}

// Componente principal que envolve tudo com o Provider do Redux
function App(): React.JSX.Element {
  return (
    <Provider store={store}>
      <PersistGate 
        loading={
          <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
            <ActivityIndicator size="large" color="#2ecc71" />
            <Text>Carregando persistência...</Text>
          </View>
        } 
        persistor={persistor}
      >
        <AppContent />
      </PersistGate>
    </Provider>
  );
}

export default App;
