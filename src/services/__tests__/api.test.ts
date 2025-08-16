import { apiService } from '../api';

// Mock do fetch global
global.fetch = jest.fn();

const mockFetch = fetch as jest.MockedFunction<typeof fetch>;

describe('apiService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getBalance', () => {
    it('should fetch balance successfully', async () => {
      const mockBalance = { balance: 1000.50, currency: 'BRL' };
      const mockResponse = {
        ok: true,
        json: jest.fn().mockResolvedValue(mockBalance),
      };
      
      mockFetch.mockResolvedValue(mockResponse as any);

      const result = await apiService.getBalance();

      expect(mockFetch).toHaveBeenCalledWith('http://192.168.56.1:8080/balance');
      expect(result).toEqual(mockBalance);
    });

    it('should throw error when response is not ok', async () => {
      const mockResponse = {
        ok: false,
        status: 404,
      };
      
      mockFetch.mockResolvedValue(mockResponse as any);

      await expect(apiService.getBalance()).rejects.toThrow('HTTP error! status: 404');
    });

    it('should throw error when fetch fails', async () => {
      mockFetch.mockRejectedValue(new Error('Network error'));

      await expect(apiService.getBalance()).rejects.toThrow('Network error');
    });
  });

  describe('getTransactions', () => {
    it('should fetch transactions successfully', async () => {
      const mockTransactions = [
        {
          id: '1',
          type: 'credit',
          amount: 100.00,
          currency: 'BRL',
          description: 'Depósito',
          date: '2024-01-01',
          status: 'completed'
        }
      ];
      
      const mockResponse = {
        ok: true,
        json: jest.fn().mockResolvedValue(mockTransactions),
      };
      
      mockFetch.mockResolvedValue(mockResponse as any);

      const result = await apiService.getTransactions();

      expect(mockFetch).toHaveBeenCalledWith('http://192.168.56.1:8080/transactions-history');
      expect(result).toEqual(mockTransactions);
    });

    it('should throw error when response is not ok', async () => {
      const mockResponse = {
        ok: false,
        status: 500,
      };
      
      mockFetch.mockResolvedValue(mockResponse as any);

      await expect(apiService.getTransactions()).rejects.toThrow('HTTP error! status: 500');
    });

    it('should throw error when fetch fails', async () => {
      mockFetch.mockRejectedValue(new Error('Network error'));

      await expect(apiService.getTransactions()).rejects.toThrow('Network error');
    });
  });

  describe('URL construction', () => {
    it('should use correct base URL for Android', () => {
      // Simular ambiente Android
      const originalPlatform = require('react-native').Platform;
      require('react-native').Platform = { OS: 'android' };

      // Recarregar o módulo para pegar a nova URL
      jest.resetModules();
      const { apiService: androidApiService } = require('../api');

      // Testar se a URL está correta
      mockFetch.mockResolvedValue({ ok: true, json: jest.fn().mockResolvedValue({}) } as any);
      
      androidApiService.getBalance();
      
      expect(mockFetch).toHaveBeenCalledWith('http://192.168.56.1:8080/balance');

      // Restaurar Platform original
      require('react-native').Platform = originalPlatform;
    });

    it('should use correct base URL for iOS', () => {
      // Simular ambiente iOS
      const originalPlatform = require('react-native').Platform;
      require('react-native').Platform = { OS: 'ios' };

      // Recarregar o módulo para pegar a nova URL
      jest.resetModules();
      const { apiService: iosApiService } = require('../api');

      // Testar se a URL está correta
      mockFetch.mockResolvedValue({ ok: true, json: jest.fn().mockResolvedValue({}) } as any);
      
      iosApiService.getBalance();
      
      expect(mockFetch).toHaveBeenCalledWith('http://localhost:8080/balance');

      // Restaurar Platform original
      require('react-native').Platform = originalPlatform;
    });
  });
});
