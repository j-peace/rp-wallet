import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { Alert } from 'react-native';
import BalanceScreen from '../BalanceScreen';
import { authService } from '../../services/authService';
import { apiService } from '../../services/api';
import { languageService } from '../../services/languageService';

// Mock das dependências
jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({
    navigate: jest.fn(),
  }),
}));

jest.mock('../../services/authService');
jest.mock('../../services/api');
jest.mock('../../services/languageService');
jest.mock('react-native/Libraries/Alert/Alert', () => ({
  alert: jest.fn(),
}));

const mockAuthService = authService as jest.Mocked<typeof authService>;
const mockApiService = apiService as jest.Mocked<typeof apiService>;
const mockLanguageService = languageService as jest.Mocked<typeof languageService>;

describe('BalanceScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('initial render', () => {
    it('should show loading state initially', () => {
      const { getByText } = render(<BalanceScreen />);
      
      expect(getByText('Carregando...')).toBeTruthy();
    });

    it('should load data on mount', async () => {
      const mockBalance = { balance: 1000.50, currency: 'BRL' };
      const mockTransactions = [
        {
          id: '1',
          type: 'credit' as const,
          amount: 100.00,
          currency: 'BRL',
          description: 'Depósito',
          date: '2024-01-01',
          status: 'completed' as const,
        }
      ];
      const mockLanguageInfo = {
        language: 'pt',
        country: 'BR',
        displayLanguage: 'Português',
        displayCountry: 'Brasil',
        fullLocale: 'pt-BR',
      };
      
      mockApiService.getBalance.mockResolvedValue(mockBalance);
      mockApiService.getTransactions.mockResolvedValue(mockTransactions);
      mockLanguageService.getDeviceLanguage.mockResolvedValue(mockLanguageInfo);
      
      render(<BalanceScreen />);
      
      await waitFor(() => {
        expect(mockApiService.getBalance).toHaveBeenCalled();
        expect(mockApiService.getTransactions).toHaveBeenCalled();
        expect(mockLanguageService.getDeviceLanguage).toHaveBeenCalled();
      });
    });
  });

  describe('data loading', () => {
    it('should display balance data when API call succeeds', async () => {
      const mockBalance = { balance: 1000.50, currency: 'BRL' };
      mockApiService.getBalance.mockResolvedValue(mockBalance);
      
      const { getByText } = render(<BalanceScreen />);
      
      await waitFor(() => {
        expect(getByText('BRL 1000.50')).toBeTruthy();
        expect(getByText('Saldo Disponível')).toBeTruthy();
      });
    });

    it('should display user information', async () => {
      const mockBalance = { balance: 1000.50, currency: 'BRL' };
      const mockTransactions: any[] = [];
      const mockLanguageInfo = {
        language: 'pt',
        country: 'BR',
        displayLanguage: 'Português',
        displayCountry: 'Brasil',
        fullLocale: 'pt-BR',
      };
      
      mockApiService.getBalance.mockResolvedValue(mockBalance);
      mockApiService.getTransactions.mockResolvedValue(mockTransactions);
      mockLanguageService.getDeviceLanguage.mockResolvedValue(mockLanguageInfo);
      
      const { getByText } = render(<BalanceScreen />);
      
      await waitFor(() => {
        expect(getByText('Bem-vindo,')).toBeTruthy();
        expect(getByText('Usuário Demo')).toBeTruthy();
        expect(getByText('Conta: ACC123456789')).toBeTruthy();
      });
    });

    it('should show error alert when API call fails', async () => {
      mockApiService.getBalance.mockRejectedValue(new Error('API Error'));
      
      render(<BalanceScreen />);
      
      await waitFor(() => {
        expect(Alert.alert).toHaveBeenCalledWith('Erro', 'Não foi possível carregar os dados.');
      });
    });

    it('should display language information', async () => {
      const mockBalance = { balance: 1000.50, currency: 'BRL' };
      const mockTransactions: any[] = [];
      const mockLanguageInfo = {
        language: 'pt',
        country: 'BR',
        displayLanguage: 'Português',
        displayCountry: 'Brasil',
        fullLocale: 'pt-BR',
      };
      
      mockApiService.getBalance.mockResolvedValue(mockBalance);
      mockApiService.getTransactions.mockResolvedValue(mockTransactions);
      mockLanguageService.getDeviceLanguage.mockResolvedValue(mockLanguageInfo);
      
      const { getByText } = render(<BalanceScreen />);
      
      await waitFor(() => {
        expect(getByText('Your phone language is set to Português (Brasil)')).toBeTruthy();
      });
    });

    it('should display recent transactions', async () => {
      const mockBalance = { balance: 1000.50, currency: 'BRL' };
      const mockTransactions = [
        {
          id: '1',
          type: 'credit' as const,
          amount: 100.00,
          currency: 'BRL',
          description: 'Depósito',
          date: '2024-01-01',
          status: 'completed' as const,
        },
        {
          id: '2',
          type: 'debit' as const,
          amount: 50.00,
          currency: 'BRL',
          description: 'Pagamento',
          date: '2024-01-02',
          status: 'completed' as const,
        }
      ];
      const mockLanguageInfo = {
        language: 'pt',
        country: 'BR',
        displayLanguage: 'Português',
        displayCountry: 'Brasil',
        fullLocale: 'pt-BR',
      };
      
      mockApiService.getBalance.mockResolvedValue(mockBalance);
      mockApiService.getTransactions.mockResolvedValue(mockTransactions);
      mockLanguageService.getDeviceLanguage.mockResolvedValue(mockLanguageInfo);
      
      const { getByText } = render(<BalanceScreen />);
      
      await waitFor(() => {
        expect(getByText('Transações Recentes')).toBeTruthy();
        expect(getByText('Depósito')).toBeTruthy();
        expect(getByText('Pagamento')).toBeTruthy();
        expect(getByText('BRL 100.00')).toBeTruthy();
        expect(getByText('BRL 50.00')).toBeTruthy();
      });
    });

    it('should handle loading state correctly', async () => {
      // Mock que nunca resolve para simular loading
      mockApiService.getBalance.mockImplementation(() => new Promise(() => {}));
      
      const { getByText } = render(<BalanceScreen />);
      
      // Deve mostrar loading
      expect(getByText('Carregando...')).toBeTruthy();
      
      // Não deve mostrar dados
      expect(() => getByText('Saldo Disponível')).toThrow();
    });
  });

  describe('navigation', () => {
    it('should navigate to Transactions screen when button is pressed', async () => {
      const mockNavigation = { navigate: jest.fn() };
      jest.spyOn(require('@react-navigation/native'), 'useNavigation').mockReturnValue(mockNavigation);
      
      const mockBalance = { balance: 1000.50, currency: 'BRL' };
      mockApiService.getBalance.mockResolvedValue(mockBalance);
      
      const { getByText } = render(<BalanceScreen />);
      
      await waitFor(() => {
        expect(getByText('Ver Transações')).toBeTruthy();
      });
      
      fireEvent.press(getByText('Ver Transações'));
      
      expect(mockNavigation.navigate).toHaveBeenCalledWith('Transactions');
    });
  });

  describe('logout functionality', () => {
    it('should call logout service when logout button is pressed', async () => {
      mockAuthService.logout.mockResolvedValue();
      
      const mockBalance = { balance: 1000.50, currency: 'BRL' };
      mockApiService.getBalance.mockResolvedValue(mockBalance);
      
      const { getByText } = render(<BalanceScreen />);
      
      await waitFor(() => {
        expect(getByText('Sair')).toBeTruthy();
      });
      
      fireEvent.press(getByText('Sair'));
      
      expect(mockAuthService.logout).toHaveBeenCalled();
    });

    it('should handle logout errors gracefully', async () => {
      mockAuthService.logout.mockRejectedValue(new Error('Logout error'));
      
      const mockBalance = { balance: 1000.50, currency: 'BRL' };
      mockApiService.getBalance.mockResolvedValue(mockBalance);
      
      const { getByText } = render(<BalanceScreen />);
      
      await waitFor(() => {
        expect(getByText('Sair')).toBeTruthy();
      });
      
      fireEvent.press(getByText('Sair'));
      
      // Deve chamar logout mesmo com erro
      expect(mockAuthService.logout).toHaveBeenCalled();
    });
  });

  describe('UI elements', () => {
    it('should display all required UI elements when data is loaded', async () => {
      const mockBalance = { balance: 1000.50, currency: 'BRL' };
      mockApiService.getBalance.mockResolvedValue(mockBalance);
      
      const { getByText } = render(<BalanceScreen />);
      
      await waitFor(() => {
        // Header elements
        expect(getByText('Bem-vindo,')).toBeTruthy();
        expect(getByText('Usuário Demo')).toBeTruthy();
        expect(getByText('Conta: ACC123456789')).toBeTruthy();
        
        // Balance card
        expect(getByText('Saldo Disponível')).toBeTruthy();
        expect(getByText('BRL 1000.50')).toBeTruthy();
        
        // Action buttons
        expect(getByText('Ver Transações')).toBeTruthy();
        expect(getByText('Sair')).toBeTruthy();
      });
    });

    it('should format balance correctly', async () => {
      const mockBalance = { balance: 1234.56, currency: 'USD' };
      mockApiService.getBalance.mockResolvedValue(mockBalance);
      
      const { getByText } = render(<BalanceScreen />);
      
      await waitFor(() => {
        expect(getByText('USD 1234.56')).toBeTruthy();
      });
    });

    it('should handle zero balance', async () => {
      const mockBalance = { balance: 0, currency: 'BRL' };
      mockApiService.getBalance.mockResolvedValue(mockBalance);
      
      const { getByText } = render(<BalanceScreen />);
      
      await waitFor(() => {
        expect(getByText('BRL 0.00')).toBeTruthy();
      });
    });

    it('should handle negative balance', async () => {
      const mockBalance = { balance: -500.75, currency: 'BRL' };
      mockApiService.getBalance.mockResolvedValue(mockBalance);
      
      const { getByText } = render(<BalanceScreen />);
      
      await waitFor(() => {
        expect(getByText('BRL -500.75')).toBeTruthy();
      });
    });
  });

  describe('error scenarios', () => {
    it('should handle network errors gracefully', async () => {
      mockApiService.getBalance.mockRejectedValue(new Error('Network error'));
      
      render(<BalanceScreen />);
      
      await waitFor(() => {
        expect(Alert.alert).toHaveBeenCalledWith('Erro', 'Não foi possível carregar os dados.');
      });
    });

    it('should handle API timeout errors', async () => {
      mockApiService.getBalance.mockRejectedValue(new Error('Timeout'));
      
      render(<BalanceScreen />);
      
      await waitFor(() => {
        expect(Alert.alert).toHaveBeenCalledWith('Erro', 'Não foi possível carregar os dados.');
      });
    });

    it('should handle malformed API responses', async () => {
      mockApiService.getBalance.mockRejectedValue(new Error('Invalid JSON'));
      
      render(<BalanceScreen />);
      
      await waitFor(() => {
        expect(Alert.alert).toHaveBeenCalledWith('Erro', 'Não foi possível carregar os dados.');
      });
    });
  });

  describe('accessibility', () => {
    it('should have accessible text for all interactive elements', async () => {
      const mockBalance = { balance: 1000.50, currency: 'BRL' };
      mockApiService.getBalance.mockResolvedValue(mockBalance);
      
      const { getByText } = render(<BalanceScreen />);
      
      await waitFor(() => {
        // Verificar se todos os botões têm texto acessível
        expect(getByText('Ver Transações')).toBeTruthy();
        expect(getByText('Sair')).toBeTruthy();
        
        // Verificar se todos os textos informativos estão presentes
        expect(getByText('Bem-vindo,')).toBeTruthy();
        expect(getByText('Saldo Disponível')).toBeTruthy();
      });
    });
  });
});
