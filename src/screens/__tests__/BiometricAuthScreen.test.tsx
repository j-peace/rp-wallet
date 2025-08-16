import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { Alert } from 'react-native';
import BiometricAuthScreen from '../BiometricAuthScreen';
import { authService } from '../../services/authService';

// Mock das dependências
jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({
    replace: jest.fn(),
  }),
}));

jest.mock('../../services/authService');
jest.mock('react-native/Libraries/Alert/Alert', () => ({
  alert: jest.fn(),
}));

const mockAuthService = authService as jest.Mocked<typeof authService>;

describe('BiometricAuthScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('initial render', () => {
    it('should show biometric authentication screen initially', () => {
      const { getByText } = render(<BiometricAuthScreen />);
      
      expect(getByText('Autenticação Biométrica')).toBeTruthy();
      expect(getByText('Use sua impressão digital ou Face ID')).toBeTruthy();
      expect(getByText('Autenticar')).toBeTruthy();
      expect(getByText('Usar PIN')).toBeTruthy();
    });

    it('should attempt biometric authentication automatically', async () => {
      mockAuthService.authenticateWithBiometric.mockResolvedValue(false);
      
      render(<BiometricAuthScreen />);
      
      await waitFor(() => {
        expect(mockAuthService.authenticateWithBiometric).toHaveBeenCalled();
      });
    });
  });

  describe('biometric authentication', () => {
    it('should navigate to Balance when biometric authentication succeeds', async () => {
      const mockNavigation = { replace: jest.fn() };
      jest.spyOn(require('@react-navigation/native'), 'useNavigation').mockReturnValue(mockNavigation);
      
      mockAuthService.authenticateWithBiometric.mockResolvedValue(true);
      
      const { getByText } = render(<BiometricAuthScreen />);
      
      // Aguardar autenticação automática
      await waitFor(() => {
        expect(mockNavigation.replace).toHaveBeenCalledWith('Balance');
      });
    });

    it('should show PIN input when biometric authentication fails', async () => {
      mockAuthService.authenticateWithBiometric.mockResolvedValue(false);
      
      const { getByText } = render(<BiometricAuthScreen />);
      
      await waitFor(() => {
        expect(getByText('Digite seu PIN')).toBeTruthy();
        expect(getByText('Use seu PIN de 6 dígitos para acessar o app')).toBeTruthy();
      });
    });

    it('should show PIN input when biometric authentication throws error', async () => {
      mockAuthService.authenticateWithBiometric.mockRejectedValue(new Error('Biometric error'));
      
      const { getByText } = render(<BiometricAuthScreen />);
      
      await waitFor(() => {
        expect(getByText('Digite seu PIN')).toBeTruthy();
      });
    });

    it('should show loading indicator during biometric authentication', async () => {
      // Mock que nunca resolve para simular loading
      mockAuthService.authenticateWithBiometric.mockImplementation(() => new Promise(() => {}));
      
      const { getByText } = render(<BiometricAuthScreen />);
      
      // Verificar se o botão de autenticação foi substituído pelo indicador de loading
      expect(getByText('Autenticar')).not.toBeTruthy();
    });
  });

  describe('PIN authentication', () => {
    it('should show PIN input when PIN button is pressed', () => {
      const { getByText } = render(<BiometricAuthScreen />);
      
      fireEvent.press(getByText('Usar PIN'));
      
      expect(getByText('Digite seu PIN')).toBeTruthy();
      expect(getByText('Use seu PIN de 6 dígitos para acessar o app')).toBeTruthy();
    });

    it('should validate PIN length before authentication', async () => {
      mockAuthService.authenticateWithBiometric.mockResolvedValue(false);
      
      const { getByText, getByPlaceholderText } = render(<BiometricAuthScreen />);
      
      await waitFor(() => {
        expect(getByText('Digite seu PIN')).toBeTruthy();
      });
      
      const pinInput = getByPlaceholderText('PIN');
      fireEvent.changeText(pinInput, '123');
      
      const accessButton = getByText('Acessar');
      expect(accessButton.props.disabled).toBe(true);
      
      fireEvent.changeText(pinInput, '123456');
      expect(accessButton.props.disabled).toBe(false);
    });

    it('should authenticate with PIN successfully', async () => {
      const mockNavigation = { replace: jest.fn() };
      jest.spyOn(require('@react-navigation/native'), 'useNavigation').mockReturnValue(mockNavigation);
      
      mockAuthService.authenticateWithBiometric.mockResolvedValue(false);
      mockAuthService.authenticateWithPin.mockResolvedValue(true);
      
      const { getByText, getByPlaceholderText } = render(<BiometricAuthScreen />);
      
      await waitFor(() => {
        expect(getByText('Digite seu PIN')).toBeTruthy();
      });
      
      const pinInput = getByPlaceholderText('PIN');
      fireEvent.changeText(pinInput, '123456');
      
      fireEvent.press(getByText('Acessar'));
      
      await waitFor(() => {
        expect(mockAuthService.authenticateWithPin).toHaveBeenCalledWith('123456');
        expect(mockNavigation.replace).toHaveBeenCalledWith('Balance');
      });
    });

    it('should show error when PIN authentication fails', async () => {
      mockAuthService.authenticateWithBiometric.mockResolvedValue(false);
      mockAuthService.authenticateWithPin.mockResolvedValue(false);
      
      const { getByText, getByPlaceholderText } = render(<BiometricAuthScreen />);
      
      await waitFor(() => {
        expect(getByText('Digite seu PIN')).toBeTruthy();
      });
      
      const pinInput = getByPlaceholderText('PIN');
      fireEvent.changeText(pinInput, '123456');
      
      fireEvent.press(getByText('Acessar'));
      
      await waitFor(() => {
        expect(Alert.alert).toHaveBeenCalledWith('Erro', 'PIN incorreto. Tente novamente.');
      });
    });

    it('should clear PIN input after failed authentication', async () => {
      mockAuthService.authenticateWithBiometric.mockResolvedValue(false);
      mockAuthService.authenticateWithPin.mockResolvedValue(false);
      
      const { getByText, getByPlaceholderText } = render(<BiometricAuthScreen />);
      
      await waitFor(() => {
        expect(getByText('Digite seu PIN')).toBeTruthy();
      });
      
      const pinInput = getByPlaceholderText('PIN');
      fireEvent.changeText(pinInput, '123456');
      
      fireEvent.press(getByText('Acessar'));
      
      await waitFor(() => {
        expect(pinInput.props.value).toBe('');
      });
    });

    it('should handle PIN authentication errors gracefully', async () => {
      mockAuthService.authenticateWithBiometric.mockResolvedValue(false);
      mockAuthService.authenticateWithPin.mockRejectedValue(new Error('Auth error'));
      
      const { getByText, getByPlaceholderText } = render(<BiometricAuthScreen />);
      
      await waitFor(() => {
        expect(getByText('Digite seu PIN')).toBeTruthy();
      });
      
      const pinInput = getByPlaceholderText('PIN');
      fireEvent.changeText(pinInput, '123456');
      
      fireEvent.press(getByText('Acessar'));
      
      await waitFor(() => {
        expect(Alert.alert).toHaveBeenCalledWith('Erro', 'Erro na autenticação.');
      });
    });
  });

  describe('navigation between modes', () => {
    it('should allow going back to biometric from PIN input', async () => {
      mockAuthService.authenticateWithBiometric.mockResolvedValue(false);
      
      const { getByText } = render(<BiometricAuthScreen />);
      
      await waitFor(() => {
        expect(getByText('Digite seu PIN')).toBeTruthy();
      });
      
      fireEvent.press(getByText('Voltar para Biometria'));
      
      expect(getByText('Autenticação Biométrica')).toBeTruthy();
      expect(getByText('Use sua impressão digital ou Face ID')).toBeTruthy();
    });

    it('should show loading state during authentication', async () => {
      mockAuthService.authenticateWithBiometric.mockResolvedValue(false);
      mockAuthService.authenticateWithPin.mockImplementation(() => new Promise(() => {}));
      
      const { getByText, getByPlaceholderText } = render(<BiometricAuthScreen />);
      
      await waitFor(() => {
        expect(getByText('Digite seu PIN')).toBeTruthy();
      });
      
      const pinInput = getByPlaceholderText('PIN');
      fireEvent.changeText(pinInput, '123456');
      
      fireEvent.press(getByText('Acessar'));
      
      // Verificar se o botão está desabilitado durante o loading
      expect(getByText('Acessar').props.disabled).toBe(true);
    });
  });

  describe('error handling', () => {
    it('should handle biometric authentication errors gracefully', async () => {
      mockAuthService.authenticateWithBiometric.mockRejectedValue(new Error('Biometric error'));
      
      const { getByText } = render(<BiometricAuthScreen />);
      
      await waitFor(() => {
        expect(getByText('Digite seu PIN')).toBeTruthy();
      });
    });

    it('should handle PIN authentication errors gracefully', async () => {
      mockAuthService.authenticateWithBiometric.mockResolvedValue(false);
      mockAuthService.authenticateWithPin.mockRejectedValue(new Error('PIN error'));
      
      const { getByText, getByPlaceholderText } = render(<BiometricAuthScreen />);
      
      await waitFor(() => {
        expect(getByText('Digite seu PIN')).toBeTruthy();
      });
      
      const pinInput = getByPlaceholderText('PIN');
      fireEvent.changeText(pinInput, '123456');
      
      fireEvent.press(getByText('Acessar'));
      
      await waitFor(() => {
        expect(Alert.alert).toHaveBeenCalledWith('Erro', 'Erro na autenticação.');
      });
    });
  });
});
