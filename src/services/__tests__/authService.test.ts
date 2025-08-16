import { AuthService } from '../authService';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Keychain from 'react-native-keychain';
import ReactNativeBiometrics from 'react-native-biometrics';

// Mock das dependências
jest.mock('@react-native-async-storage/async-storage');
jest.mock('react-native-keychain');
jest.mock('react-native-biometrics');

const mockAsyncStorage = AsyncStorage as jest.Mocked<typeof AsyncStorage>;
const mockKeychain = Keychain as jest.Mocked<typeof Keychain>;
const mockBiometrics = ReactNativeBiometrics as jest.MockedClass<typeof ReactNativeBiometrics>;

describe('AuthService', () => {
  let authService: AuthService;
  let mockBiometricsInstance: jest.Mocked<ReactNativeBiometrics>;

  beforeEach(() => {
    jest.clearAllMocks();
    
    // Mock da instância de biometria
    mockBiometricsInstance = {
      isSensorAvailable: jest.fn(),
      simplePrompt: jest.fn(),
    } as any;
    
    (mockBiometrics as jest.MockedClass<typeof ReactNativeBiometrics>).mockImplementation(() => mockBiometricsInstance);
    
    authService = new AuthService();
  });

  describe('initialize', () => {
    it('should initialize with PIN set when keychain has credentials', async () => {
      const mockPinCredentials = { password: '123456' };
      mockKeychain.getInternetCredentials.mockResolvedValue(mockPinCredentials);
      mockAsyncStorage.getItem.mockResolvedValue('true');
      mockAsyncStorage.getItem.mockResolvedValueOnce('true'); // biometric enabled
      mockAsyncStorage.getItem.mockResolvedValueOnce('{"id":"1","name":"Test"}'); // user data

      await authService.initialize();

      const state = authService.getAuthState();
      expect(state.isPinSet).toBe(true);
      expect(state.isAuthenticated).toBe(false);
      expect(state.user).toEqual({ id: '1', name: 'Test' });
    });

    it('should initialize without PIN when keychain has no credentials', async () => {
      mockKeychain.getInternetCredentials.mockResolvedValue(null);
      mockAsyncStorage.getItem.mockResolvedValue(null);

      await authService.initialize();

      const state = authService.getAuthState();
      expect(state.isPinSet).toBe(false);
      expect(state.isAuthenticated).toBe(false);
      expect(state.user).toBeNull();
    });

    it('should handle keychain errors gracefully', async () => {
      mockKeychain.getInternetCredentials.mockRejectedValue(new Error('Keychain error'));
      mockAsyncStorage.getItem.mockResolvedValue(null);

      await authService.initialize();

      const state = authService.getAuthState();
      expect(state.isPinSet).toBe(false);
      expect(state.isAuthenticated).toBe(false);
      expect(state.user).toBeNull();
    });
  });

  describe('setupPin', () => {
    it('should setup PIN successfully', async () => {
      mockKeychain.setInternetCredentials.mockResolvedValue();
      mockAsyncStorage.setItem.mockResolvedValue();

      await authService.setupPin('123456', true);

      expect(mockKeychain.setInternetCredentials).toHaveBeenCalledWith('user_pin', 'user', '123456');
      expect(mockAsyncStorage.setItem).toHaveBeenCalledWith('biometric_enabled', 'true');
      
      const state = authService.getAuthState();
      expect(state.isPinSet).toBe(true);
    });

    it('should throw error when keychain setup fails', async () => {
      mockKeychain.setInternetCredentials.mockRejectedValue(new Error('Setup failed'));

      await expect(authService.setupPin('123456', true)).rejects.toThrow('Setup failed');
    });
  });

  describe('authenticateWithBiometric', () => {
    it('should authenticate successfully with biometrics', async () => {
      mockAsyncStorage.getItem.mockResolvedValue('true');
      mockBiometricsInstance.isSensorAvailable.mockResolvedValue({ available: true, biometryType: 'TouchID' });
      mockBiometricsInstance.simplePrompt.mockResolvedValue({ success: true });

      const result = await authService.authenticateWithBiometric();

      expect(result).toBe(true);
      const state = authService.getAuthState();
      expect(state.isAuthenticated).toBe(true);
    });

    it('should return false when biometric is not enabled', async () => {
      mockAsyncStorage.getItem.mockResolvedValue('false');

      const result = await authService.authenticateWithBiometric();

      expect(result).toBe(false);
    });

    it('should return false when biometric sensor is not available', async () => {
      mockAsyncStorage.getItem.mockResolvedValue('true');
      mockBiometricsInstance.isSensorAvailable.mockResolvedValue({ available: false });

      const result = await authService.authenticateWithBiometric();

      expect(result).toBe(false);
    });

    it('should return false when biometric authentication fails', async () => {
      mockAsyncStorage.getItem.mockResolvedValue('true');
      mockBiometricsInstance.isSensorAvailable.mockResolvedValue({ available: true });
      mockBiometricsInstance.simplePrompt.mockResolvedValue({ success: false });

      const result = await authService.authenticateWithBiometric();

      expect(result).toBe(false);
    });

    it('should handle biometric errors gracefully', async () => {
      mockAsyncStorage.getItem.mockResolvedValue('true');
      mockBiometricsInstance.isSensorAvailable.mockRejectedValue(new Error('Biometric error'));

      const result = await authService.authenticateWithBiometric();

      expect(result).toBe(false);
    });
  });

  describe('authenticateWithPin', () => {
    it('should authenticate successfully with correct PIN', async () => {
      const mockPinCredentials = { password: '123456' };
      mockKeychain.getInternetCredentials.mockResolvedValue(mockPinCredentials);

      const result = await authService.authenticateWithPin('123456');

      expect(result).toBe(true);
      const state = authService.getAuthState();
      expect(state.isAuthenticated).toBe(true);
    });

    it('should return false with incorrect PIN', async () => {
      const mockPinCredentials = { password: '123456' };
      mockKeychain.getInternetCredentials.mockResolvedValue(mockPinCredentials);

      const result = await authService.authenticateWithPin('654321');

      expect(result).toBe(false);
      const state = authService.getAuthState();
      expect(state.isAuthenticated).toBe(false);
    });

    it('should return false when no PIN is set', async () => {
      mockKeychain.getInternetCredentials.mockResolvedValue(null);

      const result = await authService.authenticateWithPin('123456');

      expect(result).toBe(false);
    });

    it('should handle keychain errors gracefully', async () => {
      mockKeychain.getInternetCredentials.mockRejectedValue(new Error('Keychain error'));

      const result = await authService.authenticateWithPin('123456');

      expect(result).toBe(false);
    });
  });

  describe('logout', () => {
    it('should logout successfully', async () => {
      // Primeiro autenticar
      const mockPinCredentials = { password: '123456' };
      mockKeychain.getInternetCredentials.mockResolvedValue(mockPinCredentials);
      await authService.authenticateWithPin('123456');
      
      expect(authService.isAuthenticated()).toBe(true);

      // Fazer logout
      await authService.logout();

      expect(authService.isAuthenticated()).toBe(false);
    });
  });

  describe('listeners', () => {
    it('should notify listeners when state changes', () => {
      const mockListener = jest.fn();
      const unsubscribe = authService.addListener(mockListener);

      // Simular mudança de estado
      authService['notifyListeners']();

      expect(mockListener).toHaveBeenCalledWith(authService.getAuthState());

      // Testar unsubscribe
      unsubscribe();
      mockListener.mockClear();
      authService['notifyListeners']();
      expect(mockListener).not.toHaveBeenCalled();
    });
  });

  describe('state getters', () => {
    it('should return correct authentication state', () => {
      expect(authService.isAuthenticated()).toBe(false);
      expect(authService.isPinSet()).toBe(false);
      expect(authService.getAuthState()).toEqual({
        isAuthenticated: false,
        isPinSet: false,
        user: null,
      });
    });
  });
});
