import { Platform } from 'react-native';

// Configuração simples de compatibilidade por versão
interface VersionConfig {
  minSupportedVersion: string;
  features: string[];
  deprecatedFeatures: string[];
}

class VersionCompatibilityService {
  private versions: Map<string, VersionConfig> = new Map();

  constructor() {
    this.setupVersions();
  }

  private setupVersions() {
    // Versão 1.0.0 - versão base
    this.versions.set('1.0.0', {
      minSupportedVersion: '1.0.0',
      features: ['wallet_balance', 'transaction_history', 'language_detection'],
      deprecatedFeatures: []
    });

    // Versão 1.1.0 - adiciona autenticação biométrica
    this.versions.set('1.1.0', {
      minSupportedVersion: '1.0.0',
      features: ['wallet_balance', 'transaction_history', 'language_detection', 'biometric_auth'],
      deprecatedFeatures: []
    });

    // Versão 1.2.0 - adiciona suporte offline
    this.versions.set('1.2.0', {
      minSupportedVersion: '1.0.0',
      features: ['wallet_balance', 'transaction_history', 'language_detection', 'biometric_auth', 'offline_support'],
      deprecatedFeatures: ['old_auth_method']
    });
  }

  /**
   * Verifica se uma funcionalidade está disponível na versão
   */
  isFeatureAvailable(feature: string, version: string): boolean {
    const config = this.versions.get(version);
    if (!config) return false;
    
    return config.features.includes(feature);
  }

  /**
   * Verifica se uma versão é compatível com a atual
   */
  isCompatible(currentVersion: string, targetVersion: string): boolean {
    const current = this.versions.get(currentVersion);
    const target = this.versions.get(targetVersion);
    
    if (!current || !target) return false;
    
    // Verifica se a versão atual é maior ou igual à mínima suportada
    return currentVersion >= target.minSupportedVersion;
  }

  /**
   * Obtém a versão atual do app
   */
  getCurrentVersion(): string {
    // Em produção, isso viria do bundle nativo
    return '1.0.0';
  }

  /**
   * Obtém a plataforma atual
   */
  getPlatform(): 'ios' | 'android' {
    return Platform.OS as 'ios' | 'android';
  }

  /**
   * Lista todas as versões disponíveis
   */
  getAvailableVersions(): string[] {
    return Array.from(this.versions.keys());
  }

  /**
   * Obtém funcionalidades de uma versão específica
   */
  getFeatures(version: string): string[] {
    const config = this.versions.get(version);
    return config ? config.features : [];
  }
}

// Exporta uma instância única do serviço
export const versionService = new VersionCompatibilityService();
