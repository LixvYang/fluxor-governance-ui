import { useAuth } from "./useAuth";

export const useTransactionPoller = () => {
  const config = useRuntimeConfig();
  const { token } = useAuth();

  const poll = (
    transactionId: string,
    onComplete: () => void,
    onError?: () => void
  ) => {
    const interval = setInterval(async () => {
      try {
        const headers: Record<string, string> = {};
        if (token.value) {
          headers["Authorization"] = `Bearer ${token.value}`;
        }

        // A successful request to this endpoint (200 OK) means the transaction is complete.
        // A 404 Not Found means it's still pending. Other errors are treated as failures.
        const resp = await $fetch(`/safe/transactions/${transactionId}`, {
          baseURL: config.public.apiBaseUrl || "https://api.fluxor.io",
          headers,
        });

        // If the above request did not throw, it was successful.
        clearInterval(interval);
        onComplete();
      } catch (error: any) {
        console.log(error);
        // If the error is a 404, it means the transaction is not yet available, so we continue polling.
        // Any other error should stop the polling and be treated as a failure.
        if (error.response?.status !== 404) {
          clearInterval(interval);
          console.error(`Error polling transaction ${transactionId}:`, error);
          if (onError) {
            onError();
          }
        }
      }
    }, 3000);

    // Stop polling after a timeout (e.g., 5 minutes) to prevent infinite loops.
    setTimeout(() => {
      clearInterval(interval);
    }, 300000);
  };

  return { poll };
};
