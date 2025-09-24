import { useFetch } from '#app'
import { useNotifications } from '~/composables/useNotifications';
import { useI18n } from '~/composables/useI18n';
import { useAuth } from './useAuth'

export const useApi = <T>(url: string, options: any = {}) => {
  const config = useRuntimeConfig()
  const { token, logout } = useAuth()

  const headers = {
    ...options.headers,
  };

  if (token.value) {
    headers['Authorization'] = `Bearer ${token.value}`
  }

  return useFetch<T>(url, {
    ...options,
    baseURL: config.public.apiBaseUrl || 'https://api.fluxor.io',
    headers,
    onResponseError: ({ response }) => {
      if (response.status === 401) {
        logout();
        if(process.client) {
          const { error } = useNotifications();
          const { t } = useI18n();
          error(t('notifications.sessionExpired'));
        }
      }
    }
  })
}
