// Validações básicas para manter confiabilidade do app
export class ValidationService {
  
  // Valida se é um número válido
  static isValidNumber(value: any): boolean {
    return typeof value === 'number' && !isNaN(value);
  }

  // Valida se é uma string não vazia
  static isValidString(value: any): boolean {
    return typeof value === 'string' && value.trim().length > 0;
  }

  // Valida se é um email válido
  static isValidEmail(email: string): boolean {
    return email.includes('@') && email.includes('.');
  }

  // Valida se um objeto tem as propriedades obrigatórias
  static hasRequiredProperties(obj: any, requiredProps: string[]): boolean {
    if (!obj || typeof obj !== 'object') return false;
    return requiredProps.every(prop => obj[prop] != null);
  }
}

export const validationService = new ValidationService();

export default ValidationService;
