import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { ActivityIndicator, View } from 'react-native';
import { Text } from 'react-native-gesture-handler';

import PinSetupScreen from './src/screens/PinSetupScreen';
import BiometricAuthScreen from './src/screens/BiometricAuthScreen';
import BalanceScreen from './src/screens/BalanceScreen';
import TransactionsScreen from './src/screens/TransactionsScreen';
import TransactionDetailScreen from './src/screens/TransactionDetailScreen';
import ProtectedRoute from './src/components/ProtectedRoute';
import { authService } from './src/services/authService';
import { AuthState } from './src/types';

export type RootStackParamList = {
  PinSetup: undefined;
  BiometricAuth: undefined;
  Balance: undefined;
  Transactions: undefined;
  TransactionDetail: { transactionId: string };
};

const Stack = createStackNavigator<RootStackParamList>();

function App(): React.JSX.Element {
  const [authState, setAuthState] = useState<AuthState>({
    isAuthenticated: false,
    isPinSet: false,
    user: null,
  });
  const [isInitializing, setIsInitializing] = useState(true);

  useEffect(() => {
    const initializeAuth = async () => {
      try {
        await authService.initialize();
        const currentState = authService.getAuthState();
        setAuthState(currentState);
      } catch (error) {
        console.error('Erro ao inicializar autenticação:', error);
      } finally {
        setIsInitializing(false);
      }
    };

    initializeAuth();

    const unsubscribe = authService.addListener((newState) => {
      setAuthState(newState);
    });

    return unsubscribe;
  }, []);

  if (isInitializing) {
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
        initialRouteName={
          !authState.isPinSet
            ? 'PinSetup'
            : !authState.isAuthenticated
            ? 'BiometricAuth'
            : 'Balance'
        }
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
            headerShown: authState.isAuthenticated,
          }}
        >
          {(props: any) => (
            <ProtectedRoute isAuthenticated={authState.isAuthenticated}>
              <BalanceScreen {...props} />
            </ProtectedRoute>
          )}
        </Stack.Screen>
        
        <Stack.Screen
          name="Transactions"
          options={{ 
            title: 'Transações',
            headerShown: authState.isAuthenticated,
          }}
        >
          {(props: any) => (
            <ProtectedRoute isAuthenticated={authState.isAuthenticated}>
              <TransactionsScreen {...props} />
            </ProtectedRoute>
          )}
        </Stack.Screen>
        
        <Stack.Screen
          name="TransactionDetail"
          options={{ 
            title: 'Detalhes',
            headerShown: authState.isAuthenticated,
          }}
        >
          {(props: any) => (
            <ProtectedRoute isAuthenticated={authState.isAuthenticated}>
              <TransactionDetailScreen {...props} />
            </ProtectedRoute>
          )}
        </Stack.Screen>
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default App;
