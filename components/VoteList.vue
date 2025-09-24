<script setup lang="ts">
import type { VoteDetail } from '~/types';
import { useI18n } from '~/composables/useI18n';

defineProps<{ votes: VoteDetail[] }>();

const { t } = useI18n();
</script>

<template>
  <div class="mt-8">
    <h3 class="text-xl font-semibold text-gray-900 mb-4">{{ t('proposalIdPage.voteListTitle') }} ({{ votes.length }})</h3>
    <div v-if="!votes || votes.length === 0" class="text-gray-500 text-center py-4 bg-white rounded-lg shadow p-8">
      {{ t('proposalIdPage.noVotesYet') }}
    </div>
    <div v-else class="space-y-4">
      <div v-for="vote in votes" :key="vote.created_at" class="bg-white border border-gray-200 rounded-lg p-4">
        <div class="flex items-start justify-between mb-2">
          <div class="flex items-center space-x-3">
            <div v-if="vote.anonymous" class="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center">
              <svg class="w-6 h-6 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5.121 17.804A13.937 13.937 0 0112 16c2.5 0 4.847.655 6.879 1.804M15 10a3 3 0 11-6 0 3 3 0 016 0zm6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
            </div>
            <img 
              v-else
              :src="vote.voter?.avatar || ''" 
              :alt="vote.voter?.name || ''"
              class="w-10 h-10 rounded-full"
            />
            <div>
              <div class="font-medium text-sm">
                {{ vote.anonymous ? t('proposalIdPage.anonymousUser') : vote.voter?.name || t('proposalIdPage.unknownUser') }}
              </div>
              <div class="text-xs text-gray-500">
                {{ new Date(vote.created_at).toLocaleString() }}
              </div>
            </div>
          </div>
          <div class="text-right flex-shrink-0 ml-4">
            <div class="text-sm font-medium text-blue-600 truncate">
              {{ vote.proposal_option.name }}
            </div>
            <div class="text-xs text-gray-500">
              {{ t('proposalIdPage.quorum') }}: {{ vote.quorum }}
            </div>
          </div>
        </div>
        <div v-if="vote.comment" class="text-sm text-gray-800 bg-gray-50 rounded p-3 mt-2 ml-13">
          {{ vote.comment }}
        </div>
      </div>
    </div>
  </div>
</template>
