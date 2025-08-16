import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { BalanceScreen } from './src/screens/BalanceScreen';
import { TransactionsScreen } from './src/screens/TransactionsScreen';
import { TransactionDetailScreen } from './src/screens/TransactionDetailScreen';

export type RootStackParamList = {
  Balance: undefined;
  Transactions: undefined;
  TransactionDetail: { transactionId: string };
};

const Stack = createStackNavigator<RootStackParamList>();

function App(): React.JSX.Element {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Balance">
        <Stack.Screen 
          name="Balance" 
          component={BalanceScreen} 
          options={{ title: 'Saldo' }}
        />
        <Stack.Screen 
          name="Transactions" 
          component={TransactionsScreen} 
          options={{ title: 'Transações' }}
        />
        <Stack.Screen 
          name="TransactionDetail" 
          component={TransactionDetailScreen} 
          options={{ title: 'Detalhes' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default App;
