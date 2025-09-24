<script setup lang="ts">
import { ref } from 'vue';
import { useAuth } from '~/composables/useAuth';
import { useI18n } from '~/composables/useI18n';

const { user, logout } = useAuth();
const { t } = useI18n();
const isOpen = ref(false);

const toggleDropdown = () => {
  isOpen.value = !isOpen.value;
};

const closeDropdown = () => {
  isOpen.value = false;
};
</script>

<template>
  <div v-if="user" class="relative" @mouseleave="closeDropdown">
    <button @click="toggleDropdown" class="flex items-center space-x-2">
      <img :src="user.avatar" :alt="user.name" class="w-8 h-8 rounded-full" />
      <span class="font-medium hidden sm:block">{{ user.name }}</span>
      <svg class="w-4 h-4 text-gray-500 hidden sm:block" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path></svg>
    </button>

    <div class="absolute top-full right-0 pt-2 z-50">
      <transition
        enter-active-class="transition ease-out duration-100"
        enter-from-class="transform opacity-0 scale-95"
        enter-to-class="transform opacity-100 scale-100"
        leave-active-class="transition ease-in duration-75"
        leave-from-class="transform opacity-100 scale-100"
        leave-to-class="transform opacity-0 scale-95"
      >
        <div v-if="isOpen" class="origin-top-right w-48 rounded-md shadow-lg bg-white ring-1 ring-black ring-opacity-5">
          <div class="py-1" role="menu" aria-orientation="vertical" aria-labelledby="options-menu">
            <NuxtLink 
              to="/user/profile" 
              class="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 w-full text-left"
              role="menuitem"
              @click="closeDropdown"
            >
              {{ t('header.profile') }}
            </NuxtLink>
            <button 
              @click="logout(); closeDropdown();"
              class="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 w-full text-left"
              role="menuitem"
            >
              {{ t('header.logout') }}
            </button>
          </div>
        </div>
      </transition>
    </div>
  </div>
</template>
