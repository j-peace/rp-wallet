import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Share,
} from 'react-native';
import { analyticsService, AnalyticsEvent, TransactionEvent, ErrorEvent } from '../services/analyticsService';

interface AnalyticsSummary {
  totalEvents: number;
  eventsByType: Record<string, number>;
  totalTransactions: number;
  totalErrors: number;
  sessionDuration: number;
  lastEventTime: number;
}

const AnalyticsDashboard = () => {
  const [summary, setSummary] = useState<AnalyticsSummary | null>(null);
  const [recentTransactions, setRecentTransactions] = useState<TransactionEvent[]>([]);
  const [recentErrors, setRecentErrors] = useState<ErrorEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTab, setSelectedTab] = useState<'summary' | 'transactions' | 'errors'>('summary');

  useEffect(() => {
    loadAnalyticsData();
  }, []);

  const loadAnalyticsData = async () => {
    try {
      setLoading(true);
      
      // Carrega resumo geral
      const analyticsSummary = await analyticsService.getAnalyticsSummary();
      setSummary(analyticsSummary);

      // Carrega transações recentes
      const transactionEvents = await analyticsService.getTransactionEvents();
      setRecentTransactions(transactionEvents.slice(-10).reverse()); // Últimas 10 transações

      // Carrega erros recentes
      const errorEvents = await analyticsService.getErrorEvents();
      setRecentErrors(errorEvents.slice(-10).reverse()); // Últimos 10 erros

    } catch (error) {
      Alert.alert('Erro', 'Não foi possível carregar os dados de analytics.');
    } finally {
      setLoading(false);
    }
  };

  const exportAnalyticsData = async () => {
    try {
      const exportData = await analyticsService.exportEvents();
      
      await Share.share({
        message: 'Dados de Analytics do RPWallet',
        title: 'Analytics Export',
        url: `data:text/json;base64,${Buffer.from(exportData).toString('base64')}`,
      });
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível exportar os dados.');
    }
  };

  const clearOldEvents = async () => {
    Alert.alert(
      'Limpar Eventos Antigos',
      'Tem certeza que deseja limpar eventos com mais de 7 dias?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Limpar',
          style: 'destructive',
          onPress: async () => {
            try {
              await analyticsService.clearOldEvents(7);
              await loadAnalyticsData();
              Alert.alert('Sucesso', 'Eventos antigos foram limpos.');
            } catch (error) {
              Alert.alert('Erro', 'Não foi possível limpar os eventos.');
            }
          },
        },
      ]
    );
  };

  const formatTimestamp = (timestamp: number) => {
    return new Date(timestamp).toLocaleString('pt-BR');
  };

  const formatDuration = (milliseconds: number) => {
    const seconds = Math.floor(milliseconds / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    
    if (hours > 0) {
      return `${hours}h ${minutes % 60}m`;
    } else if (minutes > 0) {
      return `${minutes}m ${seconds % 60}s`;
    } else {
      return `${seconds}s`;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return '#2ecc71';
      case 'pending':
        return '#f39c12';
      case 'failed':
        return '#e74c3c';
      default:
        return '#95a5a6';
    }
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#2ecc71" />
        <Text style={styles.loadingText}>Carregando analytics...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Dashboard de Analytics</Text>
        <Text style={styles.subtitle}>Rastreamento de Transações e Eventos</Text>
      </View>

      {/* Tabs */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, selectedTab === 'summary' && styles.activeTab]}
          onPress={() => setSelectedTab('summary')}
        >
          <Text style={[styles.tabText, selectedTab === 'summary' && styles.activeTabText]}>
            Resumo
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, selectedTab === 'transactions' && styles.activeTab]}
          onPress={() => setSelectedTab('transactions')}
        >
          <Text style={[styles.tabText, selectedTab === 'transactions' && styles.activeTabText]}>
            Transações
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, selectedTab === 'errors' && styles.activeTab]}
          onPress={() => setSelectedTab('errors')}
        >
          <Text style={[styles.tabText, selectedTab === 'errors' && styles.activeTabText]}>
            Erros
          </Text>
        </TouchableOpacity>
      </View>

      {/* Conteúdo das Tabs */}
      {selectedTab === 'summary' && summary && (
        <View style={styles.tabContent}>
          <View style={styles.summaryGrid}>
            <View style={styles.summaryCard}>
              <Text style={styles.summaryNumber}>{summary.totalEvents}</Text>
              <Text style={styles.summaryLabel}>Total de Eventos</Text>
            </View>
            <View style={styles.summaryCard}>
              <Text style={styles.summaryNumber}>{summary.totalTransactions}</Text>
              <Text style={styles.summaryLabel}>Transações</Text>
            </View>
            <View style={styles.summaryCard}>
              <Text style={styles.summaryNumber}>{summary.totalErrors}</Text>
              <Text style={styles.summaryLabel}>Erros</Text>
            </View>
            <View style={styles.summaryCard}>
              <Text style={styles.summaryNumber}>
                {formatDuration(summary.sessionDuration)}
              </Text>
              <Text style={styles.summaryLabel}>Duração da Sessão</Text>
            </View>
          </View>

          <View style={styles.eventsByTypeContainer}>
            <Text style={styles.sectionTitle}>Eventos por Tipo</Text>
            {Object.entries(summary.eventsByType).map(([type, count]) => (
              <View key={type} style={styles.eventTypeRow}>
                <Text style={styles.eventTypeLabel}>{type}</Text>
                <Text style={styles.eventTypeCount}>{count}</Text>
              </View>
            ))}
          </View>

          <View style={styles.lastEventContainer}>
            <Text style={styles.sectionTitle}>Último Evento</Text>
            <Text style={styles.lastEventTime}>
              {formatTimestamp(summary.lastEventTime)}
            </Text>
          </View>
        </View>
      )}

      {selectedTab === 'transactions' && (
        <View style={styles.tabContent}>
          <Text style={styles.sectionTitle}>Transações Recentes</Text>
          {recentTransactions.length === 0 ? (
            <Text style={styles.noDataText}>Nenhuma transação encontrada</Text>
          ) : (
            recentTransactions.map((transaction) => (
              <View key={transaction.id} style={styles.transactionCard}>
                <View style={styles.transactionHeader}>
                  <Text style={styles.transactionType}>
                    {transaction.properties.transactionType === 'credit' ? 'Crédito' : 'Débito'}
                  </Text>
                  <Text style={styles.transactionAmount}>
                    {transaction.properties.currency} {transaction.properties.amount.toFixed(2)}
                  </Text>
                </View>
                <Text style={styles.transactionDescription}>
                  {transaction.properties.description}
                </Text>
                <View style={styles.transactionDetails}>
                  <Text style={styles.transactionAccount}>
                    Conta: {transaction.properties.accountNumber}
                  </Text>
                  <View style={styles.transactionStatus}>
                    <View
                      style={[
                        styles.statusIndicator,
                        { backgroundColor: getStatusColor(transaction.properties.status) },
                      ]}
                    />
                    <Text style={styles.statusText}>
                      {transaction.properties.status}
                    </Text>
                  </View>
                </View>
                <Text style={styles.transactionTime}>
                  {formatTimestamp(transaction.timestamp)}
                </Text>
              </View>
            ))
          )}
        </View>
      )}

      {selectedTab === 'errors' && (
        <View style={styles.tabContent}>
          <Text style={styles.sectionTitle}>Erros Recentes</Text>
          {recentErrors.length === 0 ? (
            <Text style={styles.noDataText}>Nenhum erro encontrado</Text>
          ) : (
            recentErrors.map((error) => (
              <View key={error.id} style={styles.errorCard}>
                <View style={error.properties.errorType === 'api' ? styles.errorCardApi : styles.errorCardOther}>
                  <Text style={styles.errorType}>{error.properties.errorType.toUpperCase()}</Text>
                </View>
                <Text style={styles.errorMessage}>{error.properties.errorMessage}</Text>
                <Text style={styles.errorCode}>Código: {error.properties.errorCode}</Text>
                {error.properties.screenName && (
                  <Text style={styles.errorScreen}>Tela: {error.properties.screenName}</Text>
                )}
                <Text style={styles.errorTime}>
                  {formatTimestamp(error.timestamp)}
                </Text>
              </View>
            ))
          )}
        </View>
      )}

      {/* Ações */}
      <View style={styles.actionsContainer}>
        <TouchableOpacity style={styles.actionButton} onPress={exportAnalyticsData}>
          <Text style={styles.actionButtonText}>Exportar Dados</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionButton} onPress={clearOldEvents}>
          <Text style={styles.actionButtonText}>Limpar Antigos</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionButton} onPress={loadAnalyticsData}>
          <Text style={styles.actionButtonText}>Atualizar</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    padding: 20,
    backgroundColor: 'white',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: 'white',
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  activeTab: {
    borderBottomColor: '#2ecc71',
  },
  tabText: {
    fontSize: 16,
    color: '#666',
    fontWeight: '500',
  },
  activeTabText: {
    color: '#2ecc71',
    fontWeight: '600',
  },
  tabContent: {
    padding: 20,
  },
  summaryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 30,
  },
  summaryCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    width: '48%',
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  summaryNumber: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#2ecc71',
    marginBottom: 5,
  },
  summaryLabel: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 15,
  },
  eventsByTypeContainer: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  eventTypeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  eventTypeLabel: {
    fontSize: 16,
    color: '#333',
    textTransform: 'capitalize',
  },
  eventTypeCount: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2ecc71',
  },
  lastEventContainer: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  lastEventTime: {
    fontSize: 16,
    color: '#666',
  },
  transactionCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  transactionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  transactionType: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  transactionAmount: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2ecc71',
  },
  transactionDescription: {
    fontSize: 16,
    color: '#666',
    marginBottom: 10,
  },
  transactionDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  transactionAccount: {
    fontSize: 14,
    color: '#999',
  },
  transactionStatus: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 5,
  },
  statusText: {
    fontSize: 14,
    color: '#666',
    textTransform: 'capitalize',
  },
  transactionTime: {
    fontSize: 12,
    color: '#999',
    textAlign: 'right',
  },
  errorCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  errorCardApi: {
    borderLeftWidth: 4,
    borderLeftColor: '#e74c3c',
  },
  errorCardOther: {
    borderLeftWidth: 4,
    borderLeftColor: '#f39c12',
  },
  errorType: {
    fontSize: 12,
    fontWeight: '600',
    color: '#e74c3c',
    marginBottom: 5,
  },
  errorMessage: {
    fontSize: 16,
    color: '#333',
    marginBottom: 8,
  },
  errorCode: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
  },
  errorScreen: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
  },
  errorTime: {
    fontSize: 12,
    color: '#999',
    textAlign: 'right',
  },
  noDataText: {
    fontSize: 16,
    color: '#999',
    textAlign: 'center',
    fontStyle: 'italic',
    marginTop: 20,
  },
  actionsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    padding: 20,
    backgroundColor: 'white',
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  actionButton: {
    backgroundColor: '#3498db',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 20,
    minWidth: 100,
    alignItems: 'center',
  },
  actionButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  loadingText: {
    marginTop: 15,
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
});

export default AnalyticsDashboard;
