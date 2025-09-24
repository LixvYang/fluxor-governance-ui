<script setup lang="ts">
import type { Pagination } from '~/types';
import { useI18n } from '~/composables/useI18n';

const { t } = useI18n();

defineProps<{
  pagination: Pagination | null | undefined;
  page: number;
}>();

const emit = defineEmits(['page-change']);
</script>

<template>
  <div v-if="pagination && pagination.total_pages > 1" class="flex justify-center items-center space-x-4 mt-8">
    <button
      @click="emit('page-change', page - 1)"
      :disabled="page <= 1"
      class="px-4 py-2 border rounded-lg disabled:opacity-50 hover:bg-gray-100"
    >
      {{ t('orgsIndexPage.prev') }} <!-- Reusing existing translation -->
    </button>
    <span>{{ t('orgsIndexPage.pageInfo', { page: page, totalPages: pagination.total_pages }) }}</span>
    <button
      @click="emit('page-change', page + 1)"
      :disabled="page >= pagination.total_pages"
      class="px-4 py-2 border rounded-lg disabled:opacity-50 hover:bg-gray-100"
    >
      {{ t('orgsIndexPage.next') }} <!-- Reusing existing translation -->
    </button>
  </div>
</template>
