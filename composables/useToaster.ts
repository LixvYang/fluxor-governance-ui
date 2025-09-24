import { ref, readonly } from 'vue';

type NotificationType = 'success' | 'error' | 'info';

interface Notification {
  id: number;
  message: string;
  type: NotificationType;
}

const notifications = ref<Notification[]>([]);

let id = 0;

function addNotification(message: string, type: NotificationType) {
  notifications.value.push({ id: id++, message, type });
  setTimeout(() => {
    notifications.value.shift();
  }, 5000); // Auto-remove after 5 seconds
}

export function useToaster() {
  return {
    notifications: readonly(notifications),
    add: addNotification,
  };
}
