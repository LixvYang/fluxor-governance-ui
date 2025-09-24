<script setup lang="ts">
import { ref, watch, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useApi } from '~/composables/useApi';
import { useAuth } from '~/composables/useAuth';
import type { Organization, PaginatedResponse } from '~/types';
import { useI18n } from '~/composables/useI18n';
import PaginationControls from '~/components/PaginationControls.vue';

const { t } = useI18n();
const route = useRoute();
const router = useRouter();
const { isAuthenticated } = useAuth();

// Reactive references for filtering and pagination
const searchTerm = ref(route.query.search || '');
const sortBy = ref(route.query.sort_by || 'vote_count');
const page = ref(Number(route.query.page) || 1);

const sortOptions = [
  { value: 'vote_count', label: 'orgsIndexPage.popularity' },
  { value: 'created_at', label: 'orgsIndexPage.newest' },
  { value: 'proposal_count', label: 'orgsIndexPage.proposals' }
];

const queryParams = computed(() => ({
  page: page.value,
  page_size: 12,
  sort_by: sortBy.value,
  sort_order: 'desc',
  search: searchTerm.value,
}));

// Fetch data
const { data: response, pending, error, refresh } = await useApi<PaginatedResponse<Organization>>('/organizations', {
  params: queryParams,
  watch: [queryParams] // Automatically refetch when params change
});

const organizations = computed(() => response.value?.organizations || []);
const pagination = computed(() => response.value?.pagination);

// Update URL when filters change
watch([searchTerm, sortBy], () => {
  page.value = 1; // Reset to first page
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
      <h1 class="text-3xl font-bold">{{ t('orgsIndexPage.title') }}</h1>
      <NuxtLink v-if="isAuthenticated" to="/organizations/create" class="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg">
        {{ t('orgsIndexPage.create') }}
      </NuxtLink>
    </div>

    <!-- Filters -->
    <div class="flex flex-col md:flex-row justify-between items-center mb-6 bg-white p-4 rounded-lg shadow gap-4">
      <input
        v-model.lazy="searchTerm"
        type="text"
        :placeholder="t('orgsIndexPage.searchPlaceholder')"
        class="border px-4 py-2 rounded-lg w-full md:w-auto md:max-w-xs"
      />
      <div class="flex items-center space-x-2" role="group">
        <button
          v-for="option in sortOptions"
          :key="option.value"
          @click="sortBy = option.value"
          type="button"
          :class="[
            'px-4 py-2 text-sm font-medium rounded-full',
            sortBy === option.value
              ? 'bg-blue-600 text-white shadow-md'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          ]"
        >
          {{ t(option.label) }}
        </button>
      </div>
    </div>

    <!-- Organization List -->
    <div v-if="pending && !response" class="text-center py-12">{{ t('orgsIndexPage.loading') }}</div>
    <div v-else-if="error" class="text-center text-red-500 py-12">{{ t('orgsIndexPage.error') }}</div>
    <div v-else-if="organizations.length > 0" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <OrganizationCard
        v-for="org in organizations"
        :key="org.organization_id"
        :organization="org"
      />
    </div>
    <div v-else class="text-center text-gray-500 py-12">
      {{ t('orgsIndexPage.noOrgs') }}
    </div>

    <!-- Pagination -->
    <PaginationControls :pagination="pagination" :page="page" @page-change="handlePageChange" />

  </div>
</template>