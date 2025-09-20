// lib/push-notifications.ts
'use client';

export interface PushNotificationPayload {
  title: string;
  body: string;
  icon?: string;
  badge?: string;
  data?: Record<string, unknown>;
  actions?: Array<{
    action: string;
    title: string;
    icon?: string;
  }>;
}

export class PushNotificationService {
  private static instance: PushNotificationService;
  
  static getInstance(): PushNotificationService {
    if (!PushNotificationService.instance) {
      PushNotificationService.instance = new PushNotificationService();
    }
    return PushNotificationService.instance;
  }

  async requestPermission(): Promise<boolean> {
    if (!('Notification' in window)) {
      console.warn('Este navegador não suporta notificações');
      return false;
    }

    if (Notification.permission === 'granted') {
      return true;
    }

    if (Notification.permission === 'denied') {
      console.warn('Permissão para notificações foi negada');
      return false;
    }

    try {
      const permission = await Notification.requestPermission();
      return permission === 'granted';
    } catch (error) {
      console.error('Erro ao solicitar permissão para notificações:', error);
      return false;
    }
  }

  // Versão simplificada para funcionar localmente sem VAPID keys
  async subscribeToPush(): Promise<boolean> {
    if (!('serviceWorker' in navigator)) {
      console.warn('Service Worker não é suportado');
      return false;
    }

    try {
      // Simula subscription para desenvolvimento local
      const mockSubscription = {
        endpoint: 'mock-endpoint-for-development',
        keys: {
          p256dh: 'mock-p256dh-key',
          auth: 'mock-auth-key'
        }
      };

      // Salva no localStorage para simular
      localStorage.setItem('pushSubscription', JSON.stringify(mockSubscription));
      
      return true;
    } catch (error) {
      console.error('Erro ao se inscrever para push notifications:', error);
      return false;
    }
  }

  async unsubscribeFromPush(): Promise<boolean> {
    try {
      localStorage.removeItem('pushSubscription');
      return true;
    } catch (error) {
      console.error('Erro ao cancelar inscrição de push notifications:', error);
      return false;
    }
  }

  // Mostra notificação local usando Notification API
  async showLocalNotification(payload: PushNotificationPayload): Promise<void> {
    const hasPermission = await this.requestPermission();
    
    if (!hasPermission) {
      console.warn('Sem permissão para mostrar notificações');
      return;
    }

    try {
      new Notification(payload.title, {
        body: payload.body,
        icon: payload.icon || '/icons/icon-192x192.png',
        badge: payload.badge || '/icons/icon-192x192.png',
        data: payload.data || {},
        requireInteraction: true
      });
    } catch (error) {
      console.error('Erro ao mostrar notificação:', error);
    }
  }

  // Simula notificação de nova escala (para teste local)
  async notifyNewSchedule(escala: {
    date: string;
    members: string[];
    songs: string[];
  }): Promise<void> {
    const payload: PushNotificationPayload = {
      title: '🎵 Nova Escala Criada!',
      body: `Escala para ${new Date(escala.date).toLocaleDateString('pt-BR')} foi criada com ${escala.members.length} membros`,
      icon: '/icons/icon-192x192.png',
      badge: '/icons/icon-192x192.png',
      data: {
        type: 'new_schedule',
        date: escala.date,
        url: '/home/escalas'
      }
    };

    await this.showLocalNotification(payload);
  }

  // Simula notificação de alteração em escala
  async notifyScheduleUpdate(escala: {
    date: string;
    changes: string[];
  }): Promise<void> {
    const payload: PushNotificationPayload = {
      title: '📝 Escala Atualizada',
      body: `Escala de ${new Date(escala.date).toLocaleDateString('pt-BR')} foi modificada`,
      icon: '/icons/icon-192x192.png',
      badge: '/icons/icon-192x192.png',
      data: {
        type: 'schedule_update',
        date: escala.date,
        changes: escala.changes,
        url: '/home/escalas'
      }
    };

    await this.showLocalNotification(payload);
  }

  // Verifica se está inscrito (versão simplificada)
  async isSubscribed(): Promise<boolean> {
    try {
      const subscription = localStorage.getItem('pushSubscription');
      return !!subscription;
    } catch {
      return false;
    }
  }

  // Salva subscription no servidor (simulado)
  async saveSubscriptionToServer(): Promise<boolean> {
    try {
      // Em um app real, você enviaria isso para seu backend
      console.log('Subscription salva para desenvolvimento local');
      return true;
    } catch (error) {
      console.error('Erro ao salvar subscription:', error);
      return false;
    }
  }
}

export const pushNotificationService = PushNotificationService.getInstance();

