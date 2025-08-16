import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { useRoute, RouteProp } from '@react-navigation/native';
import { apiService } from '../services/api';
import { Transaction } from '../types';
import { RootStackParamList } from '../../App';

type RoutePropType = RouteProp<RootStackParamList, 'TransactionDetail'>;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  card: {
    backgroundColor: 'white',
    margin: 16,
    padding: 16,
    borderRadius: 8,
    elevation: 2,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  label: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#666',
  },
  value: {
    fontSize: 16,
    color: '#333',
  },
  section: {
    marginTop: 20,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#333',
  },
});

const TransactionDetailScreen = () => {
  const route = useRoute<RoutePropType>();
  const { transactionId } = route.params;
  const [transaction, setTransaction] = useState<Transaction | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTransaction();
  }, [transactionId]);

  const loadTransaction = async () => {
    try {
      const transactions = await apiService.getTransactions();
      const found = transactions.find(
        (t: Transaction) => t.id === transactionId,
      );
      setTransaction(found || null);
    } catch (error) {
      console.error('Erro ao carregar transação:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#0000ff" />
      </View>
    );
  } else if (!transaction) {
    return (
      <View style={styles.container}>
        <Text>Transação não encontrada</Text>
      </View>
    );
  } else {
    return (
      <ScrollView style={styles.container}>
        <View style={styles.card}>
          <Text style={styles.title}>Detalhes da Transação</Text>

          <View style={styles.row}>
            <Text style={styles.label}>Tipo:</Text>
            <Text style={styles.value}>{transaction.type}</Text>
          </View>

          <View style={styles.row}>
            <Text style={styles.label}>Valor:</Text>
            <Text style={styles.value}>
              {transaction.currency} {transaction.amount.toFixed(2)}
            </Text>
          </View>

          <View style={styles.row}>
            <Text style={styles.label}>Status:</Text>
            <Text
              style={[
                styles.value,
                {
                  color:
                    transaction.status === 'completed'
                      ? '#2ecc71'
                      : transaction.status === 'pending'
                      ? '#f39c12'
                      : '#e74c3c',
                },
              ]}
            >
              {transaction.status}
            </Text>
          </View>

          <View style={styles.row}>
            <Text style={styles.label}>Descrição:</Text>
            <Text style={styles.value}>{transaction.description}</Text>
          </View>

          <View style={styles.row}>
            <Text style={styles.label}>Data:</Text>
            <Text style={styles.value}>
              {new Date(transaction.date).toLocaleString('pt-BR')}
            </Text>
          </View>

          {transaction.fee !== undefined && (
            <View style={styles.row}>
              <Text style={styles.label}>Taxa:</Text>
              <Text style={styles.value}>
                {transaction.currency} {transaction.fee.toFixed(2)}
              </Text>
            </View>
          )}

          {transaction.fromAccount && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Conta de Origem</Text>
              <Text style={styles.value}>{transaction.fromAccount.name}</Text>
              <Text style={styles.value}>
                {transaction.fromAccount.accountNumber}
              </Text>
            </View>
          )}

          {transaction.toAccount && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Conta de Destino</Text>
              <Text style={styles.value}>{transaction.toAccount.name}</Text>
              <Text style={styles.value}>
                {transaction.toAccount.accountNumber}
              </Text>
            </View>
          )}

          {transaction.creditCard && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Cartão de Crédito</Text>
              <Text style={styles.value}>{transaction.creditCard.brand}</Text>
              <Text style={styles.value}>
                **** **** **** {transaction.creditCard.number.slice(-4)}
              </Text>
            </View>
          )}
        </View>
      </ScrollView>
    );
  }
};

export default TransactionDetailScreen;
