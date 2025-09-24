<script setup lang="ts">
import { useAuth } from '~/composables/useAuth';
import LanguageSwitcher from './LanguageSwitcher.vue';
import ProfileDropdown from './ProfileDropdown.vue';
import { useI18n } from '~/composables/useI18n';

const { isAuthenticated, initiateLogin } = useAuth();
const { t } = useI18n();
</script>

<template>
  <header class="bg-white shadow-sm">
    <nav class="container mx-auto p-4 flex justify-between items-center">
      <NuxtLink to="/" class="text-2xl font-bold text-blue-600">{{ t('header.title') }}</NuxtLink>
      
      <!-- Desktop Navigation -->
      <div class="hidden md:flex items-center space-x-4">
        <NuxtLink to="/organizations" class="text-gray-600 hover:text-blue-600">{{ t('header.organizations') }}</NuxtLink>
        <NuxtLink to="/proposals" class="text-gray-600 hover:text-blue-600">{{ t('header.proposals') }}</NuxtLink>
        
        <div class="w-px h-6 bg-gray-200"></div>

        <LanguageSwitcher />

        <div v-if="isAuthenticated">
          <ProfileDropdown />
        </div>
        <div v-else>
          <button @click="initiateLogin" class="bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded">
            {{ t('header.login') }}
          </button>
        </div>
      </div>
    </nav>
  </header>
</template>