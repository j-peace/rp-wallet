import { Platform } from 'react-native';
import { ErrorHandlingService, DataValidationSchemas } from './validation';

const API_PORT = 8080;
const API_BASE_URL = Platform.OS === 'android' 
  ? `http://192.168.56.1:${API_PORT}`
  : `http://localhost:${API_PORT}`;

// Serviço de API com validações básicas
export const apiService = {
  
  // Obtém saldo com validação
  async getBalance(): Promise<any> {
    try {
      const response = await fetch(`${API_BASE_URL}/balance`);
      if (!response.ok) {
        throw { status: response.status };
      }
      
      const data = await response.json();
      const validation = DataValidationSchemas.validateBalance(data);
      
      if (!validation.isValid) {
        throw { status: 400, message: 'Dados inválidos recebidos' };
      }
      
      return data;
    } catch (error: any) {
      ErrorHandlingService.handleAndShowError(error);
      throw error;
    }
  },

  // Obtém transações com validação
  async getTransactions(): Promise<any> {
    try {
      const response = await fetch(`${API_BASE_URL}/transactions-history`);
      if (!response.ok) {
        throw { status: response.status };
      }
      
      const data = await response.json();
      const validation = DataValidationSchemas.validateTransactionList(data);
      
      if (!validation.isValid) {
        throw { status: 400, message: 'Dados inválidos recebidos' };
      }
      
      return data;
    } catch (error: any) {
      ErrorHandlingService.handleAndShowError(error);
      throw error;
    }
  }
};
