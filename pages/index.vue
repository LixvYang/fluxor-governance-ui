<script setup lang="ts">
import { useApi } from '~/composables/useApi';
import type { GlobalStats, Organization, Proposal } from '~/types';
import { computed } from 'vue';
import { useI18n } from '~/composables/useI18n';

const { t } = useI18n();

// Define more accurate response types
interface OrgsResponse {
  organizations: Organization[];
  pagination: any; // Use 'any' for now for simplicity
}

interface HotProposalsResponse {
  proposals: Proposal[];
}

// Fetch data in parallel
const { data: stats, pending: statsPending } = await useApi<GlobalStats>('/stats/global');
const { data: orgsResponse, pending: orgsPending } = await useApi<OrgsResponse>('/organizations', {
  params: {
    sort_by: 'vote_count',
    sort_order: 'desc',
    page_size: 6
  }
});
const { data: hotProposalsResponse, pending: proposalsPending } = await useApi<HotProposalsResponse>('/proposals/hot', {
  params: {
    time_range: '7d',
    limit: 8
  }
});

const hotOrganizations = computed(() => orgsResponse.value?.organizations || []);
const hotProposals = computed(() => hotProposalsResponse.value?.proposals || []);
</script>

<template>
  <div>
    <h1 class="text-3xl font-bold mb-6">{{ t('indexPage.title') }}</h1>

    <!-- Global Stats -->
    <GlobalStats :stats="stats ?? null" :loading="statsPending" />

    <!-- Hot Organizations -->
    <section class="mt-8">
      <h2 class="text-2xl font-semibold mb-4">{{ t('indexPage.hotOrgs') }}</h2>
      <div v-if="orgsPending" class="text-center">{{ t('indexPage.loadingOrgs') }}</div>
      <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <OrganizationCard
          v-for="org in hotOrganizations"
          :key="org.organization_id"
          :organization="org"
        />
      </div>
    </section>

    <!-- Hot Proposals -->
    <section class="mt-8">
      <h2 class="text-2xl font-semibold mb-4">{{ t('indexPage.hotProposals') }}</h2>
      <div v-if="proposalsPending" class="text-center">{{ t('indexPage.loadingProposals') }}</div>
      <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <ProposalCard
          v-for="proposal in hotProposals"
          :key="proposal.proposal_id"
          :proposal="proposal"
        />
      </div>
    </section>
  </div>
</template>