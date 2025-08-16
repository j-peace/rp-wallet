// Configuração para integração com serviços de analytics externos
export interface ExternalAnalyticsConfig {
  // Google Analytics 4
  googleAnalytics?: {
    measurementId: string;
    apiSecret: string;
    enableDebugMode: boolean;
    customDimensions?: Record<string, string>;
  };

  // New Relic
  newRelic?: {
    appToken: string;
    accountId: string;
    appId: string;
    enableCrashReporting: boolean;
    enableNetworkMonitoring: boolean;
  };

  // Firebase Analytics (alternativa ao Google Analytics)
  firebase?: {
    projectId: string;
    appId: string;
    apiKey: string;
    enableDebugMode: boolean;
  };

  // Configurações gerais
  general: {
    enableExternalAnalytics: boolean;
    enableLocalAnalytics: boolean;
    enableCrashReporting: boolean;
    enablePerformanceMonitoring: boolean;
    enableUserBehaviorTracking: boolean;
    enableTransactionTracking: boolean;
    enableErrorTracking: boolean;
    enableNavigationTracking: boolean;
    enableAuthTracking: boolean;
  };
}

// Configuração padrão para desenvolvimento
export const defaultAnalyticsConfig: ExternalAnalyticsConfig = {
  general: {
    enableExternalAnalytics: false, // Desabilitado por padrão em desenvolvimento
    enableLocalAnalytics: true, // Sempre habilitado para rastreamento local
    enableCrashReporting: true,
    enablePerformanceMonitoring: true,
    enableUserBehaviorTracking: true,
    enableTransactionTracking: true,
    enableErrorTracking: true,
    enableNavigationTracking: true,
    enableAuthTracking: true,
  },
};

// Configuração para produção (exemplo)
export const productionAnalyticsConfig: ExternalAnalyticsConfig = {
  googleAnalytics: {
    measurementId: 'G-XXXXXXXXXX', // Substitua pelo seu ID do GA4
    apiSecret: 'your_api_secret_here',
    enableDebugMode: false,
    customDimensions: {
      user_type: 'cd1',
      account_tier: 'cd2',
      app_version: 'cd3',
    },
  },
  newRelic: {
    appToken: 'your_app_token_here',
    accountId: 'your_account_id_here',
    appId: 'your_app_id_here',
    enableCrashReporting: true,
    enableNetworkMonitoring: true,
  },
  general: {
    enableExternalAnalytics: true,
    enableLocalAnalytics: true,
    enableCrashReporting: true,
    enablePerformanceMonitoring: true,
    enableUserBehaviorTracking: true,
    enableTransactionTracking: true,
    enableErrorTracking: true,
    enableNavigationTracking: true,
    enableAuthTracking: true,
  },
};

// Configuração para testes
export const testAnalyticsConfig: ExternalAnalyticsConfig = {
  general: {
    enableExternalAnalytics: false,
    enableLocalAnalytics: true,
    enableCrashReporting: false,
    enablePerformanceMonitoring: true,
    enableUserBehaviorTracking: true,
    enableTransactionTracking: true,
    enableErrorTracking: true,
    enableNavigationTracking: true,
    enableAuthTracking: true,
  },
};

// Função para obter configuração baseada no ambiente
export const getAnalyticsConfig = (): ExternalAnalyticsConfig => {
  const environment = process.env.NODE_ENV || 'development';
  
  switch (environment) {
    case 'production':
      return productionAnalyticsConfig;
    case 'test':
      return testAnalyticsConfig;
    default:
      return defaultAnalyticsConfig;
  }
};

// Função para validar configuração
export const validateAnalyticsConfig = (config: ExternalAnalyticsConfig): {
  isValid: boolean;
  errors: string[];
} => {
  const errors: string[] = [];

  if (config.general.enableExternalAnalytics) {
    if (!config.googleAnalytics && !config.newRelic && !config.firebase) {
      errors.push('Analytics externo habilitado mas nenhum serviço configurado');
    }

    if (config.googleAnalytics) {
      if (!config.googleAnalytics.measurementId) {
        errors.push('Google Analytics: measurementId é obrigatório');
      }
      if (!config.googleAnalytics.apiSecret) {
        errors.push('Google Analytics: apiSecret é obrigatório');
      }
    }

    if (config.newRelic) {
      if (!config.newRelic.appToken) {
        errors.push('New Relic: appToken é obrigatório');
      }
      if (!config.newRelic.accountId) {
        errors.push('New Relic: accountId é obrigatório');
      }
      if (!config.newRelic.appId) {
        errors.push('New Relic: appId é obrigatório');
      }
    }

    if (config.firebase) {
      if (!config.firebase.projectId) {
        errors.push('Firebase: projectId é obrigatório');
      }
      if (!config.firebase.appId) {
        errors.push('Firebase: appId é obrigatório');
      }
      if (!config.firebase.apiKey) {
        errors.push('Firebase: apiKey é obrigatório');
      }
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

// Constantes para eventos padrão
export const ANALYTICS_EVENTS = {
  // Eventos de transação
  TRANSACTION_STARTED: 'transaction_started',
  TRANSACTION_COMPLETED: 'transaction_completed',
  TRANSACTION_FAILED: 'transaction_failed',
  TRANSACTION_CANCELLED: 'transaction_cancelled',
  
  // Eventos de autenticação
  LOGIN_ATTEMPT: 'login_attempt',
  LOGIN_SUCCESS: 'login_success',
  LOGIN_FAILED: 'login_failed',
  LOGOUT: 'logout',
  PIN_SETUP: 'pin_setup',
  BIOMETRIC_ENABLED: 'biometric_enabled',
  
  // Eventos de navegação
  SCREEN_VIEW: 'screen_view',
  SCREEN_EXIT: 'screen_exit',
  BUTTON_CLICK: 'button_click',
  
  // Eventos de erro
  API_ERROR: 'api_error',
  VALIDATION_ERROR: 'validation_error',
  NETWORK_ERROR: 'network_error',
  CRASH: 'crash',
  
  // Eventos de performance
  APP_STARTUP: 'app_startup',
  SCREEN_LOAD: 'screen_load',
  API_CALL: 'api_call',
  
  // Eventos de usuário
  USER_REGISTRATION: 'user_registration',
  PROFILE_UPDATE: 'profile_update',
  SETTINGS_CHANGE: 'settings_change',
} as const;

// Constantes para propriedades padrão
export const ANALYTICS_PROPERTIES = {
  // Propriedades de usuário
  USER_ID: 'user_id',
  USER_TYPE: 'user_type',
  ACCOUNT_TIER: 'account_tier',
  
  // Propriedades de transação
  TRANSACTION_ID: 'transaction_id',
  TRANSACTION_TYPE: 'transaction_type',
  TRANSACTION_AMOUNT: 'transaction_amount',
  TRANSACTION_CURRENCY: 'transaction_currency',
  TRANSACTION_STATUS: 'transaction_status',
  
  // Propriedades de erro
  ERROR_CODE: 'error_code',
  ERROR_MESSAGE: 'error_message',
  ERROR_TYPE: 'error_type',
  STACK_TRACE: 'stack_trace',
  
  // Propriedades de performance
  LOAD_TIME: 'load_time',
  RESPONSE_TIME: 'response_time',
  MEMORY_USAGE: 'memory_usage',
  
  // Propriedades de dispositivo
  DEVICE_MODEL: 'device_model',
  OS_VERSION: 'os_version',
  APP_VERSION: 'app_version',
  SCREEN_RESOLUTION: 'screen_resolution',
} as const;

// Função para criar propriedades padrão
export const createAnalyticsProperties = (
  baseProperties: Record<string, any>,
  additionalProperties?: Record<string, any>
): Record<string, any> => {
  const timestamp = Date.now();
  const sessionId = `sess_${timestamp}`;
  
  return {
    timestamp,
    session_id: sessionId,
    ...baseProperties,
    ...additionalProperties,
  };
};
