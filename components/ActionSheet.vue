<script setup lang="ts">
defineProps<{ isOpen: boolean }>();
defineEmits(['close']);
</script>

<template>
  <teleport to="body">
    <div v-if="isOpen">
      <!-- Overlay -->
      <div 
        @click="$emit('close')" 
        class="fixed inset-0 bg-black bg-opacity-40 z-40 transition-opacity duration-300"
      ></div>

      <!-- Action Sheet Panel -->
      <div class="fixed bottom-0 left-0 right-0 bg-gray-100 rounded-t-2xl shadow-lg p-4 z-50 transition-transform duration-300 ease-out" 
           :class="isOpen ? 'translate-y-0' : 'translate-y-full'">
        <div class="space-y-2 bg-white rounded-xl">
          <slot></slot>
        </div>
        <button 
          @click="$emit('close')" 
          class="w-full mt-3 text-center py-3 bg-white rounded-xl font-semibold text-blue-600"
        >
          Cancel
        </button>
      </div>
    </div>
  </teleport>
</template>
