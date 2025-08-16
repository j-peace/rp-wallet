const API_BASE_URL = 'http://localhost:3001';

export const apiService = {
  async getBalance(): Promise<any> {
    const response = await fetch(`${API_BASE_URL}/balance`);
    return response.json();
  },

  async getTransactions(): Promise<any> {
    const response = await fetch(`${API_BASE_URL}/transactions`);
    return response.json();
  },

  async getTransactionHistory(): Promise<any> {
    const response = await fetch(`${API_BASE_URL}/transactions-history`);
    return response.json();
  }
};
