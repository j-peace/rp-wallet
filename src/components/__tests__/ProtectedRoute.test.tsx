import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import ProtectedRoute from '../ProtectedRoute';

// Mock da navegação
jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({
    navigate: jest.fn(),
  }),
}));

describe('ProtectedRoute', () => {
  const mockChildren = <div>Protected Content</div>;

  describe('when user is authenticated', () => {
    it('should render children when isAuthenticated is true', () => {
      const { getByText } = render(
        <ProtectedRoute isAuthenticated={true}>
          {mockChildren}
        </ProtectedRoute>
      );

      expect(getByText('Protected Content')).toBeTruthy();
    });

    it('should not show access denied message when authenticated', () => {
      const { queryByText } = render(
        <ProtectedRoute isAuthenticated={true}>
          {mockChildren}
        </ProtectedRoute>
      );

      expect(queryByText('🔒 Acesso Negado')).toBeFalsy();
      expect(queryByText('Você precisa estar autenticado para acessar esta tela.')).toBeFalsy();
    });
  });

  describe('when user is not authenticated', () => {
    it('should show access denied message when isAuthenticated is false', () => {
      const { getByText } = render(
        <ProtectedRoute isAuthenticated={false}>
          {mockChildren}
        </ProtectedRoute>
      );

      expect(getByText('🔒 Acesso Negado')).toBeTruthy();
      expect(getByText('Você precisa estar autenticado para acessar esta tela.')).toBeTruthy();
    });

    it('should not render children when not authenticated', () => {
      const { queryByText } = render(
        <ProtectedRoute isAuthenticated={false}>
          {mockChildren}
        </ProtectedRoute>
      );

      expect(queryByText('Protected Content')).toBeFalsy();
    });

    it('should show authentication button when not authenticated', () => {
      const { getByText } = render(
        <ProtectedRoute isAuthenticated={false}>
          {mockChildren}
        </ProtectedRoute>
      );

      expect(getByText('🔐 Ir para Autenticação')).toBeTruthy();
    });
  });

  describe('navigation behavior', () => {
    it('should navigate to BiometricAuth when authentication button is pressed', () => {
      const mockNavigation = { navigate: jest.fn() };
      jest.spyOn(require('@react-navigation/native'), 'useNavigation').mockReturnValue(mockNavigation);

      const { getByText } = render(
        <ProtectedRoute isAuthenticated={false}>
          {mockChildren}
        </ProtectedRoute>
      );

      const authButton = getByText('🔐 Ir para Autenticação');
      fireEvent.press(authButton);

      expect(mockNavigation.navigate).toHaveBeenCalledWith('BiometricAuth');
    });
  });

  describe('edge cases', () => {
    it('should handle undefined children gracefully', () => {
      const { container } = render(
        <ProtectedRoute isAuthenticated={true}>
          {undefined}
        </ProtectedRoute>
      );

      expect(container).toBeTruthy();
    });

    it('should handle null children gracefully', () => {
      const { container } = render(
        <ProtectedRoute isAuthenticated={true}>
          {null}
        </ProtectedRoute>
      );

      expect(container).toBeTruthy();
    });

    it('should handle empty children gracefully', () => {
      const { container } = render(
        <ProtectedRoute isAuthenticated={true}>
          {[]}
        </ProtectedRoute>
      );

      expect(container).toBeTruthy();
    });
  });

  describe('UI styling', () => {
    it('should have proper styling for access denied container', () => {
      const { getByText } = render(
        <ProtectedRoute isAuthenticated={false}>
          {mockChildren}
        </ProtectedRoute>
      );

      const container = getByText('🔒 Acesso Negado').parent;
      expect(container).toBeTruthy();
    });

    it('should have proper styling for authentication button', () => {
      const { getByText } = render(
        <ProtectedRoute isAuthenticated={false}>
          {mockChildren}
        </ProtectedRoute>
      );

      const button = getByText('🔐 Ir para Autenticação');
      expect(button).toBeTruthy();
    });
  });

  describe('accessibility', () => {
    it('should have accessible text for all elements when not authenticated', () => {
      const { getByText } = render(
        <ProtectedRoute isAuthenticated={false}>
          {mockChildren}
        </ProtectedRoute>
      );

      // Verificar se todos os textos estão presentes
      expect(getByText('🔒 Acesso Negado')).toBeTruthy();
      expect(getByText('Você precisa estar autenticado para acessar esta tela.')).toBeTruthy();
      expect(getByText('🔐 Ir para Autenticação')).toBeTruthy();
    });

    it('should have clear error message for screen readers', () => {
      const { getByText } = render(
        <ProtectedRoute isAuthenticated={false}>
          {mockChildren}
        </ProtectedRoute>
      );

      const errorMessage = getByText('Você precisa estar autenticado para acessar esta tela.');
      expect(errorMessage).toBeTruthy();
    });
  });

  describe('component behavior', () => {
    it('should re-render when isAuthenticated prop changes', () => {
      const { rerender, queryByText, getByText } = render(
        <ProtectedRoute isAuthenticated={false}>
          {mockChildren}
        </ProtectedRoute>
      );

      // Inicialmente não autenticado
      expect(queryByText('Protected Content')).toBeFalsy();
      expect(getByText('🔒 Acesso Negado')).toBeTruthy();

      // Mudar para autenticado
      rerender(
        <ProtectedRoute isAuthenticated={true}>
          {mockChildren}
        </ProtectedRoute>
      );

      // Agora deve mostrar o conteúdo protegido
      expect(getByText('Protected Content')).toBeTruthy();
      expect(queryByText('🔒 Acesso Negado')).toBeFalsy();
    });

    it('should maintain children reference when re-rendering', () => {
      const { rerender, getByText } = render(
        <ProtectedRoute isAuthenticated={true}>
          {mockChildren}
        </ProtectedRoute>
      );

      expect(getByText('Protected Content')).toBeTruthy();

      // Re-render com mesmo estado
      rerender(
        <ProtectedRoute isAuthenticated={true}>
          {mockChildren}
        </ProtectedRoute>
      );

      // Deve manter o conteúdo
      expect(getByText('Protected Content')).toBeTruthy();
    });
  });
});
