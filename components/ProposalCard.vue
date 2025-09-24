<script setup lang="ts">
import type { Proposal } from '~/types';

const props = defineProps<{
  proposal: Proposal;
}>();

const statusInfo = computed(() => {
  switch (props.proposal.status) {
    case 'active': return { text: 'Active', class: 'bg-green-100 text-green-800' };
    case 'upcoming': return { text: 'Upcoming', class: 'bg-blue-100 text-blue-800' };
    case 'finished': return { text: 'Finished', class: 'bg-gray-100 text-gray-800' };
    default: return { text: 'Unknown', class: 'bg-gray-100 text-gray-800' };
  }
});
</script>

<template>
  <NuxtLink :to="`/proposals/${proposal.proposal_id}`" class="block border rounded-lg p-4 hover:shadow-md transition-shadow bg-white">
    <div class="flex justify-between items-start mb-2">
      <h3 class="font-semibold text-lg">{{ proposal.title }}</h3>
      <span :class="statusInfo.class" class="px-2 py-1 rounded-full text-xs font-medium">
        {{ statusInfo.text }}
      </span>
    </div>
    <p class="text-gray-600 text-sm mb-3 line-clamp-2">{{ proposal.description }}</p>
    <div class="text-xs text-gray-500">
      In <span class="font-medium">{{ proposal.organization.name }}</span>
      <span class="mx-1">•</span>
      <span>{{ proposal.vote_count }} votes</span>
    </div>
    <div class="mt-3 text-xs text-gray-500">
      Ends: {{ new Date(proposal.vote_end_at).toLocaleString() }}
    </div>
  </NuxtLink>
</template>