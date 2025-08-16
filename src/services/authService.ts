import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Keychain from 'react-native-keychain';
import ReactNativeBiometrics from 'react-native-biometrics';
import { AuthState } from '../types';

const PIN_KEY = 'user_pin';
const BIOMETRIC_ENABLED_KEY = 'biometric_enabled';
const USER_DATA_KEY = 'user_data';

export class AuthService {
  private authState: AuthState = {
    isAuthenticated: false,
    isPinSet: false,
    user: null,
  };

  private listeners: ((state: AuthState) => void)[] = [];
  private biometrics: ReactNativeBiometrics;

  constructor() {
    this.biometrics = new ReactNativeBiometrics();
  }

  async initialize(): Promise<void> {
    try {
      const pinCredentials = await Keychain.getInternetCredentials(PIN_KEY);
      const biometricEnabled = await AsyncStorage.getItem(BIOMETRIC_ENABLED_KEY);
      const userData = await AsyncStorage.getItem(USER_DATA_KEY);

      this.authState = {
        isAuthenticated: false,
        isPinSet: !!pinCredentials,
        user: userData ? JSON.parse(userData) : null,
      };

      this.notifyListeners();
    } catch (error) {
      console.error('Erro ao inicializar auth service:', error);
      this.authState = {
        isAuthenticated: false,
        isPinSet: false,
        user: null,
      };
      this.notifyListeners();
    }
  }

  async setupPin(pin: string, enableBiometric: boolean): Promise<void> {
    try {
      await Keychain.setInternetCredentials(PIN_KEY, 'user', pin);
      await AsyncStorage.setItem(BIOMETRIC_ENABLED_KEY, enableBiometric.toString());

      this.authState.isPinSet = true;
      this.notifyListeners();
    } catch (error) {
      throw error;
    }
  }

  async authenticateWithBiometric(): Promise<boolean> {
    try {
      const biometricEnabled = await AsyncStorage.getItem(BIOMETRIC_ENABLED_KEY);
      
      if (biometricEnabled !== 'true') {
        return false;
      }

      const { available } = await this.biometrics.isSensorAvailable();
      
      if (!available) {
        return false;
      }

      const { success } = await this.biometrics.simplePrompt({
        promptMessage: 'Autentique-se para acessar o app',
        cancelButtonText: 'Cancelar',
      });

      if (success) {
        this.authState.isAuthenticated = true;
        this.notifyListeners();
        return true;
      }
      
      return false;
    } catch (error) {
      return false;
    }
  }

  async authenticateWithPin(pin: string): Promise<boolean> {
    try {
      const pinCredentials = await Keychain.getInternetCredentials(PIN_KEY);
      
      if (pinCredentials && pinCredentials.password === pin) {
        this.authState.isAuthenticated = true;
        this.notifyListeners();
        return true;
      }
      
      return false;
    } catch (error) {
      return false;
    }
  }

  async logout(): Promise<void> {
    this.authState.isAuthenticated = false;
    this.notifyListeners();
  }

  getAuthState(): AuthState {
    return { ...this.authState };
  }

  isAuthenticated(): boolean {
    return this.authState.isAuthenticated;
  }

  isPinSet(): boolean {
    return this.authState.isPinSet;
  }

  addListener(listener: (state: AuthState) => void): () => void {
    this.listeners.push(listener);
    return () => {
      const index = this.listeners.indexOf(listener);
      if (index > -1) {
        this.listeners.splice(index, 1);
      }
    };
  }

  private notifyListeners(): void {
    this.listeners.forEach(listener => listener(this.getAuthState()));
  }
}

export const authService = new AuthService();
