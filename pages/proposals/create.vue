<script setup lang="ts">
import { ref, onMounted, watch, computed } from "vue";
import { useRouter, useRoute } from "vue-router";
import { useApiAction } from "~/composables/useApiAction";
import { useNotifications } from "~/composables/useNotifications";
import { useI18n } from "~/composables/useI18n";
import { useTransactionPoller } from "~/composables/useTransactionPoller";
import { useMixinAssets } from "~/composables/useMixinAssets";
import { useUserBalance } from "~/composables/useUserBalance";
import { useApi } from "~/composables/useApi";
import { useAuth } from "~/composables/useAuth";
import type { Organization } from "~/types";

definePageMeta({
  middleware: "auth",
});

const router = useRouter();
const route = useRoute();
const { perform: createProposal } = useApiAction();
const { success, error } = useNotifications();
const { t } = useI18n();
const { poll: pollTransaction } = useTransactionPoller();

const { assets, loading: assetsLoading, error: assetsError } = useMixinAssets();
const {
  userBalance,
  loading: balanceLoading,
  error: balanceError,
} = useUserBalance();
const selectedAsset = ref<any>(null);

const { user: currentUser, isAuthenticated } = useAuth();

const form = ref({
  organization_id: "",
  title: "",
  description: "",
  url: "",
  asset_id: "",
  min_quorum: "0",
  proposal_options: [
    { name: "", description: "" },
    { name: "", description: "" },
  ],
  vote_start_at: new Date().toISOString().slice(0, 16),
  vote_end_at: new Date(new Date().getTime() + 7 * 24 * 60 * 60 * 1000)
    .toISOString()
    .slice(0, 16),
});

onMounted(() => {
  const orgIdFromQuery = route.query.organization_id;
  if (orgIdFromQuery && typeof orgIdFromQuery === "string") {
    form.value.organization_id = orgIdFromQuery;
  }
});

// Fetch organization details
const { data: organization, pending: orgPending, error: orgError } = useApi<Organization>(
  computed(() => (form.value.organization_id ? `/organizations/${form.value.organization_id}/detail` : null))
);

watch(
  assets,
  (newAssets) => {
    if (newAssets.length > 0 && !form.value.asset_id) {
      form.value.asset_id = newAssets[0].id;
      selectedAsset.value = newAssets[0];
    } else if (form.value.asset_id) {
      selectedAsset.value = newAssets.find((a) => a.id === form.value.asset_id);
    }
  },
  { immediate: true }
);

watch(
  () => form.value.asset_id,
  (newAssetId) => {
    if (assets.value.length > 0) {
      selectedAsset.value = assets.value.find((a) => a.id === newAssetId);
    }
  }
);

const currentUserAssetBalance = computed(() => {
  if (!selectedAsset.value || !userBalance.value) return "0";
  const balanceEntry = userBalance.value.find(
    (b) => b.asset_id === selectedAsset.value.id
  );
  return balanceEntry ? balanceEntry.total_amount : "0";
});

const canCreateProposal = computed(() => {
  if (orgPending.value || !organization.value || !isAuthenticated.value) {
    return false; // Still loading or not authenticated
  }

  const limit = organization.value.organization_proposal_limit;

  if (!limit) {
    return true; // No limits set
  }

  // Check 'only_creator' limit
  if (limit.only_creator) {
    return currentUser.value?.user_id === organization.value.creator_id;
  }

  // Check 'asset_limit'
  if (limit.asset_limit?.asset_id && limit.asset_limit?.min_quantity) {
    const requiredQuantity = parseFloat(limit.asset_limit.min_quantity);
    const userHolding = parseFloat(currentUserAssetBalance.value);
    return userHolding >= requiredQuantity;
  }

  return true; // Should not reach here if limits are properly defined
});

const proposalLimitMessage = computed(() => {
  if (orgPending.value) {
    return t('proposalCreatePage.loadingOrgDetails');
  }
  if (orgError.value || !organization.value) {
    return t('proposalCreatePage.errorLoadingOrgDetails');
  }
  if (!isAuthenticated.value) {
    return t('proposalCreatePage.loginToPropose');
  }

  const limit = organization.value.organization_proposal_limit;

  if (!limit) {
    return ''; // No limits
  }

  if (limit.only_creator) {
    if (currentUser.value?.user_id !== organization.value.creator_id) {
      return t('proposalCreatePage.onlyCreatorCanPropose');
    }
  }

  if (limit.asset_limit?.asset_id && limit.asset_limit?.min_quantity) {
    const requiredQuantity = parseFloat(limit.asset_limit.min_quantity);
    const userHolding = parseFloat(currentUserAssetBalance.value);
    const asset = assets.value.find(a => a.id === limit.asset_limit?.asset_id);

    if (userHolding < requiredQuantity) {
      return t('proposalCreatePage.insufficientAsset', {
        minQuantity: requiredQuantity,
        assetSymbol: asset?.symbol || limit.asset_limit.asset_id,
        yourBalance: userHolding,
      });
    }
  }

  return ''; // No specific message needed if user can propose
});

const isSubmitting = ref(false);
const showPaymentModal = ref(false);
const paymentInfo = ref({ payUrl: "", traceId: "", proposalId: "" });
const isPolling = ref(false);

const addOption = () => {
  form.value.proposal_options.push({ name: "", description: "" });
};

const removeOption = (index: number) => {
  form.value.proposal_options.splice(index, 1);
};

const handleSubmit = async () => {
  isSubmitting.value = true;
  try {
    const payload = {
      ...form.value,
      vote_start_at: new Date(form.value.vote_start_at).toISOString(),
      vote_end_at: new Date(form.value.vote_end_at).toISOString(),
    };

    const response = await createProposal<{
      payUrl: string;
      trace_ids: string[];
      proposal_id: string;
      message?: string;
    }>("/proposal", {
      method: "POST",
      body: payload,
    });

    if (response.payUrl) {
      paymentInfo.value = {
        payUrl: response.payUrl,
        traceId: response.trace_ids[response.trace_ids.length - 1],
        proposalId: response.proposal_id,
      };
      showPaymentModal.value = true;
    } else {
      error(
        t("notifications.proposalCreateFail", {
          message: response.message || "Unknown error",
        })
      );
    }
  } catch (e: any) {
    error(
      t("notifications.genericError", { message: e.data?.message || e.message })
    );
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
      success(t("notifications.proposalCreateSuccess"));
      router.push(`/organizations/${form.value.organization_id}`);
    },
    () => {
      isPolling.value = false;
      error(t("notifications.transactionFailed"));
    }
  );
};
</script>

<template>
  <div>
    <div v-if="isPolling" class="text-center p-8 bg-white rounded-lg shadow">
      <h2 class="text-2xl font-bold mb-4">{{ t("polling.title") }}</h2>
      <p class="text-gray-600">{{ t("polling.message") }}</p>
      <div class="mt-4">
        <svg
          class="animate-spin h-8 w-8 text-blue-600 mx-auto"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
        >
          <circle
            class="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            stroke-width="4"
          ></circle>
          <path
            class="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
          ></path>
        </svg>
      </div>
    </div>
    <div v-else>
      <h1 class="text-3xl font-bold mb-6">
        {{ t("proposalCreatePage.title") }}
      </h1>
      <form
        @submit.prevent="handleSubmit"
        class="max-w-2xl mx-auto bg-white p-8 rounded-lg shadow"
      >
        <div class="space-y-6">
          <div>
            <label for="title" class="block font-medium">{{
              t("proposalCreatePage.proposalTitle")
            }}</label>
            <input
              type="text"
              id="title"
              v-model="form.title"
              required
              class="input"
            />
          </div>
          <div>
            <label for="description" class="block font-medium">{{
              t("proposalCreatePage.description")
            }}</label>
            <textarea
              id="description"
              v-model="form.description"
              required
              rows="6"
              class="input"
            ></textarea>
          </div>

          <!-- New Asset Selector Section -->
          <div>
            <label for="asset-selector" class="block font-medium mb-1">{{
              t("proposalCreatePage.votingAsset")
            }}</label>
            <div v-if="assetsLoading" class="text-gray-500">
              {{ t("proposalCreatePage.loadingAssets") }}
            </div>
            <div v-else-if="assetsError" class="text-red-500">
              {{ t("proposalCreatePage.errorLoadingAssets") }}
            </div>
            <select
              v-else
              id="asset-selector"
              v-model="form.asset_id"
              required
              class="input"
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
            <!-- User Balance Display -->
            <div
              v-if="!balanceLoading && selectedAsset"
              class="mt-2 text-sm text-gray-600"
            >
              {{ t("proposalCreatePage.yourBalance") }}:
              {{ currentUserAssetBalance }} {{ selectedAsset.symbol }}
            </div>
            <div
              v-else-if="balanceLoading && selectedAsset"
              class="mt-2 text-sm text-gray-500"
            >
              {{ t("proposalCreatePage.loadingBalance") }}
            </div>
            <div
              v-else-if="balanceError && selectedAsset"
              class="mt-2 text-sm text-red-500"
            >
              {{ t("proposalCreatePage.errorLoadingBalance") }}
            </div>
          </div>

          <h3 class="text-lg font-semibold border-t pt-6">
            {{ t("proposalCreatePage.votingOptions") }}
          </h3>
          <div
            v-for="(option, index) in form.proposal_options"
            :key="index"
            class="space-y-2 border rounded-lg p-4"
          >
            <div class="flex justify-between items-center">
              <label :for="`option-name-${index}`" class="block font-medium"
                >{{ t("proposalCreatePage.option") }} {{ index + 1 }}</label
              >
              <button
                v-if="form.proposal_options.length > 2"
                @click="removeOption(index)"
                type="button"
                class="text-red-500 text-sm hover:underline"
              >
                {{ t("proposalCreatePage.remove") }}
              </button>
            </div>
            <input
              :id="`option-name-${index}`"
              type="text"
              v-model="option.name"
              required
              :placeholder="t('proposalCreatePage.optionName')"
              class="input"
            />
            <textarea
              :id="`option-desc-${index}`"
              v-model="option.description"
              :placeholder="t('proposalCreatePage.optionDesc')"
              rows="2"
              class="input"
            ></textarea>
          </div>
          <button
            @click="addOption"
            type="button"
            class="text-blue-600 hover:underline"
          >
            {{ t("proposalCreatePage.addOption") }}
          </button>

          <h3 class="text-lg font-semibold border-t pt-6">
            {{ t("proposalCreatePage.votingDetails") }}
          </h3>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label for="start-date" class="block font-medium">{{
                t("proposalCreatePage.startTime")
              }}</label>
              <input
                type="datetime-local"
                id="start-date"
                v-model="form.vote_start_at"
                required
                class="input"
              />
            </div>
            <div>
              <label for="end-date" class="block font-medium">{{
                t("proposalCreatePage.endTime")
              }}</label>
              <input
                type="datetime-local"
                id="end-date"
                v-model="form.vote_end_at"
                required
                class="input"
              />
            </div>
            <div>
              <label for="min-quorum" class="block font-medium">{{
                t("proposalCreatePage.minQuorum")
              }}</label>
              <input
                type="number"
                id="min-quorum"
                v-model="form.min_quorum"
                required
                class="input"
                min="0"
                :max="currentUserAssetBalance"
              />
              <p v-if="selectedAsset" class="text-xs text-gray-500 mt-1">
                {{
                  t("proposalCreatePage.minQuorumHint", {
                    balance: currentUserAssetBalance,
                    symbol: selectedAsset.symbol,
                  })
                }}
              </p>
            </div>
          </div>
        </div>
        <div class="mt-8">
          <div v-if="proposalLimitMessage" class="bg-yellow-100 border-l-4 border-yellow-500 text-yellow-700 p-4 mb-4" role="alert">
            <p class="font-bold">{{ t('proposalCreatePage.proposalLimitWarning') }}</p>
            <p>{{ proposalLimitMessage }}</p>
          </div>
          <button
            type="submit"
            :disabled="!canCreateProposal || isSubmitting"
            class="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold disabled:opacity-50 hover:bg-blue-700"
          >
            {{
              isSubmitting
                ? t("proposalCreatePage.submitting")
                : t("proposalCreatePage.createProposal")
            }}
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

<style scoped>
.input {
  @apply w-full border-gray-300 rounded-lg mt-1 shadow-sm focus:border-blue-500 focus:ring-blue-500;
}
</style>