<script setup lang="ts">
import TheHeader from '~/components/TheHeader.vue';
import TheFooter from '~/components/TheFooter.vue';
import TheFooterNav from '~/components/TheFooterNav.vue';
import TheToaster from '~/components/TheToaster.vue';
</script>

<template>
  <div class="min-h-screen bg-gray-50 flex flex-col">
    <TheToaster />
    <TheHeader />
    <main class="flex-grow container mx-auto p-4 pb-20 md:pb-4">
      <slot />
    </main>
    <div class="mt-auto pt-8">
      <TheFooter class="hidden md:block" />
      <TheFooterNav />
    </div>
  </div>
</template>
