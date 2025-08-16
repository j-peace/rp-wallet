import { ValidationService } from './validationService';

// Validações básicas para dados da API
export class DataValidationSchemas {
  
  // Valida dados de saldo
  static validateBalance(data: any): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];
    
    if (!data || typeof data !== 'object') {
      errors.push('Dados de saldo inválidos');
      return { isValid: false, errors };
    }
    
    if (!ValidationService.hasRequiredProperties(data, ['amount', 'currency'])) {
      errors.push('Campos obrigatórios faltando');
    }
    
    if (data.amount !== undefined && !ValidationService.isValidNumber(data.amount)) {
      errors.push('Valor do saldo deve ser um número válido');
    }
    
    return {
      isValid: errors.length === 0,
      errors
    };
  }
  
  // Valida dados de transação
  static validateTransaction(data: any): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];
    
    if (!data || typeof data !== 'object') {
      errors.push('Dados de transação inválidos');
      return { isValid: false, errors };
    }
    
    if (!ValidationService.hasRequiredProperties(data, ['id', 'amount', 'type'])) {
      errors.push('Campos obrigatórios faltando');
    }
    
    if (data.amount !== undefined && !ValidationService.isValidNumber(data.amount)) {
      errors.push('Valor da transação deve ser um número válido');
    }
    
    return {
      isValid: errors.length === 0,
      errors
    };
  }
  
  // Valida lista de transações
  static validateTransactionList(data: any[]): { isValid: boolean; errors: string[] } {
    if (!Array.isArray(data)) {
      return { isValid: false, errors: ['Lista de transações deve ser um array'] };
    }
    
    const errors: string[] = [];
    data.forEach((transaction, index) => {
      const validation = this.validateTransaction(transaction);
      if (!validation.isValid) {
        errors.push(`Transação ${index + 1}: dados inválidos`);
      }
    });
    
    return {
      isValid: errors.length === 0,
      errors
    };
  }
}

export const dataValidationSchemas = new DataValidationSchemas();
