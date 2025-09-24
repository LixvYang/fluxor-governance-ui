<script setup>
import { useI18n } from '~/composables/useI18n';

const { locale, setLocale } = useI18n();

const toggleLocale = () => {
  setLocale(locale.value === 'en' ? 'zh' : 'en');
};
</script>
<template>
  <button @click="toggleLocale" class="text-gray-600 hover:text-blue-600">
    {{ locale === 'en' ? '中文' : 'English' }}
  </button>
</template>
