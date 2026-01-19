<template>
  <div style="padding:16px">
    <p><strong>{{ title }}</strong></p>
    <p style="opacity:.8">{{ message }}</p>
    <button v-if="cta" @click="$emit('action')">{{ cta }}</button>
  </div>
</template>

<script setup lang="ts">
defineProps<{ title: string; message: string; cta?: string }>();
defineEmits<{ (e:"action"): void }>();
</script>
