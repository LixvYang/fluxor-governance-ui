import { ref, onMounted } from 'vue';

interface MixinAsset {
  id: string;
  name: string;
  symbol: string;
  logo: string;
  chain_id: string;
  collection_hash: string;
  price: string;
}

export const useMixinAssets = () => {
  const assets = ref<MixinAsset[]>([]);
  const loading = ref(true);
  const error = ref<any>(null);

  const fetchMixinAssets = async () => {
    loading.value = true;
    error.value = null;
    try {
      const config = useRuntimeConfig();
      const response = await $fetch<MixinAsset[]>('/mixin_assets', {
        baseURL: config.public.apiBaseUrl || 'https://api.fluxor.io',
      });

      assets.value = response;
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
    fetchMixinAssets();
  });

  return { assets, loading, error, fetchMixinAssets };
};
