<script setup lang="ts">
import type { GlobalStats } from '~/types';
import { useI18n } from '~/composables/useI18n';

const { t } = useI18n();

const props = defineProps<{
  stats: GlobalStats | null;
  loading: boolean;
}>();

const statItems = computed(() => [
  { key: 'totalOrganizations', label: t('globalStats.totalOrganizations'), value: props.stats?.total_organizations },
  { key: 'totalProposals', label: t('globalStats.totalProposals'), value: props.stats?.total_proposals },
  { key: 'activeProposals', label: t('globalStats.activeProposals'), value: props.stats?.active_proposals },
  { key: 'totalVotes', label: t('globalStats.totalVotes'), value: props.stats?.total_votes },
  { key: 'totalParticipants', label: t('globalStats.totalParticipants'), value: props.stats?.total_participants },
  { key: 'votes24h', label: t('globalStats.votes24h'), value: props.stats?.last_24h_votes },
]);
</script>

<template>
  <section class="bg-white p-6 rounded-lg shadow">
    <div v-if="loading" class="text-center">Loading stats...</div>
    <div v-else-if="stats" class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 text-center">
      <div v-for="item in statItems" :key="item.key">
        <p class="text-2xl font-bold text-blue-600">{{ item.value?.toLocaleString() ?? 'N/A' }}</p>
        <p class="text-sm text-gray-500">{{ item.label }}</p>
      </div>
    </div>
  </section>
</template>
