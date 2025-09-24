<script setup lang="ts">
import { ref } from 'vue';
import { useI18n } from '~/composables/useI18n';
import { useAuth } from '~/composables/useAuth';
import ActionSheet from './ActionSheet.vue';

const { t, locale, setLocale } = useI18n();
const { logout } = useAuth();
const isActionSheetOpen = ref(false);

const toggleLocale = () => {
  setLocale(locale.value === 'en' ? 'zh' : 'en');
  isActionSheetOpen.value = false;
};

const handleLogout = () => {
  logout();
  isActionSheetOpen.value = false;
}

</script>
<template>
  <div class="fixed bottom-0 left-0 right-0 bg-white border-t shadow-lg md:hidden z-40">
    <nav class="flex justify-around items-center p-2">
      <NuxtLink to="/" class="flex flex-col items-center text-gray-600 hover:text-blue-600 px-2 router-link-exact-active:text-blue-600">
        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"></path></svg>
        <span class="text-xs">{{ t('footerNav.home') }}</span>
      </NuxtLink>
      <NuxtLink to="/organizations" class="flex flex-col items-center text-gray-600 hover:text-blue-600 px-2 router-link-exact-active:text-blue-600">
        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"></path></svg>
        <span class="text-xs">{{ t('footerNav.orgs') }}</span>
      </NuxtLink>
      <NuxtLink to="/proposals" class="flex flex-col items-center text-gray-600 hover:text-blue-600 px-2 router-link-exact-active:text-blue-600">
        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
        <span class="text-xs">{{ t('footerNav.proposals') }}</span>
      </NuxtLink>
      <button @click="isActionSheetOpen = true" class="flex flex-col items-center text-gray-600 hover:text-blue-600 px-2">
        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path></svg>
        <span class="text-xs">{{ t('footerNav.profile') }}</span>
      </button>
    </nav>

    <ActionSheet :isOpen="isActionSheetOpen" @close="isActionSheetOpen = false">
      <NuxtLink to="/user/profile" @click="isActionSheetOpen = false" class="block w-full text-left py-3 px-4 text-gray-700 border-b border-gray-100">
        {{ t('header.profile') }}
      </NuxtLink>
      <button @click="toggleLocale" class="block w-full text-left py-3 px-4 text-gray-700 border-b border-gray-100">
        {{ locale === 'en' ? '中文' : 'English' }}
      </button>
      <button @click="handleLogout" class="block w-full text-left py-3 px-4 text-red-500">
        {{ t('header.logout') }}
      </button>
    </ActionSheet>
  </div>
</template>
