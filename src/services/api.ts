import { Platform } from 'react-native';

const API_PORT = 8080;
const API_BASE_URL = Platform.OS === 'android' 
  ? `http://192.168.56.1:${API_PORT}`
  : `http://localhost:${API_PORT}`;

export const apiService = {
  async getBalance(): Promise<any> {
    const response = await fetch(`${API_BASE_URL}/balance`);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return response.json();
  },

  async getTransactions(): Promise<any> {
    const response = await fetch(`${API_BASE_URL}/transactions-history`);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return response.json();
  }
};
