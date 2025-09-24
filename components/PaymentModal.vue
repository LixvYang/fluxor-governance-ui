<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';
import QRCode from 'qrcode';

const props = defineProps<{
  payUrl: string;
  traceId: string;
}>();

const emit = defineEmits(['close', 'success']);

const qrCodeDataUrl = ref('');
let pollInterval: any = null;

const checkPaymentStatus = async () => {
  try {
    const config = useRuntimeConfig();
    await $fetch<any>(`/safe/transactions/${props.traceId}`, {
      baseURL: config.public.apiBaseUrl
    });
    
    // If the fetch above doesn't throw, it means we got a 2xx response,
    // which indicates the transaction is complete.
    emit('success');
    clearInterval(pollInterval);

  } catch (error: any) {
    // If it's a 404 Not Found, we ignore it and let the polling continue.
    // For any other error, we log it and stop polling to prevent infinite loops.
    if (error.response?.status !== 404) {
      console.error('Failed to check payment status:', error);
      clearInterval(pollInterval);
    }
  }
};

onMounted(async () => {
  try {
    qrCodeDataUrl.value = await QRCode.toDataURL(props.payUrl, { width: 256 });
  } catch (err) {
    console.error('Failed to generate QR code', err);
  }
  // Start polling for payment status
  pollInterval = setInterval(checkPaymentStatus, 3000);
});

onUnmounted(() => {
  clearInterval(pollInterval);
});
</script>

<template>
  <div class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" @click.self="$emit('close')">
    <div class="bg-white p-8 rounded-lg shadow-xl text-center w-full max-w-sm">
      <h2 class="text-xl font-bold mb-4">Scan with Mixin to Complete</h2>
      <div class="w-64 h-64 mx-auto bg-gray-100 flex items-center justify-center rounded-lg">
        <img v-if="qrCodeDataUrl" :src="qrCodeDataUrl" alt="Payment QR Code" />
        <div v-else>Generating QR Code...</div>
      </div>
      <p class="mt-4 text-gray-600">Page will update automatically after payment.</p>
      <a :href="payUrl" target="_blank" class="mt-6 w-full bg-blue-600 text-white py-3 rounded-lg text-center block hover:bg-blue-700">
        Pay with Mixin
      </a>
      <button @click="$emit('close')" class="mt-2 w-full text-gray-600 py-2 rounded-lg hover:bg-gray-100">
        Cancel
      </button>
    </div>
  </div>
</template>
