import { ref, onMounted, watch } from 'vue';
import { useAuth } from './useAuth';

interface UserAsset {
  asset_id: string;
  total_amount: string;
  outputs: Array<{
    amount: string;
    asset_id: string;
    output_id: string;
    state: string;
  }>;
  address: string;
  asset: {
    asset_id: string;
    chain_id: string;
    symbol: string;
    name: string;
    icon_url: string;
    price_usd: string;
  };
  usd_value: string;
}

export const useUserBalance = () => {
  const userBalance = ref<UserAsset[]>([]);
  const loading = ref(true);
  const error = ref<any>(null);
  const { isAuthenticated } = useAuth();

  const fetchUserBalance = async () => {
    if (!isAuthenticated.value) {
      loading.value = false;
      userBalance.value = [];
      return;
    }

    loading.value = true;
    error.value = null;
    try {
      const config = useRuntimeConfig();
      const { token } = useAuth();

      const headers: Record<string, string> = {};
      if (token.value) {
        headers['Authorization'] = `Bearer ${token.value}`;
      }

      const response = await $fetch<UserAsset[]>('/user/balance', {
        baseURL: config.public.apiBaseUrl || 'https://api.fluxor.io',
        headers,
      });

      userBalance.value = response;
    } catch (e: any) {
      if (e.response && e.response._data && e.response._data.message) {
        error.value = new Error(e.response._data.message);
      } else {
        error.value = e;
      }
    } finally {
      loading.value = false;
    }
  };

  onMounted(() => {
    if (isAuthenticated.value) {
      fetchUserBalance();
    }
  });

  watch(isAuthenticated, (newVal) => {
    if (newVal) {
      fetchUserBalance();
    } else {
      userBalance.value = [];
    }
  });

  return { userBalance, loading, error, fetchUserBalance };
};
