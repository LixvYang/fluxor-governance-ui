import { useAuth } from './useAuth';

/**
 * Composable for performing API actions like POST, PUT, DELETE 
 * that don't typically return data to be rendered directly.
 */
export const useApiAction = () => {
  const config = useRuntimeConfig();
  const { token, logout } = useAuth();

  const perform = async <T>(url: string, options: any = {}): Promise<T> => {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    if (token.value) {
      headers['Authorization'] = `Bearer ${token.value}`;
    }

    try {
      // $fetch is auto-imported by Nuxt
      const response = await $fetch<T>(url, {
        ...options,
        baseURL: config.public.apiBaseUrl || 'https://api.fluxor.io',
        headers,
      });
      return response;
    } catch (error: any) {
      if (error.response && error.response.status === 401) {
        logout();
        if (process.client) {
          alert('Session expired. Please log in again.');
        }
      }
      // Re-throw the error to be handled by the calling component
      throw error;
    }
  };

  return { perform };
};
