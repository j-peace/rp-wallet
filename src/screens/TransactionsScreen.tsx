import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { Transaction, RootStackParamList } from '../types';
import { apiService } from '../services/api';
import { analyticsService } from '../services/analyticsService';

type NavigationProp = StackNavigationProp<RootStackParamList, 'Transactions'>;

const TransactionsScreen = () => {
  const navigation = useNavigation<NavigationProp>();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTransactions();
    
    // Rastreia navegação para a tela de transações
    analyticsService.trackNavigation({
      toScreen: 'Transactions',
      navigationMethod: 'button',
    });
  }, []);

  const loadTransactions = async () => {
    try {
      const data = await apiService.getTransactions();
      setTransactions(data);
      
      // Rastreia transações carregadas
      data.forEach((transaction: Transaction) => {
        analyticsService.trackTransaction({
          transactionId: transaction.id,
          transactionType: transaction.type,
          amount: transaction.amount,
          currency: transaction.currency,
          status: transaction.status,
          description: transaction.description,
          accountNumber: 'ACC123456789', // Exemplo
        });
      });
    } catch (error) {
      console.error('Erro ao carregar transações:', error);
      
      // Rastreia erro no carregamento
      analyticsService.trackError({
        errorType: 'api',
        errorCode: 'TRANSACTIONS_LOAD_ERROR',
        errorMessage: 'Erro ao carregar transações',
        screenName: 'Transactions',
        userAction: 'load_transactions',
      });
    } finally {
      setLoading(false);
    }
  };

  const renderTransaction = ({ item }: { item: Transaction }) => (
    <TouchableOpacity
      style={styles.transactionItem}
      onPress={() => {
        // Rastreia seleção de transação
        analyticsService.trackCustomEvent('transaction_selected', {
          transactionId: item.id,
          transactionType: item.type,
          amount: item.amount,
          currency: item.currency,
        });
        
        navigation.navigate('TransactionDetail', { transactionId: item.id });
      }}
    >
      <View style={styles.transactionHeader}>
        <Text style={styles.transactionType}>{item.type}</Text>
        <Text style={[styles.amount, { color: item.type === 'credit' ? '#2ecc71' : '#e74c3c' }]}>
          {item.currency} {item.amount.toFixed(2)}
        </Text>
      </View>
      <Text style={styles.description}>{item.description}</Text>
      <Text style={styles.date}>{new Date(item.date).toLocaleDateString('pt-BR')}</Text>
      <Text style={[styles.status, { color: item.status === 'completed' ? '#2ecc71' : item.status === 'pending' ? '#f39c12' : '#e74c3c' }]}>
        {item.status}
      </Text>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#0000ff" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={transactions}
        renderItem={renderTransaction}
        keyExtractor={(item) => item.id}
        style={styles.list}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  list: {
    flex: 1,
  },
  transactionItem: {
    backgroundColor: 'white',
    padding: 16,
    marginHorizontal: 16,
    marginVertical: 8,
    borderRadius: 8,
    elevation: 2,
  },
  transactionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  transactionType: {
    fontSize: 16,
    fontWeight: 'bold',
    textTransform: 'capitalize',
  },
  amount: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  description: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  date: {
    fontSize: 12,
    color: '#999',
    marginBottom: 4,
  },
  status: {
    fontSize: 12,
    fontWeight: 'bold',
  },
});

export default TransactionsScreen;
