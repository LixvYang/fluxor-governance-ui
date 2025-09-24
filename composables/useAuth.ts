import { ref, computed } from "vue";
import type { User } from "~/types";
import { useApi } from "./useApi";

// Global state for authentication
const user = ref<User | null>(null);
const token = ref<string | null>(null);

export const useAuth = () => {
  const config = useRuntimeConfig();
  const router = useRouter();

  const fetchUserInfo = async () => {
    if (!token.value) return;
    const { data, error } = await useApi<User>("/user/info");
    if (data.value) {
      user.value = data.value;
    } else {
      console.error("Failed to fetch user info:", error.value);
      logout(); // Log out if token is valid but user fetch fails
    }
  };

  const initializeAuth = () => {
    if (process.server) return;

    const urlParams = new URLSearchParams(window.location.search);
    const urlToken = urlParams.get("token");

    if (urlToken) {
      const expiryTime = new Date().getTime() + 3600 * 1000; // 1 hour
      localStorage.setItem("mixin_access_token", urlToken);
      localStorage.setItem("mixin_token_expiry", expiryTime.toString());
      token.value = urlToken;
      router.replace({ path: window.location.pathname, query: {} });
      fetchUserInfo();
    } else {
      const storedToken = localStorage.getItem("mixin_access_token");
      const expiry = localStorage.getItem("mixin_token_expiry");
      if (storedToken && expiry && new Date().getTime() < parseInt(expiry)) {
        token.value = storedToken;
        fetchUserInfo();
      } else if (storedToken) {
        // If token exists but is expired, clean it up
        logout(false);
      }
    }
  };

  const initiateLogin = () => {
    if (process.server) return;
    const state = Math.random().toString(36).substring(2);
    // The redirect URI is the backend endpoint that will handle the code exchange
    const backendCallback = `${config.public.apiBaseUrl}/auth/login`;
    const authUrl = `https://mixin.one/oauth/authorize?client_id=${config.public.mixinClientId}&scope=PROFILE:READ+ASSETS:READ+SNAPSHOTS:READ&response_type=code`;
    window.location.href = authUrl;
  };

  const logout = (shouldRedirect = true) => {
    if (process.server) return;
    localStorage.removeItem("mixin_access_token");
    localStorage.removeItem("mixin_token_expiry");
    token.value = null;
    user.value = null;
    if (shouldRedirect) {
      // Use a timeout to ensure state updates before navigation
      setTimeout(() => router.push("/"), 50);
    }
  };

  const isAuthenticated = computed(() => !!token.value && !!user.value);

  return {
    user: computed(() => user.value),
    token: computed(() => token.value),
    isAuthenticated,
    initiateLogin,
    logout,
    initializeAuth,
  };
};
