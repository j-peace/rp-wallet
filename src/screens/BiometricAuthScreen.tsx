import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  TextInput,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../../App';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { setUser, setToken } from '../store/slices/authSlice';
import * as Keychain from 'react-native-keychain';

type NavigationProp = StackNavigationProp<RootStackParamList, 'BiometricAuth'>;

const BiometricAuthScreen = () => {
  const navigation = useNavigation<NavigationProp>();
  const dispatch = useAppDispatch();
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [showPinInput, setShowPinInput] = useState(false);
  const [pin, setPin] = useState('');
  const [configuredPin, setConfiguredPin] = useState<string | null>(null);
  
  // Obtém o PIN configurado do Redux
  const isPinSet = useAppSelector(state => state.auth.pinSet);

  useEffect(() => {
    // Recupera o PIN do Keychain quando o componente monta
    const loadPinFromKeychain = async () => {
      try {
        if (isPinSet) {
          const credentials = await Keychain.getGenericPassword();
          
          if (credentials && credentials.password) {
            setConfiguredPin(credentials.password);
          }
        }
      } catch (error) {
        // Erro ao carregar PIN do Keychain
      }
    };

    loadPinFromKeychain();
  }, [isPinSet]);

  useEffect(() => {
    handleBiometricAuth();
  }, []);

  const handleBiometricAuth = async () => {
    setIsAuthenticating(true);
    try {
      // Simula autenticação biométrica
      await new Promise<void>(resolve => setTimeout(resolve, 1000));
      
      // Simula sucesso da biometria
      const success = Math.random() > 0.3; // 70% de chance de sucesso
      
      if (success) {
        // Simula dados do usuário
        dispatch(setUser({
          id: '1',
          email: 'usuario@exemplo.com',
          name: 'Usuário Teste',
          phone: '+55 11 99999-9999'
        }) as any);
        dispatch(setToken('fake-jwt-token-' + Date.now()) as any);
        
        navigation.replace('Balance');
      } else {
        setShowPinInput(true);
      }
    } catch (error) {
      setShowPinInput(true);
    } finally {
      setIsAuthenticating(false);
    }
  };

  const handlePinAuth = async () => {
    if (pin.length !== 6) {
      Alert.alert('Erro', 'O PIN deve ter 6 dígitos.');
      return;
    }

    // Verifica se o PIN foi configurado
    if (!configuredPin) {
      Alert.alert('Erro', 'PIN não foi configurado ou não foi possível carregar do Keychain. Configure o PIN primeiro.');
      return;
    }

    setIsAuthenticating(true);
    try {
      // Simula verificação do PIN
      await new Promise<void>(resolve => setTimeout(resolve, 800));
      
      // Verifica se o PIN digitado é igual ao configurado
      const success = pin === configuredPin;
      
      if (success) {
        // Simula dados do usuário
        dispatch(setUser({
          id: '1',
          email: 'usuario@exemplo.com',
          name: 'Usuário Teste',
          phone: '+55 11 99999-9999'
        }) as any);
        dispatch(setToken('fake-jwt-token-' + Date.now()) as any);
        
        navigation.replace('Balance');
      } else {
        Alert.alert('Erro', 'PIN incorreto. Tente novamente.');
        setPin('');
      }
    } catch (error) {
      Alert.alert('Erro', 'Erro na autenticação.');
    } finally {
      setIsAuthenticating(false);
    }
  };

  if (showPinInput) {
    return (
      <View style={styles.container}>
        <View style={styles.content}>
          <Text style={styles.title}>Digite seu PIN</Text>
          <Text style={styles.subtitle}>
            Use seu PIN de 6 dígitos para acessar o app
          </Text>

          <TextInput
            style={styles.pinInput}
            value={pin}
            onChangeText={setPin}
            placeholder="PIN"
            placeholderTextColor="#999"
            keyboardType="numeric"
            maxLength={6}
            secureTextEntry
          />

          <TouchableOpacity
            style={styles.button}
            onPress={handlePinAuth}
            disabled={isAuthenticating || pin.length !== 6}
          >
            <Text style={styles.buttonText}>Acessar</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.backButton}
            onPress={() => setShowPinInput(false)}
          >
            <Text style={styles.backButtonText}>Voltar para Biometria</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Autenticação Biométrica</Text>
        <Text style={styles.subtitle}>
          Use sua impressão digital ou Face ID
        </Text>

        {isAuthenticating ? (
          <ActivityIndicator size="large" color="#2ecc71" />
        ) : (
          <TouchableOpacity
            style={styles.button}
            onPress={handleBiometricAuth}
          >
            <Text style={styles.buttonText}>Autenticar</Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity
          style={styles.pinButton}
          onPress={() => setShowPinInput(true)}
        >
          <Text style={styles.pinButtonText}>Usar PIN</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 40,
  },
  pinInput: {
    width: '100%',
    height: 50,
    borderWidth: 2,
    borderColor: '#ddd',
    borderRadius: 12,
    paddingHorizontal: 20,
    fontSize: 18,
    textAlign: 'center',
    backgroundColor: 'white',
    marginBottom: 20,
  },
  button: {
    backgroundColor: '#2ecc71',
    borderRadius: 12,
    paddingVertical: 18,
    paddingHorizontal: 30,
    marginBottom: 20,
    width: '100%',
    alignItems: 'center',
  },
  buttonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '600',
  },
  pinButton: {
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: '#3498db',
    borderRadius: 12,
    paddingVertical: 18,
    paddingHorizontal: 30,
    width: '100%',
    alignItems: 'center',
    marginBottom: 20,
  },
  pinButtonText: {
    color: '#3498db',
    fontSize: 16,
    fontWeight: '600',
  },
  backButton: {
    backgroundColor: '#f0f0f0',
    paddingVertical: 15,
    paddingHorizontal: 25,
    borderRadius: 8,
  },
  backButtonText: {
    color: '#666',
    fontSize: 16,
  },
});

export default BiometricAuthScreen;
