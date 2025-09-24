<script setup lang="ts">
import { ref, computed, watch } from "vue";
import { useRouter } from "vue-router";
import { useApiAction } from "~/composables/useApiAction";
import { useNotifications } from "~/composables/useNotifications";
import { useI18n } from "~/composables/useI18n";
import { useTransactionPoller } from "~/composables/useTransactionPoller";
import { useMixinAssets } from "~/composables/useMixinAssets";

definePageMeta({
  middleware: "auth",
});

const router = useRouter();
const { perform: createOrg } = useApiAction();
const { success, error } = useNotifications();
const { t } = useI18n();
const { poll: pollTransaction } = useTransactionPoller();

const { assets, loading: assetsLoading, error: assetsError } = useMixinAssets();
const selectedAsset = ref<any>(null);

const form = ref({
  name: "",
  description: "",
  avatar: "",
  social_meta: {
    github_url: "",
    twitter_url: "",
    telegram_url: "",
  },
  organization_proposal_limit: {
    asset_limit: {
      asset_id: "",
      min_quantity: "",
    },
  },
});

const limitType = ref("none"); // 'none', 'creator', 'asset'

const isSubmitting = ref(false);
const showPaymentModal = ref(false);
const paymentInfo = ref({ payUrl: "", traceId: "" });
const isPolling = ref(false);

const payload = computed(() => {
  const { organization_proposal_limit, ...restOfForm } = form.value;
  const result: any = { ...restOfForm };

  if (limitType.value === 'creator') {
    result.organization_proposal_limit = {
      only_creator: true,
    };
  } else if (limitType.value === 'asset') {
    result.organization_proposal_limit = {
      only_creator: false,
      asset_limit: {
        asset_id: organization_proposal_limit.asset_limit.asset_id,
        min_quantity: organization_proposal_limit.asset_limit.min_quantity,
      },
    };
  }
  return result;
});

const handleSubmit = async () => {
  isSubmitting.value = true;
  try {
    const response = await createOrg<{ payUrl: string; trace_ids: string[]; message?: string }>("/organization", {
      method: "POST",
      body: payload.value,
    });

    if (response.payUrl) {
      paymentInfo.value = {
        payUrl: response.payUrl,
        traceId: response.trace_ids[response.trace_ids.length - 1] || "",
      };
      showPaymentModal.value = true;
    } else {
      error(t("notifications.orgCreateFail", { message: response.message || "Unknown error" }));
    }
  } catch (e: any) {
    error(t("notifications.genericError", { message: e.data?.message || e.message }));
  } finally {
    isSubmitting.value = false;
  }
};

const onPaymentSuccess = () => {
  showPaymentModal.value = false;
  success(t("notifications.actionSubmitted"));
  isPolling.value = true;

  pollTransaction(
    paymentInfo.value.traceId,
    () => {
      isPolling.value = false;
      success(t("notifications.orgCreateSuccess"));
      router.push("/");
    },
    () => {
      isPolling.value = false;
      error(t("notifications.transactionFailed"));
    }
  );
};

watch(
  assets,
  (newAssets) => {
    if (newAssets.length > 0 && !form.value.organization_proposal_limit.asset_limit.asset_id) {
      form.value.organization_proposal_limit.asset_limit.asset_id = newAssets[0].id;
      selectedAsset.value = newAssets[0];
    } else if (form.value.organization_proposal_limit.asset_limit.asset_id) {
      selectedAsset.value = newAssets.find((a) => a.id === form.value.organization_proposal_limit.asset_limit.asset_id);
    }
  },
  { immediate: true }
);

watch(
  () => form.value.organization_proposal_limit.asset_limit.asset_id,
  (newAssetId) => {
    if (assets.value.length > 0) {
      selectedAsset.value = assets.value.find((a) => a.id === newAssetId);
    }
  }
);
</script>

<template>
  <div>
    <div v-if="isPolling" class="text-center p-8 bg-white rounded-lg shadow">
      <h2 class="text-2xl font-bold mb-4">{{ t('polling.title') }}</h2>
      <p class="text-gray-600">{{ t('polling.message') }}</p>
      <div class="mt-4">
        <!-- A simple spinner -->
        <svg class="animate-spin h-8 w-8 text-blue-600 mx-auto" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
          <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
      </div>
    </div>
    <div v-else>
      <h1 class="text-3xl font-bold mb-6">{{ t('orgCreatePage.title') }}</h1>
      <form
        @submit.prevent="handleSubmit"
        class="max-w-2xl mx-auto bg-white p-8 rounded-lg shadow"
      >
        <div class="space-y-6">
          <div>
            <label for="name" class="block font-medium">{{ t('orgCreatePage.orgName') }}</label>
            <input
              type="text"
              id="name"
              v-model="form.name"
              required
              class="w-full border-gray-300 rounded-lg mt-1 shadow-sm focus:border-blue-500 focus:ring-blue-500"
            />
          </div>
          <div>
            <label for="description" class="block font-medium">{{ t('orgCreatePage.description') }}</label>
            <textarea
              id="description"
              v-model="form.description"
              required
              rows="4"
              class="w-full border-gray-300 rounded-lg mt-1 shadow-sm focus:border-blue-500 focus:ring-blue-500"
            ></textarea>
          </div>
          <div>
            <label for="avatar" class="block font-medium">{{ t('orgCreatePage.avatarUrl') }}</label>
            <input
              type="url"
              id="avatar"
              v-model="form.avatar"
              placeholder="https://example.com/avatar.png"
              class="w-full border-gray-300 rounded-lg mt-1 shadow-sm focus:border-blue-500 focus:ring-blue-500"
            />
          </div>
          <h3 class="text-lg font-semibold border-t pt-6">
            {{ t('orgCreatePage.socialLinks') }}
          </h3>
          <div>
            <label for="github" class="block font-medium">{{ t('orgCreatePage.githubUrl') }}</label>
            <input
              type="url"
              id="github"
              v-model="form.social_meta.github_url"
              class="w-full border-gray-300 rounded-lg mt-1 shadow-sm focus:border-blue-500 focus:ring-blue-500"
            />
          </div>
          <div>
            <label for="twitter" class="block font-medium">{{ t('orgCreatePage.twitterUrl') }}</label>
            <input
              type="url"
              id="twitter"
              v-model="form.social_meta.twitter_url"
              class="w-full border-gray-300 rounded-lg mt-1 shadow-sm focus:border-blue-500 focus:ring-blue-500"
            />
          </div>
          <div>
            <label for="telegram" class="block font-medium">{{ t('orgCreatePage.telegramUrl') }}</label>
            <input
              type="url"
              id="telegram"
              v-model="form.social_meta.telegram_url"
              class="w-full border-gray-300 rounded-lg mt-1 shadow-sm focus:border-blue-500 focus:ring-blue-500"
            />
          </div>

          <h3 class="text-lg font-semibold border-t pt-6">
            {{ t('orgCreatePage.proposalLimitTitle') }}
          </h3>
          <div class="space-y-2">
            <div class="flex items-center">
              <input type="radio" id="limit-none" value="none" v-model="limitType" class="focus:ring-blue-500 h-4 w-4 text-blue-600 border-gray-300">
              <label for="limit-none" class="ml-3 block text-sm font-medium text-gray-700">{{ t('orgCreatePage.proposalLimitNone') }}</label>
            </div>
            <div class="flex items-center">
              <input type="radio" id="limit-creator" value="creator" v-model="limitType" class="focus:ring-blue-500 h-4 w-4 text-blue-600 border-gray-300">
              <label for="limit-creator" class="ml-3 block text-sm font-medium text-gray-700">{{ t('orgCreatePage.proposalLimitCreator') }}</label>
            </div>
            <div class="flex items-center">
              <input type="radio" id="limit-asset" value="asset" v-model="limitType" class="focus:ring-blue-500 h-4 w-4 text-blue-600 border-gray-300">
              <label for="limit-asset" class="ml-3 block text-sm font-medium text-gray-700">{{ t('orgCreatePage.proposalLimitAsset') }}</label>
            </div>
          </div>

          <div v-if="limitType === 'asset'" class="space-y-4 mt-4 p-4 border rounded-md bg-gray-50">
            <div>
              <label for="asset-selector" class="block font-medium mb-1">{{ t('orgCreatePage.assetId') }}</label>
              <div v-if="assetsLoading" class="text-gray-500">
                {{ t('orgCreatePage.loadingAssets') }}
              </div>
              <div v-else-if="assetsError" class="text-red-500">
                {{ t('orgCreatePage.errorLoadingAssets') }}
              </div>
              <select
                v-else
                id="asset-selector"
                v-model="form.organization_proposal_limit.asset_limit.asset_id"
                :required="limitType === 'asset'"
                class="w-full border-gray-300 rounded-lg mt-1 shadow-sm focus:border-blue-500 focus:ring-blue-500"
              >
                <option v-for="asset in assets" :key="asset.id" :value="asset.id">
                  {{ asset.symbol }} - {{ asset.name }}
                </option>
              </select>
              <div
                v-if="selectedAsset"
                class="flex items-center space-x-2 mt-2 text-sm text-gray-600"
              >
                <img
                  :src="selectedAsset.logo"
                  :alt="selectedAsset.symbol"
                  class="w-5 h-5 rounded-full"
                />
                <span>{{ selectedAsset.name }} ({{ selectedAsset.symbol }})</span>
              </div>
            </div>
            <div>
              <label for="min-quantity" class="block font-medium">{{ t('orgCreatePage.minQuantity') }}</label>
              <input
                type="number"
                id="min-quantity"
                v-model="form.organization_proposal_limit.asset_limit.min_quantity"
                :required="limitType === 'asset'"
                min="0"
                step="any"
                class="w-full border-gray-300 rounded-lg mt-1 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                placeholder="e.g., 1000"
              />
            </div>
          </div>
        </div>
        <div class="mt-8">
          <button
            type="submit"
            :disabled="isSubmitting"
            class="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold disabled:opacity-50 hover:bg-blue-700"
          >
            {{ isSubmitting ? t('orgCreatePage.submitting') : t('orgCreatePage.createOrg') }}
          </button>
        </div>
      </form>
    </div>

    <PaymentModal
      v-if="showPaymentModal"
      :pay-url="paymentInfo.payUrl"
      :trace-id="paymentInfo.traceId"
      @close="showPaymentModal = false"
      @success="onPaymentSuccess"
    />
  </div>
</template>
