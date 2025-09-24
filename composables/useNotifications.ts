import { useToaster } from './useToaster';

export function useNotifications() {
  const { add } = useToaster();

  function success(message: string) {
    add(message, 'success');
  }

  function error(message: string) {
    add(message, 'error');
  }

  function info(message: string) {
    add(message, 'info');
  }

  return { success, error, info };
}
