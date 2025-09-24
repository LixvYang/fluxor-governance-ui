<script setup lang="ts">
import { useRoute } from 'vue-router';
import { useApi } from '~/composables/useApi';
import type { Organization, Proposal, PaginatedResponse } from '~/types';
import { computed } from 'vue';
import { useI18n } from '~/composables/useI18n';

const { t } = useI18n();
const route = useRoute();
const organizationId = route.params.id as string;

// Fetch organization details and proposals in parallel
const { data: organization, pending: orgPending, error: orgError } = await useApi<Organization>(`/organizations/${organizationId}/detail`);

const { data: proposalsResponse, pending: proposalsPending, error: proposalsError } = await useApi<PaginatedResponse<Proposal>>(`/organizations/${organizationId}/proposals`, {
  params: {
    sort_by: 'created_at',
    sort_order: 'desc',
    page_size: 20 // Or make this paginated later
  }
});

const proposals = computed(() => proposalsResponse.value?.proposals || []);

const socialLinks = computed(() => {
  if (!organization.value?.social_meta) return [];

  const socials = organization.value.social_meta;
  const icons: { [key: string]: string } = {
    github: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.91 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/></svg>`,
    twitter: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M24 4.557c-.883.392-1.832.656-2.828.775 1.017-.609 1.798-1.574 2.165-2.724-.951.564-2.005.974-3.127 1.195-.897-.957-2.178-1.555-3.594-1.555-3.179 0-5.515 2.966-4.797 6.045-4.091-.205-7.719-2.165-10.148-5.144-1.29 2.213-.669 5.108 1.523 6.574-.806-.026-1.566-.247-2.229-.616v.064c0 2.297 1.634 4.208 3.803 4.649-.6.164-1.249.2-1.916.115.603 1.954 2.346 3.38 4.415 3.42-1.717 1.34-3.883 2.02-6.238 1.65.01.01.01.01.02.01.01 0 .01 0 .01 0 2.009 1.289 4.408 2.02 6.963 2.02 7.734 0 11.9-6.633 11.5-12.27A8.394 8.394 0 0 0 24 4.557z"/></svg>`,
    telegram: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M9.78 18.65l.28-4.23l7.68-6.92c.34-.31-.07-.46-.52-.19L7.74 13.3L3.64 12c-.88-.25-.89-.86.2-1.3l15.97-6.16c.73-.33 1.43.18 1.15.91L20.29 18c-.32.95-1.04 1.18-1.81.73L13.05 15l-2.74 2.6c-.28.27-.5.4-.86.4z"/></svg>`,
  };

  return Object.entries({
    github: socials.github_url,
    twitter: socials.twitter_url,
    telegram: socials.telegram_url,
  })
  .filter(([, url]) => url)
  .map(([key, url]) => ({
    name: key,
    url,
    icon: icons[key as keyof typeof icons],
  }));
});

</script>

<template>
  <div>
    <!-- Loading State -->
    <div v-if="orgPending" class="text-center py-20">{{ t('orgIdPage.loadingDetails') }}</div>
    <!-- Error State -->
    <div v-else-if="orgError || !organization" class="text-center py-20 text-red-500">
      {{ t('orgIdPage.error') }}
    </div>
    <!-- Content -->
    <div v-else>
      <!-- Organization Header -->
      <header class="bg-white rounded-lg shadow p-8 mb-8">
        <div class="flex flex-col md:flex-row items-start md:items-center space-y-4 md:space-y-0 md:space-x-6">
          <img v-if="organization.avatar" :src="organization.avatar" :alt="organization.name" class="w-24 h-24 rounded-full border-4 border-white shadow-lg" />
          <div>
            <h1 class="text-4xl font-bold">{{ organization.name }}</h1>
            <p class="text-gray-600 mt-2 text-lg">{{ organization.description }}</p>
            <div v-if="socialLinks.length" class="flex space-x-4 mt-4 text-gray-500">
              <a v-for="social in socialLinks" :key="social.name" :href="social.url" target="_blank" rel="noopener noreferrer" class="w-6 h-6 inline-block hover:text-blue-600" :aria-label="social.name" v-html="social.icon">
              </a>
            </div>
          </div>
        </div>
        <div class="grid grid-cols-2 md:grid-cols-4 gap-4 text-center mt-8 border-t pt-6">
          <div>
            <div class="text-3xl font-bold text-blue-600">{{ organization.proposal_count }}</div>
            <div class="text-sm text-gray-500">{{ t('orgIdPage.totalProposals') }}</div>
          </div>
          <div>
            <div class="text-3xl font-bold text-green-600">{{ organization.active_proposal_count }}</div>
            <div class="text-sm text-gray-500">{{ t('orgIdPage.activeProposals') }}</div>
          </div>
          <div>
            <div class="text-3xl font-bold text-purple-600">{{ organization.total_vote_count }}</div>
            <div class="text-sm text-gray-500">{{ t('orgIdPage.totalVotes') }}</div>
          </div>
           <div>
            <div class="text-3xl font-bold text-gray-600">{{ organization.finished_proposal_count }}</div>
            <div class="text-sm text-gray-500">{{ t('orgIdPage.finishedProposals') }}</div>
          </div>
        </div>
      </header>

      <!-- Creator Info -->
      <section class="bg-white rounded-lg shadow p-8 mb-8">
        <h2 class="text-2xl font-semibold mb-4">{{ t('orgIdPage.creator') }}</h2>
        <div v-if="organization.creator" class="flex items-center space-x-4">
          <img :src="organization.creator.avatar" :alt="organization.creator.name" class="w-16 h-16 rounded-full" />
          <div>
            <div class="font-bold text-lg">{{ organization.creator.name }}</div>
            <div class="text-gray-500">{{ organization.creator.identity_number }}</div>
          </div>
        </div>
      </section>

      <!-- Proposals List -->
      <div class="flex justify-between items-center mb-4">
        <h2 class="text-2xl font-semibold">{{ t('orgIdPage.proposals') }}</h2>
        <NuxtLink :to="`/proposals/create?organization_id=${organizationId}`" class="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
          {{ t('orgIdPage.createProposal') }}
        </NuxtLink>
      </div>
      <div v-if="proposalsPending" class="text-center">{{ t('orgIdPage.loadingProposals') }}</div>
      <div v-else-if="proposalsError" class="text-center text-red-500">{{ t('orgIdPage.errorProposals') }}</div>
      <div v-else-if="proposals.length > 0" class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <ProposalCard
          v-for="proposal in proposals"
          :key="proposal.proposal_id"
          :proposal="proposal"
        />
      </div>
      <div v-else class="text-center bg-white p-8 rounded-lg shadow text-gray-500">
        {{ t('orgIdPage.noProposals') }}
      </div>
    </div>
  </div>
</template>