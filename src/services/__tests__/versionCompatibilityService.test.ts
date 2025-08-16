import { versionService } from '../versionCompatibilityService';

describe('VersionCompatibilityService', () => {
  test('deve verificar se uma funcionalidade está disponível', () => {
    // Testa versão 1.0.0
    expect(versionService.isFeatureAvailable('wallet_balance', '1.0.0')).toBe(true);
    expect(versionService.isFeatureAvailable('biometric_auth', '1.0.0')).toBe(false);
    
    // Testa versão 1.1.0
    expect(versionService.isFeatureAvailable('biometric_auth', '1.1.0')).toBe(true);
    expect(versionService.isFeatureAvailable('offline_support', '1.1.0')).toBe(false);
    
    // Testa versão 1.2.0
    expect(versionService.isFeatureAvailable('offline_support', '1.2.0')).toBe(true);
  });

  test('deve verificar compatibilidade entre versões', () => {
    // Versões compatíveis
    expect(versionService.isCompatible('1.0.0', '1.1.0')).toBe(true);
    expect(versionService.isCompatible('1.1.0', '1.2.0')).toBe(true);
    
    // Versões incompatíveis (não existem)
    expect(versionService.isCompatible('0.9.0', '1.0.0')).toBe(false);
  });

  test('deve obter versão atual', () => {
    const currentVersion = versionService.getCurrentVersion();
    expect(currentVersion).toBe('1.0.0');
  });

  test('deve obter plataforma', () => {
    const platform = versionService.getPlatform();
    expect(['ios', 'android']).toContain(platform);
  });

  test('deve listar versões disponíveis', () => {
    const versions = versionService.getAvailableVersions();
    expect(versions).toContain('1.0.0');
    expect(versions).toContain('1.1.0');
    expect(versions).toContain('1.2.0');
  });

  test('deve obter funcionalidades de uma versão', () => {
    const features = versionService.getFeatures('1.2.0');
    expect(features).toContain('wallet_balance');
    expect(features).toContain('biometric_auth');
    expect(features).toContain('offline_support');
  });
});
