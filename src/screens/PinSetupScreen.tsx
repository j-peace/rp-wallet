import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../../App';
import { useAppDispatch } from '../store/hooks';
import { setPinSet, setBiometricEnabled } from '../store/slices/authSlice';
import type { AppDispatch } from '../store';
import type { Action } from '@reduxjs/toolkit';
import * as Keychain from 'react-native-keychain';

type NavigationProp = StackNavigationProp<RootStackParamList, 'PinSetup'>;

const PinSetupScreen = () => {
  const navigation = useNavigation<NavigationProp>();
  const dispatch = useAppDispatch();
  const [pin, setPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [biometricEnabledLocal, setBiometricEnabledLocal] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [step, setStep] = useState<'pin' | 'confirm'>('pin');

  // Monitora quando o confirmPin chega a 6 dígitos para validar
  useEffect(() => {
    if (step === 'confirm' && confirmPin.length === 6) {
      // Pequeno delay para garantir que o estado foi atualizado
      setTimeout(() => {
        validatePins();
      }, 50);
    }
  }, [confirmPin, step]);

  const handlePinInput = (digit: string) => {
    if (step === 'pin') {
      // Configurando o PIN inicial
      if (pin.length < 6) {
        const newPin = pin + digit;
        setPin(newPin);
        
        // Se o PIN chegou a 6 dígitos, muda para confirmação
        if (newPin.length === 6) {
          setStep('confirm');
        }
      }
    } else {
      // Confirmando o PIN
      if (confirmPin.length < 6) {
        const newConfirmPin = confirmPin + digit;
        setConfirmPin(newConfirmPin);
        
        // Se o PIN de confirmação chegou a 6 dígitos, agenda a validação
        if (newConfirmPin.length === 6) {
          // A validação será executada pelo useEffect quando o estado for atualizado
        }
      }
    }
  };

  const handleDelete = () => {
    if (step === 'pin') {
      // Deletando do PIN inicial
      if (pin.length > 0) {
        const newPin = pin.slice(0, -1);
        setPin(newPin);
      }
    } else {
      // Deletando do PIN de confirmação
      if (confirmPin.length > 0) {
        const newConfirmPin = confirmPin.slice(0, -1);
        setConfirmPin(newConfirmPin);
      }
    }
  };

  const goBackToPin = () => {
    // Volta para a configuração do PIN e limpa o PIN de confirmação
    setStep('pin');
    setConfirmPin('');
  };

  const validatePins = () => {
    
    // Verifica se ambos os PINs têm 6 dígitos
    if (!pin || !confirmPin || pin.length !== 6 || confirmPin.length !== 6) {
      Alert.alert('Erro', 'Ambos os PINs devem ter 6 dígitos.');
      resetPins();
      return;
    }
    
    // Verifica se estamos na etapa de confirmação
    if (step !== 'confirm') {
      return;
    }
    
    // Verifica se os PINs são iguais
    if (pin !== confirmPin) {
      Alert.alert('Erro', 'Os PINs não coincidem. Tente novamente.');
      resetPins();
      return;
    }

    // Verifica se o PIN não é muito simples
    if (pin === '123456' || pin === '111111' || pin === '000000') {
      Alert.alert('Erro', 'Escolha um PIN mais seguro.');
      resetPins();
      return;
    }

    setupPin();
  };

  const resetPins = () => {
    // Limpa ambos os PINs e volta para a primeira etapa
    setPin('');
    setConfirmPin('');
    setStep('pin');
  };

  const setupPin = async () => {
    if (isLoading) return;
    
    setIsLoading(true);
    try {
      // Salva o PIN no Keychain
      await Keychain.setGenericPassword(
        'userPin', // Chave para recuperar o PIN
        pin,
        {
          service: 'com.example.RPWallet', // Nome do serviço
        }
      );
      
      // Atualiza o estado do Redux
      dispatch(setPinSet(true) as any);
      dispatch(setBiometricEnabled(biometricEnabledLocal) as any);
      
      // Navega para a próxima tela
      navigation.replace('BiometricAuth');
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível configurar o PIN. Tente novamente.');
      resetPins();
    } finally {
      setIsLoading(false);
    }
  };

  const renderPinDisplay = () => {
    // Determina qual PIN mostrar baseado na etapa atual
    const currentPin = step === 'pin' ? pin : confirmPin;
    const isConfirming = step === 'confirm';
    
    return (
      <View style={styles.pinDisplay}>
        {Array.from({ length: 6 }).map((_, index) => (
          <View
            key={index}
            style={[
              styles.pinDot,
              index < currentPin.length ? styles.pinDotFilled : styles.pinDotEmpty,
            ]}
          />
        ))}
        {isConfirming && (
          <Text style={styles.confirmText}>Confirme o PIN</Text>
        )}
      </View>
    );
  };

  const renderKeypad = () => {
    const digits = [
      ['1', '2', '3'],
      ['4', '5', '6'],
      ['7', '8', '9'],
      ['', '0', 'del'],
    ];

    return (
      <View style={styles.keypad}>
        {digits.map((row, rowIndex) => (
          <View key={rowIndex} style={styles.keypadRow}>
            {row.map((digit, colIndex) => (
              <TouchableOpacity
                key={`${rowIndex}-${colIndex}`}
                style={[
                  styles.keypadButton,
                  digit === 'del' && styles.deleteButton,
                  digit === '' && styles.emptyButton,
                ]}
                onPress={() => {
                  if (digit === 'del') {
                    handleDelete();
                  } else if (digit !== '') {
                    handlePinInput(digit);
                  }
                }}
                disabled={digit === '' || isLoading}
              >
                {digit === 'del' ? (
                  <Text style={styles.deleteButtonText}>⌫</Text>
                ) : digit !== '' ? (
                  <Text style={styles.keypadButtonText}>{digit}</Text>
                ) : null}
              </TouchableOpacity>
            ))}
          </View>
        ))}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Configurar PIN de Segurança</Text>
        <Text style={styles.subtitle}>
          {step === 'pin'
            ? 'Digite um PIN de 6 dígitos'
            : 'Confirme o PIN digitado'}
        </Text>
      </View>

      {renderPinDisplay()}

      {step === 'confirm' && (
        <View style={styles.backButtonContainer}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={goBackToPin}
            disabled={isLoading}
          >
            <Text style={styles.backButtonText}>← Voltar e alterar PIN</Text>
          </TouchableOpacity>
        </View>
      )}

      <View style={styles.biometricToggle}>
        <Text style={styles.biometricText}>Habilitar autenticação biométrica</Text>
        <TouchableOpacity
          style={[
            styles.toggleButton,
            biometricEnabledLocal && styles.toggleButtonActive,
          ]}
          onPress={() => setBiometricEnabledLocal(!biometricEnabledLocal)}
          disabled={isLoading}
        >
          <Text style={styles.toggleButtonText}>
            {biometricEnabledLocal ? '✓' : ''}
          </Text>
        </TouchableOpacity>
      </View>

      {renderKeypad()}

      {isLoading && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color="#2ecc71" />
          <Text style={styles.loadingText}>Configurando...</Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    padding: 20,
  },
  header: {
    alignItems: 'center',
    marginBottom: 30,
    marginTop: 60,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
  pinDisplay: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 40,
    position: 'relative',
  },
  pinDot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    marginHorizontal: 10,
    borderWidth: 2,
  },
  pinDotEmpty: {
    borderColor: '#ddd',
    backgroundColor: 'transparent',
  },
  pinDotFilled: {
    borderColor: '#2ecc71',
    backgroundColor: '#2ecc71',
  },
  confirmText: {
    position: 'absolute',
    top: 30,
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
  biometricToggle: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 40,
    paddingHorizontal: 20,
  },
  biometricText: {
    fontSize: 16,
    color: '#333',
  },
  toggleButton: {
    width: 50,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#ddd',
    justifyContent: 'center',
    alignItems: 'center',
  },
  toggleButtonActive: {
    backgroundColor: '#2ecc71',
  },
  toggleButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  keypad: {
    flex: 1,
    justifyContent: 'center',
  },
  keypadRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 20,
  },
  keypadButton: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: 'white',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  keypadButtonText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  deleteButton: {
    backgroundColor: '#e74c3c',
  },
  deleteButtonText: {
    fontSize: 20,
    color: 'white',
    fontWeight: 'bold',
  },
  emptyButton: {
    backgroundColor: 'transparent',
    shadowOpacity: 0,
    elevation: 0,
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 15,
    fontSize: 16,
    color: '#666',
  },
  backButtonContainer: {
    marginBottom: 20,
    paddingHorizontal: 20,
  },
  backButton: {
    backgroundColor: '#f0f0f0',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignSelf: 'center',
  },
  backButtonText: {
    fontSize: 16,
    color: '#333',
    fontWeight: 'bold',
  },
});

export default PinSetupScreen;
