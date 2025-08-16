import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

// Tipos para eventos de analytics
export interface AnalyticsEvent {
  id: string;
  eventName: string;
  eventType: 'transaction' | 'auth' | 'navigation' | 'error' | 'performance';
  timestamp: number;
  userId?: string;
  sessionId: string;
  properties: Record<string, any>;
  metadata: {
    appVersion: string;
    platform: string;
    deviceInfo: string;
  };
}

export interface TransactionEvent extends AnalyticsEvent {
  eventType: 'transaction';
  properties: {
    transactionId: string;
    transactionType: 'credit' | 'debit';
    amount: number;
    currency: string;
    status: 'completed' | 'pending' | 'failed';
    description: string;
    accountNumber: string;
    balanceBefore?: number;
    balanceAfter?: number;
    processingTime?: number;
    errorCode?: string;
    errorMessage?: string;
  };
}

export interface AuthEvent extends AnalyticsEvent {
  eventType: 'auth';
  properties: {
    authMethod: 'pin' | 'biometric' | 'logout';
    success: boolean;
    errorCode?: string;
    errorMessage?: string;
    authDuration?: number;
  };
}

export interface NavigationEvent extends AnalyticsEvent {
  eventType: 'navigation';
  properties: {
    fromScreen?: string;
    toScreen: string;
    navigationMethod: 'button' | 'swipe' | 'back' | 'deep_link';
    timeSpentOnPreviousScreen?: number;
  };
}

export interface ErrorEvent extends AnalyticsEvent {
  eventType: 'error';
  properties: {
    errorType: 'api' | 'validation' | 'network' | 'auth' | 'unknown';
    errorCode: string;
    errorMessage: string;
    stackTrace?: string;
    userAction?: string;
    screenName?: string;
  };
}

export interface PerformanceEvent extends AnalyticsEvent {
  eventType: 'performance';
  properties: {
    metricName: string;
    metricValue: number;
    unit: string;
    context?: string;
  };
}

// Configuração do serviço
interface AnalyticsConfig {
  maxLocalEvents: number;
  flushInterval: number;
  enableConsoleLogging: boolean;
  enableLocalStorage: boolean;
}

class AnalyticsService {
  private config: AnalyticsConfig;
  private sessionId: string;
  private events: AnalyticsEvent[] = [];
  private flushTimer: NodeJS.Timeout | null = null;
  private isInitialized = false;

  constructor() {
    this.config = {
      maxLocalEvents: 1000,
      flushInterval: 30000, // 30 segundos
      enableConsoleLogging: __DEV__,
      enableLocalStorage: true,
    };
    this.sessionId = this.generateSessionId();
  }

  // Inicializa o serviço
  async initialize(): Promise<void> {
    if (this.isInitialized) return;

    try {
      // Carrega eventos salvos localmente
      if (this.config.enableLocalStorage) {
        await this.loadEventsFromStorage();
      }

      // Inicia o timer para flush automático
      this.startFlushTimer();

      this.isInitialized = true;
      this.log('Analytics service initialized', { sessionId: this.sessionId });
    } catch (error) {
      console.error('Failed to initialize analytics service:', error);
    }
  }

  // Registra evento de transação
  trackTransaction(event: Pick<TransactionEvent['properties'], 'transactionId' | 'transactionType' | 'amount' | 'currency' | 'status' | 'description' | 'accountNumber' | 'balanceBefore' | 'balanceAfter' | 'processingTime' | 'errorCode' | 'errorMessage'>): void {
    const transactionEvent: TransactionEvent = {
      id: this.generateEventId(),
      eventName: 'transaction',
      timestamp: Date.now(),
      sessionId: this.sessionId,
      eventType: 'transaction',
      properties: event,
      metadata: this.getMetadata(),
    };

    this.addEvent(transactionEvent);
    this.log('Transaction tracked', transactionEvent);
  }

  // Registra evento de autenticação
  trackAuth(event: Pick<AuthEvent['properties'], 'authMethod' | 'success' | 'errorCode' | 'errorMessage' | 'authDuration'>): void {
    const authEvent: AuthEvent = {
      id: this.generateEventId(),
      eventName: 'auth',
      timestamp: Date.now(),
      sessionId: this.sessionId,
      eventType: 'auth',
      properties: event,
      metadata: this.getMetadata(),
    };

    this.addEvent(authEvent);
    this.log('Auth event tracked', authEvent);
  }

  // Registra evento de navegação
  trackNavigation(event: Pick<NavigationEvent['properties'], 'fromScreen' | 'toScreen' | 'navigationMethod' | 'timeSpentOnPreviousScreen'>): void {
    const navigationEvent: NavigationEvent = {
      id: this.generateEventId(),
      eventName: 'navigation',
      timestamp: Date.now(),
      sessionId: this.sessionId,
      eventType: 'navigation',
      properties: event,
      metadata: this.getMetadata(),
    };

    this.addEvent(navigationEvent);
    this.log('Navigation tracked', navigationEvent);
  }

  // Registra evento de erro
  trackError(event: Pick<ErrorEvent['properties'], 'errorType' | 'errorCode' | 'errorMessage' | 'stackTrace' | 'userAction' | 'screenName'>): void {
    const errorEvent: ErrorEvent = {
      id: this.generateEventId(),
      eventName: 'error',
      timestamp: Date.now(),
      sessionId: this.sessionId,
      eventType: 'error',
      properties: event,
      metadata: this.getMetadata(),
    };

    this.addEvent(errorEvent);
    this.log('Error tracked', errorEvent);
  }

  // Registra evento de performance
  trackPerformance(event: Pick<PerformanceEvent['properties'], 'metricName' | 'metricValue' | 'unit' | 'context'>): void {
    const performanceEvent: PerformanceEvent = {
      id: this.generateEventId(),
      eventName: 'performance',
      timestamp: Date.now(),
      sessionId: this.sessionId,
      eventType: 'performance',
      properties: event,
      metadata: this.getMetadata(),
    };

    this.addEvent(performanceEvent);
    this.log('Performance tracked', performanceEvent);
  }

  // Registra evento customizado
  trackCustomEvent(eventName: string, properties: Record<string, any>, userId?: string): void {
    const customEvent: AnalyticsEvent = {
      id: this.generateEventId(),
      eventName,
      eventType: 'navigation', // Usa navigation como padrão para eventos customizados
      timestamp: Date.now(),
      userId,
      sessionId: this.sessionId,
      properties,
      metadata: this.getMetadata(),
    };

    this.addEvent(customEvent);
    this.log('Custom event tracked', customEvent);
  }

  // Obtém todos os eventos para análise
  async getAllEvents(): Promise<AnalyticsEvent[]> {
    try {
      if (this.config.enableLocalStorage) {
        await this.loadEventsFromStorage();
      }
      return [...this.events];
    } catch (error) {
      console.error('Failed to get events:', error);
      return [...this.events];
    }
  }

  // Obtém eventos por tipo
  async getEventsByType(eventType: AnalyticsEvent['eventType']): Promise<AnalyticsEvent[]> {
    const events = await this.getAllEvents();
    return events.filter(event => event.eventType === eventType);
  }

  // Obtém eventos de transação
  async getTransactionEvents(): Promise<TransactionEvent[]> {
    const events = await this.getAllEvents();
    return events.filter(event => event.eventType === 'transaction') as TransactionEvent[];
  }

  // Obtém eventos de erro
  async getErrorEvents(): Promise<ErrorEvent[]> {
    const events = await this.getAllEvents();
    return events.filter(event => event.eventType === 'error') as ErrorEvent[];
  }

  // Obtém estatísticas resumidas
  async getAnalyticsSummary(): Promise<{
    totalEvents: number;
    eventsByType: Record<string, number>;
    totalTransactions: number;
    totalErrors: number;
    sessionDuration: number;
    lastEventTime: number;
  }> {
    const events = await this.getAllEvents();
    const now = Date.now();
    
    const eventsByType = events.reduce((acc, event) => {
      acc[event.eventType] = (acc[event.eventType] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const transactionEvents = events.filter(e => e.eventType === 'transaction');
    const errorEvents = events.filter(e => e.eventType === 'error');
    
    const sessionDuration = events.length > 0 ? now - events[0].timestamp : 0;
    const lastEventTime = events.length > 0 ? events[events.length - 1].timestamp : 0;

    return {
      totalEvents: events.length,
      eventsByType,
      totalTransactions: transactionEvents.length,
      totalErrors: errorEvents.length,
      sessionDuration,
      lastEventTime,
    };
  }

  // Limpa eventos antigos
  async clearOldEvents(olderThanDays: number = 30): Promise<void> {
    try {
      const cutoffTime = Date.now() - (olderThanDays * 24 * 60 * 60 * 1000);
      this.events = this.events.filter(event => event.timestamp > cutoffTime);
      
      if (this.config.enableLocalStorage) {
        await this.saveEventsToStorage();
      }
      
      this.log(`Cleared events older than ${olderThanDays} days`);
    } catch (error) {
      console.error('Failed to clear old events:', error);
    }
  }

  // Exporta eventos para arquivo (útil para debugging)
  async exportEvents(): Promise<string> {
    const events = await this.getAllEvents();
    const exportData = {
      exportTimestamp: new Date().toISOString(),
      sessionId: this.sessionId,
      totalEvents: events.length,
      events,
    };
    
    return JSON.stringify(exportData, null, 2);
  }

  // Configura o serviço
  configure(config: Partial<AnalyticsConfig>): void {
    this.config = { ...this.config, ...config };
    this.log('Analytics configuration updated', this.config);
  }

  // Métodos privados
  private addEvent(event: AnalyticsEvent): void {
    this.events.push(event);
    
    // Limita o número de eventos em memória
    if (this.events.length > this.config.maxLocalEvents) {
      this.events = this.events.slice(-this.config.maxLocalEvents);
    }

    // Salva no storage local
    if (this.config.enableLocalStorage) {
      this.saveEventsToStorage();
    }
  }

  private async saveEventsToStorage(): Promise<void> {
    try {
      const key = `analytics_events_${this.sessionId}`;
      await AsyncStorage.setItem(key, JSON.stringify(this.events));
    } catch (error) {
      console.error('Failed to save events to storage:', error);
    }
  }

  private async loadEventsFromStorage(): Promise<void> {
    try {
      const key = `analytics_events_${this.sessionId}`;
      const stored = await AsyncStorage.getItem(key);
      if (stored) {
        this.events = JSON.parse(stored);
      }
    } catch (error) {
      console.error('Failed to load events from storage:', error);
    }
  }

  private startFlushTimer(): void {
    if (this.flushTimer) {
      clearInterval(this.flushTimer);
    }
    
    this.flushTimer = setInterval(() => {
      this.flushEvents();
    }, this.config.flushInterval);
  }

  private async flushEvents(): Promise<void> {
    // Aqui você pode implementar o envio para Google Analytics, New Relic, etc.
    // Por enquanto, apenas limpa eventos antigos
    await this.clearOldEvents(7); // Mantém apenas 7 dias
  }

  private generateEventId(): string {
    return `evt_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private generateSessionId(): string {
    return `sess_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private getMetadata() {
    return {
      appVersion: '1.0.0', // Você pode obter isso do package.json
      platform: Platform.OS,
      deviceInfo: Platform.Version.toString(),
    };
  }

  private log(message: string, data?: any): void {
    if (this.config.enableConsoleLogging) {
      console.log(`[Analytics] ${message}`, data);
    }
  }

  // Cleanup
  destroy(): void {
    if (this.flushTimer) {
      clearInterval(this.flushTimer);
    }
    this.isInitialized = false;
  }
}

// Instância singleton
export const analyticsService = new AnalyticsService();

// Hooks úteis para React Native
export const useAnalytics = () => {
  return {
    trackTransaction: analyticsService.trackTransaction.bind(analyticsService),
    trackAuth: analyticsService.trackAuth.bind(analyticsService),
    trackNavigation: analyticsService.trackNavigation.bind(analyticsService),
    trackError: analyticsService.trackError.bind(analyticsService),
    trackPerformance: analyticsService.trackPerformance.bind(analyticsService),
    trackCustomEvent: analyticsService.trackCustomEvent.bind(analyticsService),
  };
};
