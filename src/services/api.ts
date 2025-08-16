import { Platform } from 'react-native';

const API_PORT = 8080;
const API_BASE_URL = Platform.OS === 'android' 
  ? `http://192.168.56.1:${API_PORT}`
  : `http://localhost:${API_PORT}`;

// Serviço de API simplificado
export const apiService = {
  
  // Obtém saldo
  async getBalance(): Promise<any> {
    try {
      const response = await fetch(`${API_BASE_URL}/balance`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Erro ao carregar saldo:', error);
      throw error;
    }
  },

  // Obtém transações
  async getTransactions(): Promise<any> {
    try {
      const response = await fetch(`${API_BASE_URL}/transactions-history`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Erro ao carregar transações:', error);
      throw error;
    }
  }
};
