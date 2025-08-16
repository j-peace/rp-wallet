import { Alert } from 'react-native';

// Tratamento simples de erros da API
export class ErrorHandlingService {
  
  // Trata erros da API
  static handleApiError(error: any): string {
    if (error.status === 401) {
      return 'Sessão expirada. Faça login novamente.';
    }
    if (error.status === 403) {
      return 'Você não tem permissão para esta ação.';
    }
    if (error.status >= 500) {
      return 'Erro interno do servidor. Tente novamente mais tarde.';
    }
    if (error.status === 400) {
      return 'Dados inválidos. Verifique as informações.';
    }
    return 'Ocorreu um erro inesperado. Tente novamente.';
  }
  
  // Exibe erro para o usuário
  static showError(message: string): void {
    Alert.alert('Erro', message);
  }
  
  // Trata e exibe erro
  static handleAndShowError(error: any): void {
    const message = this.handleApiError(error);
    this.showError(message);
  }
}

export const errorHandlingService = new ErrorHandlingService();
