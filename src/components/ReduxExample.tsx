import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { 
  useUser, 
  useBalance, 
  useTransactions, 
  useTheme,
  useIsAuthenticated 
} from '../store/hooks';
import { 
  loginUser, 
  logoutUser, 
  fetchBalance, 
  fetchTransactions 
} from '../store/slices';
import { 
  setTheme, 
  addToast 
} from '../store/slices';
import { createSuccessToast, createErrorToast } from '../store/slices/uiSlice';

const ReduxExample: React.FC = () => {
  const dispatch = useAppDispatch();
  
  // Usando hooks personalizados
  const user = useUser();
  const balance = useBalance();
  const transactions = useTransactions();
  const theme = useTheme();
  const isAuthenticated = useIsAuthenticated();
  
  // Usando seletores diretos
  const isLoading = useAppSelector((state) => state.auth.isLoading);
  const error = useAppSelector((state) => state.auth.error);

  const handleLogin = async () => {
    try {
      await dispatch(loginUser({
        email: 'teste@exemplo.com',
        password: '123456'
      })).unwrap();
      
      // Mostra toast de sucesso
      dispatch(addToast(createSuccessToast(
        'Login realizado!',
        'Bem-vindo ao RPWallet!'
      )));
      
      // Carrega dados da carteira
      await dispatch(fetchBalance());
      await dispatch(fetchTransactions());
      
    } catch (error) {
      dispatch(addToast(createErrorToast(
        'Erro no login',
        'Verifique suas credenciais'
      )));
    }
  };

  const handleLogout = async () => {
    try {
      await dispatch(logoutUser()).unwrap();
      dispatch(addToast(createSuccessToast(
        'Logout realizado!',
        'Até logo!'
      )));
    } catch (error) {
      dispatch(addToast(createErrorToast(
        'Erro no logout',
        'Tente novamente'
      )));
    }
  };

  const handleThemeToggle = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    dispatch(setTheme(newTheme));
    dispatch(addToast(createInfoToast(
      'Tema alterado',
      `Tema ${newTheme} ativado`
    )));
  };

  const handleRefreshData = async () => {
    try {
      await Promise.all([
        dispatch(fetchBalance()),
        dispatch(fetchTransactions())
      ]);
      
      dispatch(addToast(createSuccessToast(
        'Dados atualizados!',
        'Informações da carteira atualizadas'
      )));
    } catch (error) {
      dispatch(addToast(createErrorToast(
        'Erro ao atualizar',
        'Verifique sua conexão'
      )));
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Exemplo de Uso do Redux</Text>
      
      {/* Status da autenticação */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Status da Autenticação</Text>
        <Text>Autenticado: {isAuthenticated ? 'Sim' : 'Não'}</Text>
        <Text>Usuário: {user?.name || 'Nenhum'}</Text>
        <Text>Email: {user?.email || 'Nenhum'}</Text>
        {isLoading && <Text style={styles.loading}>Carregando...</Text>}
        {error && <Text style={styles.error}>Erro: {error}</Text>}
      </View>

      {/* Dados da carteira */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Dados da Carteira</Text>
        <Text>Saldo: R$ {balance.toFixed(2)}</Text>
        <Text>Transações: {transactions.length}</Text>
      </View>

      {/* Configurações */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Configurações</Text>
        <Text>Tema atual: {theme}</Text>
      </View>

      {/* Botões de ação */}
      <View style={styles.buttonContainer}>
        {!isAuthenticated ? (
          <TouchableOpacity style={styles.button} onPress={handleLogin}>
            <Text style={styles.buttonText}>Fazer Login</Text>
          </TouchableOpacity>
        ) : (
          <>
            <TouchableOpacity style={styles.button} onPress={handleLogout}>
              <Text style={styles.buttonText}>Fazer Logout</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.button} onPress={handleRefreshData}>
              <Text style={styles.buttonText}>Atualizar Dados</Text>
            </TouchableOpacity>
          </>
        )}
        
        <TouchableOpacity style={styles.button} onPress={handleThemeToggle}>
          <Text style={styles.buttonText}>Alternar Tema</Text>
        </TouchableOpacity>
      </View>

      {/* Informações sobre o Redux */}
      <View style={styles.infoSection}>
        <Text style={styles.infoTitle}>Como usar o Redux neste projeto:</Text>
        <Text style={styles.infoText}>
          1. Use os hooks personalizados (useUser, useBalance, etc.){'\n'}
          2. Dispatch ações com useAppDispatch(){'\n'}
          3. Acesse o estado com useAppSelector(){'\n'}
          4. As slices gerenciam estados específicos{'\n'}
          5. O persist salva dados automaticamente
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f5f5f5',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
    color: '#333',
  },
  section: {
    backgroundColor: 'white',
    padding: 15,
    marginBottom: 15,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 10,
    color: '#333',
  },
  buttonContainer: {
    marginBottom: 20,
  },
  button: {
    backgroundColor: '#2ecc71',
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
    alignItems: 'center',
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  loading: {
    color: '#3498db',
    fontStyle: 'italic',
    marginTop: 5,
  },
  error: {
    color: '#e74c3c',
    fontStyle: 'italic',
    marginTop: 5,
  },
  infoSection: {
    backgroundColor: '#e8f5e8',
    padding: 15,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#2ecc71',
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 10,
    color: '#27ae60',
  },
  infoText: {
    fontSize: 14,
    lineHeight: 20,
    color: '#2c3e50',
  },
});

export default ReduxExample;
