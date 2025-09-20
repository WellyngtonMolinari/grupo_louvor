'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Bell, BellOff, AlertCircle } from 'lucide-react';
import { pushNotificationService } from '@/lib/push-notifications';

export function PushNotificationSetup() {
  const [isSupported, setIsSupported] = useState(false);
  const [permission, setPermission] = useState<NotificationPermission>('default');
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    // Verifica se notificações são suportadas
    const supported = 'Notification' in window && 'serviceWorker' in navigator;
    setIsSupported(supported);
    
    if (supported) {
      setPermission(Notification.permission);
      checkSubscriptionStatus();
    }
  }, []);

  const checkSubscriptionStatus = async () => {
    try {
      const subscribed = await pushNotificationService.isSubscribed();
      setIsSubscribed(subscribed);
    } catch (error) {
      console.error('Erro ao verificar status da subscription:', error);
    }
  };

  const handleEnableNotifications = async () => {
    setIsLoading(true);
    
    try {
      // Solicita permissão
      const hasPermission = await pushNotificationService.requestPermission();
      
      if (!hasPermission) {
        alert('Permissão para notificações foi negada. Você pode habilitá-las nas configurações do navegador.');
        setIsLoading(false);
        return;
      }

      // Cria subscription (simulada para desenvolvimento local)
      const success = await pushNotificationService.subscribeToPush();
      
      if (success) {
        // Salva no servidor (simulado)
        await pushNotificationService.saveSubscriptionToServer();
        setIsSubscribed(true);
        setPermission('granted');
        
        // Mostra notificação de teste
        await pushNotificationService.showLocalNotification({
          title: '🎉 Notificações Ativadas!',
          body: 'Você receberá notificações sobre novas escalas e atualizações.',
          icon: '/icons/icon-192x192.png',
          data: { type: 'test' }
        });
      }
    } catch (error) {
      console.error('Erro ao ativar notificações:', error);
      alert('Erro ao ativar notificações. Tente novamente.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDisableNotifications = async () => {
    setIsLoading(true);
    
    try {
      const success = await pushNotificationService.unsubscribeFromPush();
      
      if (success) {
        setIsSubscribed(false);
      }
    } catch (error) {
      console.error('Erro ao desativar notificações:', error);
      alert('Erro ao desativar notificações. Tente novamente.');
    } finally {
      setIsLoading(false);
    }
  };

  const testNotification = async () => {
    // Simula notificação de nova escala
    await pushNotificationService.notifyNewSchedule({
      date: new Date().toISOString(),
      members: ['João', 'Maria', 'Pedro'],
      songs: ['Música 1', 'Música 2']
    });
  };

  if (!isSupported) {
    return (
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <div className="flex items-center">
          <AlertCircle className="w-5 h-5 text-yellow-600 mr-2" />
          <span className="text-sm text-yellow-800">
            Notificações push não são suportadas neste navegador.
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center">
          {isSubscribed ? (
            <Bell className="w-5 h-5 text-green-600 mr-2" />
          ) : (
            <BellOff className="w-5 h-5 text-gray-400 mr-2" />
          )}
          <div>
            <h3 className="font-medium text-gray-900">
              Notificações de Escalas
            </h3>
            <p className="text-sm text-gray-600">
              {isSubscribed 
                ? 'Você receberá notificações sobre novas escalas'
                : 'Receba notificações quando novas escalas forem criadas'
              }
            </p>
          </div>
        </div>
        
        <div className="flex gap-2">
          {isSubscribed ? (
            <>
              <Button
                onClick={testNotification}
                variant="outline"
                size="sm"
                disabled={isLoading}
              >
                Testar
              </Button>
              <Button
                onClick={handleDisableNotifications}
                variant="outline"
                size="sm"
                disabled={isLoading}
              >
                {isLoading ? (
                  <div className="w-4 h-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                ) : (
                  <>
                    <BellOff className="w-4 h-4 mr-1" />
                    Desativar
                  </>
                )}
              </Button>
            </>
          ) : (
            <Button
              onClick={handleEnableNotifications}
              size="sm"
              disabled={isLoading || permission === 'denied'}
            >
              {isLoading ? (
                <div className="w-4 h-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
              ) : (
                <>
                  <Bell className="w-4 h-4 mr-1" />
                  Ativar
                </>
              )}
            </Button>
          )}
        </div>
      </div>
      
      {permission === 'denied' && (
        <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded text-sm text-red-700">
          Notificações foram bloqueadas. Para ativar, vá nas configurações do navegador e permita notificações para este site.
        </div>
      )}
    </div>
  );
}

