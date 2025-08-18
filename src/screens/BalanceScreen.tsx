import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../../App';
import { Balance, User, Transaction } from '../types';
import { useAppDispatch } from '../store/hooks';
import { logoutUser } from '../store/slices/authSlice';
import { apiService } from '../services/api';
import { languageService, LanguageInfo } from '../services/languageService';
import { analyticsService } from '../services/analyticsService';

type NavigationProp = StackNavigationProp<RootStackParamList, 'Balance'>;

const BalanceScreen = () => {
  const navigation = useNavigation<NavigationProp>();
  const dispatch = useAppDispatch();
  const [balance, setBalance] = useState<Balance | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [languageInfo, setLanguageInfo] = useState<LanguageInfo | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadData();
    // Rastreia navegação para a tela de saldo
    analyticsService.trackNavigation({
      toScreen: 'Balance',
      navigationMethod: 'button',
    });
  }, []);

  const loadData = async () => {
    if (loading) return;

    setLoading(true);

    try {
      // Load balance
      const balanceData = await apiService.getBalance();
      setBalance(balanceData);

      // Load transactions
      const transactionsData = await apiService.getTransactions();
      setTransactions(transactionsData);

      // Load language info
      const langInfo = await languageService.getDeviceLanguage();
      setLanguageInfo(langInfo);

      const mockUser: User = {
        id: '1',
        name: 'Usuário Demo',
        email: 'demo@example.com',
        accountNumber: 'ACC123456789',
      };
      setUser(mockUser);
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível carregar os dados.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    Alert.alert(
      'Confirmar Logout',
      'Tem certeza que deseja sair?',
      [
        {
          text: 'Cancelar',
          style: 'cancel',
        },
        {
          text: 'Sair',
          style: 'destructive',
          onPress: async () => {
            try {
              await dispatch(logoutUser());
              
              navigation.reset({
                index: 0,
                routes: [{ name: 'BiometricAuth' }],
              });
            } catch (error) {
              console.error('❌ ERRO NO LOGOUT:', error);
              Alert.alert('Erro', 'Não foi possível fazer logout. Tente novamente.');
            }
          },
        },
      ]
    );
  };

  const handleViewTransactions = () => {
    navigation.navigate('Transactions');
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#2ecc71" />
        <Text style={styles.loadingText}>Carregando...</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
    >
      <View style={styles.header}>
        <Text style={styles.welcomeText}>Bem-vindo,</Text>
        <Text style={styles.userName}>{user?.name || 'Usuário'}</Text>
        {languageInfo && (
          <View style={styles.languageInfo}>
            <Text style={styles.languageText}>
              {languageService.getLanguageMessage(languageInfo)}
            </Text>
          </View>
        )}
        <Text style={styles.accountNumber}>
          Conta: {user?.accountNumber || 'N/A'}
        </Text>
      </View>

      <View style={styles.balanceCard}>
        <Text style={styles.balanceTitle}>Saldo Disponível</Text>
        <Text style={styles.balanceAmount}>
          {balance?.currency} {balance?.balance?.toFixed(2)}
        </Text>
      </View>

   
      <TouchableOpacity
        style={styles.actionButton}
        onPress={handleViewTransactions}
      >
        <Text style={styles.actionButtonText}>Ver Todas as Transações</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Text style={styles.logoutButtonText}>Sair</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  contentContainer: {
    flexGrow: 1,
    padding: 20,
  },
  header: {
    alignItems: 'center',
    marginBottom: 30,
    marginTop: 20,
  },
  welcomeText: {
    fontSize: 18,
    color: '#666',
    marginBottom: 5,
  },
  userName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  accountNumber: {
    fontSize: 14,
    color: '#999',
  },
  balanceCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 30,
    alignItems: 'center',
    marginBottom: 30,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  balanceTitle: {
    fontSize: 18,
    color: '#666',
    marginBottom: 15,
  },
  balanceAmount: {
    fontSize: 42,
    fontWeight: 'bold',
    color: '#2ecc71',
  },
  actionButton: {
    backgroundColor: '#3498db',
    borderRadius: 12,
    padding: 18,
    alignItems: 'center',
    marginBottom: 30,
  },
  actionButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '600',
  },
  logoutButton: {
    backgroundColor: '#e74c3c',
    borderRadius: 12,
    padding: 18,
    alignItems: 'center',
    marginTop: 'auto',
  },
  logoutButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '600',
  },
  loadingText: {
    marginTop: 15,
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
  languageInfo: {
    backgroundColor: '#e8f4fd',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    alignItems: 'center',
  },
  languageText: {
    fontSize: 14,
    color: '#2980b9',
    textAlign: 'center',
    fontStyle: 'italic',
  },
});

export default BalanceScreen;
