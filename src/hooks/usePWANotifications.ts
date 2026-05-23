import { useEffect } from 'react';

export function usePWANotifications() {
  useEffect(() => {
    if (!('serviceWorker' in navigator) || !('Notification' in window)) {
      console.log('[PWA] Notificações não suportadas');
      return;
    }

    // Solicitar permissão para notificações
    if (Notification.permission === 'default') {
      Notification.requestPermission();
    }

    // Agendar notificações diárias
    const scheduleNotifications = () => {
      const now = new Date();
      
      // Notificação 1: 07:00 AM
      const morning = new Date();
      morning.setHours(7, 0, 0, 0);
      if (morning <= now) morning.setDate(morning.getDate() + 1);
      
      const morningDelay = morning.getTime() - now.getTime();
      setTimeout(() => {
        sendNotification(
          '🌅 Bom dia, Imperador!',
          'Hora de conquistar o dia. Seus hábitos te esperam!'
        );
        setInterval(() => {
          sendNotification(
            '🌅 Bom dia, Imperador!',
            'Hora de conquistar o dia. Seus hábitos te esperam!'
          );
        }, 24 * 60 * 60 * 1000);
      }, morningDelay);

      // Notificação 2: 15:00 PM (Momento Blindado)
      const afternoon = new Date();
      afternoon.setHours(15, 0, 0, 0);
      if (afternoon <= now) afternoon.setDate(afternoon.getDate() + 1);
      
      const afternoonDelay = afternoon.getTime() - now.getTime();
      setTimeout(() => {
        sendNotification(
          '💪 Momento Blindado!',
          'Hora do momento blindado: vá beber água e mantenha o foco!'
        );
        setInterval(() => {
          sendNotification(
            '💪 Momento Blindado!',
            'Hora do momento blindado: vá beber água e mantenha o foco!'
          );
        }, 24 * 60 * 60 * 1000);
      }, afternoonDelay);

      // Notificação 3: 23:40 PM
      const evening = new Date();
      evening.setHours(23, 40, 0, 0);
      if (evening <= now) evening.setDate(evening.getDate() + 1);
      
      const eveningDelay = evening.getTime() - now.getTime();
      setTimeout(() => {
        sendNotification(
          '🌙 Último Aviso!',
          'Verifique seus hábitos e metas antes de dormir. Não quebre a sequência!'
        );
        setInterval(() => {
          sendNotification(
            '🌙 Último Aviso!',
            'Verifique seus hábitos e metas antes de dormir. Não quebre a sequência!'
          );
        }, 24 * 60 * 60 * 1000);
      }, eveningDelay);
    };

    scheduleNotifications();
  }, []);
}

function sendNotification(title: string, body: string) {
  if (Notification.permission === 'granted') {
    new Notification(title, {
      body,
      icon: '/manus-storage/skull-logo_48a12c8e.png',
      badge: '/manus-storage/skull-logo_48a12c8e.png',
      tag: 'darkprime-notification',
      requireInteraction: false,
    });
  }
}
