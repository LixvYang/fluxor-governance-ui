<script setup lang="ts">
import type { Organization } from '~/types';

defineProps<{
  organization: Organization;
}>();
</script>

<template>
  <NuxtLink :to="`/organizations/${organization.organization_id}`" class="block border rounded-lg p-4 hover:shadow-md transition-shadow bg-white">
    <div class="flex items-center mb-3">
      <img v-if="organization.avatar" :src="organization.avatar" :alt="organization.name" class="w-12 h-12 rounded-lg" />
      <div :class="{'ml-3': organization.avatar}">
        <h3 class="font-semibold text-lg">{{ organization.name }}</h3>
        <p class="text-gray-600 text-sm line-clamp-1">{{ organization.description }}</p>
      </div>
    </div>
    <div class="grid grid-cols-3 gap-4 text-center text-sm">
      <div>
        <div class="font-bold text-blue-600">{{ organization.proposal_count }}</div>
        <div class="text-gray-500">Proposals</div>
      </div>
      <div>
        <div class="font-bold text-green-600">{{ organization.active_proposal_count }}</div>
        <div class="text-gray-500">Active</div>
      </div>
      <div>
        <div class="font-bold text-purple-600">{{ organization.total_vote_count }}</div>
        <div class="text-gray-500">Votes</div>
      </div>
    </div>
  </NuxtLink>
</template>