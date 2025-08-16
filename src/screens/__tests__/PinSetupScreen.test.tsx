import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { Alert } from 'react-native';
import PinSetupScreen from '../PinSetupScreen';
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

describe('PinSetupScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('PIN input', () => {
    it('should add digits to PIN when keypad is pressed', () => {
      const { getByText } = render(<PinSetupScreen />);
      
      // Pressionar teclas 1, 2, 3
      fireEvent.press(getByText('1'));
      fireEvent.press(getByText('2'));
      fireEvent.press(getByText('3'));
      
      // Verificar se os pontos estão preenchidos
      const pinDots = render(<PinSetupScreen />).getAllByTestId('pin-dot');
      expect(pinDots[0]).toHaveStyle({ backgroundColor: '#2ecc71' });
      expect(pinDots[1]).toHaveStyle({ backgroundColor: '#2ecc71' });
      expect(pinDots[2]).toHaveStyle({ backgroundColor: '#2ecc71' });
    });

    it('should move to confirm step when PIN reaches 6 digits', () => {
      const { getByText } = render(<PinSetupScreen />);
      
      // Digitar PIN completo
      fireEvent.press(getByText('1'));
      fireEvent.press(getByText('2'));
      fireEvent.press(getByText('3'));
      fireEvent.press(getByText('4'));
      fireEvent.press(getByText('5'));
      fireEvent.press(getByText('6'));
      
      // Verificar se mudou para o passo de confirmação
      expect(getByText('Confirme o PIN digitado')).toBeTruthy();
    });

    it('should delete last digit when delete button is pressed', () => {
      const { getByText } = render(<PinSetupScreen />);
      
      // Digitar alguns dígitos
      fireEvent.press(getByText('1'));
      fireEvent.press(getByText('2'));
      fireEvent.press(getByText('3'));
      
      // Deletar último dígito
      fireEvent.press(getByText('⌫'));
      
      // Verificar se apenas 2 pontos estão preenchidos
      const pinDots = render(<PinSetupScreen />).getAllByTestId('pin-dot');
      expect(pinDots[2]).toHaveStyle({ backgroundColor: 'transparent' });
    });
  });

  describe('PIN confirmation', () => {
    it('should show error when PINs do not match', async () => {
      const { getByText } = render(<PinSetupScreen />);
      
      // Digitar primeiro PIN
      fireEvent.press(getByText('1'));
      fireEvent.press(getByText('2'));
      fireEvent.press(getByText('3'));
      fireEvent.press(getByText('4'));
      fireEvent.press(getByText('5'));
      fireEvent.press(getByText('6'));
      
      // Digitar PIN de confirmação diferente
      fireEvent.press(getByText('6'));
      fireEvent.press(getByText('5'));
      fireEvent.press(getByText('4'));
      fireEvent.press(getByText('3'));
      fireEvent.press(getByText('2'));
      fireEvent.press(getByText('1'));
      
      // Verificar se o alerta foi mostrado
      await waitFor(() => {
        expect(Alert.alert).toHaveBeenCalledWith('Erro', 'Os PINs não coincidem. Tente novamente.');
      });
    });

    it('should show error for simple PINs', async () => {
      const { getByText } = render(<PinSetupScreen />);
      
      // Digitar PIN simples
      fireEvent.press(getByText('1'));
      fireEvent.press(getByText('2'));
      fireEvent.press(getByText('3'));
      fireEvent.press(getByText('4'));
      fireEvent.press(getByText('5'));
      fireEvent.press(getByText('6'));
      
      // Confirmar PIN
      fireEvent.press(getByText('1'));
      fireEvent.press(getByText('2'));
      fireEvent.press(getByText('3'));
      fireEvent.press(getByText('4'));
      fireEvent.press(getByText('5'));
      fireEvent.press(getByText('6'));
      
      // Verificar se o alerta foi mostrado
      await waitFor(() => {
        expect(Alert.alert).toHaveBeenCalledWith('Erro', 'Escolha um PIN mais seguro.');
      });
    });

    it('should proceed to setup when PINs match and are secure', async () => {
      mockAuthService.setupPin.mockResolvedValue();
      
      const { getByText } = render(<PinSetupScreen />);
      
      // Digitar PIN seguro
      fireEvent.press(getByText('8'));
      fireEvent.press(getByText('4'));
      fireEvent.press(getByText('7'));
      fireEvent.press(getByText('3'));
      fireEvent.press(getByText('9'));
      fireEvent.press(getByText('2'));
      
      // Confirmar PIN
      fireEvent.press(getByText('8'));
      fireEvent.press(getByText('4'));
      fireEvent.press(getByText('7'));
      fireEvent.press(getByText('3'));
      fireEvent.press(getByText('9'));
      fireEvent.press(getByText('2'));
      
      // Verificar se setupPin foi chamado
      await waitFor(() => {
        expect(mockAuthService.setupPin).toHaveBeenCalledWith('847392', true);
      });
    });
  });

  describe('biometric toggle', () => {
    it('should toggle biometric authentication option', () => {
      const { getByText } = render(<PinSetupScreen />);
      
      const toggleButton = getByText('✓');
      expect(toggleButton).toBeTruthy();
      
      fireEvent.press(toggleButton);
      
      // Verificar se o toggle mudou
      expect(toggleButton).not.toBeTruthy();
    });
  });

  describe('navigation', () => {
    it('should navigate to BiometricAuth after successful PIN setup', async () => {
      const mockNavigation = { replace: jest.fn() };
      jest.spyOn(require('@react-navigation/native'), 'useNavigation').mockReturnValue(mockNavigation);
      
      mockAuthService.setupPin.mockResolvedValue();
      
      const { getByText } = render(<PinSetupScreen />);
      
      // Configurar PIN com sucesso
      fireEvent.press(getByText('8'));
      fireEvent.press(getByText('4'));
      fireEvent.press(getByText('7'));
      fireEvent.press(getByText('3'));
      fireEvent.press(getByText('9'));
      fireEvent.press(getByText('2'));
      
      fireEvent.press(getByText('8'));
      fireEvent.press(getByText('4'));
      fireEvent.press(getByText('7'));
      fireEvent.press(getByText('3'));
      fireEvent.press(getByText('9'));
      fireEvent.press(getByText('2'));
      
      await waitFor(() => {
        expect(mockNavigation.replace).toHaveBeenCalledWith('BiometricAuth');
      });
    });
  });

  describe('error handling', () => {
    it('should show error when PIN setup fails', async () => {
      mockAuthService.setupPin.mockRejectedValue(new Error('Setup failed'));
      
      const { getByText } = render(<PinSetupScreen />);
      
      // Configurar PIN
      fireEvent.press(getByText('8'));
      fireEvent.press(getByText('4'));
      fireEvent.press(getByText('7'));
      fireEvent.press(getByText('3'));
      fireEvent.press(getByText('9'));
      fireEvent.press(getByText('2'));
      
      fireEvent.press(getByText('8'));
      fireEvent.press(getByText('4'));
      fireEvent.press(getByText('7'));
      fireEvent.press(getByText('3'));
      fireEvent.press(getByText('9'));
      fireEvent.press(getByText('2'));
      
      // Verificar se o alerta de erro foi mostrado
      await waitFor(() => {
        expect(Alert.alert).toHaveBeenCalledWith('Erro', 'Não foi possível configurar o PIN. Tente novamente.');
      });
    });
  });

  describe('back navigation', () => {
    it('should allow going back to PIN input from confirmation step', () => {
      const { getByText } = render(<PinSetupScreen />);
      
      // Ir para confirmação
      fireEvent.press(getByText('1'));
      fireEvent.press(getByText('2'));
      fireEvent.press(getByText('3'));
      fireEvent.press(getByText('4'));
      fireEvent.press(getByText('5'));
      fireEvent.press(getByText('6'));
      
      // Voltar para PIN
      fireEvent.press(getByText('← Voltar e alterar PIN'));
      
      // Verificar se voltou para o primeiro passo
      expect(getByText('Digite um PIN de 6 dígitos')).toBeTruthy();
    });
  });
});
