<script setup lang="ts">
import { useRoute } from 'vue-router';
import { useApi } from '~/composables/useApi';
import { useApiAction } from '~/composables/useApiAction';
import { useAuth } from '~/composables/useAuth';
import type { Proposal } from '~/types';
import { ref, computed } from 'vue';
import { useI18n } from '~/composables/useI18n';
import { useNotifications } from '~/composables/useNotifications';
import VoteList from '~/components/VoteList.vue';
import { useTransactionPoller } from '~/composables/useTransactionPoller';

const { t } = useI18n();
const route = useRoute();
const proposalId = route.params.id as string;
const { user, isAuthenticated, initiateLogin } = useAuth();
const { perform: performVote } = useApiAction();
const { success, error: notifyError } = useNotifications();
const { poll: pollTransaction } = useTransactionPoller();

const queryParams = computed(() => ({
  user_id: isAuthenticated.value && user.value ? user.value.mixin_id : undefined
}));

const { data: proposal, pending, error, refresh } = await useApi<Proposal & { min_quorum: number }>(`/proposals/${proposalId}/detail`, {
  params: queryParams,
  watch: [queryParams] // Refetch if auth state changes
});

const isVoting = ref(false);
const showPaymentModal = ref(false);
const paymentInfo = ref({ payUrl: '', traceId: '' });

const handleVote = async (optionId: number) => {
  if (!proposal.value) return;
  isVoting.value = true;
  try {
    const voteResponse = await performVote<{ payUrl: string; trace_ids: string[]; message?: string }>('/proposal/vote', {
      method: 'POST',
      body: {
        organization_id: proposal.value.organization.organization_id,
        proposal_id: proposal.value.proposal_id,
        proposal_option: { id: optionId },
      }
    });

    if (voteResponse.payUrl) {
      paymentInfo.value = {
        payUrl: voteResponse.payUrl,
        traceId: voteResponse.trace_ids[voteResponse.trace_ids.length - 1]
      };
      showPaymentModal.value = true;
    } else {
      notifyError(t('proposalIdPage.voteFail', { message: voteResponse.message || 'Unknown error' }));
    }
  } catch (e: any) {
    notifyError(t('proposalIdPage.voteError', { message: e.data?.message || e.message }));
  } finally {
    isVoting.value = false;
  }
};

const onPaymentSuccess = () => {
  showPaymentModal.value = false;
  success(t("notifications.actionSubmitted"));

  pollTransaction(
    paymentInfo.value.traceId,
    () => {
      success(t("proposalIdPage.voteSuccess"));
      refresh(); // Refresh proposal data to show the new vote
    },
    () => {
      notifyError(t("notifications.transactionFailed"));
    }
  );
};

const totalVotes = computed(() => {
  if (!proposal.value || !proposal.value.vote_stats) return 0;
  const stats = Object.values(proposal.value.vote_stats);
  return stats.reduce((sum, stat) => sum + parseFloat(stat.total_quorum), 0);
});

const sortedVoteStats = computed(() => {
  if (!proposal.value || !proposal.value.vote_stats) return [];
  
  const stats = Object.values(proposal.value.vote_stats);
  const totalQuorum = totalVotes.value;

  const statsArray = stats.map(stat => ({
    ...stat,
    name: proposal.value?.proposal_options.find(opt => opt.id === stat.option_id)?.name || '',
    quorum_percent: totalQuorum > 0 ? ((parseFloat(stat.total_quorum) / totalQuorum) * 100).toFixed(2) : '0.00'
  }));

  return statsArray.sort((a, b) => parseFloat(b.total_quorum) - parseFloat(a.total_quorum));
});

const quorumProgress = computed(() => {
  if (!proposal.value || !proposal.value.min_quorum || proposal.value.min_quorum <= 0) {
    return 0;
  }
  const progress = (totalVotes.value / proposal.value.min_quorum) * 100;
  return Math.min(progress, 100); // Cap at 100%
});

function formatQuorum(quorum: string): string {
  const num = parseFloat(quorum);
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1) + 'M';
  }
  if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'k';
  }
  // Return with 2 decimal places if it's not a whole number
  return num % 1 === 0 ? num.toString() : num.toFixed(2);
}

</script>

<template>
  <div>
    <div v-if="pending && !proposal">{{ t('proposalIdPage.loading') }}</div>
    <div v-else-if="error || !proposal">{{ t('proposalIdPage.error') }}</div>
    <div v-else class="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <!-- Main Content -->
      <div class="lg:col-span-2 space-y-8">
        <div class="bg-white p-8 rounded-lg shadow">
          <span class="text-sm text-gray-500">
            <NuxtLink :to="`/organizations/${proposal.organization.organization_id}`" class="font-medium hover:underline">{{ t('proposalIdPage.inOrg', { orgName: proposal.organization.name }) }}</NuxtLink>
          </span>
          <h1 class="text-4xl font-bold mt-2 mb-4">{{ proposal.title }}</h1>
          <div class="flex items-center space-x-2 text-sm text-gray-600 mb-6">
            <span>{{ t('proposalIdPage.proposedBy', { creatorName: proposal.creator.name }) }}</span>
            <span>•</span>
            <span>{{ new Date(proposal.vote_start_at).toLocaleDateString() }} - {{ new Date(proposal.vote_end_at).toLocaleDateString() }}</span>
          </div>
          <div class="prose max-w-none" v-html="proposal.description"></div>
        </div>
        <VoteList :votes="proposal.vote_list || []" class="hidden lg:block" />
      </div>

      <!-- Voting Panel -->
      <div class="space-y-6">
        <div class="bg-white p-6 rounded-lg shadow">
          <h2 class="text-xl font-semibold mb-4">{{ t('proposalIdPage.castVote') }}</h2>
          <div v-if="!isAuthenticated" class="text-center">
            <p class="text-gray-600 mb-4">{{ t('proposalIdPage.loginToVote') }}</p>
            <button @click="initiateLogin" class="bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded">
              {{ t('header.login') }}
            </button>
          </div>
          <div v-else-if="proposal.status !== 'active'" class="text-center text-gray-600">
            {{ t('proposalIdPage.votingClosed') }}
          </div>
          <div v-else-if="proposal.user_vote" class="text-center p-4 bg-green-50 border border-green-200 rounded-lg">
            <p class="font-semibold text-green-800">{{ t('proposalIdPage.youVotedFor') }} {{ proposal.proposal_options.find(o => o.id === proposal.user_vote?.proposal_option?.id)?.name }}</p>
          </div>
          <div v-else class="space-y-3">
            <p class="text-sm text-gray-600 mb-3">{{ t('proposalIdPage.selectOption') }}</p>
            <button 
              v-for="option in proposal.proposal_options" 
              :key="option.id"
              @click="handleVote(option.id)"
              :disabled="isVoting"
              class="w-full border p-4 rounded-lg cursor-pointer font-semibold text-left hover:bg-gray-100 disabled:opacity-50 transition-colors"
            >
              {{ option.name }}
            </button>
          </div>
        </div>

        <div class="bg-white p-6 rounded-lg shadow">
          <h2 class="text-xl font-semibold mb-4">{{ t('proposalIdPage.results') }}</h2>
          <div class="space-y-3">
            <div v-for="stat in sortedVoteStats" :key="stat.option_id" class="relative rounded-md overflow-hidden border border-gray-200 bg-gray-50">
              <div 
                class="absolute top-0 left-0 h-full bg-blue-100"
                :style="{ width: `${stat.quorum_percent || 0}%` }"
              ></div>
              <div class="relative z-10 flex justify-between items-center p-3">
                <span class="font-semibold text-gray-800 truncate" :title="stat.name">{{ stat.name }}</span>
                <span class="font-medium text-gray-700 flex-shrink-0 ml-2">
                  {{ formatQuorum(stat.total_quorum) }} ({{ stat.quorum_percent || '0.00' }}%)
                </span>
              </div>
            </div>
          </div>

          <!-- Quorum Status -->
          <div v-if="proposal.min_quorum > 0" class="mt-4 pt-4 border-t border-gray-200">
            <div class="flex justify-between items-center mb-1">
              <span class="text-base font-semibold text-gray-700">Quorum</span>
              <span class="text-sm font-semibold" :class="{ 'text-green-600': quorumProgress >= 100, 'text-gray-600': quorumProgress < 100 }">
                {{ quorumProgress.toFixed(2) }}%
              </span>
            </div>
            <div class="w-full bg-gray-200 rounded-full h-2">
              <div class="bg-green-500 h-2 rounded-full" :style="{ width: `${quorumProgress}%` }"></div>
            </div>
            <div class="text-right text-xs text-gray-500 mt-1">
              {{ formatQuorum(String(totalVotes)) }} / {{ formatQuorum(String(proposal.min_quorum)) }}
            </div>
          </div>

        </div>
        <VoteList :votes="proposal.vote_list || []" class="block lg:hidden" />
      </div>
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
