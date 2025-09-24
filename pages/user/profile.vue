<script setup lang="ts">
import { useAuth } from '~/composables/useAuth';
import { useApi } from '~/composables/useApi';
import type { Vote, PaginatedResponse, Organization, Proposal } from '~/types';
import { ref, computed, watch } from 'vue';
import { useI18n } from '~/composables/useI18n';
import PaginationControls from '~/components/PaginationControls.vue';

const { t } = useI18n();

definePageMeta({ middleware: 'auth' });

const { user } = useAuth(); // Removed logout from here
const activeTab = ref('organizations');
const page = ref(1);

const tabOptions = [
  { id: 'organizations', label: 'userProfilePage.myOrgs' },
  { id: 'proposals', label: 'userProfilePage.myProposals' },
  { id: 'history', label: 'userProfilePage.title' },
];

const endpoint = computed(() => {
  switch (activeTab.value) {
    case 'proposals': return '/user/proposals';
    case 'history': return '/user/votes';
    default: return '/user/organizations';
  }
});

const queryParams = computed(() => ({
  page: page.value,
  page_size: 6, // Use a consistent page size
}));

const { data: response, pending, error } = useApi<PaginatedResponse<any>>(endpoint, {
  params: queryParams,
  watch: [queryParams],
  immediate: true,
});

const items = computed(() => {
  if (!response.value) return [];
  if (activeTab.value === 'organizations') return response.value.organizations || [];
  if (activeTab.value === 'proposals') return response.value.proposals || [];
  if (activeTab.value === 'history') return response.value.votes || [];
  return [];
});

const pagination = computed(() => response.value?.pagination);

watch(activeTab, () => {
  page.value = 1;
});

function handlePageChange(newPage: number) {
  page.value = newPage;
  if (process.client) {
    window.scrollTo(0, 0);
  }
}

</script>

<template>
  <div>
    <div v-if="user" class="mb-8">
      <div class="flex items-center space-x-4">
        <img :src="user.avatar" :alt="user.name" class="w-20 h-20 rounded-full" />
        <div>
          <h1 class="text-3xl font-bold">{{ user.name }}</h1>
          <p class="text-gray-500">@{{ user.identity_number }}</p>
        </div>
      </div>
    </div>

    <!-- Tabs -->
    <div class="mb-6 border-b border-gray-200">
      <nav class="-mb-px flex flex-wrap justify-center md:justify-start gap-x-4 md:gap-x-6" aria-label="Tabs">
        <button
          v-for="tab in tabOptions"
          :key="tab.id"
          @click="activeTab = tab.id"
          :class="[
            'whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm',
            activeTab === tab.id
              ? 'border-blue-500 text-blue-600'
              : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
          ]"
        >
          {{ t(tab.label) }}
        </button>
      </nav>
    </div>

    <!-- Tab Content -->
    <div>
      <div v-if="pending" class="text-center py-12">{{ t('userProfilePage.loading') }}</div>
      <div v-else-if="error" class="text-center text-red-500 py-12">{{ t('userProfilePage.error') }}</div>
      <div v-else-if="items.length > 0">
        <!-- My Created Organizations -->
        <div v-if="activeTab === 'organizations'" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <OrganizationCard
            v-for="org in items"
            :key="org.organization_id"
            :organization="org"
          />
        </div>

        <!-- My Created Proposals -->
        <div v-if="activeTab === 'proposals'" class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <ProposalCard
            v-for="proposal in items"
            :key="proposal.proposal_id"
            :proposal="proposal"
          />
        </div>

        <!-- My Voting History -->
        <div v-if="activeTab === 'history'" class="bg-white rounded-lg shadow">
          <ul class="divide-y divide-gray-200">
            <li v-for="vote in items" :key="vote.proposal_id + vote.created_at" class="p-4 hover:bg-gray-50">
              <div class="flex justify-between items-center">
                <div>
                  <p class="text-sm text-gray-600">
                    {{ t('userProfilePage.votedOn', { optionName: vote.proposal_option.name }) }}
                  </p>
                  <NuxtLink :to="`/proposals/${vote.proposal_id}`" class="font-semibold text-lg hover:underline">
                    {{ vote.proposal.title }}
                  </NuxtLink>
                  <p class="text-sm text-gray-500 mt-1">
                    {{ t('userProfilePage.inOrg', { orgName: vote.organization.name }) }}
                  </p>
                </div>
                <div class="text-right text-sm text-gray-500 flex-shrink-0 ml-4">
                  {{ new Date(vote.created_at).toLocaleDateString() }}
                </div>
              </div>
            </li>
          </ul>
        </div>
        
        <PaginationControls :pagination="pagination" :page="page" @page-change="handlePageChange" />

      </div>
      <div v-else class="text-center text-gray-500 bg-white p-8 rounded-lg shadow">
        <span v-if="activeTab === 'organizations'">{{ t('userProfilePage.noOrgsCreated') }}</span>
        <span v-if="activeTab === 'proposals'">{{ t('userProfilePage.noProposalsCreated') }}</span>
        <span v-if="activeTab === 'history'">{{ t('userProfilePage.noVotes') }}</span>
      </div>
    </div>
  </div>
</template>