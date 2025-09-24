<script setup lang="ts">
import { ref, watch, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useApi } from '~/composables/useApi';
import { useAuth } from '~/composables/useAuth';
import type { Proposal, PaginatedResponse } from '~/types';
import { useI18n } from '~/composables/useI18n';
import PaginationControls from '~/components/PaginationControls.vue';

const { t } = useI18n();
const route = useRoute();
const router = useRouter();
const { isAuthenticated } = useAuth();

// State for filter drawer on mobile
const isFilterDrawerOpen = ref(false);

// Filters
const searchTerm = ref(route.query.search?.toString() || '');
const status = ref(route.query.status?.toString() || 'all');
const sortBy = ref(route.query.sort_by?.toString() || 'created_at');
const page = ref(Number(route.query.page) || 1);

const statusOptions = [
  { value: 'all', label: 'proposalsIndexPage.all' },
  { value: 'active', label: 'proposalsIndexPage.active' },
  { value: 'upcoming', label: 'proposalsIndexPage.upcoming' },
  { value: 'finished', label: 'proposalsIndexPage.finished' }
];

const sortOptions = [
  { value: 'created_at', label: 'proposalsIndexPage.newest' },
  { value: 'vote_count', label: 'proposalsIndexPage.popularity' },
  { value: 'vote_end_at', label: 'proposalsIndexPage.endDate' }
];

const queryParams = computed(() => ({
  page: page.value,
  page_size: 10,
  sort_by: sortBy.value,
  sort_order: 'desc',
  search: searchTerm.value,
  status: status.value,
}));

// Fetch data
const { data: response, pending, error, refresh } = await useApi<PaginatedResponse<Proposal>>('/proposals/enhanced', {
  params: queryParams,
  watch: [queryParams]
});

const proposals = computed(() => response.value?.proposals || []);
const pagination = computed(() => response.value?.pagination);

// Update URL when filters change
watch([searchTerm, status, sortBy], () => {
  page.value = 1;
  router.push({ query: { ...queryParams.value, page: 1 } });
});

const handlePageChange = (newPage: number) => {
  if (newPage < 1 || (pagination.value && newPage > pagination.value.total_pages)) return;
  page.value = newPage;
  router.push({ query: { ...queryParams.value, page: newPage } });
  if (process.client) {
    window.scrollTo(0, 0);
  }
};

</script>

<template>
  <div>
    <div class="flex justify-between items-center mb-6">
      <h1 class="text-3xl font-bold">{{ t('proposalsIndexPage.title') }}</h1>
      <!-- Mobile Filter Button -->
      <button @click="isFilterDrawerOpen = true" class="md:hidden bg-blue-600 text-white px-4 py-2 rounded-lg">
        Filters
      </button>
    </div>

    <!-- Filters -->
    <!-- This div is always present but styled differently on mobile vs desktop -->
    <div>
      <!-- Overlay for mobile drawer -->
      <div 
        v-if="isFilterDrawerOpen"
        @click="isFilterDrawerOpen = false"
        class="fixed inset-0 bg-black bg-opacity-50 z-40 md:hidden"
      ></div>

      <!-- Filter Content -->
      <div 
        :class="[
          'bg-white p-4 rounded-lg shadow-lg',
          'md:flex md:flex-row md:justify-between md:items-center md:mb-6 md:gap-4',
          'fixed bottom-0 left-0 right-0 z-50 transform transition-transform duration-300 ease-in-out md:relative md:transform-none md:shadow-sm',
          isFilterDrawerOpen ? 'translate-y-0' : 'translate-y-full md:translate-y-0'
        ]"
      >
        <input
          v-model.lazy="searchTerm"
          type="text"
          :placeholder="t('proposalsIndexPage.searchPlaceholder')"
          class="border px-4 py-2 rounded-lg w-full mb-4 md:mb-0 md:w-1/3"
        />
        <div class="flex flex-col sm:flex-row items-center gap-4">
          <!-- Status Filter -->
          <div class="flex items-center space-x-2" role="group">
            <button
              v-for="option in statusOptions"
              :key="option.value"
              @click="status = option.value"
              type="button"
              :class="[
                'px-3 py-1.5 text-sm font-medium rounded-full',
                status === option.value
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              ]"
            >
              {{ t(option.label) }}
            </button>
          </div>
          <!-- Sort By Filter -->
          <div class="flex items-center space-x-2" role="group">
            <button
              v-for="option in sortOptions"
              :key="option.value"
              @click="sortBy = option.value"
              type="button"
              :class="[
                'px-3 py-1.5 text-sm font-medium rounded-full',
                sortBy === option.value
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              ]"
            >
              {{ t(option.label) }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Proposal List -->
    <div v-if="pending && !response" class="text-center py-12">{{ t('proposalsIndexPage.loading') }}</div>
    <div v-else-if="error" class="text-center text-red-500 py-12">{{ t('proposalsIndexPage.error') }}</div>
    <div v-else-if="proposals.length > 0" class="grid grid-cols-1 md:grid-cols-2 gap-6">
      <ProposalCard
        v-for="proposal in proposals"
        :key="proposal.proposal_id"
        :proposal="proposal"
      />
    </div>
    <div v-else class="text-center bg-white p-12 rounded-lg shadow text-gray-500">
      {{ t('proposalsIndexPage.noProposals') }}
    </div>

    <!-- Pagination -->
    <PaginationControls :pagination="pagination" :page="page" @page-change="handlePageChange" />

  </div>
</template>