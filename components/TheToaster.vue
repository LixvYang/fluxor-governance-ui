<script setup lang="ts">
import { useToaster } from '~/composables/useToaster';

const { notifications } = useToaster();

const typeClasses = {
  success: 'bg-green-500',
  error: 'bg-red-500',
  info: 'bg-blue-500',
};
</script>

<template>
  <div class="fixed top-5 right-5 z-50 space-y-3">
    <transition-group name="list">
      <div
        v-for="notification in notifications"
        :key="notification.id"
        class="px-6 py-3 rounded-lg text-white shadow-lg"
        :class="typeClasses[notification.type]"
      >
        {{ notification.message }}
      </div>
    </transition-group>
  </div>
</template>

<style scoped>
.list-enter-active,
.list-leave-active {
  transition: all 0.5s ease;
}
.list-enter-from,
.list-leave-to {
  opacity: 0;
  transform: translateX(30px);
}
</style>
